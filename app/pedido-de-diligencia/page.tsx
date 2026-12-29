import { ServicePageLayout } from "@/components/pages/service-page-layout";
import RequestForm from "@/components/request-form";
export const metadata = {
  title: "Pedir uma diligência | NHAMPULE",
  description:
    "Indique o documento ou acto pretendido, a localidade e a entidade competente para que o escritório possa analisar o pedido.",
};
export default function Page() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow="NHAMPULE"
      title="Pedir diligência"
      description="Identifique o documento que pretende obter ou o acto que precisa de praticar. Se já tiver apresentado um pedido, indique apenas a fase em que se encontra."
      primaryLabel="Preencher o pedido"
      primaryHref="#primeiro-campo"
      showSecondaryAction={false}
    >
      <section className="px-6 py-12 md:px-10 md:py-16">
        <div className="mx-auto max-w-4xl">
          <RequestForm kind="diligencia" />
        </div>
      </section>
    </ServicePageLayout>
  );
}
