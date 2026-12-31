import type { Metadata } from "next";
import { Suspense } from "react";
import { Mail } from "lucide-react";
import { ServicePageLayout } from "@/components/pages/service-page-layout";
import ModelosRespostaClient from "@/components/consultas/modelos-resposta-client";
import { validarTokenResposta } from "@/lib/consultas/resposta-token.server";
import {
  lerSessaoEscritorioAtual,
  obterEstadoConfiguracaoAcesso,
} from "@/lib/consultas/office-auth.server";
import { listarCorrespondencia } from "@/lib/consultas/correspondencia-store.server";

export const metadata: Metadata = {
  title: "Área reservada — Respostas institucionais | NHAMPULE",
  description:
    "Área reservada protegida para preparação e envio autenticado de respostas institucionais.",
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

  const estadoConfig = obterEstadoConfiguracaoAcesso();
  const sessao = await lerSessaoEscritorioAtual();

  // Protecção efectiva: não descodifica nem expõe dados do pedido sem sessão válida
  if (!sessao) {
    return (
      <ModelosRespostaClient
        autenticado={false}
        requerDefinicaoInicial={estadoConfig.requerDefinicaoInicial}
        origemConfig={estadoConfig.origem}
        dadosIniciais={null}
        registosIniciais={[]}
        avisoToken={
          token
            ? "Após iniciar sessão, os dados do pedido serão carregados automaticamente."
            : ""
        }
      />
    );
  }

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

  const registosIniciais = listarCorrespondencia(dadosIniciais?.referencia || undefined);

  return (
    <ModelosRespostaClient
      autenticado={true}
      requerDefinicaoInicial={false}
      origemConfig={estadoConfig.origem}
      dadosIniciais={dadosIniciais}
      registosIniciais={registosIniciais}
      avisoToken={avisoToken}
    />
  );
}

export default function RespostasInternasPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  return (
    <ServicePageLayout
      eyebrow="Área reservada"
      title="Respostas institucionais"
      description="Prepare, reveja e envie respostas directamente através das contas oficiais da NHAMPULE, com assinatura automática e registo."
      icon={<Mail size={44} strokeWidth={1} />}
      showHeroActions={false}
      compact
    >
      <section className="px-4 py-8 sm:px-6 md:px-10 md:py-12">
        <Suspense
          fallback={
            <div className="mx-auto max-w-4xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
              A carregar área reservada...
            </div>
          }
        >
          <RespostasInternasLoader searchParams={searchParams} />
        </Suspense>
      </section>
    </ServicePageLayout>
  );
}
