import { ServicePageLayout } from "@/components/pages/service-page-layout";
import RequestForm from "@/components/request-form";
export const metadata = {
  title: "Pedidos institucionais | NHAMPULE",
  description:
    "Apresente um pedido de apoio jurídico pontual ou regular para a sua empresa, instituição financeira ou organização.",
};
export default function Page() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow="NHAMPULE"
      title="Apresentar pedido institucional"
      description="Indique que departamento solicita o apoio e o que a instituição precisa de receber no final. Se pretender acompanhamento regular, pode indicar a frequência e o volume aproximado dos pedidos."
    >
      <section className="px-6 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-4xl">
          <RequestForm kind="institucional" />
        </div>
      </section>
    </ServicePageLayout>
  );
}
