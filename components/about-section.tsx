
import Link from "next/link";
import {
  ArrowRight,
  Scale,
  ShieldCheck,
  Target,
  BriefcaseBusiness,
  Landmark,
} from "lucide-react";
import { CardDescription, CardTitle } from "./ui/card";

const principles = [
  {
    icon: Scale,
    title: "Rigor técnico",
    description:
      "Análise cuidada de cada situação, com atenção ao enquadramento jurídico e às particularidades de cada caso.",
  },
  {
    icon: ShieldCheck,
    title: "Ética profissional",
    description:
      "Actuação orientada pela integridade, confidencialidade, responsabilidade e respeito pelos princípios profissionais.",
  },
  {
    icon: Target,
    title: "Visão estratégica",
    description:
      "Soluções jurídicas pensadas para responder às necessidades actuais e antecipar desafios futuros.",
  },
];

const practiceAreas = [
  "Advocacia e Contencioso",
  "Solicitadoria Jurídica",
  "Assessoria Regulatória",
  "Contratos e Compliance",
  "Arbitragem e Resolução de Litígios",
  "Propriedade Industrial",
];

export function AboutSection() {
  return (
    <section
      id="perfil"
      aria-labelledby="about-heading"
      className="overflow-hidden bg-white py-20 md:py-28"
    >

      <div className="w-full px-4 lg:px-10">

        <div className="lg:col-span-5">
          {/* <div className="inline-flex items-center gap-2 rounded-full border border-[#172B46] bg-[#172B46] p-4">
            <Scale strokeWidth={1.2} className="h-6 w-6 text-white" />
          </div> */}
          <div className="flex items-center gap-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#172B46] bg-[#172B46] py-8 px-4">
              <Scale strokeWidth={1.5} className="size-7 text-white" />
            </div>
            <h2
              id="about-heading"
              className="text-3xl font-semibold leading-tight text-[#172B46] md:text-4xl"
            >
              Perfil <br />Paulino Nhampule
            </h2>
          </div>

                      <CardTitle
                className="mt-8 text-xl font-semibold leading-tight text-[#172B46]"
              >
                Paulino Nhampule
              </CardTitle>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-8">
            <div>
              <CardDescription className="text-base leading-6 text-slate-600">
                Advogado inscrito na Ordem dos Advogados de Moçambique desde 2013, titular da carteira profissional n.º 1468. É Agente Oficial da Propriedade Industrial n.º 333, certificado pelo Instituto da Propriedade Industrial, IP, em Novembro de 2022.
              </CardDescription>
              <CardTitle
                className="mt-8 text-base font-semibold leading-tight text-[#172B46] md:text-lg"
              >
                Percurso na banca
              </CardTitle>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                Iniciou a actividade bancária em 2010, na área de gestão de clientes de um banco comercial moçambicano. Ainda nesse ano, passou a elaborar e a analisar contratos de financiamento e instrumentos de garantia. A partir de 2011, dedicou-se ao contencioso bancário, à reestruturação de dívidas e à recuperação de crédito.
              </CardDescription>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                De Abril de 2014 a Janeiro de 2023, exerceu o cargo de Director de Perfeição de Colaterais na filial moçambicana de um grupo bancário com presença em vários países africanos. No segmento da banca de empresas e de investimento, coordenou a análise jurídica, a constituição e o registo de garantias, incluindo hipotecas e penhores. Supervisionou também a custódia da respectiva documentação.
              </CardDescription>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                De Fevereiro de 2023 a Novembro de 2026, exerceu funções de direcção jurídica numa instituição de crédito. Assessorou os órgãos sociais em matérias de governação societária e regulação bancária. Entre 2023 e 2025, acumulou responsabilidades na área de conformidade.
              </CardDescription>
            </div>

            <div>
              {/* <CardDescription className="text-base leading-6 text-slate-600">
                Advogado inscrito na Ordem dos Advogados de Moçambique, carteira profissional n.º 1468. Exerce advocacia em regime individual, em Maputo. Acompanha particulares, empresas e instituições em matérias contratuais, bancárias, imobiliárias e contenciosas.
              </CardDescription> */}
              <CardTitle
                className="text-base font-semibold leading-tight text-[#172B46] md:text-lg"
              >
                Actividade na Ordem
              </CardTitle>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                No triénio 2026–2029, exerce o cargo de Vice-Presidente Regional Sul da Comissão de Defesa e Reforço das Prerrogativas dos Advogados (CDRPA) da Ordem dos Advogados de Moçambique.
              </CardDescription>
              <CardTitle
                className="mt-8 text-base font-semibold leading-tight text-[#172B46] md:text-lg"
              >
                Docência e formação académica
              </CardTitle>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                É professor universitário. Desde 2025, lecciona a disciplina de Direito das Tecnologias de Informação e Comunicação (TIC), na qual aborda temas como a privacidade, a contratação electrónica e a responsabilidade jurídica pelo uso das tecnologias.
              </CardDescription>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                É licenciado em Ciências Jurídicas, Económicas e Empresariais e pós-graduado em Metodologias de Ensino. Tem formação avançada em conformidade bancária.
              </CardDescription>
              <CardTitle
                className="mt-8 text-base font-semibold leading-tight text-[#172B46] md:text-lg"
              >
                Publicação
              </CardTitle>
              <CardDescription className="mt-3 text-base leading-6 text-slate-600">
                Em 2024, publicou o artigo «A Solicitadoria Jurídica no Ordenamento Jurídico Moçambicano».
              </CardDescription>
            </div>
          </div>

        </div>


        {/* Section header */}
        <div className="hidden grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">

          <div className="lg:col-span-5">
            {/* <div className="inline-flex items-center gap-2 rounded-full border border-[#B69A62]/30 bg-[#B69A62]/10 px-4 py-2">
              <Scale className="h-4 w-4 text-[#96783F]" />
              <span className="text-xs font-medium uppercase tracking-[0.15em] text-[#96783F]">
                Identidade institucional
              </span>
            </div> */}

            <div className="inline-flex items-center gap-2 rounded-full border border-[#172B46] bg-[#172B46] p-4">
              <Scale strokeWidth={1.2} className="size-10 text-white" />
            </div>


            <h2
              id="about-heading"
              className="mt-7 text-3xl font-semibold leading-tight text-[#172B46] md:text-4xl"
            >
              Perfil <br />Paulino Nhampule
              {/* <span className="mt-2 block font-normal text-[#B69A62]">
                Compromisso com o Direito.
              </span> */}
            </h2>

            <CardDescription className="mt-3 text-base leading-6 text-slate-600">
              Advogado inscrito na Ordem dos Advogados de Moçambique, carteira profissional n.º 1468. Exerce advocacia em regime individual, em Maputo. Acompanha particulares, empresas e instituições em matérias contratuais, bancárias, imobiliárias e contenciosas.
            </CardDescription>

            <CardTitle
              className="mt-7 text-sm font-semibold leading-tight text-[#172B46] md:text-xl"
            >
              Da banca à prática do escritório
            </CardTitle>

            <CardDescription className="mt-3 text-base leading-6 text-slate-600">
              Iniciou a actividade bancária em 2010, na área de gestão de clientes de um banco comercial moçambicano. Ainda nesse ano, passou a elaborar e a analisar contratos de financiamento e instrumentos de garantia. A partir de 2011, dedicou-se ao contencioso bancário, à reestruturação de dívidas e à recuperação de crédito.
            </CardDescription>

            <CardDescription className="mt-3 text-base leading-6 text-slate-600">
              De Abril de 2014 a Janeiro de 2023, exerceu o cargo de Director de Perfeição de Colaterais na filial moçambicana de um grupo bancário com presença em vários países africanos. No segmento da banca de empresas e de investimento, coordenou a análise jurídica, a constituição e o registo de garantias, incluindo hipotecas e penhores. Supervisionou também a custódia da respectiva documentação.
            </CardDescription>

            <CardDescription className="mt-3 text-base leading-6 text-slate-600">
              De Fevereiro de 2023 a Novembro de 2026, exerceu funções de direcção jurídica numa instituição de crédito. Assessorou os órgãos sociais em matérias de governação societária e regulação bancária. Entre 2023 e 2025, acumulou responsabilidades na área de conformidade.
            </CardDescription>

            {/* <Link
              href="/sobre-nos"
              className="group mt-8 inline-flex items-center gap-3 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#96783F]"
            >
              Conheça melhor o escritório
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link> */}
          </div>

          {/* Institutional highlight */}
          <div className="relative lg:col-span-7">
            <div className="relative flex min-h-105 flex-col justify-between overflow-hidden rounded-none bg-[#172B46] p-8 md:min-h-[480px] md:p-12">

              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
              <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-[#B69A62]/20" />

              <div className="relative z-10">
                {/* <p className="text-base font-medium text-[#C6A96C]">
                  A nossa actuação
                </p> */}

                <h3 className="mt-7 max-w-xl text-3xl font-medium leading-snug text-white md:text-4xl">
                  Da banca à prática do escritório
                </h3>

                <p className="mt-6 max-w-lg text-base leading-7 text-slate-300">
                  Iniciou a actividade bancária em 2010, na área de gestão de clientes de um banco comercial moçambicano. Ainda nesse ano, passou a elaborar e a analisar contratos de financiamento e instrumentos de garantia. A partir de 2011, dedicou-se ao contencioso bancário, à reestruturação de dívidas e à recuperação de crédito.
                </p>
              </div>

              <div className="relative z-10 mt-12 grid grid-cols-1 gap-5 border-t border-white/15 pt-7 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <BriefcaseBusiness strokeWidth={0.9} className="mt-1 size-5 shrink-0 text-[#C6A96C]" />
                  <div>
                    <p className="text-sm text-white">
                      Particulares e empresas
                    </p>
                    <p className="mt-2 text-sm leading-snug text-slate-400">
                      Assistência jurídica ajustada a diferentes
                      necessidades.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Landmark strokeWidth={0.9} className="mt-1 size-5 shrink-0 text-[#C6A96C]" />
                  <div>
                    <p className="text-sm text-white">
                      Contexto moçambicano
                    </p>
                    <p className="mt-2 text-sm leading-snug text-slate-400">
                      Conhecimento do enquadramento jurídico nacional.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
