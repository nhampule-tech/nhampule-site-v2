import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { ServicePageLayout, SectionHeading } from "@/components/pages/service-page-layout";
import RequestForm from "@/components/request-form";

export const metadata = {
  title: "Contactos em Maputo | NHAMPULE",
  description:
    "Fale com o escritório por telefone, WhatsApp, correio electrónico ou formulário. Consulte as condições de atendimento em Maputo.",
};

const WHATSAPP_URL =
  "https://wa.me/258844486666?text=" +
  encodeURIComponent("Olá, gostaria de contactar o escritório NHAMPULE.");

export default function Page({ sectionMode = false }: { sectionMode?: boolean }) {
  if (sectionMode) {
    return (
      <ServicePageLayout
        showSectionLogo
        compact
        headingLevel="h2"
        eyebrow=""
        title="Contactos"
        description="Cidade de Maputo, Moçambique"
        icon={<Phone size={54} strokeWidth={1} />}
      >
        <section className="px-6 py-12 md:px-10 md:py-14">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="grid gap-5 md:grid-cols-3">
              <article className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]">
                <Mail size={20} strokeWidth={1.5} className="text-[#B69A62]" />
                <h3 className="mt-4 text-base font-semibold text-[#172B46]">
                  Consultas e alterações de marcação
                </h3>
                <a
                  className="mt-3 block text-sm font-medium text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                  href="mailto:consultas@nhampule.com"
                >
                  consultas@nhampule.com
                </a>
                <Link
                  href="/marcar-consulta"
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#172B46] transition-colors hover:text-[#B69A62]"
                >
                  Marcar consulta
                  <ArrowUpRight size={14} />
                </Link>
              </article>

              <article className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]">
                <Mail size={20} strokeWidth={1.5} className="text-[#B69A62]" />
                <h3 className="mt-4 text-base font-semibold text-[#172B46]">
                  Assuntos gerais, diligências e pedidos institucionais
                </h3>
                <a
                  className="mt-3 block text-sm font-medium text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                  href="mailto:geral@nhampule.com"
                >
                  geral@nhampule.com
                </a>
                <div className="mt-auto flex flex-wrap gap-4 pt-5">
                  <Link
                    href="/pedido-de-diligencia"
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#172B46] transition-colors hover:text-[#B69A62]"
                  >
                    Pedir diligência
                    <ArrowUpRight size={13} />
                  </Link>
                  <Link
                    href="/pedido-institucional"
                    className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#172B46] transition-colors hover:text-[#B69A62]"
                  >
                    Pedido institucional
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </article>

              <article className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]">
                <Phone size={20} strokeWidth={1.5} className="text-[#B69A62]" />
                <h3 className="mt-4 text-base font-semibold text-[#172B46]">
                  Telefone e WhatsApp Business
                </h3>
                <a
                  href="tel:+258844486666"
                  className="mt-3 block text-sm font-medium text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                >
                  +258 84 448 6666
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-[#1F8B4C] transition-colors hover:text-[#176839]"
                >
                  Abrir o WhatsApp Business
                  <ArrowUpRight size={14} />
                </a>
              </article>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/contacto#formulario"
                className="inline-flex items-center gap-2 bg-[#172B46] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#243D5D]"
              >
                Abrir o formulário de contacto
              </Link>
              <Link
                href="/contacto"
                className="inline-flex items-center gap-2 border border-[#172B46] px-6 py-3.5 text-sm font-semibold text-[#172B46] transition-colors hover:bg-slate-50"
              >
                Ver condições de atendimento
              </Link>
            </div>
          </div>
        </section>
      </ServicePageLayout>
    );
  }

  return (
    <ServicePageLayout
      showSectionLogo
      eyebrow=""
      title="Contactos"
      description="Atendimento na Cidade de Maputo, Moçambique."
      icon={<Phone size={54} strokeWidth={1} />}
    >
      <section className="px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto max-w-7xl space-y-12">
          {/* Atendimento na Cidade de Maputo */}
          <div className="flex flex-col gap-5 border border-slate-200 bg-white p-6 md:flex-row md:items-start md:p-8">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#B69A62]/40 bg-[#F8F8F6] text-[#B69A62]">
              <MapPin size={22} strokeWidth={1.5} />
            </div>
            <div className="max-w-3xl space-y-3">
              <h2 className="text-2xl font-light text-[#172B46]">
                Atendimento na Cidade de Maputo
              </h2>
              <p className="text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                O nosso domicílio profissional situa-se na Cidade de Maputo. Atendemos de segunda a sexta-feira, mediante marcação, presencialmente ou por videoconferência.
              </p>
              <p className="text-sm leading-7 text-slate-600 md:text-base md:leading-8">
                Para uma consulta presencial, enviamos a morada e as indicações de acesso com a confirmação da marcação. Para uma videoconferência, enviamos a ligação de acesso pelo contacto acordado consigo.
              </p>
            </div>
          </div>

          {/* Qual é o contacto adequado? */}
          <div>
            <SectionHeading eyebrow="" title="Qual é o contacto adequado?" />
            <div className="grid gap-5 md:grid-cols-3">
              <article className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]">
                <Mail size={20} strokeWidth={1.5} className="text-[#B69A62]" />
                <h3 className="mt-4 text-lg font-semibold text-[#172B46]">
                  Consultas e alterações de marcação
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Para marcar uma consulta ou pedir a alteração de uma data, utilize o formulário ou escreva para o endereço de consultas. Se já recebeu uma referência, inclua-a na mensagem.
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                  <Link
                    href="/marcar-consulta"
                    className="inline-flex items-center gap-1 border-b border-[#B69A62] pb-0.5 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#B69A62]"
                  >
                    Marcar consulta
                  </Link>
                  <a
                    className="text-sm font-medium text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                    href="mailto:consultas@nhampule.com"
                  >
                    consultas@nhampule.com
                  </a>
                </div>
              </article>

              <article className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]">
                <Mail size={20} strokeWidth={1.5} className="text-[#B69A62]" />
                <h3 className="mt-4 text-lg font-semibold text-[#172B46]">
                  Assuntos gerais, diligências e pedidos institucionais
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Para acompanhar um registo, pedir uma certidão ou solicitar assistência para uma empresa ou instituição, escolha o formulário adequado ou escreva para o endereço geral.
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                  <Link
                    href="/pedido-de-diligencia"
                    className="inline-flex items-center gap-1 border-b border-[#B69A62] pb-0.5 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#B69A62]"
                  >
                    Pedir diligência
                  </Link>
                  <Link
                    href="/pedido-institucional"
                    className="inline-flex items-center gap-1 border-b border-[#B69A62] pb-0.5 text-sm font-semibold text-[#172B46] transition-colors hover:text-[#B69A62]"
                  >
                    Apresentar pedido institucional
                  </Link>
                  <a
                    className="text-sm font-medium text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                    href="mailto:geral@nhampule.com"
                  >
                    geral@nhampule.com
                  </a>
                </div>
              </article>

              <article className="flex flex-col border border-slate-200 bg-white p-7 transition-colors hover:border-[#B69A62]">
                <Phone size={20} strokeWidth={1.5} className="text-[#B69A62]" />
                <h3 className="mt-4 text-lg font-semibold text-[#172B46]">
                  Telefone e WhatsApp Business
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Para esclarecer como funciona o atendimento ou confirmar uma marcação, pode telefonar ou enviar uma mensagem breve.
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
                  <a
                    href="tel:+258844486666"
                    className="text-sm font-semibold text-[#172B46] underline decoration-[#B69A62]/60 underline-offset-4 transition-colors hover:text-[#B69A62]"
                  >
                    +258 84 448 6666
                  </a>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1F8B4C] transition-colors hover:text-[#176839]"
                  >
                    <MessageCircle size={15} />
                    Abrir o WhatsApp Business
                  </a>
                </div>
              </article>
            </div>
          </div>

          {/* Envie uma mensagem — destino único /contacto#formulario */}
          <div id="formulario" className="scroll-mt-28 border border-slate-200 bg-white p-6 md:p-8">
            <SectionHeading
              eyebrow=""
              title="Envie uma mensagem"
            />
            <p className="max-w-3xl text-sm leading-7 text-slate-600 md:text-base md:leading-8">
              Para esclarecimentos gerais, indique o seu nome, um contacto e o assunto da mensagem. Se pretende{" "}
              <Link
                href="/marcar-consulta"
                className="font-semibold text-[#172B46] underline decoration-[#B69A62] underline-offset-4 transition-colors hover:text-[#B69A62]"
              >
                marcar uma consulta
              </Link>{" "}
              ou{" "}
              <Link
                href="/pedido-de-diligencia"
                className="font-semibold text-[#172B46] underline decoration-[#B69A62] underline-offset-4 transition-colors hover:text-[#B69A62]"
              >
                pedir uma diligência
              </Link>
              , utilize o formulário próprio.
            </p>
            <div className="mt-6">
              <RequestForm kind="contacto" autoFocusOnHash embedded />
            </div>
          </div>

          {/* Segurança das comunicações */}
          <div className="flex flex-col gap-4 border-l-2 border-[#B69A62] bg-white p-6 md:flex-row md:items-start md:p-7">
            <ShieldAlert size={22} strokeWidth={1.5} className="shrink-0 text-[#B69A62]" />
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-[#172B46]">
                Segurança das comunicações
              </h2>
              <p className="text-sm leading-7 text-slate-600">
                Nunca lhe pediremos o PIN, palavras-passe ou códigos de confirmação. Se receber instruções diferentes das acordadas, suspenda a operação e confirme a informação através de um contacto do escritório que já conheça.
              </p>
              <div className="flex flex-wrap gap-5 pt-1 text-sm font-semibold text-[#172B46]">
                <Link
                  href="/politica-de-privacidade"
                  className="border-b border-[#B69A62] pb-0.5 transition-colors hover:text-[#B69A62]"
                >
                  Política de Privacidade
                </Link>
                <Link
                  href="/#faq"
                  className="border-b border-[#B69A62] pb-0.5 transition-colors hover:text-[#B69A62]"
                >
                  Perguntas frequentes
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ServicePageLayout>
  );
}
