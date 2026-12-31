import { NextResponse } from "next/server";
import { listarCorrespondencia } from "@/lib/consultas/correspondencia-store.server";
import { exigirSessaoEscritorioRequest } from "@/lib/consultas/office-auth.server";

export async function GET(request: Request) {
  const sessao = await exigirSessaoEscritorioRequest(request);
  if (!sessao) {
    return NextResponse.json(
      { ok: false, erro: "Acesso não autorizado." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { searchParams } = new URL(request.url);
  const referencia = (searchParams.get("referencia") ?? "").trim().slice(0, 60);
  const registos = listarCorrespondencia(referencia || undefined);

  return NextResponse.json(
    { ok: true, registos },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
