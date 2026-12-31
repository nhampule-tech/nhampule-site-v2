import crypto from "crypto";
import { formatarDataHoraPt } from "@/lib/format-date";
import type { ContaRemetenteEmail } from "@/lib/consultas/modelos-resposta";

export type RegistoCorrespondencia = {
  id: string;
  idempotencyKey: string;
  fingerprint: string;
  referencia: string;
  remetente: ContaRemetenteEmail;
  destinatario: string;
  modeloId: string;
  modeloTitulo: string;
  assunto: string;
  corpoTexto: string;
  canal: "resend" | "smtp";
  messageId?: string;
  copiaArquivada: boolean;
  enviadoEmIso: string;
  enviadoEmPt: string;
};

const JANELA_DUPLICADO_MS = 24 * 60 * 60 * 1000; // 24 horas
const MAX_REGISTOS = 500;

const globalRef = globalThis as typeof globalThis & {
  __nhampuleCorrespondencia?: RegistoCorrespondencia[];
  __nhampuleEnviosEmCurso?: Set<string>;
};

function getLista(): RegistoCorrespondencia[] {
  if (!globalRef.__nhampuleCorrespondencia) {
    globalRef.__nhampuleCorrespondencia = [];
  }
  return globalRef.__nhampuleCorrespondencia;
}

function getLocks(): Set<string> {
  if (!globalRef.__nhampuleEnviosEmCurso) {
    globalRef.__nhampuleEnviosEmCurso = new Set<string>();
  }
  return globalRef.__nhampuleEnviosEmCurso;
}

export function gerarFingerprintCorrespondencia(params: {
  referencia: string;
  destinatario: string;
  modeloId: string;
  assunto: string;
  corpoTexto: string;
}): string {
  const normalizado = [
    params.referencia.trim().toUpperCase(),
    params.destinatario.trim().toLowerCase(),
    params.modeloId.trim().toLowerCase(),
    params.assunto.trim(),
    params.corpoTexto.replace(/\s+/g, " ").trim(),
  ].join("|");
  return crypto.createHash("sha256").update(normalizado).digest("hex");
}

export function procurarPorIdempotencyKey(key: string): RegistoCorrespondencia | null {
  const limpo = key.trim();
  if (!limpo) return null;
  return getLista().find((item) => item.idempotencyKey === limpo) ?? null;
}

export function procurarDuplicadoRecente(
  fingerprint: string
): RegistoCorrespondencia | null {
  const agora = Date.now();
  return (
    getLista().find((item) => {
      if (item.fingerprint !== fingerprint) return false;
      const ms = Date.parse(item.enviadoEmIso);
      return Number.isFinite(ms) && agora - ms <= JANELA_DUPLICADO_MS;
    }) ?? null
  );
}

export function adquirirBloqueioEnvio(lockKey: string): boolean {
  const locks = getLocks();
  if (locks.has(lockKey)) return false;
  locks.add(lockKey);
  return true;
}

export function libertarBloqueioEnvio(lockKey: string): void {
  getLocks().delete(lockKey);
}

export function registarCorrespondenciaEnviada(params: {
  idempotencyKey: string;
  fingerprint: string;
  referencia: string;
  remetente: ContaRemetenteEmail;
  destinatario: string;
  modeloId: string;
  modeloTitulo: string;
  assunto: string;
  corpoTexto: string;
  canal: "resend" | "smtp";
  messageId?: string;
  copiaArquivada: boolean;
}): RegistoCorrespondencia {
  const agora = new Date();
  const registo: RegistoCorrespondencia = {
    id: `ENV-${agora.getFullYear()}-${crypto.randomInt(100000, 999999)}`,
    idempotencyKey: params.idempotencyKey,
    fingerprint: params.fingerprint,
    referencia: params.referencia.trim().toUpperCase(),
    remetente: params.remetente,
    destinatario: params.destinatario.trim().toLowerCase(),
    modeloId: params.modeloId,
    modeloTitulo: params.modeloTitulo,
    assunto: params.assunto,
    corpoTexto: params.corpoTexto,
    canal: params.canal,
    messageId: params.messageId,
    copiaArquivada: params.copiaArquivada,
    enviadoEmIso: agora.toISOString(),
    enviadoEmPt: `${formatarDataHoraPt(agora, "Africa/Maputo")} (hora de Maputo)`,
  };

  const lista = getLista();
  lista.unshift(registo);
  if (lista.length > MAX_REGISTOS) {
    lista.length = MAX_REGISTOS;
  }
  return registo;
}

export function listarCorrespondencia(referencia?: string): RegistoCorrespondencia[] {
  const lista = getLista();
  const refLimpa = (referencia ?? "").trim().toUpperCase();
  if (!refLimpa) return lista.slice(0, 40);
  return lista.filter((item) => item.referencia === refLimpa).slice(0, 40);
}
