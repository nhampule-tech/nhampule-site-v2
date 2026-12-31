import { NextResponse } from "next/server";
import { verificarOrigemPermitida } from "@/lib/consultas/email.server";
import {
  OFFICE_SESSION_COOKIE_NAME,
  criarTokenSessaoEscritorio,
  definirSenhaInicialEscritorio,
  lerSessaoEscritorioAtual,
  limparFalhasLogin,
  obterEstadoConfiguracaoAcesso,
  obterOpcoesCookieEscritorio,
  registarFalhaLogin,
  verificarBloqueioLogin,
  verificarCabecalhoCsrfEscritorio,
  verificarCredencialEscritorio,
} from "@/lib/consultas/office-auth.server";

export async function GET() {
  const estado = obterEstadoConfiguracaoAcesso();
  const sessao = await lerSessaoEscritorioAtual();
  return NextResponse.json(
    {
      ok: true,
      autenticado: Boolean(sessao),
      configurado: estado.configurado,
      requerDefinicaoInicial: estado.requerDefinicaoInicial,
      origemConfig: estado.origem,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: Request) {
  if (!verificarOrigemPermitida(request) || !verificarCabecalhoCsrfEscritorio(request)) {
    return NextResponse.json(
      { ok: false, erro: "Origem do pedido não autorizada." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, erro: "Pedido inválido." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const acao = String(body.acao ?? "login").trim();
  const senha = String(body.senha ?? "");

  if (acao === "configurar") {
    const confirmacao = String(body.confirmacao ?? "");
    if (!senha || senha !== confirmacao) {
      return NextResponse.json(
        { ok: false, erro: "As palavras-passe indicadas não coincidem." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const res = definirSenhaInicialEscritorio(senha);
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, erro: res.erro },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }

    const token = criarTokenSessaoEscritorio("inicial");
    const response = NextResponse.json(
      { ok: true, autenticado: true, modoConfig: "inicial" },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
    response.cookies.set(
      OFFICE_SESSION_COOKIE_NAME,
      token,
      obterOpcoesCookieEscritorio(request, false)
    );
    return response;
  }

  const bloqueio = verificarBloqueioLogin(request);
  if (bloqueio.bloqueado) {
    return NextResponse.json(
      {
        ok: false,
        erro: `Demasiadas tentativas falhadas. Aguarde cerca de ${bloqueio.minutosRestantes} minuto(s) e tente novamente.`,
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  const estado = obterEstadoConfiguracaoAcesso();
  if (estado.requerDefinicaoInicial) {
    return NextResponse.json(
      {
        ok: false,
        requerDefinicaoInicial: true,
        erro: "Defina primeiro a palavra-passe da área reservada.",
      },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }

  const verificacao = verificarCredencialEscritorio(senha);
  if (!verificacao.valido) {
    registarFalhaLogin(request);
    return NextResponse.json(
      { ok: false, erro: "Palavra-passe de acesso incorrecta." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  limparFalhasLogin(request);
  const token = criarTokenSessaoEscritorio(verificacao.modoConfig);
  const response = NextResponse.json(
    { ok: true, autenticado: true, modoConfig: verificacao.modoConfig },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(
    OFFICE_SESSION_COOKIE_NAME,
    token,
    obterOpcoesCookieEscritorio(request, false)
  );
  return response;
}

export async function DELETE(request: Request) {
  if (!verificarOrigemPermitida(request) || !verificarCabecalhoCsrfEscritorio(request)) {
    return NextResponse.json(
      { ok: false, erro: "Origem do pedido não autorizada." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const response = NextResponse.json(
    { ok: true, autenticado: false },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(
    OFFICE_SESSION_COOKIE_NAME,
    "",
    obterOpcoesCookieEscritorio(request, true)
  );
  return response;
}
