import { ArrowUpRight, BookOpen } from "lucide-react";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Biblioteca e fontes oficiais | NHAMPULE",
  description:
    "Ligações para decisões judiciais, legislação, inscrição de advogados, informação bancária e propriedade industrial em Moçambique.",
};

const justicaLinks = [
  {
    label: "Pesquisar decisões dos tribunais judiciais",
    href: "https://juris.ts.gov.mz/",
  },
  {
    label: "Conhecer os portais de legislação e jurisprudência",
    href: "https://oam.org.mz/oam-destaca-importancia-dos-portais-de-legislacao-e-jurisprudencia-para-a-transparencia-e-confianca-na-justica/",
  },
  {
    label: "Verificar a inscrição de um advogado na OAM",
    href: "https://oam.org.mz/membros/advogados-inscritos/",
  },
] as const;

const bancaIpiLinks = [
  {
    label: "Prevenir fraudes bancárias",
    href: "https://bancomoc.mz/pt/aprenda-mais/portal-do-consumidor-financeiro/seguranca-e-prevencao-de-fraudes/",
  },
  {
    label: "Conhecer o sistema METIX",
    href: "https://www.bancomoc.mz/pt/media/noticias/governador-rogerio-zandamela-lanca-sistema-de-pagamentos-instantaneos-de-mocambique/",
  },
  {
    label: "Como registar uma marca no IPI",
    href: "https://ipi.gov.mz/registo-de-marca/",
  },
] as const;

const oamInstitucionalLinks = [
  {
    label: "Ordem dos Advogados de Moçambique",
    href: "https://oam.org.mz/",
  },
  {
    label: "Notícias da OAM",
    href: "https://oam.org.mz/publicacoes/noticias/",
  },
  {
    label: "OAM no Facebook",
    href: "https://www.facebook.com/ordemdosadvogadosdemocambique",
  },
  {
    label: "OAM no YouTube",
    href: "https://www.youtube.com/user/OrdemDosAdvogadosMZ/videos",
  },
] as const;

export default function Page() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow=""
      title="Biblioteca e fontes oficiais"
      description="Escolha a fonte de acordo com o que pretende confirmar. Ao consultar um diploma ou uma decisão, verifique a data, a entidade que o emitiu e a referência do documento."
      icon={<BookOpen size={54} strokeWidth={1} />}
    >
      <section className="px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-7xl space-y-12">
          <div>
            <SectionHeading eyebrow="Fontes oficiais" title="Justiça e cidadania" />
            <div className="grid gap-4 md:grid-cols-3">
              {justicaLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-between gap-4 border border-slate-200 bg-white p-6 text-sm font-semibold leading-6 text-[#172B46] transition-colors hover:border-[#B69A62]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={16} className="mt-1 shrink-0 text-[#B69A62]" />
                </a>
              ))}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {oamInstitucionalLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-[#172B46] transition-colors hover:border-[#B69A62]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={15} className="shrink-0 text-[#B69A62]" />
                </a>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-10">
            <SectionHeading eyebrow="Fontes oficiais" title="Banca e propriedade industrial" />
            <div className="grid gap-4 md:grid-cols-3">
              {bancaIpiLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-between gap-4 border border-slate-200 bg-white p-6 text-sm font-semibold leading-6 text-[#172B46] transition-colors hover:border-[#B69A62]"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={16} className="mt-1 shrink-0 text-[#B69A62]" />
                </a>
              ))}
            </div>
          </div>

          <div className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">
            Os artigos têm carácter informativo. A aplicação da lei depende dos factos de cada caso.
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
