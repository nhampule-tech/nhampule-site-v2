import crypto from "crypto";
import { NextResponse } from "next/server";
import { PAGAMENTOS_CONFIG } from "@/lib/consultas/pagamentos-regras";
import {
  EMAIL_RE,
  construirBarraAcoesEmailHtml,
  construirDocumentoEmailHtml,
  construirSecaoTituloHtml,
  construirTabelaDadosHtml,
  enviarEmailEscritorio,
  escapeHtml,
  limparCampo,
  obterDestinatariosContacto,
  verificarOrigemPermitida,
} from "@/lib/consultas/email.server";
import { formatarDataHoraPt, formatarDataPt } from "@/lib/format-date";

const DEFAULT_CONTACTO_GERAL = "geral@nhampule.com";

const TITULOS: Record<string, string> = {
  diligencia: "Pedido de diligência — NHAMPULE",
  institucional: "Pedido institucional — NHAMPULE",
  assistencia: "Pedido de assistência jurídica — NHAMPULE",
  contacto: "Mensagem de contacto — NHAMPULE",
};

const CAMPOS_LABELS: Array<{ key: string; label: string; maxLen: number }> = [
  { key: "nome", label: "Nome", maxLen: 140 },
  { key: "fullName", label: "Nome completo", maxLen: 140 },
  { key: "entidade", label: "Entidade", maxLen: 180 },
  { key: "departamento", label: "Departamento / Área", maxLen: 140 },
  { key: "funcao", label: "Função", maxLen: 120 },
  { key: "clientType", label: "Tipo de cliente", maxLen: 100 },
  { key: "email", label: "Correio electrónico", maxLen: 180 },
  { key: "telefone", label: "Telefone / WhatsApp", maxLen: 60 },
  { key: "phone", label: "Telefone / WhatsApp", maxLen: 60 },
  { key: "localidade", label: "Localidade", maxLen: 120 },
  { key: "area", label: "Área jurídica", maxLen: 120 },
  { key: "triageCategory", label: "Categoria de triagem", maxLen: 120 },
  { key: "urgency", label: "Grau de urgência", maxLen: 120 },
  { key: "attendance", label: "Preferência de atendimento", maxLen: 80 },
  { key: "fase", label: "Fase do procedimento", maxLen: 140 },
  { key: "prazo_legal", label: "Prazo indicado pelo requerente", maxLen: 20 },
  { key: "tipo", label: "Tipo de acompanhamento", maxLen: 140 },
  { key: "assunto", label: "Assunto", maxLen: 200 },
  { key: "diligencia", label: "Diligência pretendida", maxLen: 2000 },
  { key: "resultado", label: "Resultado pretendido", maxLen: 2000 },
  { key: "description", label: "Descrição breve", maxLen: 2000 },
  { key: "mensagem", label: "Mensagem breve", maxLen: 2000 },
];

export async function POST(request: Request) {
  if (!verificarOrigemPermitida(request)) {
    return NextResponse.json(
      { ok: false, erro: "Origem do pedido não autorizada." },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, erro: "Dados inválidos. Verifique os campos preenchidos." },
      { status: 400 }
    );
  }

  const kindRaw = limparCampo(body.kind, 40).toLowerCase();
  const kind = kindRaw in TITULOS ? kindRaw : "contacto";
  const nome = limparCampo(body.nome || body.fullName, 140);
  const email = limparCampo(body.email, 180);
  const telefone = limparCampo(body.telefone || body.phone, 60);
  const privacidade =
    body.privacidade === true ||
    body.privacidade === "on" ||
    body.privacyConsent === true ||
    body.privacyConsent === "on";

  if (!nome) {
    return NextResponse.json(
      { ok: false, erro: "Indique o seu nome antes de enviar o pedido." },
      { status: 400 }
    );
  }

  if (!email && !telefone) {
    return NextResponse.json(
      {
        ok: false,
        erro: "Indique um telefone ou um endereço de correio electrónico para podermos responder.",
      },
      { status: 400 }
    );
  }

  if (email && !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, erro: "Indique um endereço de correio electrónico válido." },
      { status: 400 }
    );
  }

  if (!privacidade) {
    return NextResponse.json(
      {
        ok: false,
        erro: "Leia a Política de Privacidade e assinale a caixa para prosseguir.",
      },
      { status: 400 }
    );
  }

  const referencia =
    kind === "diligencia"
      ? `NH-D-${new Date().getFullYear()}-${crypto.randomInt(100000, 999999)}`
      : "";

  const linhas = [
    ...(referencia ? [{ label: "Referência", value: referencia }] : []),
    ...CAMPOS_LABELS.map(({ key, label, maxLen }) => {
      const rawValue = limparCampo(body[key], maxLen);
      return {
        label,
        value: /^\d{4}-\d{2}-\d{2}$/.test(rawValue) ? formatarDataPt(rawValue) : rawValue,
      };
    }).filter((item) => Boolean(item.value)),
  ];

  const submetidoEm = formatarDataHoraPt(new Date(), PAGAMENTOS_CONFIG.fuso_horario);

  const subject = referencia
    ? `${TITULOS[kind]} — ${referencia} — ${nome}`
    : `${TITULOS[kind]} — ${nome}`;
  const text = [
    TITULOS[kind],
    `Data/hora do envio: ${submetidoEm} (hora de Maputo)`,
    "",
    ...linhas.map((item) => `${item.label}: ${item.value}`),
  ].join("\n");

  const html = construirDocumentoEmailHtml({
    preheader: `${TITULOS[kind]} de ${nome} — recebido em ${submetidoEm} (hora de Maputo).`,
    subtitulo: "NHAMPULE · Formulário do Website",
    titulo: TITULOS[kind],
    meta: `Recebido em ${submetidoEm} (hora de Maputo)`,
    barraAcoesHtml: construirBarraAcoesEmailHtml({
      email,
      telefone,
      assuntoResposta: `Re: ${subject}`,
      etiqueta: `Origem: ${kind.toUpperCase()}`,
    }),
    conteudoHtml: `
      <p style="margin:0 0 18px;font-size:14px;line-height:1.65;color:#334155;">
        Foi submetido um novo pedido através do website oficial por <strong>${escapeHtml(nome)}</strong>.
      </p>
      ${construirSecaoTituloHtml("Detalhes submetidos", true)}
      ${construirTabelaDadosHtml(linhas)}
      <div style="margin-top:22px;padding:12px 16px;background:#FAF9F6;border-left:3px solid #B69A62;font-size:12px;line-height:1.6;color:#475569;">
        Verifique os dados de contacto antes de responder. Se o cliente anexou ou indicou assunto urgente, dê prioridade à confirmação de recepção.
      </div>
    `,
  });

  const formSubmitPayload: Record<string, string> = {};
  for (const item of linhas) {
    formSubmitPayload[item.label.replace(/\s+/g, "_")] = item.value;
  }

  const destinatarios = obterDestinatariosContacto();
  const envio = await enviarEmailEscritorio({
    to: destinatarios,
    replyTo: email || undefined,
    subject,
    text,
    html,
    origin: request.headers.get("origin") || process.env.APP_URL || undefined,
    formSubmitPayload,
    contextoLog: "api/contacto",
  });

  if (!envio.ok) {
    return NextResponse.json(
      {
        ok: false,
        codigo: envio.tentativas[0] || "email_send_failed",
        erro: `Não foi possível confirmar o envio. Os dados preenchidos foram mantidos para que possa tentar novamente ou contactar directamente o escritório:\n\n${DEFAULT_CONTACTO_GERAL} · +258 84 448 6666`,
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      canal: envio.canal,
      destino: DEFAULT_CONTACTO_GERAL,
      ...(referencia ? { referencia } : {}),
      mensagem:
        kind === "diligencia" && referencia
          ? `Recebemos o seu pedido de diligência com a referência ${referencia}.`
          : "Recebemos a sua mensagem. Entraremos em contacto consigo pelo meio indicado. O envio desta mensagem não confirma uma consulta nem suspende prazos.",
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
