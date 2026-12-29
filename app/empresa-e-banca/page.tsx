import { ChevronDown, Landmark } from "lucide-react";
import Link from "next/link";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Empresas e Banca | NHAMPULE",
  description:
    "Acompanhamento jurídico por departamento para empresas, instituições financeiras e organizações em Moçambique.",
};

const departamentos = [
  {
    titulo: "Administração e secretariado",
    texto:
      "Preparamos convocatórias, actas e procurações. Acompanhamos o registo das deliberações e conferimos se as certidões actualizadas reflectem a composição dos órgãos sociais e a forma de obrigar a entidade.",
  },
  {
    titulo: "Operações e compras",
    texto:
      "Revemos contratos com fornecedores, verificamos os poderes de assinatura e organizamos pedidos de licenças e respectivas renovações. Identificamos as autorizações de que depende o início de uma actividade.",
  },
  {
    titulo: "Crédito, risco e recuperação",
    texto:
      "Analisamos contratos de financiamento e garantias, acompanhamos registos e verificamos as condições documentais de desembolso. Em caso de incumprimento, avaliamos a cobrança extrajudicial, a reestruturação da dívida e a via judicial.",
  },
  {
    titulo: "Recursos humanos",
    texto:
      "Apoiamos a elaboração de contratos de trabalho, o tratamento de questões disciplinares e a organização dos documentos necessários à contratação de trabalhadores estrangeiros.",
  },
  {
    titulo: "Assuntos jurídicos, finanças e conformidade",
    texto:
      "Preparamos pareceres, acompanhamos pedidos de autoridades e ajudamos a organizar as obrigações por prazo, responsável e documento comprovativo.",
  },
] as const;

export default function Page({ sectionMode = false }: { sectionMode?: boolean }) {
  return (
    <ServicePageLayout
      showSectionLogo
      compact={sectionMode}
      headingLevel={sectionMode ? "h2" : "h1"}
      eyebrow=""
      title="Empresas e Banca"
      description="Depois da assinatura de um contrato de crédito, pode faltar o registo de uma garantia. Quando muda a gerência de uma empresa, pode ser necessário actualizar os poderes de representação. Acompanhamos os actos necessários e informamos a equipa responsável sobre o que falta concluir."
      icon={<Landmark size={44} strokeWidth={1} />}
      showHeroActions={!sectionMode}
    >
      <section className={`px-6 ${sectionMode ? "py-10 md:py-12" : "py-14 md:py-18"} md:px-10`}>
        <div className="mx-auto max-w-7xl space-y-10">
          <div>
            <SectionHeading eyebrow="" title="Apoio por departamento" />
            <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
              {departamentos.map((dep, idx) => (
                <details
                  key={dep.titulo}
                  className="group"
                  open={idx === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-base font-semibold text-[#172B46] transition-colors hover:bg-[#FAF9F6]">
                    <span>{dep.titulo}</span>
                    <ChevronDown
                      size={18}
                      className="shrink-0 text-[#B69A62] transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <div className="border-t border-slate-100 px-6 py-5 text-sm leading-7 text-slate-600">
                    {dep.texto}
                  </div>
                </details>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <article className="border border-slate-200 bg-white p-7">
              <h3 className="text-xl font-semibold text-[#172B46]">
                O que recebe a instituição?
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                Numa diligência pontual, entregamos o comprovativo do acto e indicamos as pendências. No acompanhamento regular, podemos acordar um relatório por processo com a data de entrada, o estado do pedido, a próxima acção e o responsável por essa acção.
              </p>
            </article>

            <article className="border border-[#B69A62]/45 bg-[#FAF9F6] p-7">
              <h3 className="text-xl font-semibold text-[#172B46]">
                Assessoria Jurídica em Regime de Avença
              </h3>
              <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                <p>
                  Prestamos assistência jurídica continuada a empresas, instituições financeiras e outras entidades públicas e privadas. Acordamos com cada instituição o âmbito da avença, tendo em conta a natureza, o volume e a frequência dos pedidos.
                </p>
                <p>
                  O acompanhamento pode abranger a assessoria jurídica preventiva, a revisão de contratos, a conformidade legal e regulamentar, a solicitadoria jurídica e o contencioso. Definimos em conjunto os assuntos abrangidos, os interlocutores e a forma de comunicar o andamento de cada processo.
                </p>
              </div>
            </article>

            <article className="border border-slate-200 bg-white p-7">
              <h3 className="text-xl font-semibold text-[#172B46]">
                Como apresentar um pedido institucional
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                Indique a entidade, o departamento, o objectivo e o prazo relevante. Para pedidos recorrentes, acrescente o volume aproximado e a periodicidade. No primeiro contacto, omita dados de trabalhadores, clientes e devedores.
              </p>
            </article>
          </div>

          <div>
            <Link
              href="/pedido-institucional"
              className="inline-flex bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
            >
              Apresentar pedido institucional
            </Link>
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
