import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  PAGAMENTOS_CONFIG,
  calcularPagamentoConsulta,
  formatarCentavosParaMT,
  obterCasoConsulta,
  type ConsultaModalidade,
  type ConsultaPrioridade,
} from "@/lib/consultas/pagamentos-regras";
import {
  CONSULTA_SESSION_COOKIE_NAME,
  lerSessaoPedido,
  obterPedidoCompletoPorReferencia,
  validarTokenAcessoProposta,
} from "@/lib/consultas/pedidos-store.server";
import {
  DEFAULT_CONTACTO_PUBLICO,
  EMAIL_RE,
  construirBarraAcoesEmailHtml,
  construirDocumentoEmailHtml,
  construirSecaoTituloHtml,
  construirTabelaDadosHtml,
  enviarEmailEscritorio,
  escapeHtml,
  limparCampo,
  obterDestinatarios,
  obterReferenciaBase,
  verificarOrigemPermitida,
} from "@/lib/consultas/email.server";
import { formatarDataHoraPt, formatarDataPt } from "@/lib/format-date";
import { gerarUrlRespostaInterna } from "@/lib/consultas/resposta-token.server";

function construirEmailPropostaAceite(dados: {
  referencia: string;
  codigoOpcao: string;
  modalidadeLabel: string;
  prioridadeLabel: string;
  prazoHorasCorridas: number;
  duracaoMaximaMinutos: number;
  honorariosFmt: string;
  provisaoFmt: string;
  saldoFmt: string;
  nome: string;
  email: string;
  telefone: string;
  tema: string;
  dataPreferida: string;
  periodoPreferido: string;
  prazoLegal: string;
  alertaUrgencia: boolean;
  temPrazoLegal: boolean;
  aceitaCondicoes: boolean;
  aceitaInicioAntecipado: boolean;
  exigeRegimeConsumo: boolean;
  submetidoEm: string;
}): { subject: string; text: string; html: string } {
  const prefixoUrgente = dados.alertaUrgencia ? "[URGENTE] " : "";
  const subject = `${prefixoUrgente}Proposta aceite | ${dados.referencia} | ${dados.modalidadeLabel}`;

  const linhasTexto = [
    `Proposta privada aceite através da área reservada NHAMPULE.`,
    ``,
    `Referência: ${dados.referencia}`,
    `Data/hora da aceitação: ${dados.submetidoEm} (hora de Maputo)`,
    dados.alertaUrgencia
      ? `🔴 Consulta urgente\nO requerente solicitou atendimento com carácter urgente.`
      : ``,
    dados.temPrazoLegal
      ? `🟠 Prazo indicado pelo requerente\n${dados.prazoLegal}. Confirmar a natureza e o vencimento do prazo durante a análise preliminar.`
      : ``,
    ``,
    `--- DADOS DO CLIENTE ---`,
    `Nome: ${dados.nome}`,
    `Correio electrónico: ${dados.email || "Não indicado"}`,
    `Telefone / WhatsApp: ${dados.telefone || "Não indicado"}`,
    `Tema breve: ${dados.tema}`,
    `Modalidade: ${dados.modalidadeLabel}`,
    `Prioridade: ${dados.prioridadeLabel}`,
    `Data preferida: ${dados.dataPreferida || "Não indicada"}`,
    `Período preferido: ${dados.periodoPreferido || "Não indicado"}`,
    `Prazo indicado pelo requerente: ${dados.prazoLegal || "Não indicado"}`,
    ``,
    `--- CONDIÇÕES ACEITES ---`,
    `Código da opção: ${dados.codigoOpcao}`,
    `Honorários totais: ${dados.honorariosFmt} MT`,
    `Provisão máxima (até 50%): ${dados.provisaoFmt} MT`,
    `Saldo após a consulta: ${dados.saldoFmt} MT`,
    `Prazo de atendimento: até ${dados.prazoHorasCorridas} h após confirmar a provisão`,
    `Duração máxima: ${dados.duracaoMaximaMinutos} minutos para uma questão`,
    `Aceitou âmbito, prazo, honorários e cancelamento: ${dados.aceitaCondicoes ? "Sim" : "Não"}`,
    dados.exigeRegimeConsumo
      ? `Consentimento para início antecipado (Lei n.º 3/2017, arts. 44.º a 46.º): ${dados.aceitaInicioAntecipado ? "Sim" : "Não"}`
      : `Regime de consumo antecipado: Não aplicável nesta opção`,
    ``,
    `Próximo passo: confirmar recebimento da provisão e validade da reserva antes de emitir a confirmação definitiva da consulta.`,
  ].filter((linha, idx, arr) => !(linha === "" && arr[idx - 1] === ""));

  const text = linhasTexto.join("\n");

  const kpiHtml = `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin:20px 0 6px;border-collapse:separate;border-spacing:8px 0;">
    <tr>
      <td width="33.3%" style="background:#FAF9F6;border:1px solid #E5E1D9;border-top:2px solid #172B46;padding:12px 10px;text-align:center;">
        <div style="font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#64748B;">Honorários</div>
        <div style="margin-top:4px;font-size:15px;font-weight:700;color:#172B46;">${escapeHtml(dados.honorariosFmt)} MT</div>
      </td>
      <td width="33.3%" style="background:#FBF7EE;border:1px solid #E6D7B6;border-top:2px solid #B69A62;padding:12px 10px;text-align:center;">
        <div style="font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#9C814C;">Provisão (50%)</div>
        <div style="margin-top:4px;font-size:15px;font-weight:700;color:#172B46;">${escapeHtml(dados.provisaoFmt)} MT</div>
      </td>
      <td width="33.3%" style="background:#FAF9F6;border:1px solid #E5E1D9;border-top:2px solid #172B46;padding:12px 10px;text-align:center;">
        <div style="font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#64748B;">Saldo final</div>
        <div style="margin-top:4px;font-size:15px;font-weight:700;color:#172B46;">${escapeHtml(dados.saldoFmt)} MT</div>
      </td>
    </tr>
  </table>`;

  const avisosHtml = [
    dados.alertaUrgencia
      ? `<div style="margin-bottom:12px;padding:12px 14px;background:#FEF2F2;border:1px solid #FECACA;border-left:4px solid #DC2626;font-size:13px;line-height:1.55;color:#991B1B;"><strong>&#128308; Consulta urgente</strong><br />O requerente solicitou atendimento com carácter urgente.</div>`
      : "",
    dados.temPrazoLegal
      ? `<div style="margin-bottom:12px;padding:12px 14px;background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #D97706;font-size:13px;line-height:1.55;color:#92400E;"><strong>&#128992; Prazo indicado pelo requerente</strong><br />${escapeHtml(dados.prazoLegal)}. Confirmar a natureza e o vencimento do prazo durante a análise preliminar.</div>`
      : "",
  ].join("");

  const respostaUrl = gerarUrlRespostaInterna({
    referencia: dados.referencia,
    nome: dados.nome,
    email: dados.email,
    telefone: dados.telefone,
    modalidade: dados.modalidadeLabel,
    prioridade: dados.prioridadeLabel,
    dataPreferida: dados.dataPreferida,
    prazoLegal: dados.prazoLegal,
  });

  const html = construirDocumentoEmailHtml({
    preheader: `${prefixoUrgente}Proposta aceite | ${dados.referencia} (${dados.codigoOpcao}) — Provisão ${dados.provisaoFmt} MT`,
    subtitulo: "NHAMPULE · Proposta Privada Aceite",
    titulo: `${dados.referencia} | ${dados.modalidadeLabel} (${dados.prioridadeLabel})`,
    meta: `Aceite em ${dados.submetidoEm} (hora de Maputo) · Código ${dados.codigoOpcao}`,
    barraAcoesHtml: construirBarraAcoesEmailHtml({
      email: dados.email,
      telefone: dados.telefone,
      assuntoResposta: `Proposta aceite | ${dados.referencia} | ${dados.modalidadeLabel}`,
      respostaUrl,
      etiqueta: "PROPOSTA ACEITE",
    }),
    conteudoHtml: `
      ${avisosHtml}
      <p style="margin:0 0 10px;font-size:14px;line-height:1.65;color:#334155;">
        O cliente <strong>${escapeHtml(dados.nome)}</strong> aceitou expressamente a proposta privada validada pelo escritório.
      </p>
      ${kpiHtml}
      ${construirSecaoTituloHtml("Dados do cliente")}
      ${construirTabelaDadosHtml([
        { label: "Nome", value: dados.nome, destaque: true },
        { label: "Correio electrónico", value: dados.email || "Não indicado" },
        { label: "Telefone / WhatsApp", value: dados.telefone || "Não indicado" },
        { label: "Tema breve", value: dados.tema },
        { label: "Modalidade", value: dados.modalidadeLabel },
        { label: "Prioridade", value: dados.prioridadeLabel, destaque: dados.alertaUrgencia },
        { label: "Data preferida", value: dados.dataPreferida || "Não indicada" },
        { label: "Período preferido", value: dados.periodoPreferido || "Não indicado" },
        {
          label: "Prazo indicado pelo requerente",
          value: dados.prazoLegal || "Não indicado",
          destaque: dados.temPrazoLegal,
        },
      ])}
      ${construirSecaoTituloHtml("Condições aceites")}
      ${construirTabelaDadosHtml([
        { label: "Código da opção", value: dados.codigoOpcao },
        { label: "Honorários totais", value: `${dados.honorariosFmt} MT`, destaque: true },
        { label: "Provisão prevista (até 50%)", value: `${dados.provisaoFmt} MT`, destaque: true },
        { label: "Saldo após a consulta", value: `${dados.saldoFmt} MT` },
        { label: "Prazo de atendimento", value: `Até ${dados.prazoHorasCorridas} h após confirmar a provisão` },
        { label: "Duração máxima", value: `${dados.duracaoMaximaMinutos} minutos para uma questão` },
        { label: "Âmbito, prazo, honorários e cancelamento", value: dados.aceitaCondicoes ? "Aceite" : "Não aceite" },
        {
          label: "Início antecipado (Lei n.º 3/2017)",
          value: dados.exigeRegimeConsumo
            ? dados.aceitaInicioAntecipado
              ? "Consentido"
              : "Não consentido"
            : "Não aplicável",
        },
      ])}
    `,
  });

  return { subject, text, html };
}

export async function POST(request: Request) {
  if (!verificarOrigemPermitida(request)) {
    return NextResponse.json(
      { ok: false, erro: "Origem do pedido não autorizada." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, erro: "Dados inválidos para registar a aceitação." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const referencia = limparCampo(body.referencia, 60);
  const referenciaBase = limparCampo(body.referenciaBase, 40) || obterReferenciaBase(referencia);
  const tokenPrivado = limparCampo(body.tokenPrivado, 500);
  const pedidoMemoria = referenciaBase
    ? obterPedidoCompletoPorReferencia(referenciaBase)
    : null;

  const cookieStore = await cookies();
  const sessaoToken = cookieStore.get(CONSULTA_SESSION_COOKIE_NAME)?.value ?? "";
  const sessaoPedido = sessaoToken ? lerSessaoPedido(sessaoToken) : null;
  const tokenCheck = tokenPrivado ? validarTokenAcessoProposta(tokenPrivado) : null;

  // Bloqueio no servidor: só permite registar aceitação quando a proposta foi
  // validada pelo escritório (PROPOSTA_DISPONIVEL ou RESERVA_CONFIRMADA) e não expirou.
  const autorizadoPorToken = Boolean(
    tokenCheck?.valido &&
      (!referenciaBase || tokenCheck.referencia === referenciaBase.toUpperCase())
  );
  const autorizadoPorEstado =
    pedidoMemoria?.estadoInterno === "PROPOSTA_DISPONIVEL" ||
    pedidoMemoria?.estadoInterno === "RESERVA_CONFIRMADA" ||
    sessaoPedido?.estadoInterno === "PROPOSTA_DISPONIVEL" ||
    sessaoPedido?.estadoInterno === "RESERVA_CONFIRMADA";

  if (!autorizadoPorToken && !autorizadoPorEstado) {
    return NextResponse.json(
      {
        ok: false,
        erro:
          tokenCheck?.motivo === "expirado"
            ? "Esta ligação privada expirou. Solicite uma nova ligação ao escritório."
            : "A proposta ainda aguarda validação pelo escritório. Não é possível aceitar ou efectuar pagamentos nesta fase.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const nome = limparCampo(body.nome || pedidoMemoria?.nome, 140);
  const email = limparCampo(body.email || pedidoMemoria?.email, 180);
  const telefone = limparCampo(body.telefone || pedidoMemoria?.telefone, 60);
  const tema = limparCampo(body.tema, 2000);
  const atendimentoRaw = limparCampo(
    body.atendimento || pedidoMemoria?.modalidade || sessaoPedido?.modalidade,
    30
  ).toUpperCase();
  const prioridadeRaw = limparCampo(
    body.prioridade || pedidoMemoria?.prioridade || sessaoPedido?.prioridade,
    30
  ).toUpperCase();
  const dataPreferida = limparCampo(
    body.data || pedidoMemoria?.dataPreferida || sessaoPedido?.dataPreferida,
    40
  );
  const periodoPreferido = limparCampo(
    body.periodo || pedidoMemoria?.periodoPreferido || sessaoPedido?.periodoPreferido,
    60
  );
  const prazoLegal = limparCampo(
    body.prazo_legal || pedidoMemoria?.prazoLegal || sessaoPedido?.prazoLegal,
    40
  );

  const aceitaCondicoes = body.aceitaCondicoes === true;
  const aceitaInicioAntecipado = body.aceitaInicioAntecipado === true;
  const exigeRegimeConsumo = body.exigeRegimeConsumo !== false;

  if (!referencia || !nome) {
    return NextResponse.json(
      { ok: false, erro: "Faltam dados obrigatórios do pedido (nome ou referência)." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!email && !telefone) {
    return NextResponse.json(
      {
        ok: false,
        erro: "Indique um telefone ou endereço de correio electrónico para podermos responder.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (email && !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, erro: "O endereço de correio electrónico indicado não é válido." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!aceitaCondicoes || (exigeRegimeConsumo && !aceitaInicioAntecipado)) {
    return NextResponse.json(
      { ok: false, erro: "Confirme as caixas de aceitação antes de concluir." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const modalidade: ConsultaModalidade =
    atendimentoRaw === "PRESENCIAL" ? "PRESENCIAL" : "VIDEO";
  const prioridade: ConsultaPrioridade =
    prioridadeRaw === "URGENTE" ? "URGENTE" : "NORMAL";
  const caso = obterCasoConsulta(modalidade, prioridade);
  const limite = calcularPagamentoConsulta({
    honorarios_aprovados_centavos: caso.honorarios_sugeridos_centavos,
    provisao_confirmada_centavos: 0,
  }).limite_provisao_centavos;
  const calc = calcularPagamentoConsulta({
    honorarios_aprovados_centavos: caso.honorarios_sugeridos_centavos,
    provisao_confirmada_centavos: limite,
  });

  const modalidadeLabel = modalidade === "VIDEO" ? "Videoconferência" : "Presencial";
  const prioridadeLabel = prioridade === "URGENTE" ? "Urgente" : "Normal";
  const temPrazoLegal = Boolean(prazoLegal);
  // Nota interna: prazo legal nunca transforma um pedido Normal em Urgente!
  const alertaUrgencia = prioridade === "URGENTE";
  const honorariosFmt = formatarCentavosParaMT(caso.honorarios_sugeridos_centavos);
  const provisaoFmt = formatarCentavosParaMT(limite);
  const saldoFmt = formatarCentavosParaMT(calc.saldo_centavos);
  const temaFinal = tema || "Tema não reenviado (sessão privada)";

  const submetidoEm = formatarDataHoraPt(new Date(), PAGAMENTOS_CONFIG.fuso_horario);
  const dataPreferidaFmt = dataPreferida ? formatarDataPt(dataPreferida) : "";
  const prazoLegalFmt = prazoLegal ? formatarDataPt(prazoLegal) : "";

  const destinatarios = obterDestinatarios();
  const emailMsg = construirEmailPropostaAceite({
    referencia,
    codigoOpcao: caso.codigo,
    modalidadeLabel,
    prioridadeLabel,
    prazoHorasCorridas: caso.prazo_horas_corridas,
    duracaoMaximaMinutos: PAGAMENTOS_CONFIG.regras.duracao_maxima_minutos,
    honorariosFmt,
    provisaoFmt,
    saldoFmt,
    nome,
    email,
    telefone,
    tema: temaFinal,
    dataPreferida: dataPreferidaFmt,
    periodoPreferido,
    prazoLegal: prazoLegalFmt,
    alertaUrgencia,
    temPrazoLegal,
    aceitaCondicoes,
    aceitaInicioAntecipado,
    exigeRegimeConsumo,
    submetidoEm,
  });

  const envio = await enviarEmailEscritorio({
    to: destinatarios,
    replyTo: email || undefined,
    subject: emailMsg.subject,
    text: emailMsg.text,
    html: emailMsg.html,
    origin: request.headers.get("origin") || process.env.APP_URL || undefined,
    contextoLog: "consultas/finalizar",
    formSubmitPayload: {
      Referencia: referencia,
      Opcao: `${caso.codigo} (${modalidadeLabel} - ${prioridadeLabel})`,
      Nome: nome,
      Email: email || "Não indicado",
      Telefone: telefone || "Não indicado",
      Tema: temaFinal,
      Data_Preferida: dataPreferidaFmt || "Não indicada",
      Periodo_Preferido: periodoPreferido || "Não indicado",
      Prazo_Indicado_Pelo_Requerente: prazoLegalFmt || "Não indicado",
      Honorarios: `${honorariosFmt} MT`,
      Provisao_Prevista: `${provisaoFmt} MT`,
      Saldo_Apos_Consulta: `${saldoFmt} MT`,
      Prazo_Atendimento: `Até ${caso.prazo_horas_corridas} h`,
      Duracao_Maxima: `${PAGAMENTOS_CONFIG.regras.duracao_maxima_minutos} minutos`,
      Aceitou_Condicoes: aceitaCondicoes ? "Sim" : "Não",
      Inicio_Antecipado: exigeRegimeConsumo
        ? aceitaInicioAntecipado
          ? "Sim"
          : "Não"
        : "Não aplicável",
      Mensagem: emailMsg.text,
    },
  });

  if (!envio.ok) {
    return NextResponse.json(
      {
        ok: false,
        codigo: envio.tentativas[0] || "email_send_failed",
        erro: `Não foi possível confirmar o envio. Antes de repetir o pedido, verifique se recebeu uma confirmação. Em caso de dúvida, contacte o escritório (${DEFAULT_CONTACTO_PUBLICO} · +258 84 448 6666) e indique a hora aproximada do envio.`,
      },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      referencia,
      destino: DEFAULT_CONTACTO_PUBLICO,
      canal: envio.canal,
      mensagem: `A aceitação da proposta ${referencia} foi registada e enviada para ${DEFAULT_CONTACTO_PUBLICO}. A consulta ficará confirmada após conferência do recebimento da provisão e da validade da reserva.`,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
