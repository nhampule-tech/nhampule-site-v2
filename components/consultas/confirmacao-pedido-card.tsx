"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, CheckCircle2, Copy } from "lucide-react";
import { formatarDataPt } from "@/lib/format-date";

export type ConfirmacaoResumoLinha = {
  label: string;
  value: string;
};

type Props = {
  tipo: "consulta" | "diligencia";
  referencia: string;
  linhasResumo: ConfirmacaoResumoLinha[];
  prazoLegal?: string;
  onNovoPedido?: () => void;
  novoPedidoHref?: string;
};

export default function ConfirmacaoPedidoCard({
  tipo,
  referencia,
  linhasResumo,
  prazoLegal = "",
  onNovoPedido,
  novoPedidoHref = tipo === "diligencia" ? "/pedido-de-diligencia" : "/marcar-consulta",
}: Props) {
  const [copiada, setCopiada] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const frameId = window.requestAnimationFrame(() => {
      const targetTop = el.getBoundingClientRect().top + window.scrollY - 78;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "instant" });
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const isDiligencia = tipo === "diligencia";
  const prazoFormatado = prazoLegal ? formatarDataPt(prazoLegal) : "";
  const linhas = [
    { label: "Referência", value: referencia },
    ...linhasResumo.filter((item) => Boolean(item.value.trim())),
  ];

  const titulo = isDiligencia
    ? "Pedido de diligência recebido"
    : "Pedido de consulta recebido";
  const subtitulo = isDiligencia
    ? "A diligência ainda não foi apresentada à entidade competente."
    : "A consulta ainda não está marcada.";
  const textoProximoPasso = isDiligencia
    ? "O escritório analisará a diligência pretendida e a eventual existência de conflitos de interesses. Entraremos em contacto consigo pelo meio indicado e, caso possamos intervir, enviar-lhe-emos uma proposta em privado, para sua apreciação."
    : "O escritório verificará a disponibilidade e a eventual existência de conflitos de interesses. Entraremos em contacto consigo pelo meio indicado e, caso possamos intervir, enviar-lhe-emos uma proposta em privado, para sua apreciação.";

  async function copiarReferencia() {
    if (!referencia) return;
    try {
      await navigator.clipboard.writeText(referencia);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = referencia;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      document.body.removeChild(temp);
    }
    setCopiada(true);
    window.setTimeout(() => setCopiada(false), 2400);
  }

  return (
    <div
      ref={cardRef}
      className="mx-auto max-w-xl scroll-mt-20 border border-slate-200/90 bg-white px-6 pb-8 pt-5 text-left shadow-sm hyphens-none sm:px-9 sm:pb-10 sm:pt-6"
    >
      {/* Indicador simplificado das três etapas (sem repetir a marca NHAMPULE) */}
      <div className="border-b border-[#B69A62]/45 pb-4">
        <ol
          aria-label="Etapas do pedido"
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-sm"
        >
          <li className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
            <CheckCircle2 size={16} strokeWidth={2.2} aria-hidden="true" />
            <span>Pedido</span>
          </li>
          <li aria-hidden="true" className="text-slate-300">
            /
          </li>
          <li className="font-bold text-[#172B46]" aria-current="step">
            2. Análise
          </li>
          <li aria-hidden="true" className="text-slate-300">
            /
          </li>
          <li className="text-slate-400">3. Resposta</li>
        </ol>
        <p className="mt-2 text-center text-[11px] leading-5 text-slate-500 hyphens-none">
          Estas etapas indicam o percurso habitual do pedido e não são actualizadas em tempo real.
        </p>
      </div>

      {/* Título principal e nota imediata */}
      <div className="mt-6 text-left">
        <div className="flex items-start gap-3">
          <CheckCircle2
            size={28}
            strokeWidth={2}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-emerald-700"
          />
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold leading-tight tracking-tight text-[#172B46] outline-none sm:text-[27px]"
          >
            {titulo}
          </h2>
        </div>
        <p className="mt-2 pl-10 text-justify text-[15px] leading-6 text-[#172B46] hyphens-none">
          {subtitulo}
        </p>
      </div>

      {/* Quadro único compacto */}
      <dl className="mt-6 space-y-2.5 bg-[#F6F6F4] px-5 py-4 text-left text-sm sm:px-6">
        {linhas.map((item) => {
          const isRef = item.label === "Referência";
          return (
            <div
              key={item.label}
              className="grid grid-cols-[minmax(96px,38%)_1fr] items-baseline gap-x-4"
            >
              <dt className="text-slate-500">{item.label}</dt>
              <dd className="text-left font-bold text-[#172B46] break-words hyphens-none">
                {isRef ? (
                  <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{item.value}</span>
                    <button
                      type="button"
                      onClick={copiarReferencia}
                      aria-label="Copiar referência"
                      title="Copiar referência"
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200/70 hover:text-[#172B46]"
                    >
                      {copiada ? (
                        <Check size={14} className="text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Copy size={14} aria-hidden="true" />
                      )}
                      <span className="sr-only">Copiar referência</span>
                    </button>
                    {copiada && (
                      <span
                        role="status"
                        className="text-xs font-medium text-emerald-700"
                      >
                        Referência copiada
                      </span>
                    )}
                  </span>
                ) : (
                  item.value
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {/* Separador dourado + aviso de prazo (condicionado exclusivamente à existência de data) */}
      <div className="mt-6 border-t border-[#B69A62]/45 pt-5 text-left">
        {prazoFormatado ? (
          <div className="border-l-2 border-[#B69A62] bg-[#FBF7EE] px-4 py-3.5 text-left hyphens-none">
            <p className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#7A612E]">
              Prazo indicado por si
            </p>
            <p className="mt-1 text-left text-base font-bold text-[#172B46]">
              {prazoFormatado}
            </p>
            <p className="mt-2 text-justify text-sm leading-6 text-[#6E5728] hyphens-none">
              O envio do pedido não suspende prazos legais. Procure assistência jurídica de
              imediato, sem aguardar pela nossa resposta.
            </p>
          </div>
        ) : (
          <p className="text-justify text-sm leading-6 text-[#7A612E] hyphens-none">
            O envio do pedido não suspende prazos legais. Se tiver um prazo em curso, procure
            assistência jurídica sem aguardar pela nossa resposta.
          </p>
        )}
      </div>

      {/* Informação complementar */}
      <div className="mt-7 text-left">
        <h3 className="text-xl font-bold text-[#172B46]">Próximos passos</h3>
        <p className="mt-2.5 text-justify text-sm leading-7 text-slate-700 hyphens-none">
          {textoProximoPasso}
        </p>
      </div>

      {/* Botões finais */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <Link
          href="/"
          className="inline-flex w-full items-center justify-center bg-[#172B46] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#243D5D]"
        >
          Voltar à página inicial
        </Link>
        {onNovoPedido ? (
          <button
            type="button"
            onClick={onNovoPedido}
            className="text-sm font-semibold text-[#172B46] underline underline-offset-4 transition hover:text-[#B69A62]"
          >
            Enviar outro pedido
          </button>
        ) : (
          <Link
            href={novoPedidoHref}
            className="text-sm font-semibold text-[#172B46] underline underline-offset-4 transition hover:text-[#B69A62]"
          >
            Enviar outro pedido
          </Link>
        )}
      </div>
    </div>
  );
}
