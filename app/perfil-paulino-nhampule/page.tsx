import Image from "next/image";
import { Scale } from "lucide-react";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Paulino Nhampule | Advogado em Moçambique",
  description:
    "Conheça o percurso de Paulino Nhampule na advocacia, na banca, na propriedade industrial e na docência universitária.",
};

export default function Page() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow="Perfil do Advogado"
      title="Paulino Nhampule"
      description=""
      icon={<Scale size={54} strokeWidth={1} />}
    >
      <section className="px-6 py-14 md:px-10 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[0.8fr_1.2fr] md:items-start md:gap-12">
          <div className="relative aspect-[4/4.6] w-full overflow-hidden bg-[#172B46] md:sticky md:top-24 md:min-h-[420px]">
            <Image
              src="/himself.png"
              alt="Paulino Nhampule"
              fill
              sizes="(max-width: 767px) 100vw, 40vw"
              className="object-cover object-top"
              priority
            />
          </div>

          <div className="space-y-5 text-base leading-8 text-slate-600">
            <p>
              Advogado inscrito na Ordem dos Advogados de Moçambique desde 2013, titular da carteira profissional n.º 1468.
            </p>
            <p>
              É Agente Oficial da Propriedade Industrial n.º 333, certificado pelo Instituto da Propriedade Industrial, IP, em Novembro de 2022.
            </p>

            <div className="pt-4">
              <SectionHeading eyebrow="" title="Percurso na banca" />
              <div className="space-y-4">
                <p>
                  Iniciou a actividade bancária em 2010, na área de gestão de clientes de um banco comercial moçambicano. Ainda nesse ano, passou a elaborar e a analisar contratos de financiamento e instrumentos de garantia. A partir de 2011, dedicou-se ao contencioso bancário, à reestruturação de dívidas e à recuperação de crédito.
                </p>
                <p>
                  De Abril de 2014 a Janeiro de 2023, exerceu o cargo de Director de Perfeição de Colaterais na filial moçambicana de um grupo bancário com presença em vários países africanos. No segmento da banca de empresas e de investimento, coordenou a análise jurídica, a constituição e o registo de garantias, incluindo hipotecas e penhores. Supervisionou também a custódia da respectiva documentação.
                </p>
                <p>
                  De Fevereiro de 2023 a Novembro de 2026, exerceu funções de direcção jurídica numa instituição de crédito. Assessorou os órgãos sociais em matérias de governação societária e regulação bancária. Entre 2023 e 2025, acumulou responsabilidades na área de conformidade.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <SectionHeading eyebrow="" title="Actividade na Ordem" />
              <p>
                No triénio 2026–2029, exerce o cargo de Vice-Presidente Regional Sul da Comissão de Defesa e Reforço das Prerrogativas dos Advogados (CDRPA) da Ordem dos Advogados de Moçambique.
              </p>
            </div>

            <div className="pt-4">
              <SectionHeading eyebrow="" title="Docência e formação académica" />
              <div className="space-y-4">
                <p>
                  É professor universitário. Desde 2025, lecciona a disciplina de Direito das Tecnologias de Informação e Comunicação (TIC), na qual aborda temas como a privacidade, a contratação electrónica e a responsabilidade jurídica pelo uso das tecnologias.
                </p>
                <p>
                  É licenciado em Ciências Jurídicas, Económicas e Empresariais e pós-graduado em Metodologias de Ensino. Tem formação avançada em conformidade bancária.
                </p>
              </div>
            </div>

            <div className="pt-4">
              <SectionHeading eyebrow="" title="Publicação" />
              <p>
                Em 2024, publicou o artigo «A Solicitadoria Jurídica no Ordenamento Jurídico Moçambicano».
              </p>
            </div>
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
