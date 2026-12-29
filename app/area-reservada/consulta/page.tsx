import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Clock3, Lock, ShieldAlert } from "lucide-react";
import { ServicePageLayout } from "@/components/pages/service-page-layout";
import ConsultaFluxo from "@/components/consultas/consulta-fluxo";
import {
  CONSULTA_COOKIE_NAME,
  CONSULTA_SESSION_COOKIE_NAME,
  lerSessaoPedido,
  obterPedidoPorReferencia,
  validarTokenAcessoProposta,
} from "@/lib/consultas/pedidos-store.server";
import { buildPropostaViewData } from "@/lib/consultas/proposta-view.server";

export const metadata: Metadata = {
  title: "Área privada — Proposta e confirmação | NHAMPULE",
  description:
    "Consulta privada da proposta de honorários validada pelo escritório e confirmação da consulta.",
  robots: {
    index: false,
    follow: false,
  },
};

async function AreaReservadaConsultaLoader({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token: tokenParam } = await searchParams;
  const token = (tokenParam ?? "").trim();

  if (token) {
    const validacao = validarTokenAcessoProposta(token);
    if (!validacao.valido || !validacao.referencia) {
      return (
        <div className="mx-auto max-w-2xl border border-amber-200 bg-white p-8 md:p-10">
          <div className="flex items-start gap-3">
            <ShieldAlert size={22} className="mt-0.5 shrink-0 text-amber-700" />
            <div className="space-y-3 text-sm leading-7 text-slate-600">
              <h2 className="text-xl font-semibold text-[#172B46]">
                {validacao.motivo === "expirado"
                  ? "Ligação privada expirada"
                  : "Acesso privado não autorizado"}
              </h2>
              <p>
                {validacao.motivo === "expirado"
                  ? "O prazo de validade desta ligação individual terminou. Para receber uma nova proposta actualizada, contacte o escritório."
                  : "Não foi possível validar esta ligação individual. Por motivos de confidencialidade, o acesso à proposta privada é reservado apenas ao destinatário autorizado."}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/marcar-consulta"
                  className="inline-flex bg-[#172B46] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#243D5D]"
                >
                  Novo pedido de consulta
                </Link>
                <a
                  href="mailto:consultas@nhampule.com"
                  className="inline-flex border border-[#172B46] px-5 py-3 text-xs font-semibold text-[#172B46] transition hover:bg-slate-50"
                >
                  consultas@nhampule.com
                </a>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const pedido = obterPedidoPorReferencia(validacao.referencia);
    if (!pedido || pedido.estadoInterno === "AGUARDA_VERIFICACAO") {
      return (
        <div className="mx-auto max-w-2xl border border-slate-200 bg-white p-8 md:p-10">
          <div className="flex items-start gap-3">
            <Clock3 size={22} className="mt-0.5 shrink-0 text-[#B69A62]" />
            <div className="space-y-3 text-sm leading-7 text-slate-600">
              <h2 className="text-xl font-semibold text-[#172B46]">
                Pedido em análise pelo escritório
              </h2>
              <p>
                A proposta para a referência <strong>{validacao.referencia}</strong> ainda não foi
                libertada pelo escritório. Não é exigido qualquer pagamento nesta fase.
              </p>
            </div>
          </div>
        </div>
      );
    }

    const proposta = buildPropostaViewData();
    return (
      <ConsultaFluxo
        pedidoInicial={pedido}
        propostaInicial={proposta}
        tokenPrivado={token}
      />
    );
  }

  const cookieStore = await cookies();
  const sessaoToken = cookieStore.get(CONSULTA_SESSION_COOKIE_NAME)?.value ?? "";
  const refCookie = cookieStore.get(CONSULTA_COOKIE_NAME)?.value ?? "";
  const pedidoInicial =
    (sessaoToken ? lerSessaoPedido(sessaoToken) : null) ??
    (refCookie ? obterPedidoPorReferencia(refCookie) : null);

  if (!pedidoInicial) {
    redirect("/marcar-consulta");
  }

  const validadoPeloEscritorio =
    pedidoInicial.estadoInterno === "PROPOSTA_DISPONIVEL" ||
    pedidoInicial.estadoInterno === "RESERVA_CONFIRMADA";

  if (!validadoPeloEscritorio) {
    return (
      <div className="mx-auto max-w-2xl border border-slate-200 bg-white p-8 md:p-10">
        <div className="flex items-start gap-3">
          <Clock3 size={22} className="mt-0.5 shrink-0 text-[#B69A62]" />
          <div className="space-y-3 text-sm leading-7 text-slate-600">
            <h2 className="text-xl font-semibold text-[#172B46]">
              PEDIDO DE CONSULTA RECEBIDO
            </h2>
            <p>
              Recebemos o seu pedido com a referência <strong>{pedidoInicial.referencia}</strong>.
            </p>
            <p>
              A consulta ainda não está confirmada. O seu pedido será analisado pelo escritório,
              tendo em consideração a disponibilidade e eventuais conflitos de interesses.
            </p>
            <p className="text-slate-700">
              <strong>Atenção:</strong> A submissão do pedido não suspende os prazos legais. Caso
              tenha um prazo próximo, procure assistência jurídica imediata, sem aguardar pela nossa
              resposta.
            </p>
            <p className="border-l-2 border-[#B69A62] bg-[#F8F8F6] p-4 text-slate-600">
              Após a análise do pedido, entraremos em contacto consigo pelo meio indicado. Caso
              possamos intervir, enviar-lhe-emos, em privado, a respectiva proposta de prestação de
              serviços jurídicos, para sua apreciação.
            </p>
            <div className="pt-2">
              <Link
                href="/marcar-consulta"
                className="inline-flex border border-[#172B46] px-5 py-3 text-xs font-semibold text-[#172B46] transition hover:bg-slate-50"
              >
                Voltar à página de marcação
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const proposta = buildPropostaViewData();

  return (
    <ConsultaFluxo
      pedidoInicial={pedidoInicial}
      propostaInicial={proposta}
    />
  );
}

export default function AreaReservadaConsultaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow="Área privada"
      title="Proposta privada e confirmação"
      description="Consulte os honorários, prazos e condições validados pelo escritório. Depois de aceitar, siga para a confirmação e pagamento."
      icon={<Lock size={54} strokeWidth={1} />}
      showHeroActions={false}
    >
      <section className="px-6 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-4xl">
          <Suspense
            fallback={
              <div className="mx-auto max-w-3xl bg-white p-8 text-sm text-slate-600">
                A verificar o acesso privado...
              </div>
            }
          >
            <AreaReservadaConsultaLoader searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </ServicePageLayout>
  );
}
