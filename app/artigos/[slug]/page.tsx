import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen } from "lucide-react";
import { ARTIGOS, obterArtigoPorSlug } from "@/lib/artigos";
import { ServicePageLayout } from "@/components/pages/service-page-layout";

export function generateStaticParams() {
  return ARTIGOS.map((artigo) => ({ slug: artigo.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artigo = obterArtigoPorSlug(slug);
  if (!artigo) {
    return { title: "Artigo não encontrado | NHAMPULE" };
  }
  return {
    title: `${artigo.titulo} | NHAMPULE`,
    description: artigo.resumo,
  };
}

export default async function ArtigoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artigo = obterArtigoPorSlug(slug);
  if (!artigo) notFound();

  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow={`${artigo.categoria} · ${artigo.tempoLeitura}`}
      title={artigo.titulo}
      description={artigo.resumo}
      icon={<BookOpen size={54} strokeWidth={1} />}
    >
      <article className="px-6 py-20 md:px-10">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/noticias#artigos"
            className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#B69A62]"
          >
            <ArrowLeft size={16} />
            Voltar a Notícias e Artigos
          </Link>

          <div className="space-y-6 text-base leading-8 text-slate-700">
            {artigo.paragrafos.map((paragrafo, index) => (
              <p key={index}>{paragrafo}</p>
            ))}
          </div>

          <div className="mt-12 border border-slate-200 bg-white p-8">
            <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-[#B69A62]">
              Pontos práticos a verificar
            </h2>
            <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-700">
              {artigo.pontosChave.map((ponto) => (
                <li key={ponto} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-[#B69A62]" />
                  <span>{ponto}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 border-l-2 border-[#B69A62] bg-white p-6 text-sm leading-7 text-slate-600">
            <p>
              <strong>Nota informativa:</strong> Este artigo tem carácter meramente educativo e não substitui a análise jurídica individualizada do seu caso concreto.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/marcar-consulta"
              className="inline-flex items-center gap-2 bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
            >
              Marcar consulta
              <ArrowUpRight size={16} />
            </Link>
            <Link
              href="/contacto"
              className="inline-flex items-center gap-2 border border-[#172B46] px-6 py-4 text-sm font-semibold text-[#172B46] transition-colors hover:bg-slate-50"
            >
              Falar com o escritório
            </Link>
          </div>
        </div>
      </article>
    </ServicePageLayout>
  );
}
