import { Compass, Eye, Scale, ShieldCheck } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Sobre nós | NHAMPULE",
  description:
    "Escritório em Maputo. Os nossos valores na prática e resumo do percurso de Paulino Nhampule.",
};

const valores = [
  {
    title: "Independência",
    description:
      "Antes de aceitar um assunto, verificamos se existe algum conflito de interesses que nos impeça de intervir.",
    icon: Compass,
  },
  {
    title: "Clareza",
    description:
      "Explicamos as alternativas, acordamos consigo o trabalho a realizar e identificamos as decisões que dependem da sua autorização.",
    icon: Eye,
  },
  {
    title: "Segredo profissional",
    description:
      "Protegemos a informação que nos confia desde o primeiro contacto. Se for útil envolver outro advogado ou profissional, esclarecemos consigo qual será a sua intervenção e que informação poderá ser partilhada.",
    icon: ShieldCheck,
  },
] as const;

export default function Page({ sectionMode = false }: { sectionMode?: boolean }) {
  return (
    <ServicePageLayout
      showSectionLogo
      compact={sectionMode}
      headingLevel={sectionMode ? "h2" : "h1"}
      eyebrow=""
      title="Sobre nós"
      description="A NHAMPULE é um escritório de advocacia com domicílio profissional na Cidade de Maputo, sob a responsabilidade de Paulino Nhampule. Atendemos por videoconferência e presencialmente, mediante marcação."
      icon={<Scale size={54} strokeWidth={1} />}
      showHeroActions={!sectionMode}
    >
      <section className={`px-6 ${sectionMode ? "py-10 md:py-12" : "py-14 md:py-18"} md:px-10`}>
        <div className="mx-auto max-w-7xl space-y-10 text-base leading-8 text-slate-600">
          {/* 3 valores exactos do guião */}
          <div className="space-y-6">
            <SectionHeading eyebrow="" title="Os nossos valores na prática" />
            <div className="grid gap-5 md:grid-cols-3">
              {valores.map((valor) => {
                const Icon = valor.icon;
                return (
                  <article
                    key={valor.title}
                    className="border border-slate-200 bg-white p-6 transition-colors hover:border-[#B69A62]"
                  >
                    <div className="flex h-10 w-10 items-center justify-center border border-[#B69A62]/40 bg-[#F8F8F6] text-[#B69A62]">
                      <Icon size={20} strokeWidth={1.5} />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-[#172B46]">
                      {valor.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-slate-600">
                      {valor.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Paulino Nhampule — ligação única ao perfil completo */}
          <div className="grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-[0.75fr_1.25fr] md:items-center md:gap-12">
            <div className="relative aspect-[4/4] max-h-[380px] w-full overflow-hidden bg-[#172B46] md:aspect-auto md:min-h-[340px]">
              <Image
                src="/himself.png"
                alt="Paulino Nhampule"
                fill
                sizes="(max-width: 767px) 100vw, 40vw"
                className="object-cover object-top"
              />
            </div>
            <div className="space-y-4">
              <SectionHeading eyebrow="Advogado responsável" title="Paulino Nhampule" />
              <p>
                Advogado inscrito na Ordem dos Advogados de Moçambique desde 2013, titular da carteira profissional n.º 1468. É Agente Oficial da Propriedade Industrial n.º 333 e professor universitário de Direito das Tecnologias de Informação e Comunicação.
              </p>
              <p>
                O seu percurso na banca, entre 2010 e 2026, incluiu a contratação de financiamentos, a constituição de garantias, a recuperação de crédito e a direcção jurídica.
              </p>
              <div className="pt-2">
                <Link
                  href="/perfil-paulino-nhampule"
                  className="inline-flex bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
                >
                  Conhecer o perfil completo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
