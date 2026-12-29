import { NextResponse } from "next/server";
import {
  CONSULTA_COOKIE_NAME,
  CONSULTA_SESSION_COOKIE_NAME,
  assinarSessaoPedido,
  criarPedidoConsulta,
  toResumoPublicoPrivado,
} from "@/lib/consultas/pedidos-store.server";
import {
  PAGAMENTOS_CONFIG,
  type ConsultaModalidade,
  type ConsultaPrioridade,
} from "@/lib/consultas/pagamentos-regras";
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
  verificarOrigemPermitida,
} from "@/lib/consultas/email.server";
import { formatarDataHoraPt, formatarDataPt } from "@/lib/format-date";

function construirEmailPedidoRecebido(dados: {
  referencia: string;
  codigoOpcao: string;
  modalidadeLabel: string;
  prioridadeLabel: string;
  temPrazoLegal: boolean;
  alertaUrgencia: boolean;
  nome: string;
  email: string;
  telefone: string;
  tema: string;
  dataPreferida: string;
  periodoPreferido: string;
  prazoLegal: string;
  submetidoEm: string;
}): { subject: string; text: string; html: string } {
  const sufixoPrazo = dados.temPrazoLegal ? " — Prazo indicado" : "";
  // Nota interna (26 Dez 2026): assunto exacto «Pedido recebido — {referência} — {modalidade} — {prioridade}»
  // (+ «Prazo indicado» se aplicável). Nunca usar «Proposta aceite» nesta etapa.
  const subject = `Pedido recebido — ${dados.referencia} — ${dados.modalidadeLabel} — ${dados.prioridadeLabel}${sufixoPrazo}`;

  const linhasTexto = [
    `Novo pedido de consulta recebido através do website NHAMPULE.`,
    ``,
    `Referência: ${dados.referencia}`,
    `Data/hora do envio: ${dados.submetidoEm} (hora de Maputo)`,
    `Estado: Aguarda análise pelo escritório (proposta ainda NÃO disponibilizada ao requerente).`,
    dados.alertaUrgencia ? `Prioridade seleccionada: Consulta urgente.` : ``,
    dados.temPrazoLegal ? `Prazo legal assinalado: ${dados.prazoLegal} (não altera a prioridade nem os honorários).` : ``,
    ``,
    `--- DADOS DO PEDIDO ---`,
    `Nome: ${dados.nome}`,
    `Correio electrónico: ${dados.email || "Não indicado"}`,
    `Telefone / WhatsApp: ${dados.telefone || "Não indicado"}`,
    `Tema geral: ${dados.tema}`,
    `Modalidade pretendida: ${dados.modalidadeLabel}`,
    `Prioridade: ${dados.prioridadeLabel}`,
    `Data preferida: ${dados.dataPreferida || "Não indicada"}`,
    `Período preferido: ${dados.periodoPreferido || "Não indicado"}`,
    `Prazo legal assinalado: ${dados.prazoLegal || "Não indicado"}`,
    ``,
    `Próximos passos (uso interno): verificar contacto, eventuais conflitos de interesses e disponibilidade${dados.modalidadeLabel === "Presencial" ? " (incluindo sala em Maputo)" : ""}. Só após validação deverá enviar a proposta em privado através de ligação individual com prazo de validade.`,
  ].filter((linha, idx, arr) => !(linha === "" && arr[idx - 1] === ""));

  const text = linhasTexto.join("\n");

  const avisosHtml = [
    dados.alertaUrgencia
      ? `<div style="margin-bottom:12px;padding:12px 16px;background:#FEF2F2;border:1px solid #FECACA;border-left:4px solid #DC2626;font-size:13px;line-height:1.5;color:#991B1B;"><strong>Consulta urgente:</strong> O requerente seleccionou expressamente a modalidade urgente.</div>`
      : "",
    dados.temPrazoLegal
      ? `<div style="margin-bottom:12px;padding:12px 16px;background:#FFFBEB;border:1px solid #FDE68A;border-left:4px solid #D97706;font-size:13px;line-height:1.5;color:#92400E;"><strong>Prazo legal assinalado:</strong> ${escapeHtml(dados.prazoLegal)} — alerta separado (a prioridade mantém-se <strong>${escapeHtml(dados.prioridadeLabel)}</strong>, sem alteração de honorários).</div>`
      : "",
  ].join("");

  const html = construirDocumentoEmailHtml({
    preheader: `${dados.referencia} — ${dados.modalidadeLabel} — ${dados.prioridadeLabel}${sufixoPrazo}`,
    subtitulo: "NHAMPULE · Pedido Recebido (Análise Pendente)",
    titulo: `${dados.referencia} — ${dados.modalidadeLabel} (${dados.prioridadeLabel})`,
    meta: `Recebido em ${dados.submetidoEm} (hora de Maputo) · Código ${dados.codigoOpcao}`,
    barraAcoesHtml: construirBarraAcoesEmailHtml({
      email: dados.email,
      telefone: dados.telefone,
      assuntoResposta: `Pedido ${dados.referencia} — NHAMPULE`,
      etiqueta: dados.alertaUrgencia
        ? "CONSULTA URGENTE"
        : dados.temPrazoLegal
          ? "PRAZO INDICADO"
          : "AGUARDA ANÁLISE",
    }),
    conteudoHtml: `
      ${avisosHtml}
      <p style="margin:0 0 14px;font-size:14px;line-height:1.65;color:#334155;">
        Foi recebido um novo pedido de consulta de <strong>${escapeHtml(dados.nome)}</strong>. A consulta ainda não está marcada e nenhuma proposta de honorários ou meio de pagamento foi apresentada ao requerente.
      </p>
      ${construirSecaoTituloHtml("Resumo do pedido", true)}
      ${construirTabelaDadosHtml([
        { label: "Referência", value: dados.referencia, destaque: true },
        { label: "Nome", value: dados.nome, destaque: true },
        { label: "Correio electrónico", value: dados.email || "Não indicado" },
        { label: "Telefone / WhatsApp", value: dados.telefone || "Não indicado" },
        { label: "Tema geral", value: dados.tema },
        { label: "Modalidade", value: dados.modalidadeLabel },
        { label: "Prioridade", value: dados.prioridadeLabel, destaque: dados.alertaUrgencia },
        { label: "Data preferida", value: dados.dataPreferida || "Não indicada" },
        { label: "Período preferido", value: dados.periodoPreferido || "Não indicado" },
        {
          label: "Prazo legal assinalado",
          value: dados.prazoLegal || "Não indicado",
          destaque: dados.temPrazoLegal,
        },
      ])}
      <div style="margin-top:22px;padding:13px 16px;background:#FAF9F6;border-left:3px solid #B69A62;font-size:12px;line-height:1.6;color:#475569;">
        <strong>Acção interna (EOAM arts. 66.º, 78.º, 79.º e 81.º):</strong> Verificar contacto, eventuais conflitos de interesses e disponibilidade${dados.modalidadeLabel === "Presencial" ? " (incluindo sala em Maputo)" : ""}. Se o escritório puder intervir, enviar a proposta em privado através de ligação individual com prazo de validade.
      </div>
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
      { ok: false, erro: "Pedido inválido. Verifique os campos preenchidos." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const nome = limparCampo(body.nome, 140);
  const tema = limparCampo(body.tema, 2000);
  const email = limparCampo(body.email, 180);
  const telefone = limparCampo(body.telefone, 60);
  const atendimentoRaw = limparCampo(body.atendimento, 30).toUpperCase();
  const prioridadeRaw = limparCampo(body.prioridade, 30).toUpperCase();
  const dataPreferida = limparCampo(body.data, 20);
  const periodoPreferido = limparCampo(body.periodo, 40);
  const prazoLegal = limparCampo(body.prazo_legal, 20);
  const privacidade = body.privacidade === true || body.privacidade === "on";

  if (!tema || !nome) {
    return NextResponse.json(
      { ok: false, erro: "Verifique os campos assinalados antes de enviar o pedido." },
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
      { ok: false, erro: "Indique um endereço de correio electrónico válido." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!privacidade) {
    return NextResponse.json(
      { ok: false, erro: "Confirme a leitura da Política de Privacidade antes de enviar o pedido." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const modalidade: ConsultaModalidade =
    atendimentoRaw === "PRESENCIAL" ? "PRESENCIAL" : "VIDEO";
  const prioridade: ConsultaPrioridade =
    prioridadeRaw === "URGENTE" ? "URGENTE" : "NORMAL";

  const { pedido, mensagem } = criarPedidoConsulta({
    nome,
    email,
    telefone,
    modalidade,
    prioridade,
    dataPreferida,
    periodoPreferido,
    prazoLegal,
  });

  const modalidadeLabel = modalidade === "VIDEO" ? "Vídeo" : "Presencial";
  const prioridadeLabel = prioridade === "URGENTE" ? "Urgente" : "Normal";
  const submetidoEm = formatarDataHoraPt(new Date(), PAGAMENTOS_CONFIG.fuso_horario);
  const dataPreferidaFmt = dataPreferida ? formatarDataPt(dataPreferida) : "";
  const prazoLegalFmt = prazoLegal ? formatarDataPt(prazoLegal) : "";

  const emailMsg = construirEmailPedidoRecebido({
    referencia: pedido.referencia,
    codigoOpcao: pedido.codigoOpcao,
    modalidadeLabel,
    prioridadeLabel,
    temPrazoLegal: pedido.temPrazoLegal,
    alertaUrgencia: pedido.alertaUrgencia,
    nome,
    email,
    telefone,
    tema,
    dataPreferida: dataPreferidaFmt,
    periodoPreferido,
    prazoLegal: prazoLegalFmt,
    submetidoEm,
  });

  const destinatarios = obterDestinatarios();
  const envio = await enviarEmailEscritorio({
    to: destinatarios,
    replyTo: email || undefined,
    subject: emailMsg.subject,
    text: emailMsg.text,
    html: emailMsg.html,
    origin: request.headers.get("origin") || process.env.APP_URL || undefined,
    contextoLog: "consultas/pedido",
    formSubmitPayload: {
      Referencia: pedido.referencia,
      Modalidade: modalidadeLabel,
      Prioridade: prioridadeLabel,
      Prazo_Legal_Assinalado: prazoLegalFmt || "Não indicado",
      Nome: nome,
      Email: email || "Não indicado",
      Telefone: telefone || "Não indicado",
      Tema: tema,
      Data_Preferida: dataPreferidaFmt || "Não indicada",
      Periodo_Preferido: periodoPreferido || "Não indicado",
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

  const resumo = toResumoPublicoPrivado(pedido);

  // REGRA EOAM / Nota Interna (26 Dez 2026):
  // Antes da validação pelo escritório, o servidor NUNCA devolve proposta,
  // honorários ou meios de pagamento. Mostra apenas a referência e o aviso de recepção.
  const response = NextResponse.json(
    {
      ok: true,
      ambiente: PAGAMENTOS_CONFIG.ambiente,
      referencia: pedido.referencia,
      prioridade: pedido.prioridade,
      alertaUrgencia: pedido.alertaUrgencia,
      temPrazoLegal: pedido.temPrazoLegal,
      mensagem,
      pedido: resumo,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  const cookieOptions = {
    httpOnly: true,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
    path: "/",
    maxAge: 60 * 60 * 24,
  };

  response.cookies.set(CONSULTA_COOKIE_NAME, pedido.referencia, cookieOptions);
  response.cookies.set(
    CONSULTA_SESSION_COOKIE_NAME,
    assinarSessaoPedido(resumo),
    cookieOptions
  );

  return response;
}
