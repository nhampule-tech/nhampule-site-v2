import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { ServicePageLayout } from "@/components/pages/service-page-layout";
import ModelosRespostaClient from "@/components/consultas/modelos-resposta-client";
import { validarTokenResposta } from "@/lib/consultas/resposta-token.server";

export const metadata: Metadata = {
  title: "Modelos de resposta (Uso interno) | NHAMPULE",
  description:
    "Página interna para preparação de respostas institucionais por correio electrónico e WhatsApp Business.",
  robots: {
    index: false,
    follow: false,
  },
};

async function RespostasInternasLoader({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  const token = (t ?? "").trim();

  let dadosIniciais = null;
  let avisoToken = "";

  if (token) {
    const validacao = validarTokenResposta(token);
    if (validacao.valido) {
      dadosIniciais = validacao.dados;
    } else {
      avisoToken =
        validacao.motivo === "expirado"
          ? "Esta ligação rápida expirou. Pode preencher manualmente os dados do pedido abaixo."
          : "Não foi possível pré-preencher os dados a partir desta ligação. Pode introduzi-los manualmente abaixo.";
    }
  }

  return (
    <ModelosRespostaClient dadosIniciais={dadosIniciais} avisoToken={avisoToken} />
  );
}

export default function RespostasInternasPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  return (
    <ServicePageLayout
      eyebrow="Uso interno"
      title="Modelos de resposta"
      description="Prepare respostas institucionais uniformes para correio electrónico ou WhatsApp Business, sem citar a notificação interna."
      icon={<Mail size={44} strokeWidth={1} />}
      showHeroActions={false}
      compact
    >
      <section className="px-4 py-8 sm:px-6 md:px-10 md:py-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl bg-white p-8 text-sm text-slate-600">
              A carregar modelos de resposta...
            </div>
          }
        >
          <RespostasInternasLoader searchParams={searchParams} />
        </Suspense>
      </section>
    </ServicePageLayout>
  );
}
