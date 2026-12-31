"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  History,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  CAMPOS_MODELO_DEFS,
  CONTAS_REMETENTES,
  MODELOS_RESPOSTA,
  REMETENTE_PADRAO,
  aplicarAssinaturaRemetente,
  obterContaRemetente,
  type CampoModeloKey,
  type ContaRemetenteEmail,
  type SaudacaoOpcao,
  type ValoresModelo,
} from "@/lib/consultas/modelos-resposta";
import type { DadosTokenResposta } from "@/lib/consultas/resposta-token.server";
import type { RegistoCorrespondencia } from "@/lib/consultas/correspondencia-store.server";

const OFFICE_CSRF_HEADER = "x-requested-with";
const OFFICE_CSRF_VALUE = "nhampule-office";
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function normalizarTelefoneWa(telefone: string): string {
  const digits = telefone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("258") && digits.length >= 11) return digits;
  if (digits.length === 9 && (digits.startsWith("8") || digits.startsWith("2"))) {
    return `258${digits}`;
  }
  return digits.length >= 9 ? digits : "";
}

function gerarChaveIdempotencia(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `env-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

async function copiarTexto(texto: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = texto;
    temp.setAttribute("readonly", "");
    temp.style.position = "absolute";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  }
}

type EnvioAnteriorInfo = {
  id: string;
  enviadoEmPt: string;
  remetente: string;
  destinatario: string;
  assunto: string;
};

type Props = {
  autenticado: boolean;
  requerDefinicaoInicial: boolean;
  origemConfig: "env" | "inicial" | "nenhuma";
  dadosIniciais?: DadosTokenResposta | null;
  registosIniciais?: RegistoCorrespondencia[];
  avisoToken?: string;
};

export default function ModelosRespostaClient({
  autenticado,
  requerDefinicaoInicial,
  origemConfig,
  dadosIniciais = null,
  registosIniciais = [],
  avisoToken = "",
}: Props) {
  const router = useRouter();

  // Estado de autenticação
  const [senha, setSenha] = useState("");
  const [confirmacaoSenha, setConfirmacaoSenha] = useState("");
  const [authErro, setAuthErro] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Estado do compositor
  const [canal, setCanal] = useState<"email" | "whatsapp">("email");
  const [remetente, setRemetente] = useState<ContaRemetenteEmail>(REMETENTE_PADRAO);
  const [modeloId, setModeloId] = useState<string>(
    dadosIniciais?.prazoLegal ? "prazo-proximo" : "recepcao"
  );
  const [saudacao, setSaudacao] = useState<SaudacaoOpcao>("Exmo. Senhor");
  const [nome, setNome] = useState<string>(dadosIniciais?.nome ?? "");
  const [referencia, setReferencia] = useState<string>(dadosIniciais?.referencia ?? "");
  const [emailDestino, setEmailDestino] = useState<string>(dadosIniciais?.email ?? "");
  const [telefoneDestino, setTelefoneDestino] = useState<string>(dadosIniciais?.telefone ?? "");
  const [arquivarCopia, setArquivarCopia] = useState<boolean>(true);

  const [extras, setExtras] = useState<Partial<Record<CampoModeloKey, string>>>({
    modalidade: dadosIniciais?.modalidade ?? "",
    data: dadosIniciais?.prazoLegal || dadosIniciais?.dataPreferida || "",
    duracao: "45 minutos",
    beneficiario: "Paulino Nhampule",
    canalAcordado: "consultas@nhampule.com",
  });

  const [assuntoEditado, setAssuntoEditado] = useState<string | null>(null);
  const [textoEditado, setTextoEditado] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<"" | "email" | "assunto" | "mensagem">("");

  // Pré-visualização, envio e confirmação
  const [previewAberto, setPreviewAberto] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState("");
  const [duplicadoInfo, setDuplicadoInfo] = useState<EnvioAnteriorInfo | null>(null);
  const [confirmarReenvio, setConfirmarReenvio] = useState(false);
  const [resultadoEnvio, setResultadoEnvio] = useState<{
    registo: RegistoCorrespondencia;
    duplicadoEvitado: boolean;
  } | null>(null);

  // Registo de correspondência
  const [registos, setRegistos] = useState<RegistoCorrespondencia[]>(registosIniciais);
  const [filtroTodos, setFiltroTodos] = useState(false);
  const [carregandoRegistos, setCarregandoRegistos] = useState(false);
  const [registoExpandido, setRegistoExpandido] = useState<string | null>(null);

  const contaAtiva = useMemo(() => obterContaRemetente(remetente), [remetente]);

  const modelo = useMemo(
    () => MODELOS_RESPOSTA.find((m) => m.id === modeloId) ?? MODELOS_RESPOSTA[0],
    [modeloId]
  );

  const valores: ValoresModelo = useMemo(
    () => ({
      saudacao,
      nome,
      referencia,
      ...extras,
    }),
    [saudacao, nome, referencia, extras]
  );

  const assuntoGerado = useMemo(() => modelo.gerarAssunto(valores), [modelo, valores]);
  const assuntoFinal = assuntoEditado ?? assuntoGerado;

  const corpoGerado = useMemo(
    () =>
      canal === "email"
        ? modelo.gerarEmail(valores, remetente)
        : modelo.gerarWhatsApp(valores),
    [canal, modelo, valores, remetente]
  );

  const corpoFinal = useMemo(() => {
    const base = textoEditado ?? corpoGerado;
    if (canal !== "email") return base;
    return aplicarAssinaturaRemetente(base, remetente);
  }, [textoEditado, corpoGerado, canal, remetente]);

  const waDigits = normalizarTelefoneWa(telefoneDestino);

  const mailtoHref = useMemo(() => {
    const dest = emailDestino.trim();
    if (!dest) return "";
    return `mailto:${encodeURIComponent(dest)}?subject=${encodeURIComponent(assuntoFinal)}&body=${encodeURIComponent(corpoFinal)}`;
  }, [emailDestino, assuntoFinal, corpoFinal]);

  const whatsappHref = useMemo(() => {
    if (!waDigits) return "";
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(corpoFinal)}`;
  }, [waDigits, corpoFinal]);

  const carregarRegistos = useCallback(
    async (verTodos = filtroTodos, refAlvo = referencia) => {
      if (!autenticado) return;
      setCarregandoRegistos(true);
      try {
        const query =
          !verTodos && refAlvo.trim()
            ? `?referencia=${encodeURIComponent(refAlvo.trim())}`
            : "";
        const res = await fetch(`/api/area-reservada/correspondencia${query}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = (await res.json()) as { registos?: RegistoCorrespondencia[] };
          if (Array.isArray(data.registos)) {
            setRegistos(data.registos);
          }
        }
      } catch {
        // Silencioso para não interromper composição
      } finally {
        setCarregandoRegistos(false);
      }
    },
    [autenticado, filtroTodos, referencia]
  );

  function marcarCopiado(tipo: "email" | "assunto" | "mensagem") {
    setCopiado(tipo);
    window.setTimeout(() => setCopiado(""), 2200);
  }

  function trocarRemetente(novaConta: ContaRemetenteEmail) {
    setRemetente(novaConta);
    if (textoEditado !== null) {
      setTextoEditado(aplicarAssinaturaRemetente(textoEditado, novaConta));
    }
    setErroEnvio("");
    setDuplicadoInfo(null);
    setConfirmarReenvio(false);
  }

  function trocarModelo(novoId: string) {
    setModeloId(novoId);
    setTextoEditado(null);
    setAssuntoEditado(null);
    setErroEnvio("");
    setDuplicadoInfo(null);
    setConfirmarReenvio(false);
    if (novoId === "prazo-proximo" && dadosIniciais?.prazoLegal) {
      setExtras((prev) => ({ ...prev, data: dadosIniciais.prazoLegal }));
    }
  }

  function trocarCanal(novoCanal: "email" | "whatsapp") {
    setCanal(novoCanal);
    setTextoEditado(null);
    setErroEnvio("");
  }

  function atualizarExtra(key: CampoModeloKey, value: string) {
    setExtras((prev) => ({ ...prev, [key]: value }));
    setTextoEditado(null);
    setErroEnvio("");
  }

  function abrirPreVisualizacao() {
    setErroEnvio("");
    setDuplicadoInfo(null);
    setConfirmarReenvio(false);

    const dest = emailDestino.trim().toLowerCase();
    if (!EMAIL_RE.test(dest)) {
      setErroEnvio(
        "Indique um endereço de correio electrónico válido para o requerente antes de rever e enviar."
      );
      return;
    }
    if (!assuntoFinal.trim()) {
      setErroEnvio("Indique o assunto da mensagem antes de enviar.");
      return;
    }
    if (corpoFinal.trim().length < 15) {
      setErroEnvio("A mensagem está vazia ou demasiado curta.");
      return;
    }

    setIdempotencyKey(gerarChaveIdempotencia());
    setPreviewAberto(true);
  }

  async function confirmarEnvioEmail() {
    if (enviando) return;
    setEnviando(true);
    setErroEnvio("");

    try {
      const res = await fetch("/api/area-reservada/enviar-resposta", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [OFFICE_CSRF_HEADER]: OFFICE_CSRF_VALUE,
        },
        body: JSON.stringify({
          remetente,
          destinatario: emailDestino.trim(),
          referencia: referencia.trim(),
          modeloId: modelo.id,
          assunto: assuntoFinal.trim(),
          corpo: corpoFinal,
          idempotencyKey: idempotencyKey || gerarChaveIdempotencia(),
          confirmarReenvio,
          arquivarCopia,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        erro?: string;
        duplicadoEvitado?: boolean;
        jaEnviado?: boolean;
        envioAnterior?: EnvioAnteriorInfo;
        registo?: RegistoCorrespondencia;
      };

      if (res.status === 401) {
        setPreviewAberto(false);
        router.refresh();
        return;
      }

      if (res.status === 409 && data.jaEnviado && data.envioAnterior) {
        setDuplicadoInfo(data.envioAnterior);
        setErroEnvio(
          data.erro ||
            "Já foi enviada uma resposta idêntica anteriormente. Confirme se pretende reenviar."
        );
        return;
      }

      if (!res.ok || !data.ok || !data.registo) {
        setErroEnvio(
          data.erro || "Não foi possível enviar a resposta. Tente novamente ou use o Mail."
        );
        return;
      }

      setResultadoEnvio({
        registo: data.registo,
        duplicadoEvitado: Boolean(data.duplicadoEvitado),
      });
      setPreviewAberto(false);
      setDuplicadoInfo(null);
      setConfirmarReenvio(false);
      setRegistos((prev) => {
        if (prev.some((r) => r.id === data.registo!.id)) return prev;
        return [data.registo!, ...prev];
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErroEnvio(
        "Erro de ligação ao servidor. Verifique a internet e tente novamente."
      );
    } finally {
      setEnviando(false);
    }
  }

  async function submeterLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthErro("");
    setAuthLoading(true);

    try {
      const res = await fetch("/api/area-reservada/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [OFFICE_CSRF_HEADER]: OFFICE_CSRF_VALUE,
        },
        body: JSON.stringify(
          requerDefinicaoInicial
            ? { acao: "configurar", senha, confirmacao: confirmacaoSenha }
            : { acao: "login", senha }
        ),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        erro?: string;
      };
      if (!res.ok || !data.ok) {
        setAuthErro(data.erro || "Não foi possível validar o acesso.");
        return;
      }
      setSenha("");
      setConfirmacaoSenha("");
      router.refresh();
    } catch {
      setAuthErro("Erro de ligação ao validar o acesso. Tente novamente.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function terminarSessao() {
    await fetch("/api/area-reservada/auth", {
      method: "DELETE",
      headers: {
        [OFFICE_CSRF_HEADER]: OFFICE_CSRF_VALUE,
      },
    }).catch(() => undefined);
    setResultadoEnvio(null);
    setPreviewAberto(false);
    router.refresh();
  }

  // Ecrã de acesso protegido
  if (!autenticado) {
    return (
      <div className="mx-auto max-w-md">
        <div className="border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#172B46] text-[#C6A96C]">
              <Lock size={20} strokeWidth={1.6} />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9C814C]">
                Acesso restrito
              </p>
              <h2 className="text-lg font-bold text-[#172B46]">
                {requerDefinicaoInicial
                  ? "Configurar palavra-passe"
                  : "Iniciar sessão do escritório"}
              </h2>
            </div>
          </div>

          {avisoToken && (
            <div className="mt-5 border-l-2 border-[#B69A62] bg-[#FAF9F6] px-4 py-3 text-xs leading-6 text-[#172B46]">
              {avisoToken}
            </div>
          )}

          {requerDefinicaoInicial && (
            <div className="mt-5 border-l-2 border-amber-600 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">
              A variável <strong>CONSULTA_OFFICE_ADMIN_KEY</strong> ainda não foi definida
              no servidor. Defina agora uma palavra-passe provisória (mínimo 10 caracteres) e
              configure-a depois no painel da Vercel para persistência permanente.
            </div>
          )}

          <form onSubmit={submeterLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="office-password"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
              >
                {requerDefinicaoInicial
                  ? "Nova palavra-passe (mín. 10 caracteres)"
                  : "Palavra-passe da área reservada"}
              </label>
              <input
                id="office-password"
                type="password"
                autoComplete={requerDefinicaoInicial ? "new-password" : "current-password"}
                required
                minLength={requerDefinicaoInicial ? 10 : 1}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Introduza a palavra-passe"
                className="mt-2 w-full border border-slate-300 px-3.5 py-3 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
              />
            </div>

            {requerDefinicaoInicial && (
              <div>
                <label
                  htmlFor="office-password-confirm"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
                >
                  Confirmar palavra-passe
                </label>
                <input
                  id="office-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  value={confirmacaoSenha}
                  onChange={(e) => setConfirmacaoSenha(e.target.value)}
                  placeholder="Repita a palavra-passe"
                  className="mt-2 w-full border border-slate-300 px-3.5 py-3 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                />
              </div>
            )}

            {authErro && (
              <div className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-xs leading-5 text-red-800">
                {authErro}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="inline-flex w-full items-center justify-center gap-2 bg-[#172B46] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#243D5D] disabled:opacity-60"
            >
              {authLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <ShieldCheck size={16} />
              )}
              {requerDefinicaoInicial ? "Guardar e entrar" : "Entrar na área reservada"}
            </button>
          </form>

          <p className="mt-5 text-[11px] leading-5 text-slate-500">
            Área protegida exclusivamente para gestão interna de pedidos e correspondência da
            NHAMPULE. Os dados dos requerentes só são apresentados após autenticação.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Barra de sessão autenticada */}
      <div className="flex flex-col gap-3 border border-slate-200 bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <ShieldCheck size={16} className="shrink-0 text-emerald-700" />
          <span>
            Sessão protegida activa ·{" "}
            <strong className="text-[#172B46]">Área reservada do escritório</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={terminarSessao}
          className="inline-flex w-full items-center justify-center gap-1.5 border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
        >
          <LogOut size={13} />
          Terminar sessão
        </button>
      </div>

      {origemConfig === "inicial" && (
        <div className="border-l-2 border-amber-600 bg-amber-50 px-4 py-3 text-xs leading-6 text-amber-900">
          Lembrete interno: defina a variável <strong>CONSULTA_OFFICE_ADMIN_KEY</strong> no
          painel da Vercel para que a palavra-passe se mantenha após novas actualizações do
          website.
        </div>
      )}

      {avisoToken && (
        <div className="border-l-2 border-amber-600 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {avisoToken}
        </div>
      )}

      {/* Confirmação de envio realizado */}
      {resultadoEnvio && (
        <div className="border border-emerald-200 border-l-4 border-l-emerald-700 bg-emerald-50 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <h2 className="text-base font-bold text-emerald-950">
                  {resultadoEnvio.duplicadoEvitado
                    ? "Envio já registado (duplicação evitada)"
                    : "Resposta enviada com sucesso"}
                </h2>
                <p className="mt-1 text-xs leading-6 text-emerald-900">
                  {resultadoEnvio.duplicadoEvitado
                    ? "Esta mensagem já tinha sido enviada com o mesmo identificador. Não foi efectuado segundo envio."
                    : "O correio electrónico foi enviado através do servidor autenticado e ficou registado."}
                </p>
              </div>

              <div className="grid gap-2 border border-emerald-200 bg-white p-4 text-xs text-slate-700 sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Registo de envio
                  </span>
                  <strong className="text-[#172B46]">{resultadoEnvio.registo.id}</strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Data e hora
                  </span>
                  <strong className="text-[#172B46]">
                    {resultadoEnvio.registo.enviadoEmPt}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Referência
                  </span>
                  <strong className="text-[#172B46]">
                    {resultadoEnvio.registo.referencia || "Sem referência"}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Remetente
                  </span>
                  <strong className="text-[#172B46]">
                    {resultadoEnvio.registo.remetente}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Destinatário
                  </span>
                  <strong className="break-all text-[#172B46]">
                    {resultadoEnvio.registo.destinatario}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Assunto
                  </span>
                  <strong className="break-words text-[#172B46]">
                    {resultadoEnvio.registo.assunto}
                  </strong>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-900">
                <span>
                  {resultadoEnvio.registo.copiaArquivada
                    ? `Cópia oculta de arquivo enviada para ${resultadoEnvio.registo.remetente}.`
                    : "Cópia de arquivo não solicitada para este envio."}
                </span>
                <button
                  type="button"
                  onClick={() => setResultadoEnvio(null)}
                  className="font-semibold underline underline-offset-4 hover:text-emerald-950"
                >
                  Ocultar aviso
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resumo do pedido (quando aberto a partir da notificação) */}
      {dadosIniciais && (
        <div className="border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A58A55]">
                Pedido identificado
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#172B46]">
                {dadosIniciais.referencia}
                {dadosIniciais.nome ? ` — ${dadosIniciais.nome}` : ""}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {[
                  dadosIniciais.modalidade,
                  dadosIniciais.prioridade,
                  dadosIniciais.prazoLegal ? `Prazo: ${dadosIniciais.prazoLegal}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {emailDestino.trim() && (
              <button
                type="button"
                onClick={async () => {
                  await copiarTexto(emailDestino.trim());
                  marcarCopiado("email");
                }}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 border border-slate-300 bg-[#F8F8F6] px-4 py-2.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
              >
                {copiado === "email" ? (
                  <Check size={14} className="text-emerald-700" />
                ) : (
                  <Copy size={14} />
                )}
                {copiado === "email" ? "E-mail copiado" : "Copiar e-mail"}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compositor principal */}
      <div className="space-y-6 border border-slate-200 bg-white p-5 sm:p-8">
        {/* Canal + Modelo */}
        <div className="grid gap-5 border-b border-slate-200 pb-6 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <label
              htmlFor="modelo-select"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#172B46]"
            >
              Modelo institucional (01 a 10)
            </label>
            <select
              id="modelo-select"
              value={modeloId}
              onChange={(e) => trocarModelo(e.target.value)}
              className="mt-2 w-full border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-[#172B46] focus:border-[#B69A62] focus:outline-none"
            >
              {MODELOS_RESPOSTA.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.numero} — {item.titulo}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 border border-slate-300">
            <button
              type="button"
              onClick={() => trocarCanal("email")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold transition ${
                canal === "email"
                  ? "bg-[#172B46] text-white"
                  : "bg-white text-[#172B46] hover:bg-slate-50"
              }`}
            >
              <Mail size={14} />
              E-mail
            </button>
            <button
              type="button"
              onClick={() => trocarCanal("whatsapp")}
              className={`inline-flex items-center justify-center gap-2 border-l border-slate-300 px-4 py-3 text-xs font-semibold transition ${
                canal === "whatsapp"
                  ? "bg-[#1D9E4E] text-white"
                  : "bg-white text-[#172B46] hover:bg-slate-50"
              }`}
            >
              <MessageCircle size={14} />
              WhatsApp
            </button>
          </div>
        </div>

        {/* Selecção de conta remetente + regra de assinatura (apenas E-mail) */}
        {canal === "email" && (
          <div className="space-y-2.5 border-b border-slate-200 pb-6">
            <span
              id="remetente-label"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#172B46]"
            >
              Conta remetente e assinatura automática
            </span>
            <div
              className="grid gap-2.5 sm:grid-cols-3"
              role="group"
              aria-labelledby="remetente-label"
            >
              {CONTAS_REMETENTES.map((conta) => {
                const selecionada = conta.email === remetente;
                return (
                  <button
                    key={conta.email}
                    type="button"
                    onClick={() => trocarRemetente(conta.email)}
                    className={`border px-3.5 py-3 text-left transition ${
                      selecionada
                        ? "border-[#172B46] bg-[#172B46] text-white"
                        : "border-slate-300 bg-[#FAF9F6] text-[#172B46] hover:border-[#B69A62]"
                    }`}
                  >
                    <span className="block break-all text-xs font-bold">{conta.email}</span>
                    <span
                      className={`mt-1 block text-[11px] leading-snug ${
                        selecionada ? "text-[#D6C29B]" : "text-slate-600"
                      }`}
                    >
                      {conta.tipoAssinatura === "pessoal"
                        ? "Assinatura pessoal e OAM"
                        : "Assinatura institucional"}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] leading-5 text-slate-600">
              Assinatura aplicada automaticamente:{" "}
              <strong className="text-[#172B46]">{contaAtiva.descricao}</strong>.
            </p>
          </div>
        )}

        {/* Dados base + campos específicos do modelo */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600">
              Nome do requerente
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                setTextoEditado(null);
              }}
              placeholder="Nome completo"
              className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600">Referência</label>
            <input
              type="text"
              value={referencia}
              onChange={(e) => {
                setReferencia(e.target.value);
                setTextoEditado(null);
              }}
              placeholder="NH-2026-000000"
              className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
            />
          </div>

          {canal === "email" ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Saudação</label>
                <select
                  value={saudacao}
                  onChange={(e) => {
                    setSaudacao(e.target.value as SaudacaoOpcao);
                    setTextoEditado(null);
                  }}
                  className="mt-1.5 w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                >
                  <option value="Exmo. Senhor">Exmo. Senhor</option>
                  <option value="Exma. Senhora">Exma. Senhora</option>
                  <option value="Exmo(a). Senhor(a)">Exmo(a). Senhor(a)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  E-mail do requerente
                </label>
                <input
                  type="email"
                  value={emailDestino}
                  onChange={(e) => {
                    setEmailDestino(e.target.value);
                    setErroEnvio("");
                  }}
                  placeholder="cliente@exemplo.com"
                  className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600">
                Telefone / WhatsApp do requerente
              </label>
              <input
                type="tel"
                value={telefoneDestino}
                onChange={(e) => setTelefoneDestino(e.target.value)}
                placeholder="+258 84 000 0000"
                className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
              />
            </div>
          )}

          {modelo.campos.map((campoKey) => {
            const def = CAMPOS_MODELO_DEFS[campoKey];
            const isFull = def.type === "textarea";
            return (
              <div key={campoKey} className={isFull ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-semibold text-slate-600">
                  {def.label}
                </label>
                {isFull ? (
                  <textarea
                    rows={2}
                    value={extras[campoKey] ?? ""}
                    onChange={(e) => atualizarExtra(campoKey, e.target.value)}
                    placeholder={def.placeholder}
                    className="mt-1.5 w-full resize-y border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={extras[campoKey] ?? ""}
                    onChange={(e) => atualizarExtra(campoKey, e.target.value)}
                    placeholder={def.placeholder}
                    className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Assunto editável (apenas e-mail) */}
        {canal === "email" && (
          <div className="space-y-2 bg-[#F6F6F4] p-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="assunto-input"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500"
              >
                Assunto
              </label>
              {assuntoEditado !== null && (
                <button
                  type="button"
                  onClick={() => setAssuntoEditado(null)}
                  className="text-[11px] font-medium text-slate-500 underline underline-offset-4 hover:text-[#172B46]"
                >
                  Repor assunto
                </button>
              )}
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="assunto-input"
                type="text"
                value={assuntoFinal}
                onChange={(e) => setAssuntoEditado(e.target.value)}
                className="w-full flex-1 border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-[#172B46] focus:border-[#B69A62] focus:outline-none"
              />
              <button
                type="button"
                onClick={async () => {
                  await copiarTexto(assuntoFinal);
                  marcarCopiado("assunto");
                }}
                className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
              >
                {copiado === "assunto" ? (
                  <Check size={14} className="text-emerald-700" />
                ) : (
                  <Copy size={14} />
                )}
                {copiado === "assunto" ? "Copiado" : "Copiar assunto"}
              </button>
            </div>
          </div>
        )}

        {/* Texto pronto (editável) */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="mensagem-preview"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
            >
              Mensagem pronta a enviar
            </label>
            {textoEditado !== null && (
              <button
                type="button"
                onClick={() => setTextoEditado(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 underline underline-offset-4 hover:text-[#172B46]"
              >
                <RotateCcw size={12} />
                Repor modelo
              </button>
            )}
          </div>
          <textarea
            id="mensagem-preview"
            rows={canal === "email" ? 12 : 6}
            value={corpoFinal}
            onChange={(e) => {
              setTextoEditado(e.target.value);
              setErroEnvio("");
            }}
            className="mt-2 w-full resize-y border border-slate-300 bg-[#FAF9F6] p-4 text-sm leading-6 text-[#172B46] focus:border-[#B69A62] focus:bg-white focus:outline-none"
          />
          {canal === "email" && (
            <div className="mt-2.5 space-y-2.5">
              <p className="text-[11px] leading-5 text-slate-500">
                Pode editar livremente o texto acima da assinatura. O bloco final de assinatura é
                aplicado automaticamente conforme a conta remetente seleccionada.
              </p>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={arquivarCopia}
                  onChange={(e) => setArquivarCopia(e.target.checked)}
                  className="h-4 w-4 accent-[#172B46]"
                />
                Guardar cópia oculta (BCC) em <strong>{remetente}</strong> para arquivo permanente
              </label>
            </div>
          )}
        </div>

        {modelo.notaInterna && (
          <p className="border-l-2 border-[#B69A62] bg-[#FAF9F6] px-4 py-3 text-xs leading-6 text-slate-600">
            <strong>Uso interno:</strong> {modelo.notaInterna}
          </p>
        )}

        {erroEnvio && !previewAberto && (
          <div className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-xs leading-6 text-red-800">
            {erroEnvio}
          </div>
        )}

        {/* Botão principal + alternativas */}
        <div className="space-y-3 pt-1">
          {canal === "email" && (
            <button
              type="button"
              onClick={abrirPreVisualizacao}
              className="inline-flex w-full items-center justify-center gap-2.5 bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#243D5D]"
            >
              <Send size={16} />
              Enviar resposta por e-mail
            </button>
          )}

          {canal === "whatsapp" && whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 bg-[#1D9E4E] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#178240]"
            >
              <MessageCircle size={16} />
              Abrir no WhatsApp
            </a>
          )}

          <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 sm:flex-row sm:flex-wrap">
            <span className="w-full text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Alternativas
            </span>
            <button
              type="button"
              onClick={async () => {
                await copiarTexto(corpoFinal);
                marcarCopiado("mensagem");
              }}
              className="inline-flex w-full items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
            >
              {copiado === "mensagem" ? (
                <Check size={14} className="text-emerald-700" />
              ) : (
                <Copy size={14} />
              )}
              {copiado === "mensagem" ? "Mensagem copiada" : "Copiar mensagem"}
            </button>

            {canal === "email" && mailtoHref && (
              <a
                href={mailtoHref}
                className="inline-flex w-full items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
              >
                <Mail size={14} />
                Abrir no Mail
              </a>
            )}

            {canal === "email" && emailDestino.trim() && (
              <button
                type="button"
                onClick={async () => {
                  await copiarTexto(emailDestino.trim());
                  marcarCopiado("email");
                }}
                className="inline-flex w-full items-center justify-center gap-2 border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
              >
                {copiado === "email" ? (
                  <Check size={14} className="text-emerald-700" />
                ) : (
                  <Copy size={14} />
                )}
                {copiado === "email" ? "E-mail copiado" : "Copiar e-mail"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Registo da correspondência enviada */}
      <div className="border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <History size={18} className="text-[#9C814C]" />
            <div>
              <h3 className="text-sm font-bold text-[#172B46]">Correspondência enviada</h3>
              <p className="text-xs text-slate-500">
                {filtroTodos || !referencia.trim()
                  ? "Últimos envios registados nesta sessão do servidor"
                  : `Envios registados para ${referencia.trim().toUpperCase()}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {referencia.trim() && (
              <button
                type="button"
                onClick={() => {
                  const proximo = !filtroTodos;
                  setFiltroTodos(proximo);
                  void carregarRegistos(proximo, referencia);
                }}
                className="border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62]"
              >
                {filtroTodos ? "Filtrar por este pedido" : "Ver todos os envios"}
              </button>
            )}
            <button
              type="button"
              onClick={() => void carregarRegistos(filtroTodos, referencia)}
              className="border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62]"
            >
              {carregandoRegistos ? "A actualizar..." : "Actualizar"}
            </button>
          </div>
        </div>

        {registos.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            Ainda não há respostas enviadas registadas para esta selecção.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {registos.map((item) => {
              const aberto = registoExpandido === item.id;
              return (
                <li key={item.id} className="py-3.5">
                  <button
                    type="button"
                    onClick={() => setRegistoExpandido(aberto ? null : item.id)}
                    className="flex w-full items-start justify-between gap-3 text-left"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-bold text-[#172B46]">
                        {item.modeloTitulo}
                        {item.referencia ? ` · ${item.referencia}` : ""}
                      </p>
                      <p className="break-all text-xs text-slate-600">
                        De <strong>{item.remetente}</strong> para{" "}
                        <strong>{item.destinatario}</strong>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.enviadoEmPt} · Registo {item.id}
                        {item.copiaArquivada ? " · BCC arquivado" : ""}
                      </p>
                    </div>
                    <span className="mt-1 shrink-0 text-slate-400">
                      {aberto ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </span>
                  </button>
                  {aberto && (
                    <div className="mt-3 border border-slate-200 bg-[#FAF9F6] p-4">
                      <p className="text-xs font-semibold text-[#172B46]">
                        Assunto: {item.assunto}
                      </p>
                      <pre className="mt-2 whitespace-pre-wrap font-sans text-xs leading-6 text-slate-700">
                        {item.corpoTexto}
                      </pre>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Modal de pré-visualização e confirmação antes do envio */}
      {previewAberto && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0F1E32]/75 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-dialog-title"
        >
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#172B46] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Eye size={18} className="text-[#C6A96C]" />
                <h3 id="preview-dialog-title" className="text-sm font-bold sm:text-base">
                  Pré-visualização e confirmação
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !enviando && setPreviewAberto(false)}
                className="p-1 text-slate-300 transition hover:text-white"
                aria-label="Fechar pré-visualização"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
              <div className="grid gap-2.5 border border-slate-200 bg-[#FAF9F6] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    De (remetente autenticado)
                  </span>
                  <strong className="break-all text-[#172B46]">
                    {contaAtiva.nomeExibicao} &lt;{contaAtiva.email}&gt;
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Para (requerente)
                  </span>
                  <strong className="break-all text-[#172B46]">{emailDestino.trim()}</strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Referência
                  </span>
                  <strong className="text-[#172B46]">
                    {referencia.trim().toUpperCase() || "Não indicada"}
                  </strong>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Assinatura aplicada
                  </span>
                  <strong className="text-[#172B46]">
                    {contaAtiva.tipoAssinatura === "pessoal"
                      ? "Pessoal e profissional (OAM n.º 1468)"
                      : "Exclusivamente institucional"}
                  </strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Assunto
                  </span>
                  <strong className="break-words text-[#172B46]">{assuntoFinal}</strong>
                </div>
                <div className="sm:col-span-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Cópia de arquivo (BCC)
                  </span>
                  <strong className="text-[#172B46]">
                    {arquivarCopia
                      ? `Sim — cópia oculta enviada para ${remetente}`
                      : "Não"}
                  </strong>
                </div>
              </div>

              <div className="border border-slate-200 bg-white">
                <div className="border-b-2 border-[#B69A62] bg-[#172B46] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D6C29B]">
                  {contaAtiva.tipoAssinatura === "pessoal"
                    ? "Paulino Nhampule · Advogado"
                    : "NHAMPULE · Advocacia & Solicitadoria Jurídica"}
                </div>
                <pre className="whitespace-pre-wrap p-4 font-sans text-sm leading-6 text-[#1E293B]">
                  {corpoFinal}
                </pre>
              </div>

              {duplicadoInfo && (
                <div className="space-y-3 border-l-4 border-amber-600 bg-amber-50 p-4 text-xs leading-5 text-amber-950">
                  <div className="flex items-start gap-2">
                    <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-700" />
                    <div>
                      <p className="font-bold">Possível envio duplicado detectado</p>
                      <p className="mt-1">
                        Uma mensagem idêntica já foi enviada para{" "}
                        <strong>{duplicadoInfo.destinatario}</strong> em{" "}
                        <strong>{duplicadoInfo.enviadoEmPt}</strong> (registo{" "}
                        {duplicadoInfo.id}).
                      </p>
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={confirmarReenvio}
                      onChange={(e) => setConfirmarReenvio(e.target.checked)}
                      className="h-4 w-4 accent-amber-700"
                    />
                    Confirmo que pretendo reenviar esta resposta idêntica
                  </label>
                </div>
              )}

              {erroEnvio && !duplicadoInfo && (
                <div className="border-l-2 border-red-600 bg-red-50 px-4 py-3 text-xs leading-5 text-red-800">
                  {erroEnvio}
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2.5 border-t border-slate-200 bg-[#FAF9F6] px-5 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={enviando}
                onClick={() => setPreviewAberto(false)}
                className="inline-flex w-full items-center justify-center border border-slate-300 bg-white px-5 py-3 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] disabled:opacity-50 sm:w-auto"
              >
                Voltar para editar
              </button>
              <button
                type="button"
                disabled={enviando || (Boolean(duplicadoInfo) && !confirmarReenvio)}
                onClick={() => void confirmarEnvioEmail()}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#172B46] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#243D5D] disabled:opacity-50 sm:w-auto"
              >
                {enviando ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                {enviando ? "A enviar..." : "Confirmar e enviar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
