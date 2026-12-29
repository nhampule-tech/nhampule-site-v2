"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import RequestForm, { type ConsultaCriadaPayload } from "@/components/request-form";
import AreaReservadaConsulta, {
  type ConsultaOpcaoView,
  type MudancaExemploView,
  type PedidoConsultaResumo,
} from "@/components/consultas/area-reservada-consulta";
import { formatarDataPt } from "@/lib/format-date";

export type PropostaViewData = {
  opcoes: ConsultaOpcaoView[];
  mudancaExemplo: MudancaExemploView;
  duracaoMaximaMinutos: number;
  prestadorPrevisto: string;
};

type Props = {
  pedidoInicial?: PedidoConsultaResumo | null;
  propostaInicial?: PropostaViewData | null;
  tokenPrivado?: string;
};

/**
 * Área pública: Pedido -> Análise pelo escritório -> Resposta privada (sem preços nem meios de pagamento).
 * Área privada (apenas após validação pelo escritório): Proposta -> Confirmação e pagamento.
 */
export default function ConsultaFluxo({
  pedidoInicial = null,
  propostaInicial = null,
  tokenPrivado,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pedido, setPedido] = useState<PedidoConsultaResumo | null>(pedidoInicial);
  const [proposta, setProposta] = useState<PropostaViewData | null>(propostaInicial);
  const [mensagemRecepcao, setMensagemRecepcao] = useState<string>("");
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  const temPropostaValidada = Boolean(
    pedido &&
      proposta &&
      (pedido.estadoInterno === "PROPOSTA_DISPONIVEL" ||
        pedido.estadoInterno === "RESERVA_CONFIRMADA")
  );

  const [modo, setModo] = useState<"PEDIDO" | "RECEBIDO" | "PROPOSTA">(
    temPropostaValidada ? "PROPOSTA" : pedido ? "RECEBIDO" : "PEDIDO"
  );
  const [etapaProposta, setEtapaProposta] = useState<"DETALHES" | "CONFIRMACAO">("DETALHES");
  const prevTransitionKey = useRef<string>(`${modo}:${etapaProposta}`);

  useEffect(() => {
    const key = `${modo}:${etapaProposta}`;
    if (prevTransitionKey.current === key) return;
    prevTransitionKey.current = key;

    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 72 || rect.top > window.innerHeight - 160) {
      el.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [modo, etapaProposta]);

  function handleConsultaCriada(payload: ConsultaCriadaPayload) {
    setPedido(payload.pedido);
    setMensagemRecepcao(payload.mensagem);
    setFormValues(payload.valoresFormulario);
    if (
      payload.proposta &&
      (payload.pedido.estadoInterno === "PROPOSTA_DISPONIVEL" ||
        payload.pedido.estadoInterno === "RESERVA_CONFIRMADA")
    ) {
      setProposta(payload.proposta);
      setEtapaProposta("DETALHES");
      setModo("PROPOSTA");
      return;
    }
    setProposta(null);
    setModo("RECEBIDO");
  }

  function handleCorrigirPedido() {
    setEtapaProposta("DETALHES");
    setModo("PEDIDO");
  }

  async function handleNovoPedido() {
    await fetch("/api/consultas/aceder", { method: "DELETE" }).catch(() => undefined);
    setPedido(null);
    setProposta(null);
    setMensagemRecepcao("");
    setFormValues({});
    setEtapaProposta("DETALHES");
    setModo("PEDIDO");
  }

  return (
    <div ref={containerRef} id="consulta-fluxo" className="scroll-mt-24">
      {modo === "PROPOSTA" && pedido && proposta ? (
        <AreaReservadaConsulta
          opcoes={proposta.opcoes}
          mudancaExemplo={proposta.mudancaExemplo}
          duracaoMaximaMinutos={proposta.duracaoMaximaMinutos}
          prestadorPrevisto={proposta.prestadorPrevisto}
          pedidoInicial={pedido}
          dadosFormulario={formValues}
          tokenPrivado={tokenPrivado}
          etapaInicial={etapaProposta}
          onEtapaChange={setEtapaProposta}
          onCorrigirPedido={handleCorrigirPedido}
          onNovoPedido={handleNovoPedido}
        />
      ) : modo === "RECEBIDO" && pedido ? (
        <div className="mx-auto max-w-3xl bg-white p-7 md:p-10 space-y-6 border border-[#B69A62]/40">
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A58A55]">
              Análise pelo escritório
            </p>
            <ol className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
              <li className="text-emerald-700">1. Pedido</li>
              <li aria-hidden="true">/</li>
              <li className="font-semibold text-[#172B46]">2. Análise pelo escritório</li>
              <li aria-hidden="true">/</li>
              <li>3. Resposta privada</li>
            </ol>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 size={24} className="mt-0.5 shrink-0 text-emerald-700" />
            <div className="space-y-3">
              <h2 className="text-2xl font-semibold text-[#172B46]">
                PEDIDO DE CONSULTA RECEBIDO
              </h2>
              <p className="text-sm leading-7 text-[#172B46]">
                {mensagemRecepcao ||
                  `Recebemos o seu pedido com a referência ${pedido.referencia}.`}
              </p>
              <p className="text-sm leading-7 text-slate-600">
                A consulta ainda não está confirmada. O seu pedido será analisado pelo escritório,
                tendo em consideração a disponibilidade e eventuais conflitos de interesses.
              </p>
              <p className="text-sm leading-7 text-slate-700">
                <strong>Atenção:</strong> A submissão do pedido não suspende os prazos legais. Caso
                tenha um prazo próximo, procure assistência jurídica imediata, sem aguardar pela
                nossa resposta.
              </p>
            </div>
          </div>

          <dl className="grid gap-4 bg-[#F8F8F6] p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Referência</dt>
              <dd className="mt-1 font-semibold text-[#172B46]">{pedido.referencia}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Modalidade</dt>
              <dd className="mt-1 font-semibold text-[#172B46]">
                {pedido.modalidade === "PRESENCIAL"
                  ? "Presencialmente em Maputo"
                  : "Por videoconferência"}
              </dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wider text-slate-500">Prioridade</dt>
              <dd className="mt-1 font-semibold text-[#172B46]">
                {pedido.prioridade === "URGENTE" ? "Consulta urgente" : "Normal"}
              </dd>
            </div>
            {pedido.prazoLegal && (
              <div>
                <dt className="text-xs uppercase tracking-wider text-amber-800">
                  Prazo legal assinalado
                </dt>
                <dd className="mt-1 font-semibold text-amber-900">
                  {formatarDataPt(pedido.prazoLegal)}
                </dd>
              </div>
            )}
          </dl>

          <div className="flex gap-3 border-l-2 border-[#B69A62] bg-[#F8F8F6] p-4 text-sm leading-6 text-slate-600">
            <Clock3 size={20} className="mt-0.5 shrink-0 text-[#B69A62]" />
            <p>
              Após a análise do pedido, entraremos em contacto consigo pelo meio indicado. Caso
              possamos intervir, enviar-lhe-emos, em privado, a respectiva proposta de prestação de
              serviços jurídicos, para sua apreciação.
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link
              href="/"
              className="inline-flex w-full sm:w-auto items-center justify-center bg-[#172B46] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#B69A62] hover:text-[#172B46]"
            >
              Voltar à página inicial
            </Link>
            <button
              type="button"
              onClick={handleNovoPedido}
              className="inline-flex w-full sm:w-auto items-center justify-center border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#172B46] transition hover:border-[#B69A62]"
            >
              Enviar outro pedido
            </button>
          </div>
        </div>
      ) : (
        <RequestForm
          kind="consulta"
          defaultValues={formValues}
          onConsultaCriada={handleConsultaCriada}
        />
      )}
    </div>
  );
}
