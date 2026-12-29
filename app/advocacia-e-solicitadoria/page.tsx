import { Scale } from "lucide-react";
import Link from "next/link";
import { ServicePageLayout } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Advocacia e Solicitadoria Jurídica | NHAMPULE",
  description:
    "Aconselhamento jurídico e acompanhamento prático de documentos, certidões, registos e formalidades em Moçambique.",
};

export default function Page({ sectionMode = false }: { sectionMode?: boolean }) {
  return (
    <ServicePageLayout
      compact={sectionMode}
      headingLevel={sectionMode ? "h2" : "h1"}
      eyebrow=""
      title="Advocacia e Solicitadoria Jurídica"
      description=""
      icon={<Scale size={44} strokeWidth={1} />}
      showSectionLogo
      showHeroActions={!sectionMode}
    >
      <section className={`px-6 ${sectionMode ? "py-10 md:py-12" : "py-14 md:py-18"} md:px-10`}>
        <div className="mx-auto max-w-7xl space-y-6">
          <p className="max-w-4xl text-base leading-8 text-slate-600">
            Quem pretende comprar um apartamento pode precisar de esclarecer uma cláusula do contrato e de saber se existe uma hipoteca sobre o imóvel. Na consulta, analisamos o contrato e explicamos o que essa cláusula implica. No âmbito da solicitadoria, podemos pedir a certidão predial, conferir os registos e acompanhar as formalidades da aquisição.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/areas-de-actuacao"
              className="bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
            >
              Consultar as áreas de actuação
            </Link>
            <Link
              href="/servicos-de-solicitadoria"
              className="border border-[#172B46] px-6 py-4 text-sm font-semibold text-[#172B46] transition-colors hover:bg-slate-50"
            >
              Ver serviços de solicitadoria
            </Link>
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
