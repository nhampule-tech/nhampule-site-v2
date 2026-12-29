"use client";

import { useEffect, useRef, useState } from "react";
import RequestForm, { type ConsultaCriadaPayload } from "@/components/request-form";
import AreaReservadaConsulta, {
  type ConsultaOpcaoView,
  type MudancaExemploView,
  type PedidoConsultaResumo,
} from "@/components/consultas/area-reservada-consulta";
import ConfirmacaoPedidoCard from "@/components/consultas/confirmacao-pedido-card";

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
    if (modo === "RECEBIDO") return;

    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < 72 || rect.top > window.innerHeight - 160) {
      el.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [modo, etapaProposta]);

  function handleConsultaCriada(payload: ConsultaCriadaPayload) {
    setPedido(payload.pedido);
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
        <ConfirmacaoPedidoCard
          tipo="consulta"
          referencia={pedido.referencia}
          prazoLegal={pedido.prazoLegal || formValues.prazo_legal || ""}
          linhasResumo={[
            {
              label: "Modalidade",
              value:
                pedido.modalidade === "PRESENCIAL"
                  ? "Presencialmente em Maputo"
                  : "Por videoconferência",
            },
            {
              label: "Prioridade",
              value: pedido.prioridade === "URGENTE" ? "Urgente" : "Normal",
            },
          ]}
          onNovoPedido={handleNovoPedido}
        />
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
