import nodemailer from "nodemailer";

export const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const DEFAULT_CONTACTO_PUBLICO = "consultas@nhampule.com";
export const DEFAULT_CONTACTO_GERAL = "geral@nhampule.com";
export const DEFAULT_FROM_EMAIL = "NHAMPULE Consultas <consultas@nhampule.com>";
export const DEFAULT_DESTINATARIOS_CONSULTAS = ["consultas@nhampule.com"];
export const DEFAULT_DESTINATARIOS_GERAL = ["geral@nhampule.com"];
export const DEFAULT_SITE_URL = "https://nhampule.com";

export function obterSiteUrlPublica(): string {
  const candidatos = [
    limparEnv(process.env.NEXT_PUBLIC_SITE_URL),
    limparEnv(process.env.APP_URL),
    DEFAULT_SITE_URL,
  ];
  for (const url of candidatos) {
    if (!url) continue;
    try {
      const parsed = new URL(url);
      if (
        parsed.protocol === "https:" &&
        !parsed.hostname.includes("localhost") &&
        !parsed.hostname.includes("127.0.0.1")
      ) {
        return parsed.origin;
      }
    } catch {
      continue;
    }
  }
  return DEFAULT_SITE_URL;
}

export function obterLogoEmailUrl(): string {
  return `${obterSiteUrlPublica()}/nhampule-logo-white.png`;
}

function normalizarTelefoneWa(telefone?: string): string {
  const digits = (telefone ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("258") && digits.length >= 11) return digits;
  if (digits.length === 9 && (digits.startsWith("8") || digits.startsWith("2"))) {
    return `258${digits}`;
  }
  return digits.length >= 9 ? digits : "";
}

export function construirSecaoTituloHtml(titulo: string, primeira = false): string {
  return `<h2 style="margin:${primeira ? "4px" : "26px"} 0 0;padding:0 0 8px;border-bottom:1px solid #E5E1D9;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#9C814C;">${escapeHtml(titulo)}</h2>`;
}

export function construirTabelaDadosHtml(
  linhas: Array<{ label: string; value: string; destaque?: boolean }>
): string {
  const rows = linhas
    .map((item, idx) => {
      const bg = idx % 2 === 1 ? "#FAF9F6" : "#FFFFFF";
      const valColor = item.destaque ? "#172B46" : "#1E293B";
      const valWeight = item.destaque ? "700" : "600";
      return `<tr>
        <td class="email-kv-label" style="padding:10px 12px;background:${bg};border-bottom:1px solid #ECEAE4;color:#64748B;font-size:12px;line-height:1.5;width:40%;vertical-align:top;word-break:break-word;">${escapeHtml(item.label)}</td>
        <td class="email-kv-value" style="padding:10px 12px;background:${bg};border-bottom:1px solid #ECEAE4;color:${valColor};font-size:13px;line-height:1.5;font-weight:${valWeight};vertical-align:top;white-space:pre-line;word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(item.value)}</td>
      </tr>`;
    })
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;table-layout:fixed;border-collapse:collapse;border-left:1px solid #ECEAE4;border-right:1px solid #ECEAE4;margin-top:0;">${rows}</table>`;
}

export function construirCabecalhoEmailHtml(
  subtitulo: string,
  titulo: string,
  meta?: string
): string {
  const logoUrl = obterLogoEmailUrl();
  return `<tr>
        <td class="email-pad-header" style="background:#172B46;padding:24px 26px;border-bottom:3px solid #B69A62;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;">
            <tr>
              <td width="58" valign="middle" style="padding-right:14px;border-right:1px solid rgba(182,154,98,0.45);">
                <img src="${escapeHtml(logoUrl)}" alt="NHAMPULE" width="46" height="49" style="display:block;width:46px;height:auto;border:0;outline:none;" />
              </td>
              <td valign="middle" style="padding-left:14px;">
                <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:#D6C29B;word-break:break-word;">${escapeHtml(subtitulo)}</p>
                <h1 class="email-title" style="margin:6px 0 0;font-size:18px;line-height:1.3;color:#FFFFFF;font-weight:600;letter-spacing:-0.01em;word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(titulo)}</h1>
                ${
                  meta
                    ? `<p style="margin:6px 0 0;font-size:12px;line-height:1.45;color:#CBD5E1;word-break:break-word;">${escapeHtml(meta)}</p>`
                    : ""
                }
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
}

export function construirBarraAcoesEmailHtml(params: {
  email?: string;
  telefone?: string;
  assuntoResposta?: string;
  etiqueta?: string;
  respostaUrl?: string;
}): string {
  const emailLimpo = normalizarReplyTo(params.email);
  const waDigits = normalizarTelefoneWa(params.telefone);
  const linhasBotoes: string[] = [];

  if (params.respostaUrl || emailLimpo) {
    const mailtoFallback = emailLimpo
      ? `mailto:${encodeURIComponent(emailLimpo)}${
          params.assuntoResposta
            ? `?subject=${encodeURIComponent(limparHeader(params.assuntoResposta))}`
            : ""
        }`
      : "";
    const hrefResposta = params.respostaUrl || mailtoFallback;
    linhasBotoes.push(
      `<tr><td style="padding:0 0 8px;"><a href="${escapeHtml(hrefResposta)}"${
        params.respostaUrl ? ' target="_blank" rel="noopener noreferrer"' : ""
      } style="display:block;width:100%;box-sizing:border-box;padding:11px 16px;background:#172B46;color:#FFFFFF;font-size:13px;font-weight:600;text-align:center;text-decoration:none;border-radius:3px;">Responder por e-mail</a></td></tr>`
    );
  }
  if (waDigits) {
    linhasBotoes.push(
      `<tr><td style="padding:0 0 ${emailLimpo ? "10px" : "0"};"><a href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener noreferrer" style="display:block;width:100%;box-sizing:border-box;padding:11px 16px;background:#1D9E4E;color:#FFFFFF;font-size:13px;font-weight:600;text-align:center;text-decoration:none;border-radius:3px;">Responder por WhatsApp</a></td></tr>`
    );
  }
  if (!params.etiqueta && linhasBotoes.length === 0 && !emailLimpo) return "";

  const blocoCopiarEmail = emailLimpo
    ? `<div style="padding:9px 12px;background:#FFFFFF;border:1px solid #E5E1D9;font-size:12px;line-height:1.5;color:#475569;word-break:break-all;overflow-wrap:anywhere;">
        <span style="display:block;font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#64748B;margin-bottom:2px;">E-mail do requerente (toque e segure para copiar)</span>
        <span style="color:#172B46;font-weight:700;user-select:all;-webkit-user-select:all;">${escapeHtml(emailLimpo)}</span>
      </div>`
    : "";

  return `<tr>
        <td class="email-pad-bar" style="padding:16px 26px;background:#FAF9F6;border-bottom:1px solid #ECEAE4;">
          ${
            params.etiqueta
              ? `<p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#64748B;">${escapeHtml(params.etiqueta)}</p>`
              : ""
          }
          ${
            linhasBotoes.length > 0
              ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;">${linhasBotoes.join("")}</table>`
              : ""
          }
          ${blocoCopiarEmail}
        </td>
      </tr>`;
}

export function construirRodapeEmailHtml(): string {
  const siteUrl = obterSiteUrlPublica();
  return `<tr>
        <td class="email-pad-footer" style="padding:20px 26px;background:#172B46;border-top:2px solid #B69A62;color:#CBD5E1;font-size:12px;line-height:1.7;word-break:break-word;overflow-wrap:anywhere;">
          <p style="margin:0;color:#FFFFFF;font-size:13px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">NHAMPULE</p>
          <p style="margin:3px 0 10px;font-size:11px;line-height:1.6;color:#D6C29B;">Escritório de Advocacia e Solicitadoria Jurídica<br />Maputo, Moçambique · OAM n.º 1468</p>
          <p style="margin:0;font-size:12px;line-height:1.8;color:#E2E8F0;">
            <a href="mailto:geral@nhampule.com" style="color:#FFFFFF;text-decoration:underline;display:inline-block;">geral@nhampule.com</a><br />
            <a href="mailto:consultas@nhampule.com" style="color:#FFFFFF;text-decoration:underline;display:inline-block;">consultas@nhampule.com</a><br />
            <a href="https://wa.me/258844486666" style="color:#FFFFFF;text-decoration:underline;display:inline-block;">WhatsApp +258 84 448 6666</a>
          </p>
          <p style="margin:10px 0 0;font-size:11px;">
            <a href="${escapeHtml(siteUrl)}" style="color:#D6C29B;text-decoration:none;">${escapeHtml(siteUrl.replace(/^https?:\/\//, ""))}</a>
          </p>
        </td>
      </tr>`;
}

export function construirDocumentoEmailHtml(params: {
  preheader: string;
  subtitulo: string;
  titulo: string;
  meta?: string;
  barraAcoesHtml?: string;
  conteudoHtml: string;
}): string {
  return `<!doctype html>
<html lang="pt">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>${escapeHtml(params.titulo)}</title>
    <style>
      @media only screen and (max-width: 560px) {
        .email-outer { padding: 10px 6px !important; }
        .email-pad-header { padding: 18px 16px !important; }
        .email-pad-bar { padding: 14px 16px !important; }
        .email-pad-body { padding: 20px 16px !important; }
        .email-pad-footer { padding: 18px 16px !important; }
        .email-title { font-size: 16px !important; }
        .email-kv-label { width: 42% !important; padding: 9px 10px !important; font-size: 11px !important; }
        .email-kv-value { padding: 9px 10px !important; font-size: 12px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:#F4F3EF;font-family:Arial,Helvetica,sans-serif;color:#172B46;-webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(params.preheader)}</div>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background:#F4F3EF;border-collapse:collapse;">
      <tr>
        <td align="center" class="email-outer" style="padding:20px 10px;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E1D9;border-collapse:collapse;table-layout:fixed;">
            ${construirCabecalhoEmailHtml(params.subtitulo, params.titulo, params.meta)}
            ${params.barraAcoesHtml ?? ""}
            <tr>
              <td class="email-pad-body" style="padding:24px 26px;word-break:break-word;overflow-wrap:anywhere;">
                ${params.conteudoHtml}
              </td>
            </tr>
            ${construirRodapeEmailHtml()}
          </table>
          <p style="width:100%;max-width:600px;margin:12px auto 0;padding:0 6px;box-sizing:border-box;font-size:11px;line-height:1.5;color:#64748B;text-align:center;">
            Notificação automática gerada pelo website oficial NHAMPULE. Não partilhe dados confidenciais fora dos canais acordados.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function limparEnv(valor: string | undefined): string {
  return (valor ?? "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .trim()
    .replace(/^["'“”‘’]+|["'“”‘’]+$/g, "")
    .trim();
}

export function limparHeader(valor: string): string {
  return valor.replace(/[\r\n]+/g, " ").trim();
}

export function limparCampo(valor: unknown, maxLen: number): string {
  return String(valor ?? "").trim().slice(0, maxLen);
}

export function escapeHtml(valor: string): string {
  return valor
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseEmailList(rawValue: string | undefined, fallback: string[]): string[] {
  const raw = limparEnv(rawValue);
  if (!raw) return fallback;
  const parsed = raw
    .replace(/\\[rn]/g, " ")
    .split(/[,;\s]+/)
    .map((item) =>
      item
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/^mailto:/i, "")
        .replace(/^["'“”‘’<\[(]+|["'“”‘’>\])\.]+$/g, "")
        .trim()
        .toLowerCase()
    )
    .filter((item) => EMAIL_RE.test(item) && item.endsWith("@nhampule.com"));
  return parsed.length > 0 ? Array.from(new Set(parsed)) : fallback;
}

export function obterDestinatarios(
  rawOverride?: string,
  fallback: string[] = DEFAULT_DESTINATARIOS_CONSULTAS
): string[] {
  return parseEmailList(
    arguments.length > 0 ? rawOverride : process.env.CONSULTAS_TO_EMAIL,
    fallback
  );
}

export function obterDestinatariosContacto(): string[] {
  return parseEmailList(process.env.CONTACTO_TO_EMAIL, DEFAULT_DESTINATARIOS_GERAL);
}

export function obterReferenciaBase(referencia: string): string {
  return referencia.trim().toUpperCase().replace(/-(VN|VU|PN|PU)-(P1|S2)$/i, "");
}

export function verificarOrigemPermitida(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();
  if (!host) return true;
  try {
    return new URL(origin).host.toLowerCase() === host;
  } catch {
    return false;
  }
}

export type CanalEmail = "resend" | "smtp" | "formsubmit";

export interface EnvioEmailParams {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  origin?: string;
  formSubmitPayload: Record<string, string>;
  contextoLog: string;
}

export interface EnvioEmailResultado {
  ok: boolean;
  canal: CanalEmail | null;
  semProvedor: boolean;
  tentativas: string[];
}

function normalizarReplyTo(replyTo?: string): string | undefined {
  if (!replyTo) return undefined;
  const limpo = limparHeader(replyTo);
  return EMAIL_RE.test(limpo) ? limpo : undefined;
}

async function enviarViaResend(params: {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  contextoLog: string;
}): Promise<{ ok: boolean; detail?: string }> {
  const apiKey = limparEnv(process.env.RESEND_API_KEY);
  if (!apiKey) return { ok: false, detail: "resend_no_api_key" };

  const from = limparHeader(
    limparEnv(process.env.CONSULTAS_FROM_EMAIL) || DEFAULT_FROM_EMAIL
  );
  const subject = limparHeader(params.subject);
  const replyTo = normalizarReplyTo(params.replyTo);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      signal: controller.signal,
      body: JSON.stringify({
        from,
        to: params.to,
        ...(replyTo ? { reply_to: replyTo } : {}),
        subject,
        text: params.text,
        html: params.html,
      }),
    });

    const bodyText = await res.text().catch(() => "");
    if (!res.ok) {
      console.error(`[${params.contextoLog}] Resend falhou:`, {
        status: res.status,
        from,
        to: JSON.stringify(params.to),
        body: bodyText.slice(0, 600),
      });
      let detail = `resend_http_${res.status}`;
      const lower = bodyText.toLowerCase();
      if (res.status === 403 && lower.includes("not verified")) {
        detail = "resend_domain_not_verified";
      } else if (res.status === 403 && lower.includes("testing emails")) {
        detail = "resend_testing_mode_only";
      } else if (res.status === 401) {
        detail = "resend_invalid_api_key";
      }
      return { ok: false, detail };
    }

    console.info(`[${params.contextoLog}] Resend OK:`, bodyText.slice(0, 200));
    return { ok: true };
  } catch (err) {
    console.error(`[${params.contextoLog}] Erro de rede no Resend:`, err);
    return { ok: false, detail: "resend_network_error" };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function enviarViaSmtp(params: {
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  contextoLog: string;
}): Promise<{ ok: boolean; detail?: string }> {
  const host = limparEnv(process.env.SMTP_HOST);
  const user = limparEnv(process.env.SMTP_USER);
  const pass = limparEnv(process.env.SMTP_PASS);
  if (!host || !user || !pass) return { ok: false, detail: "smtp_not_configured" };

  const port = Number(limparEnv(process.env.SMTP_PORT) || "465");
  const secure = process.env.SMTP_SECURE
    ? limparEnv(process.env.SMTP_SECURE).toLowerCase() === "true"
    : port === 465;
  // Usa SMTP_FROM_EMAIL ou SMTP_USER para nao reutilizar remetente do Resend no SMTP
  const from = limparHeader(limparEnv(process.env.SMTP_FROM_EMAIL) || user);
  const subject = limparHeader(params.subject);
  const replyTo = normalizarReplyTo(params.replyTo);

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
    const info = await transporter.sendMail({
      from,
      to: params.to.join(", "),
      ...(replyTo ? { replyTo } : {}),
      subject,
      text: params.text,
      html: params.html,
    });
    console.info(`[${params.contextoLog}] SMTP OK:`, info.messageId);
    return { ok: true };
  } catch (err) {
    console.error(`[${params.contextoLog}] SMTP falhou:`, err);
    return { ok: false, detail: "smtp_send_error" };
  }
}

async function enviarViaFormSubmit(params: {
  to: string[];
  replyTo?: string;
  subject: string;
  origin?: string;
  payload: Record<string, string>;
  contextoLog: string;
}): Promise<{ ok: boolean; detail?: string }> {
  if (limparEnv(process.env.ALLOW_FORMSUBMIT_FALLBACK).toLowerCase() === "false") {
    return { ok: false, detail: "formsubmit_disabled" };
  }

  const [primary, ...ccList] = params.to;
  if (!primary) return { ok: false, detail: "formsubmit_no_recipient" };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 12000);
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    const originLimpo = limparEnv(params.origin);
    if (originLimpo) {
      headers.Origin = originLimpo;
      headers.Referer = `${originLimpo.replace(/\/$/, "")}/marcar-consulta`;
    }

    const replyTo = normalizarReplyTo(params.replyTo);
    const res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(primary)}`,
      {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          ...params.payload,
          _subject: limparHeader(params.subject),
          ...(replyTo ? { _replyto: replyTo } : {}),
          ...(ccList.length > 0 ? { _cc: ccList.join(",") } : {}),
          _template: "table",
          _captcha: "false",
        }),
      }
    );

    const result = (await res.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: string;
    };
    const msg = String(result?.message ?? "").toLowerCase();
    const ok =
      res.ok &&
      (result?.success === true || result?.success === "true") &&
      !msg.includes("activat") &&
      !msg.includes("confirm");

    if (!ok) {
      console.error(`[${params.contextoLog}] FormSubmit falhou:`, {
        status: res.status,
        result,
      });
      return { ok: false, detail: "formsubmit_rejected" };
    }

    console.info(`[${params.contextoLog}] FormSubmit OK`);
    return { ok: true };
  } catch (err) {
    console.error(`[${params.contextoLog}] Erro de rede no FormSubmit:`, err);
    return { ok: false, detail: "formsubmit_network_error" };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function enviarEmailEscritorio(
  params: EnvioEmailParams
): Promise<EnvioEmailResultado> {
  const hasResend = Boolean(limparEnv(process.env.RESEND_API_KEY));
  const hasSmtp = Boolean(
    limparEnv(process.env.SMTP_HOST) &&
      limparEnv(process.env.SMTP_USER) &&
      limparEnv(process.env.SMTP_PASS)
  );
  const tentativas: string[] = [];

  if (hasResend) {
    const r = await enviarViaResend({
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
      contextoLog: params.contextoLog,
    });
    if (r.ok) {
      return { ok: true, canal: "resend", semProvedor: false, tentativas };
    }
    if (r.detail) tentativas.push(r.detail);
  } else {
    tentativas.push("resend_not_configured");
  }

  if (hasSmtp) {
    const r = await enviarViaSmtp({
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
      contextoLog: params.contextoLog,
    });
    if (r.ok) {
      return { ok: true, canal: "smtp", semProvedor: false, tentativas };
    }
    if (r.detail) tentativas.push(r.detail);
  }

  const r = await enviarViaFormSubmit({
    to: params.to,
    replyTo: params.replyTo,
    subject: params.subject,
    origin: params.origin,
    payload: params.formSubmitPayload,
    contextoLog: params.contextoLog,
  });
  if (r.ok) {
    return { ok: true, canal: "formsubmit", semProvedor: !hasResend && !hasSmtp, tentativas };
  }
  if (r.detail) tentativas.push(r.detail);

  console.error(`[${params.contextoLog}] Falha total no envio de email:`, tentativas);

  return {
    ok: false,
    canal: null,
    semProvedor: !hasResend && !hasSmtp,
    tentativas,
  };
}

export interface RespostaInstitucionalParams {
  fromEmail: string;
  fromName: string;
  toEmail: string;
  bccEmail?: string;
  subject: string;
  text: string;
  html: string;
  referencia: string;
}

export interface RespostaInstitucionalResultado {
  ok: boolean;
  canal: "resend" | "smtp" | null;
  messageId?: string;
  copiaArquivada: boolean;
  erro?: string;
  detalhe?: string;
}

export function construirEmailRespostaClienteHtml(params: {
  remetenteEmail: string;
  remetenteNome: string;
  tipoAssinatura: "institucional" | "pessoal";
  referencia?: string;
  assunto: string;
  corpoTexto: string;
}): string {
  const logoUrl = obterLogoEmailUrl();
  const siteUrl = obterSiteUrlPublica();
  const paragrafos = params.corpoTexto
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((bloco) => bloco.trim())
    .filter(Boolean);

  const corpoHtml = paragrafos
    .map((bloco, idx) => {
      const isUltimo = idx === paragrafos.length - 1;
      const isAssinatura =
        bloco.startsWith("Com os melhores cumprimentos,") ||
        (isUltimo && bloco.includes("NHAMPULE — Advocacia"));
      const conteudo = escapeHtml(bloco).replace(/\n/g, "<br />");
      if (isAssinatura) {
        return `<p style="margin:22px 0 0;padding-top:16px;border-top:1px solid #E5E1D9;font-size:14px;line-height:1.65;color:#172B46;">${conteudo}</p>`;
      }
      return `<p style="margin:${idx === 0 ? "0" : "14px"} 0 0;font-size:14px;line-height:1.7;color:#1E293B;text-align:justify;hyphens:none;">${conteudo}</p>`;
    })
    .join("");

  const subtituloTopo =
    params.tipoAssinatura === "pessoal"
      ? "Paulino Nhampule · Advogado"
      : "NHAMPULE · Advocacia & Solicitadoria Jurídica";

  const rodapeIdentidade =
    params.tipoAssinatura === "pessoal"
      ? "Paulino Nhampule | Advogado · OAM n.º 1468<br />NHAMPULE — Advocacia & Solicitadoria Jurídica · Maputo, Moçambique"
      : "NHAMPULE — Advocacia & Solicitadoria Jurídica<br />Maputo, Moçambique";

  return `<!doctype html>
<html lang="pt">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>${escapeHtml(params.assunto)}</title>
  </head>
  <body style="margin:0;padding:0;background:#F4F3EF;font-family:Arial,Helvetica,sans-serif;color:#172B46;-webkit-font-smoothing:antialiased;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background:#F4F3EF;border-collapse:collapse;">
      <tr>
        <td align="center" style="padding:20px 10px;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E1D9;border-collapse:collapse;">
            <tr>
              <td style="background:#172B46;padding:22px 26px;border-bottom:3px solid #B69A62;">
                <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td width="52" valign="middle" style="padding-right:14px;border-right:1px solid rgba(182,154,98,0.45);">
                      <img src="${escapeHtml(logoUrl)}" alt="NHAMPULE" width="40" height="43" style="display:block;width:40px;height:auto;border:0;outline:none;" />
                    </td>
                    <td valign="middle" style="padding-left:14px;">
                      <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#D6C29B;">${escapeHtml(subtituloTopo)}</p>
                      ${
                        params.referencia
                          ? `<p style="margin:5px 0 0;font-size:14px;font-weight:600;color:#FFFFFF;">Ref. ${escapeHtml(params.referencia)}</p>`
                          : ""
                      }
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 26px 26px;word-break:break-word;overflow-wrap:anywhere;">
                ${corpoHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 26px;background:#172B46;border-top:2px solid #B69A62;color:#CBD5E1;font-size:11px;line-height:1.65;">
                <p style="margin:0;color:#D6C29B;">${rodapeIdentidade}</p>
                <p style="margin:6px 0 0;color:#E2E8F0;">
                  <a href="mailto:${escapeHtml(params.remetenteEmail)}" style="color:#FFFFFF;text-decoration:underline;">${escapeHtml(params.remetenteEmail)}</a>
                  &nbsp;·&nbsp;
                  <a href="https://wa.me/258844486666" style="color:#FFFFFF;text-decoration:underline;">+258 84 448 6666</a>
                  &nbsp;·&nbsp;
                  <a href="${escapeHtml(siteUrl)}" style="color:#D6C29B;text-decoration:none;">${escapeHtml(siteUrl.replace(/^https?:\/\//, ""))}</a>
                </p>
              </td>
            </tr>
          </table>
          <p style="width:100%;max-width:600px;margin:10px auto 0;font-size:11px;line-height:1.5;color:#64748B;text-align:center;">
            Esta mensagem é confidencial e destina-se exclusivamente ao destinatário indicado. Se a recebeu por engano, por favor elimine-a e informe o remetente.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Envio autenticado de resposta institucional ao requerente.
 * Usa EXCLUSIVAMENTE Resend API ou SMTP autenticado (nunca FormSubmit).
 */
export async function enviarRespostaInstitucional(
  params: RespostaInstitucionalParams
): Promise<RespostaInstitucionalResultado> {
  const fromEmail = limparHeader(params.fromEmail).toLowerCase();
  const toEmail = limparHeader(params.toEmail).toLowerCase();
  const bccEmail = params.bccEmail
    ? limparHeader(params.bccEmail).toLowerCase()
    : undefined;
  const fromHeader = `${limparHeader(params.fromName)} <${fromEmail}>`;
  const subject = limparHeader(params.subject);

  const apiKey = limparEnv(process.env.RESEND_API_KEY);
  const smtpHost = limparEnv(process.env.SMTP_HOST);
  const smtpUser = limparEnv(process.env.SMTP_USER);
  const smtpPass = limparEnv(process.env.SMTP_PASS);
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

  if (!apiKey && !hasSmtp) {
    return {
      ok: false,
      canal: null,
      copiaArquivada: false,
      detalhe: "no_authenticated_provider",
      erro: "O envio directo ainda não está configurado no servidor (falta RESEND_API_KEY ou credenciais SMTP). Utilize temporariamente as opções de cópia ou abertura no Mail.",
    };
  }

  let ultimoDetalhe = "";

  if (apiKey) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);
    try {
      const payload: Record<string, unknown> = {
        from: fromHeader,
        to: [toEmail],
        reply_to: fromEmail,
        subject,
        text: params.text,
        html: params.html,
      };
      if (bccEmail && EMAIL_RE.test(bccEmail) && bccEmail !== toEmail) {
        payload.bcc = [bccEmail];
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      const rawBody = await res.text().catch(() => "");
      if (res.ok) {
        let messageId: string | undefined;
        try {
          const parsed = JSON.parse(rawBody) as { id?: string };
          messageId = parsed.id;
        } catch {
          messageId = undefined;
        }
        return {
          ok: true,
          canal: "resend",
          messageId,
          copiaArquivada: Boolean(bccEmail && bccEmail !== toEmail),
        };
      }

      console.error("[resposta-institucional] Resend falhou:", {
        status: res.status,
        from: fromEmail,
        referencia: params.referencia,
        body: rawBody.slice(0, 400),
      });
      ultimoDetalhe = `resend_http_${res.status}`;
      const lower = rawBody.toLowerCase();
      if (res.status === 403 && lower.includes("not verified")) {
        ultimoDetalhe = "resend_domain_not_verified";
      } else if (res.status === 401) {
        ultimoDetalhe = "resend_invalid_api_key";
      }
    } catch (err) {
      console.error("[resposta-institucional] Erro de rede no Resend:", err);
      ultimoDetalhe = "resend_network_error";
    } finally {
      clearTimeout(timeoutId);
    }
  }

  if (hasSmtp) {
    const port = Number(limparEnv(process.env.SMTP_PORT) || "465");
    const secure = process.env.SMTP_SECURE
      ? limparEnv(process.env.SMTP_SECURE).toLowerCase() === "true"
      : port === 465;

    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        auth: { user: smtpUser, pass: smtpPass },
      });
      const info = await transporter.sendMail({
        from: fromHeader,
        to: toEmail,
        replyTo: fromEmail,
        ...(bccEmail && EMAIL_RE.test(bccEmail) && bccEmail !== toEmail
          ? { bcc: bccEmail }
          : {}),
        subject,
        text: params.text,
        html: params.html,
      });
      return {
        ok: true,
        canal: "smtp",
        messageId: info.messageId,
        copiaArquivada: Boolean(bccEmail && bccEmail !== toEmail),
      };
    } catch (err) {
      console.error("[resposta-institucional] SMTP falhou:", {
        referencia: params.referencia,
        from: fromEmail,
        err,
      });
      ultimoDetalhe = "smtp_send_error";
    }
  }

  let mensagemErro =
    "Não foi possível enviar a resposta através do servidor autenticado. Verifique a ligação e tente novamente.";
  if (ultimoDetalhe === "resend_domain_not_verified") {
    mensagemErro =
      "O domínio nhampule.com ainda não está verificado no serviço de envio para esta conta remetente.";
  } else if (ultimoDetalhe === "resend_invalid_api_key") {
    mensagemErro =
      "A chave de autenticação do serviço de envio de correio electrónico é inválida.";
  }

  return {
    ok: false,
    canal: null,
    copiaArquivada: false,
    detalhe: ultimoDetalhe,
    erro: mensagemErro,
  };
}
