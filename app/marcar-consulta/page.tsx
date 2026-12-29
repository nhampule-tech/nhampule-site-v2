import { Suspense } from "react";
import { cookies } from "next/headers";
import { ServicePageLayout } from "@/components/pages/service-page-layout";
import ConsultaFluxo from "@/components/consultas/consulta-fluxo";
import {
  CONSULTA_COOKIE_NAME,
  CONSULTA_SESSION_COOKIE_NAME,
  lerSessaoPedido,
  obterPedidoPorReferencia,
} from "@/lib/consultas/pedidos-store.server";
import { buildPropostaViewData } from "@/lib/consultas/proposta-view.server";

export const metadata = {
  title: "Marcar consulta jurídica | NHAMPULE",
  description:
    "Peça uma consulta por videoconferência ou presencial em Maputo. Indique a sua disponibilidade e se existe algum prazo em curso.",
};

async function ConsultaFluxoLoader() {
  const cookieStore = await cookies();
  const sessaoToken = cookieStore.get(CONSULTA_SESSION_COOKIE_NAME)?.value ?? "";
  const refCookie = cookieStore.get(CONSULTA_COOKIE_NAME)?.value ?? "";
  const pedidoInicial =
    (sessaoToken ? lerSessaoPedido(sessaoToken) : null) ??
    (refCookie ? obterPedidoPorReferencia(refCookie) : null);

  // REGRA EOAM / Nota Interna (26 Dez 2026):
  // Nunca disponibilizar proposta, honorários ou meios de pagamento antes da validação pelo escritório.
  const validadoPeloEscritorio =
    pedidoInicial?.estadoInterno === "PROPOSTA_DISPONIVEL" ||
    pedidoInicial?.estadoInterno === "RESERVA_CONFIRMADA";

  const propostaInicial = validadoPeloEscritorio ? buildPropostaViewData() : null;

  return (
    <ConsultaFluxo
      pedidoInicial={pedidoInicial}
      propostaInicial={propostaInicial}
    />
  );
}

export default function Page() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow="NHAMPULE"
      title="Marcar consulta"
      description="Escolha uma consulta por videoconferência ou presencial na Cidade de Maputo. Indique a data e o período da sua preferência, segundo a hora de Maputo."
      primaryLabel="Preencher o pedido"
      primaryHref="#consulta-fluxo"
    >
      <section className="px-6 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-4xl">
          <Suspense fallback={<ConsultaFluxo />}>
            <ConsultaFluxoLoader />
          </Suspense>
        </div>
      </section>
    </ServicePageLayout>
  );
}
