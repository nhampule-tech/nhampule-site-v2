import crypto from "crypto";
import { cookies } from "next/headers";
import { limparEnv } from "@/lib/consultas/email.server";

export const OFFICE_SESSION_COOKIE_NAME = "nh_office_session";
export const OFFICE_REQUEST_HEADER = "x-requested-with";
export const OFFICE_REQUEST_HEADER_VALUE = "nhampule-office";
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 horas
const MAX_FAILED_ATTEMPTS = 6;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000; // 15 minutos

export interface SessaoEscritorio {
  autenticado: true;
  scope: "escritorio_interno";
  emitidoEm: number;
  exp: number;
  modoConfig: "env" | "inicial";
}

interface TentativasLogin {
  count: number;
  firstAt: number;
}

const globalRef = globalThis as typeof globalThis & {
  __nhampuleSessionSecret?: string;
  __nhampuleOfficePasswordHash?: string;
  __nhampuleOfficeLoginAttempts?: Map<string, TentativasLogin>;
};

function getSessionSecret(): string {
  const fromEnv = limparEnv(process.env.CONSULTA_SESSION_SECRET);
  if (fromEnv) return fromEnv;
  if (!globalRef.__nhampuleSessionSecret) {
    globalRef.__nhampuleSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalRef.__nhampuleSessionSecret;
}

function getEnvPasscode(): string {
  return limparEnv(process.env.CONSULTA_OFFICE_ADMIN_KEY);
}

function getAttemptsMap(): Map<string, TentativasLogin> {
  if (!globalRef.__nhampuleOfficeLoginAttempts) {
    globalRef.__nhampuleOfficeLoginAttempts = new Map<string, TentativasLogin>();
  }
  return globalRef.__nhampuleOfficeLoginAttempts;
}

function clientKeyFromRequest(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || "local";
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export function verificarBloqueioLogin(request: Request): {
  bloqueado: boolean;
  minutosRestantes?: number;
} {
  const key = clientKeyFromRequest(request);
  const map = getAttemptsMap();
  const entry = map.get(key);
  if (!entry) return { bloqueado: false };
  const elapsed = Date.now() - entry.firstAt;
  if (elapsed > LOCKOUT_WINDOW_MS) {
    map.delete(key);
    return { bloqueado: false };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    const mins = Math.max(1, Math.ceil((LOCKOUT_WINDOW_MS - elapsed) / 60000));
    return { bloqueado: true, minutosRestantes: mins };
  }
  return { bloqueado: false };
}

export function registarFalhaLogin(request: Request): void {
  const key = clientKeyFromRequest(request);
  const map = getAttemptsMap();
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now - entry.firstAt > LOCKOUT_WINDOW_MS) {
    map.set(key, { count: 1, firstAt: now });
  } else {
    entry.count += 1;
    map.set(key, entry);
  }
}

export function limparFalhasLogin(request: Request): void {
  const key = clientKeyFromRequest(request);
  getAttemptsMap().delete(key);
}

export function obterEstadoConfiguracaoAcesso(): {
  configurado: boolean;
  requerDefinicaoInicial: boolean;
  origem: "env" | "inicial" | "nenhuma";
} {
  if (getEnvPasscode()) {
    return { configurado: true, requerDefinicaoInicial: false, origem: "env" };
  }
  if (globalRef.__nhampuleOfficePasswordHash) {
    return { configurado: true, requerDefinicaoInicial: false, origem: "inicial" };
  }
  return { configurado: false, requerDefinicaoInicial: true, origem: "nenhuma" };
}

function hashScrypt(password: string, saltHex?: string): string {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function compararDigestsSeguros(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verificarScrypt(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Permite definir uma senha inicial apenas quando CONSULTA_OFFICE_ADMIN_KEY
 * não está configurada e ainda nenhuma senha inicial foi registada.
 */
export function definirSenhaInicialEscritorio(
  novaSenha: string
): { ok: true } | { ok: false; erro: string } {
  if (getEnvPasscode() || globalRef.__nhampuleOfficePasswordHash) {
    return { ok: false, erro: "O acesso do escritório já se encontra configurado." };
  }
  const limpa = novaSenha.trim();
  if (limpa.length < 10) {
    return {
      ok: false,
      erro: "A palavra-passe inicial deve ter pelo menos 10 caracteres.",
    };
  }
  globalRef.__nhampuleOfficePasswordHash = hashScrypt(limpa);
  return { ok: true };
}

export function verificarCredencialEscritorio(
  senha: string
): { valido: boolean; modoConfig: "env" | "inicial" } {
  const limpa = senha.trim();
  if (!limpa) return { valido: false, modoConfig: "env" };

  const envPass = getEnvPasscode();
  if (envPass) {
    return {
      valido: compararDigestsSeguros(limpa, envPass),
      modoConfig: "env",
    };
  }

  const storedHash = globalRef.__nhampuleOfficePasswordHash;
  if (storedHash) {
    return {
      valido: verificarScrypt(limpa, storedHash),
      modoConfig: "inicial",
    };
  }

  return { valido: false, modoConfig: "inicial" };
}

function assinarToken(payload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

export function criarTokenSessaoEscritorio(modoConfig: "env" | "inicial"): string {
  const agora = Math.floor(Date.now() / 1000);
  const sessao: SessaoEscritorio = {
    autenticado: true,
    scope: "escritorio_interno",
    emitidoEm: agora,
    exp: agora + SESSION_TTL_SECONDS,
    modoConfig,
  };
  const payload = Buffer.from(JSON.stringify(sessao), "utf8").toString("base64url");
  const sig = assinarToken(payload);
  return `${payload}.${sig}`;
}

export function validarTokenSessaoEscritorio(token?: string | null): SessaoEscritorio | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = assinarToken(payload);
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as SessaoEscritorio;
    if (!parsed?.autenticado || parsed.scope !== "escritorio_interno") {
      return null;
    }
    if (typeof parsed.exp !== "number" || Math.floor(Date.now() / 1000) > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function obterOpcoesCookieEscritorio(request: Request, limpar = false) {
  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  return {
    httpOnly: true,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
    path: "/",
    maxAge: limpar ? 0 : SESSION_TTL_SECONDS,
  };
}

export function verificarCabecalhoCsrfEscritorio(request: Request): boolean {
  const val = request.headers.get(OFFICE_REQUEST_HEADER);
  return val === OFFICE_REQUEST_HEADER_VALUE;
}

export async function lerSessaoEscritorioAtual(): Promise<SessaoEscritorio | null> {
  const store = await cookies();
  const raw = store.get(OFFICE_SESSION_COOKIE_NAME)?.value;
  return validarTokenSessaoEscritorio(raw);
}

export async function exigirSessaoEscritorioRequest(
  request: Request
): Promise<SessaoEscritorio | null> {
  // Aceita cookie HttpOnly (padrão) ou cabeçalho Authorization Bearer opcional
  const auth = request.headers.get("authorization");
  if (auth && auth.toLowerCase().startsWith("bearer ")) {
    const bearerToken = auth.slice(7).trim();
    const sessaoBearer = validarTokenSessaoEscritorio(bearerToken);
    if (sessaoBearer) return sessaoBearer;
  }

  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${OFFICE_SESSION_COOKIE_NAME}=`));
  if (!match) return null;
  const rawVal = decodeURIComponent(match.slice(OFFICE_SESSION_COOKIE_NAME.length + 1));
  return validarTokenSessaoEscritorio(rawVal);
}
