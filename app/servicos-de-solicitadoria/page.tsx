import Link from "next/link";
import { ArrowUpRight, FileCheck2 } from "lucide-react";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Serviços de Solicitadoria Jurídica | NHAMPULE",
  description:
    "Pedidos de certidões, procurações, registos, licenças, garantias e marcas em Moçambique. Saiba como pedir e acompanhar uma diligência.",
};

const rubricas = [
  {
    titulo: "Certidões, registos e averbamentos",
    texto:
      "Pedimos certidões e acompanhamos registos civis, prediais, automóveis e de entidades legais. Se houver divergências nos nomes, datas ou outros elementos, analisamos a documentação e preparamos o pedido de rectificação adequado.",
    fichas: [
      { id: "registo-notariado", label: "Direito de Registo e Notariado" },
      {
        id: "certidoes-legalizacao",
        label: "Certidões, Averbamentos e Legalização de Documentos",
      },
    ],
  },
  {
    titulo: "Procurações, escrituras e actos notariais",
    texto:
      "Redigimos procurações com os poderes necessários ao acto pretendido. Organizamos os documentos, articulamos a marcação com o cartório e acompanhamos escrituras, reconhecimentos de assinaturas e autenticações perante a entidade competente.",
    fichas: [{ id: "registo-notariado", label: "Direito de Registo e Notariado" }],
  },
  {
    titulo: "Imóveis, terras e sucessões",
    texto:
      "Verificamos a documentação de imóveis e do Direito de Uso e Aproveitamento da Terra (DUAT). Acompanhamos pedidos de regularização, habilitações de herdeiros e registos subsequentes à partilha.",
    fichas: [
      { id: "direito-imobiliario", label: "Direito Imobiliário" },
      {
        id: "direito-terras-duat",
        label: "Direito de Terras e Regularização de Imóveis (DUAT)",
      },
      { id: "herancas-partilhas", label: "Heranças e Partilhas" },
      { id: "sucessoes-partilhas", label: "Sucessões e Formalização de Partilhas" },
    ],
  },
  {
    titulo: "Empresas, licenças e autorizações",
    texto:
      "Preparamos actas, deliberações e requerimentos. Acompanhamos alterações societárias, pedidos de licenciamento, renovações de alvarás e procedimentos administrativos em matéria de imigração.",
    fichas: [
      { id: "comercial-societario", label: "Direito Comercial e Societário" },
      {
        id: "solicitadoria-imigracao",
        label: "Solicitadoria Administrativa e Imigração",
      },
    ],
  },
  {
    titulo: "Financiamentos e garantias",
    texto:
      "Conferimos a documentação de crédito e acompanhamos a constituição, o registo, a alteração e o cancelamento de garantias. No fim, verificamos se o documento emitido corresponde ao acto solicitado.",
    fichas: [
      { id: "bancario-financeiro", label: "Direito Bancário e Financeiro" },
      {
        id: "garantias-credito",
        label: "Constituição e Perfeição de Garantias de Crédito",
      },
    ],
  },
  {
    titulo: "Marcas e outros direitos de propriedade industrial",
    texto:
      "Pesquisamos sinais anteriores e preparamos pedidos de registo junto do Instituto da Propriedade Industrial. Acompanhamos as publicações, as respostas a notificações e a renovação dos títulos.",
    fichas: [
      { id: "propriedade-intelectual", label: "Propriedade Intelectual e Industrial" },
    ],
  },
] as const;

export default function ServicosSolicitadoriaPage() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow=""
      title="Serviços de Solicitadoria Jurídica"
      description="Na NHAMPULE, a solicitadoria jurídica integra o exercício da advocacia. Acompanhamos as formalidades necessárias para pôr em prática uma decisão, desde o pedido inicial até à conferência do documento recebido."
      icon={<FileCheck2 size={48} strokeWidth={1} />}
      primaryLabel="Pedir diligência"
      primaryHref="/pedido-de-diligencia"
      secondaryLabel="Consultar as áreas de actuação"
      secondaryHref="/areas-de-actuacao"
    >
      <section className="px-6 py-14 md:px-10 md:py-18">
        <div className="mx-auto max-w-7xl space-y-12">
          <div>
            <SectionHeading eyebrow="" title="Que diligências pode solicitar?" />
            <div className="grid gap-5 md:grid-cols-2">
              {rubricas.map((rubrica) => (
                <article
                  key={rubrica.titulo}
                  className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]"
                >
                  <h3 className="text-xl font-semibold text-[#172B46]">
                    {rubrica.titulo}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                    {rubrica.texto}
                  </p>
                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A58A55]">
                      Áreas de actuação relacionadas
                    </p>
                    <ul className="space-y-1.5">
                      {rubrica.fichas.map((ficha) => (
                        <li key={ficha.id}>
                          <Link
                            href={`/areas-de-actuacao?servico=${ficha.id}`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                          >
                            {ficha.label}
                            <ArrowUpRight size={14} className="shrink-0" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 bg-white p-7 md:p-9">
            <SectionHeading eyebrow="" title="Como acompanhar o seu pedido" />
            <p className="max-w-4xl text-base leading-8 text-slate-600">
              Comunicamos a apresentação do pedido, a referência atribuída e as exigências que possam surgir. Se a entidade pedir elementos adicionais, explicamos o que falta e quem deve intervir. No final, entregamos os documentos obtidos e assinalamos o que ainda estiver pendente.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/pedido-de-diligencia"
                className="inline-flex items-center gap-2 bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
              >
                Pedir diligência
              </Link>
              <Link
                href="/artigos/documentos-essenciais-diligencias-e-registos"
                className="inline-flex items-center gap-2 border border-[#172B46] px-6 py-4 text-sm font-semibold text-[#172B46] transition-colors hover:bg-slate-50"
              >
                Preparar os documentos
              </Link>
              <Link
                href="/areas-de-actuacao?q=solicitadoria"
                className="inline-flex items-center gap-2 border border-slate-300 px-6 py-4 text-sm font-semibold text-[#172B46] transition-colors hover:border-[#B69A62]"
              >
                Ver todos os serviços de solicitadoria
              </Link>
            </div>
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
