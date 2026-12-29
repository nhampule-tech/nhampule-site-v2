import { NextResponse } from "next/server";
import {
  CONSULTA_COOKIE_NAME,
  CONSULTA_SESSION_COOKIE_NAME,
  assinarSessaoPedido,
  autenticarPedidoPorContacto,
} from "@/lib/consultas/pedidos-store.server";
import { verificarOrigemPermitida } from "@/lib/consultas/email.server";

export async function POST(request: Request) {
  if (!verificarOrigemPermitida(request)) {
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
      { ok: false, erro: "Dados de acesso inválidos." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const referencia = String(body.referencia ?? "").trim();
  const contacto = String(body.contacto ?? "").trim();

  if (!referencia || !contacto) {
    return NextResponse.json(
      {
        ok: false,
        erro: "Indique a referência do pedido e o correio electrónico ou telefone utilizado no pedido.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const pedido = autenticarPedidoPorContacto(referencia, contacto);
  if (!pedido) {
    return NextResponse.json(
      {
        ok: false,
        erro: "Não foi possível validar a referência com o contacto indicado.",
      },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  const cookieOptions = {
    httpOnly: true,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
    path: "/",
    maxAge: 60 * 60 * 24,
  };

  const response = NextResponse.json(
    { ok: true, pedido },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(CONSULTA_COOKIE_NAME, pedido.referencia, cookieOptions);
  response.cookies.set(
    CONSULTA_SESSION_COOKIE_NAME,
    assinarSessaoPedido(pedido),
    cookieOptions
  );
  return response;
}

export async function DELETE(request: Request) {
  if (!verificarOrigemPermitida(request)) {
    return NextResponse.json(
      { ok: false, erro: "Origem do pedido não autorizada." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const isHttps =
    request.headers.get("x-forwarded-proto") === "https" ||
    request.url.startsWith("https://");

  const clearOptions = {
    httpOnly: true,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
    secure: isHttps,
    ...(isHttps ? { partitioned: true } : {}),
    path: "/",
    maxAge: 0,
  };

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
  response.cookies.set(CONSULTA_COOKIE_NAME, "", clearOptions);
  response.cookies.set(CONSULTA_SESSION_COOKIE_NAME, "", clearOptions);
  return response;
}
