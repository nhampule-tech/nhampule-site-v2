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
        <td style="padding:10px 14px;background:${bg};border-bottom:1px solid #ECEAE4;color:#64748B;font-size:12px;line-height:1.5;width:38%;vertical-align:top;">${escapeHtml(item.label)}</td>
        <td style="padding:10px 14px;background:${bg};border-bottom:1px solid #ECEAE4;color:${valColor};font-size:13px;line-height:1.5;font-weight:${valWeight};vertical-align:top;white-space:pre-line;word-break:break-word;">${escapeHtml(item.value)}</td>
      </tr>`;
    })
    .join("");
  return `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="border-collapse:collapse;border-left:1px solid #ECEAE4;border-right:1px solid #ECEAE4;margin-top:0;">${rows}</table>`;
}

export function construirCabecalhoEmailHtml(
  subtitulo: string,
  titulo: string,
  meta?: string
): string {
  const logoUrl = obterLogoEmailUrl();
  return `<tr>
        <td style="background:#172B46;padding:28px 32px;border-bottom:3px solid #B69A62;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td width="72" valign="middle" style="padding-right:18px;border-right:1px solid rgba(182,154,98,0.45);">
                <img src="${escapeHtml(logoUrl)}" alt="NHAMPULE" width="54" height="57" style="display:block;width:54px;height:auto;border:0;outline:none;" />
              </td>
              <td valign="middle" style="padding-left:18px;">
                <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:2.2px;text-transform:uppercase;color:#D6C29B;">${escapeHtml(subtitulo)}</p>
                <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;color:#FFFFFF;font-weight:600;letter-spacing:-0.01em;">${escapeHtml(titulo)}</h1>
                ${
                  meta
                    ? `<p style="margin:6px 0 0;font-size:12px;line-height:1.4;color:#CBD5E1;">${escapeHtml(meta)}</p>`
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
}): string {
  const botoes: string[] = [];
  const emailLimpo = normalizarReplyTo(params.email);
  if (emailLimpo) {
    const mailto = `mailto:${encodeURIComponent(emailLimpo)}${
      params.assuntoResposta
        ? `?subject=${encodeURIComponent(limparHeader(params.assuntoResposta))}`
        : ""
    }`;
    botoes.push(
      `<a href="${escapeHtml(mailto)}" style="display:inline-block;padding:8px 14px;background:#172B46;color:#FFFFFF;font-size:12px;font-weight:600;text-decoration:none;border-radius:2px;margin-right:8px;">Responder por e-mail</a>`
    );
  }
  const waDigits = normalizarTelefoneWa(params.telefone);
  if (waDigits) {
    botoes.push(
      `<a href="https://wa.me/${escapeHtml(waDigits)}" style="display:inline-block;padding:8px 14px;background:#25D366;color:#FFFFFF;font-size:12px;font-weight:600;text-decoration:none;border-radius:2px;">WhatsApp do cliente</a>`
    );
  }
  if (!params.etiqueta && botoes.length === 0) return "";
  return `<tr>
        <td style="padding:14px 32px;background:#FAF9F6;border-bottom:1px solid #ECEAE4;">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
            <tr>
              <td valign="middle" style="font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#64748B;">
                ${params.etiqueta ? escapeHtml(params.etiqueta) : ""}
              </td>
              <td align="right" valign="middle" style="white-space:nowrap;">
                ${botoes.join("")}
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
}

export function construirRodapeEmailHtml(): string {
  const siteUrl = obterSiteUrlPublica();
  return `<tr>
        <td style="padding:22px 32px;background:#172B46;border-top:2px solid #B69A62;color:#CBD5E1;font-size:12px;line-height:1.7;">
          <p style="margin:0;color:#FFFFFF;font-size:13px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">NHAMPULE</p>
          <p style="margin:2px 0 10px;font-size:11px;color:#D6C29B;">Escritório de Advocacia e Solicitadoria Jurídica · Maputo, Moçambique<br />Ordem dos Advogados de Moçambique · Carteira Profissional n.º 1468</p>
          <p style="margin:0;font-size:12px;color:#E2E8F0;">
            <a href="mailto:geral@nhampule.com" style="color:#FFFFFF;text-decoration:underline;">geral@nhampule.com</a>
            <span style="color:#B69A62;padding:0 6px;">·</span>
            <a href="mailto:consultas@nhampule.com" style="color:#FFFFFF;text-decoration:underline;">consultas@nhampule.com</a>
            <span style="color:#B69A62;padding:0 6px;">·</span>
            <a href="https://wa.me/258844486666" style="color:#FFFFFF;text-decoration:underline;">WhatsApp +258 84 448 6666</a>
          </p>
          <p style="margin:8px 0 0;font-size:11px;">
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
  </head>
  <body style="margin:0;padding:0;background:#F4F3EF;font-family:Arial,Helvetica,sans-serif;color:#172B46;-webkit-font-smoothing:antialiased;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(params.preheader)}</div>
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#F4F3EF;padding:28px 14px;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E1D9;border-collapse:collapse;">
            ${construirCabecalhoEmailHtml(params.subtitulo, params.titulo, params.meta)}
            ${params.barraAcoesHtml ?? ""}
            <tr>
              <td style="padding:28px 32px;">
                ${params.conteudoHtml}
              </td>
            </tr>
            ${construirRodapeEmailHtml()}
          </table>
          <p style="max-width:620px;margin:14px auto 0;font-size:11px;line-height:1.5;color:#64748B;text-align:center;">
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
    .filter((item) => EMAIL_RE.test(item));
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
