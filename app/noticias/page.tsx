import Link from "next/link";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { ARTIGOS } from "@/lib/artigos";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Notícias e Artigos | NHAMPULE",
  description:
    "Consulte notícias de fontes oficiais e artigos do escritório sobre questões jurídicas do dia-a-dia em Moçambique.",
};

const news = [
  {
    title: "Moçambique lança serviço de assinaturas electrónicas",
    source: "23 de Dezembro de 2026 / INTIC",
    summary:
      "O sistema nacional de certificação digital e o serviço de assinaturas electrónicas foram apresentados em Maputo no dia 22 de Dezembro. Entre os exemplos divulgados pelo INTIC estão actas, certificados e ofícios. Antes de enviar um documento, confirme com a entidade destinatária qual o formato aceite.",
    linkText: "Ler a notícia do INTIC",
    href: "https://intic.gov.mz/mocambique-lanca-sistema-de-certificacao-digital-e-servico-de-assinaturas-electronicas/",
  },
  {
    title: "Direitos dos cidadãos perante as autoridades",
    source: "10 de Dezembro de 2026 / Ordem dos Advogados de Moçambique",
    summary:
      "Na mensagem do Dia Universal dos Direitos Humanos, a Bastonária da Ordem dos Advogados de Moçambique abordou a protecção dos direitos dos cidadãos perante o exercício do poder público. A comunicação está disponível na íntegra no sítio da Ordem.",
    linkText: "Ler a comunicação da Bastonária",
    href: "https://oam.org.mz/comunicacao-da-bastonaria-por-ocasiao-do-dia-universal-dos-direitos-humanos-10-de-dezembro-de-2026/",
  },
  {
    title: "Quando uma falha nos pagamentos electrónicos tem de ser comunicada",
    source: "18 de Dezembro de 2026 / Banco de Moçambique",
    summary:
      "Uma circular esclarece como as instituições financeiras devem comunicar interrupções superiores a dez minutos nos serviços de pagamento electrónico, incluindo os serviços financeiros móveis. A obrigação de comunicar a falha cabe às instituições abrangidas.",
    linkText: "Consultar a circular e o comunicado",
    href: "https://www.bancomoc.mz/en/media/highlights/circular-n-%C2%BA-02-oef-2026-reporte-sobre-indisponibilidade-e-incidentes-no-%C3%A2mbito-da-rede-%C3%BAnica-nacional/",
  },
  {
    title: "Protecção de dados pessoais em discussão no Parlamento",
    source: "16 de Dezembro de 2026 / INTIC",
    summary:
      "A Assembleia da República aprovou na generalidade, em 15 de Dezembro, uma proposta sobre o uso de dados pessoais em arquivos em papel e em sistemas informáticos. Esta votação é uma etapa do processo legislativo e, por si só, não põe a lei em vigor.",
    linkText: "Conhecer a proposta e a fase da aprovação",
    href: "https://intic.gov.mz/parlamento-aprova-na-generalidade-proposta-de-lei-de-proteccao-de-dados-pessoais/",
  },
] as const;

export default function Page({ sectionMode = false }: { sectionMode?: boolean }) {
  const artigosVisiveis = sectionMode ? ARTIGOS.slice(0, 1) : ARTIGOS;
  const noticiasVisiveis = sectionMode ? news.slice(0, 1) : news;

  return (
    <ServicePageLayout
      showSectionLogo
      compact={sectionMode}
      headingLevel={sectionMode ? "h2" : "h1"}
      eyebrow=""
      title="Notícias e Artigos"
      description="Nesta página encontra avisos de entidades públicas e artigos do escritório sobre questões que surgem no dia-a-dia de particulares, empresas e instituições."
      icon={<Newspaper size={54} strokeWidth={1} />}
    >
      <section className={`px-6 ${sectionMode ? "py-12 md:py-14" : "py-16 md:py-20"} md:px-10`}>
        <div className="mx-auto max-w-7xl space-y-12">
          {/* Notícias de fontes oficiais */}
          <div className="space-y-5">
            <SectionHeading eyebrow="Actualidade jurídica" title="Notícias de fontes oficiais" />
            {noticiasVisiveis.map((n) => (
              <article key={n.title} className="border border-slate-200 bg-white p-6 md:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B69A62]">
                  {n.source}
                </p>
                <h3 className="mt-2.5 text-xl font-semibold leading-snug text-[#172B46] md:text-2xl">
                  {n.title}
                </h3>
                <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600">{n.summary}</p>
                <a
                  href={n.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex border-b border-[#B69A62] pb-1.5 text-sm font-semibold text-[#172B46] transition hover:text-[#B69A62]"
                >
                  {n.linkText}
                </a>
              </article>
            ))}
          </div>

          {/* Artigos do escritório */}
          <div id="artigos" className="scroll-mt-24 border-t border-slate-200 pt-10">
            <SectionHeading eyebrow="Publicações do escritório" title="Artigos do escritório" />
            <div className={`grid gap-5 ${sectionMode ? "md:grid-cols-1" : "md:grid-cols-2 lg:grid-cols-3"}`}>
              {artigosVisiveis.map((artigo) => (
                <article
                  key={artigo.slug}
                  className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B69A62]">
                    {artigo.categoria}
                  </p>
                  <h3 className="mt-2.5 text-lg font-semibold leading-snug text-[#172B46]">
                    {artigo.titulo}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                    {artigo.resumo}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-400">{artigo.tempoLeitura}</span>
                    <Link
                      href={`/artigos/${artigo.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#B69A62]"
                    >
                      Ler o artigo
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-6">
              {sectionMode && (
                <Link
                  href="/noticias"
                  className="inline-flex border-b border-[#B69A62] pb-1 text-sm font-semibold text-[#172B46] transition hover:text-[#B69A62]"
                >
                  Ver todas as notícias e artigos
                </Link>
              )}
              <Link
                href="/biblioteca-e-fontes"
                className="inline-flex border-b border-[#B69A62] pb-1 text-sm font-semibold text-[#172B46] transition hover:text-[#B69A62]"
              >
                Biblioteca e fontes oficiais
              </Link>
            </div>
          </div>

          <p className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">
            Os artigos têm carácter informativo. A aplicação da lei depende dos factos de cada caso.
          </p>
        </div>
      </section>
    </ServicePageLayout>
  );
}
