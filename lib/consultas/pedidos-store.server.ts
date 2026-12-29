import crypto from "crypto";
import {
  obterCasoConsulta,
  type ConsultaCodigo,
  type ConsultaModalidade,
  type ConsultaPrioridade,
} from "./pagamentos-regras";

export type EstadoInternoConsulta =
  | "AGUARDA_VERIFICACAO"
  | "PROPOSTA_DISPONIVEL"
  | "RESERVA_CONFIRMADA";

export interface PedidoConsulta {
  referencia: string;
  codigoOpcao: ConsultaCodigo;
  modalidade: ConsultaModalidade;
  prioridade: ConsultaPrioridade;
  prazoHorasCorridas: number;
  nome: string;
  email: string;
  telefone: string;
  dataPreferida: string;
  periodoPreferido: string;
  prazoLegal: string;
  /** true apenas quando o utente escolheu expressamente Consulta urgente */
  alertaUrgencia: boolean;
  /** true quando foi indicada uma data de prazo legal (não altera prioridade nem honorários) */
  temPrazoLegal: boolean;
  criadoEm: string;
  estadoInterno: EstadoInternoConsulta;
  /** Preenchido pelo escritório após validação e confirmação de sala presencial */
  salaConfirmada?: boolean;
  /** Ligação privada e neutra do Google Maps para sala confirmada (sem dados do cliente) */
  localizacaoMapsUrl?: string;
  /** Data limite ISO de validade do acesso privado à proposta */
  propostaExpiraEm?: string;
  // Hash de verificação do contacto para acesso privado sem expor contacto em logs/URL
  contactoHash: string;
}

export interface PedidoConsultaPublicoPrivado {
  referencia: string;
  codigoOpcao: ConsultaCodigo;
  modalidade: ConsultaModalidade;
  prioridade: ConsultaPrioridade;
  dataPreferida: string;
  periodoPreferido: string;
  prazoLegal: string;
  alertaUrgencia: boolean;
  temPrazoLegal: boolean;
  criadoEm: string;
  estadoInterno: EstadoInternoConsulta;
  salaConfirmada?: boolean;
  localizacaoMapsUrl?: string;
  propostaExpiraEm?: string;
}

export const CONSULTA_COOKIE_NAME = "nh_consulta_ref";
export const CONSULTA_SESSION_COOKIE_NAME = "nh_consulta_session";

const ALLOWED_MAPS_HOSTS = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "maps.google.com",
  "www.google.com",
  "google.com",
]);

const globalStore = globalThis as typeof globalThis & {
  __nhampulePedidosConsulta?: Map<string, PedidoConsulta>;
  __nhampuleSessionSecret?: string;
};

function getSessionSecret(): string {
  const fromEnv = process.env.CONSULTA_SESSION_SECRET?.trim();
  if (fromEnv) return fromEnv;
  if (!globalStore.__nhampuleSessionSecret) {
    globalStore.__nhampuleSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalStore.__nhampuleSessionSecret;
}

function getStore(): Map<string, PedidoConsulta> {
  if (!globalStore.__nhampulePedidosConsulta) {
    globalStore.__nhampulePedidosConsulta = new Map<string, PedidoConsulta>();
  }
  return globalStore.__nhampulePedidosConsulta;
}

function normalizarContacto(valor: string): string {
  return valor.trim().toLowerCase().replace(/\s+/g, "");
}

function gerarHashContacto(valor: string): string {
  return crypto.createHash("sha256").update(normalizarContacto(valor)).digest("hex");
}

function compararSeguros(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Valida uma ligação privada do Google Maps:
 * exige HTTPS, domínio oficial Google Maps e proíbe parâmetros com dados pessoais.
 */
export function validarGoogleMapsUrl(raw?: string | null): string | null {
  const limpo = (raw ?? "").trim();
  if (!limpo) return null;
  try {
    const parsed = new URL(limpo);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_MAPS_HOSTS.has(host)) return null;
    if ((host === "www.google.com" || host === "google.com") && !parsed.pathname.startsWith("/maps")) {
      return null;
    }
    if (host === "goo.gl" && !parsed.pathname.startsWith("/maps")) {
      return null;
    }
    const lowerSearch = parsed.search.toLowerCase();
    for (const proibido of ["nome=", "name=", "ref=", "referencia=", "cliente=", "caso=", "email=", "tel="]) {
      if (lowerSearch.includes(proibido)) return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function gerarReferenciaConsulta(): string {
  const ano = new Date().getFullYear();
  const store = getStore();
  for (let i = 0; i < 10; i++) {
    const num = crypto.randomInt(100000, 999999);
    const ref = `NH-${ano}-${num}`;
    if (!store.has(ref)) return ref;
  }
  return `NH-${ano}-${Date.now().toString().slice(-6)}`;
}

export function criarPedidoConsulta(input: {
  nome: string;
  email: string;
  telefone: string;
  modalidade: ConsultaModalidade;
  prioridade: ConsultaPrioridade;
  dataPreferida: string;
  periodoPreferido: string;
  prazoLegal: string;
}): { pedido: PedidoConsulta; mensagem: string } {
  const caso = obterCasoConsulta(input.modalidade, input.prioridade);
  const referencia = gerarReferenciaConsulta();
  const contactoPrincipal = input.email || input.telefone;
  const temPrazoLegal = Boolean(input.prazoLegal.trim());
  // Prazo legal é assinalado em separado e NUNCA transforma um pedido Normal em Urgente.
  const alertaUrgencia = input.prioridade === "URGENTE";

  const pedido: PedidoConsulta = {
    referencia,
    codigoOpcao: caso.codigo,
    modalidade: caso.modalidade,
    prioridade: caso.prioridade,
    prazoHorasCorridas: caso.prazo_horas_corridas,
    nome: input.nome,
    email: input.email,
    telefone: input.telefone,
    dataPreferida: input.dataPreferida,
    periodoPreferido: input.periodoPreferido,
    prazoLegal: input.prazoLegal,
    alertaUrgencia,
    temPrazoLegal,
    criadoEm: new Date().toISOString(),
    estadoInterno: "AGUARDA_VERIFICACAO",
    contactoHash: gerarHashContacto(contactoPrincipal),
  };

  getStore().set(referencia, pedido);

  const mensagem = `Recebemos o seu pedido com a referência ${referencia}.`;

  return { pedido, mensagem };
}

export function obterPedidoPorReferencia(
  referencia: string
): PedidoConsultaPublicoPrivado | null {
  const limpo = referencia.trim().toUpperCase();
  const pedido = getStore().get(limpo);
  if (!pedido) return null;
  return toResumoPublicoPrivado(pedido);
}

export function obterPedidoCompletoPorReferencia(
  referencia: string
): PedidoConsulta | null {
  const limpo = referencia.trim().toUpperCase();
  return getStore().get(limpo) ?? null;
}

export function autorizarPropostaEscritorio(params: {
  referencia: string;
  validadeHoras?: number;
  estado?: "PROPOSTA_DISPONIVEL" | "RESERVA_CONFIRMADA";
  salaConfirmada?: boolean;
  localizacaoMapsUrl?: string | null;
}): { pedido: PedidoConsulta; token: string } | null {
  const limpo = params.referencia.trim().toUpperCase();
  const pedido = getStore().get(limpo);
  if (!pedido) return null;

  const validadeHoras = Math.min(Math.max(params.validadeHoras ?? 48, 1), 168);
  const expiraEm = new Date(Date.now() + validadeHoras * 60 * 60 * 1000).toISOString();
  const mapsValidado =
    pedido.modalidade === "PRESENCIAL"
      ? validarGoogleMapsUrl(params.localizacaoMapsUrl)
      : null;

  pedido.estadoInterno = params.estado ?? "PROPOSTA_DISPONIVEL";
  pedido.propostaExpiraEm = expiraEm;
  pedido.salaConfirmada =
    pedido.modalidade === "PRESENCIAL" ? Boolean(params.salaConfirmada) : false;
  pedido.localizacaoMapsUrl = mapsValidado ?? undefined;
  getStore().set(limpo, pedido);

  const token = gerarTokenAcessoProposta(pedido.referencia, expiraEm, pedido.estadoInterno);
  return { pedido, token };
}

export function autenticarPedidoPorContacto(
  referencia: string,
  contacto: string
): PedidoConsultaPublicoPrivado | null {
  const limpo = referencia.trim().toUpperCase();
  const pedido = getStore().get(limpo);
  if (!pedido) return null;

  const candidato = normalizarContacto(contacto);
  if (!candidato) return null;

  const emailMatch =
    pedido.email &&
    compararSeguros(gerarHashContacto(candidato), gerarHashContacto(pedido.email));
  const telMatch =
    pedido.telefone &&
    compararSeguros(gerarHashContacto(candidato), gerarHashContacto(pedido.telefone));
  const principalMatch = compararSeguros(
    gerarHashContacto(candidato),
    pedido.contactoHash
  );

  if (!emailMatch && !telMatch && !principalMatch) return null;

  return toResumoPublicoPrivado(pedido);
}

export function toResumoPublicoPrivado(pedido: PedidoConsulta): PedidoConsultaPublicoPrivado {
  const mapsUrl =
    pedido.modalidade === "PRESENCIAL" &&
    pedido.estadoInterno === "RESERVA_CONFIRMADA" &&
    pedido.salaConfirmada
      ? validarGoogleMapsUrl(pedido.localizacaoMapsUrl) ?? undefined
      : undefined;

  return {
    referencia: pedido.referencia,
    codigoOpcao: pedido.codigoOpcao,
    modalidade: pedido.modalidade,
    prioridade: pedido.prioridade,
    dataPreferida: pedido.dataPreferida,
    periodoPreferido: pedido.periodoPreferido,
    prazoLegal: pedido.prazoLegal,
    alertaUrgencia: pedido.alertaUrgencia,
    temPrazoLegal: pedido.temPrazoLegal,
    criadoEm: pedido.criadoEm,
    estadoInterno: pedido.estadoInterno,
    salaConfirmada: pedido.salaConfirmada,
    localizacaoMapsUrl: mapsUrl,
    propostaExpiraEm: pedido.propostaExpiraEm,
  };
}

/**
 * Gera uma ligação individual assinada com prazo de validade para acesso privado
 * após validação do pedido pelo escritório.
 */
export function gerarTokenAcessoProposta(
  referencia: string,
  expiraEmIso: string,
  estado: EstadoInternoConsulta = "PROPOSTA_DISPONIVEL"
): string {
  const payload = Buffer.from(
    JSON.stringify({
      ref: referencia.trim().toUpperCase(),
      exp: expiraEmIso,
      est: estado,
      scope: "proposta_privada",
    }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function validarTokenAcessoProposta(token: string): {
  valido: boolean;
  motivo?: "invalido" | "expirado" | "nao_autorizado";
  referencia?: string;
  estado?: EstadoInternoConsulta;
} {
  if (!token || !token.includes(".")) {
    return { valido: false, motivo: "invalido" };
  }
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return { valido: false, motivo: "invalido" };

  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  if (!compararSeguros(sig, expected)) {
    return { valido: false, motivo: "invalido" };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { ref?: string; exp?: string; est?: EstadoInternoConsulta; scope?: string };
    if (parsed.scope !== "proposta_privada" || !parsed.ref || !parsed.exp) {
      return { valido: false, motivo: "invalido" };
    }
    const expMs = Date.parse(parsed.exp);
    if (!Number.isFinite(expMs) || Date.now() > expMs) {
      return { valido: false, motivo: "expirado", referencia: parsed.ref };
    }
    if (parsed.est !== "PROPOSTA_DISPONIVEL" && parsed.est !== "RESERVA_CONFIRMADA") {
      return { valido: false, motivo: "nao_autorizado", referencia: parsed.ref };
    }
    return { valido: true, referencia: parsed.ref, estado: parsed.est };
  } catch {
    return { valido: false, motivo: "invalido" };
  }
}

/**
 * Assina apenas metadados neutros do pedido (sem nome, email, telefone ou tema)
 * para reconhecimento automático via cookie httpOnly.
 */
export function assinarSessaoPedido(resumo: PedidoConsultaPublicoPrivado): string {
  const payload = Buffer.from(JSON.stringify(resumo), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function lerSessaoPedido(token: string): PedidoConsultaPublicoPrivado | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  if (!compararSeguros(sig, expected)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as PedidoConsultaPublicoPrivado;
    if (!parsed?.referencia || !parsed?.codigoOpcao) return null;
    if (parsed.propostaExpiraEm && Date.now() > Date.parse(parsed.propostaExpiraEm)) {
      return {
        ...parsed,
        estadoInterno: "AGUARDA_VERIFICACAO",
      };
    }
    return parsed;
  } catch {
    return null;
  }
}
