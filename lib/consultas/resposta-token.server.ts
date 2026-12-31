import crypto from "crypto";
import { obterSiteUrlPublica } from "@/lib/consultas/email.server";

export type DadosTokenResposta = {
  referencia: string;
  nome: string;
  email: string;
  telefone: string;
  modalidade: string;
  prioridade: string;
  dataPreferida: string;
  prazoLegal: string;
};

type TokenPayload = {
  scope: "resposta_interna";
  r: string;
  n: string;
  e: string;
  t: string;
  m: string;
  p: string;
  d: string;
  pl: string;
  exp: number;
};

const globalRef = globalThis as typeof globalThis & {
  __nhampuleSessionSecret?: string;
};

function getSecret(): string {
  const fromEnv = process.env.CONSULTA_SESSION_SECRET?.trim();
  if (fromEnv) return fromEnv;
  if (!globalRef.__nhampuleSessionSecret) {
    globalRef.__nhampuleSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalRef.__nhampuleSessionSecret;
}

function compararSeguros(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function criarTokenResposta(dados: DadosTokenResposta, validadeDias = 30): string {
  const payloadObj: TokenPayload = {
    scope: "resposta_interna",
    r: dados.referencia.slice(0, 60),
    n: dados.nome.slice(0, 140),
    e: dados.email.slice(0, 180),
    t: dados.telefone.slice(0, 60),
    m: dados.modalidade.slice(0, 40),
    p: dados.prioridade.slice(0, 30),
    d: dados.dataPreferida.slice(0, 60),
    pl: dados.prazoLegal.slice(0, 60),
    exp: Math.floor(Date.now() / 1000) + validadeDias * 24 * 60 * 60,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function validarTokenResposta(
  token: string
): { valido: true; dados: DadosTokenResposta } | { valido: false; motivo: "invalido" | "expirado" } {
  if (!token || !token.includes(".")) {
    return { valido: false, motivo: "invalido" };
  }
  const [payload, sig] = token.split(".");
  if (!payload || !sig) {
    return { valido: false, motivo: "invalido" };
  }
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  if (!compararSeguros(sig, expected)) {
    return { valido: false, motivo: "invalido" };
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenPayload;
    if (parsed.scope !== "resposta_interna") {
      return { valido: false, motivo: "invalido" };
    }
    if (typeof parsed.exp !== "number" || Math.floor(Date.now() / 1000) > parsed.exp) {
      return { valido: false, motivo: "expirado" };
    }
    return {
      valido: true,
      dados: {
        referencia: String(parsed.r || ""),
        nome: String(parsed.n || ""),
        email: String(parsed.e || ""),
        telefone: String(parsed.t || ""),
        modalidade: String(parsed.m || ""),
        prioridade: String(parsed.p || ""),
        dataPreferida: String(parsed.d || ""),
        prazoLegal: String(parsed.pl || ""),
      },
    };
  } catch {
    return { valido: false, motivo: "invalido" };
  }
}

export function gerarUrlRespostaInterna(dados: DadosTokenResposta): string {
  const token = criarTokenResposta(dados);
  return `${obterSiteUrlPublica()}/area-reservada/respostas?t=${encodeURIComponent(token)}`;
}
