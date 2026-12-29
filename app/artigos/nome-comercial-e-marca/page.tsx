import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BookOpen } from "lucide-react";
import { ServicePageLayout } from "@/components/pages/service-page-layout";

export const metadata = {
  title: "Nome comercial e marca | NHAMPULE",
  description:
    "O que distingue o nome de uma empresa da marca de um produto? Veja o exemplo de uma padaria e saiba o que verificar antes de pedir o registo.",
};

export default function NomeComercialEMarcaPage() {
  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow="PROPRIEDADE INDUSTRIAL / Artigo do escritório · 26 de Dezembro de 2026"
      title="Nome comercial e marca protegem a mesma coisa?"
      description="Uma empresa pode usar um nome na fachada e outro nas embalagens. Saiba que elementos convém distinguir antes de preparar um pedido de registo."
      icon={<BookOpen size={54} strokeWidth={1} />}
    >
      <article className="px-6 py-14 md:px-10 md:py-18">
        <div className="mx-auto max-w-4xl space-y-8 text-base leading-8 text-slate-700">
          <Link
            href="/noticias#artigos"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#B69A62]"
          >
            <ArrowLeft size={16} />
            Voltar a Notícias e Artigos
          </Link>

          <p>
            Imagine uma padaria em Maputo. Na fachada lê-se o nome do estabelecimento. Nos pacotes de bolachas aparece outra expressão, acompanhada de um desenho. Se o proprietário quiser proteger estes dois sinais, por onde deve começar?
          </p>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#172B46]">
              O que identifica cada sinal?
            </h2>
            <p>
              O nome comercial distingue a empresa ou o estabelecimento no exercício da sua actividade. A marca permite ao consumidor distinguir os produtos ou serviços de uma empresa dos produtos ou serviços de outras empresas.
            </p>
            <p>
              No exemplo da padaria, interessa perceber que nome identifica o estabelecimento e que sinal o cliente procura na prateleira quando quer voltar a comprar aquelas bolachas. As respostas podem ser diferentes.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#172B46]">
              E se o nome for o mesmo?
            </h2>
            <p>
              Uma única expressão pode aparecer na fachada, nas embalagens e nas redes sociais. Mesmo assim, convém verificar o que foi pedido e o que consta de cada título. O registo do nome comercial, por si só, não demonstra que exista um registo de marca para as bolachas.
            </p>
          </section>

          <section className="border border-slate-200 bg-white p-7 md:p-8 space-y-4">
            <h2 className="text-xl font-semibold text-[#172B46]">
              Antes de encomendar as embalagens
            </h2>
            <ol className="list-decimal space-y-3 pl-5 text-sm leading-7 text-slate-700">
              <li>
                <strong>Identifique o sinal.</strong> Guarde a grafia exacta do nome e a versão do desenho que pretende utilizar. Se existirem várias versões, assinale a que irá para a embalagem.
              </li>
              <li>
                <strong>Descreva a actividade.</strong> Distinga os produtos vendidos dos serviços prestados. Fabricar bolachas, vender pão e prestar um serviço de cafetaria são actividades que importa descrever com precisão.
              </li>
              <li>
                <strong>Confirme quem será o titular.</strong> Se o projecto começou em nome de uma pessoa e passou para uma sociedade, reúna os documentos que permitam esclarecer a titularidade do sinal.
              </li>
              <li>
                <strong>Verifique os pedidos anteriores.</strong> Se já iniciou um procedimento, localize o comprovativo, a referência e as comunicações recebidas. Uma pesquisa de sinais anteriores pode ajudar a identificar possíveis conflitos antes de investir na impressão.
              </li>
            </ol>
          </section>

          <section className="space-y-4 border-t border-slate-200 pt-6">
            <h2 className="text-2xl font-semibold text-[#172B46]">
              Onde consultar informação oficial
            </h2>
            <p>
              O Instituto da Propriedade Industrial disponibiliza informação separada sobre as duas modalidades. Comece pela que corresponde ao sinal que pretende proteger.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="https://ipi.gov.mz/registo-de-nome-comercial/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-[#172B46] bg-white px-5 py-3 text-sm font-semibold text-[#172B46] transition-colors hover:border-[#B69A62] hover:text-[#B69A62]"
              >
                Registo de nome comercial
                <ArrowUpRight size={15} />
              </a>
              <a
                href="https://ipi.gov.mz/registo-de-marca/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 border border-[#172B46] bg-white px-5 py-3 text-sm font-semibold text-[#172B46] transition-colors hover:border-[#B69A62] hover:text-[#B69A62]"
              >
                Registo de marca
                <ArrowUpRight size={15} />
              </a>
            </div>
          </section>

          <div className="border-l-2 border-[#B69A62] bg-white p-5 text-sm leading-7 text-slate-600">
            <p>Este artigo apresenta um exemplo fictício e tem carácter informativo.</p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/marcar-consulta"
              className="inline-flex items-center gap-2 bg-[#172B46] px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
            >
              Marcar consulta
              <ArrowUpRight size={16} />
            </Link>
            <Link
              href="/pedido-de-diligencia"
              className="inline-flex items-center gap-2 border border-[#172B46] px-6 py-4 text-sm font-semibold text-[#172B46] transition-colors hover:bg-slate-50"
            >
              Pedir diligência
            </Link>
          </div>
        </div>
      </article>
    </ServicePageLayout>
  );
}
