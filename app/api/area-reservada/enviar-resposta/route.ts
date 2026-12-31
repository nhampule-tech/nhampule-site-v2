import { NextResponse } from "next/server";
import {
  EMAIL_RE,
  construirEmailRespostaClienteHtml,
  enviarRespostaInstitucional,
  limparCampo,
  limparHeader,
  verificarOrigemPermitida,
} from "@/lib/consultas/email.server";
import {
  MODELOS_RESPOSTA,
  aplicarAssinaturaRemetente,
  ehContaRemetenteValida,
  obterContaRemetente,
} from "@/lib/consultas/modelos-resposta";
import {
  exigirSessaoEscritorioRequest,
  verificarCabecalhoCsrfEscritorio,
} from "@/lib/consultas/office-auth.server";
import {
  adquirirBloqueioEnvio,
  gerarFingerprintCorrespondencia,
  libertarBloqueioEnvio,
  procurarDuplicadoRecente,
  procurarPorIdempotencyKey,
  registarCorrespondenciaEnviada,
} from "@/lib/consultas/correspondencia-store.server";

export async function POST(request: Request) {
  if (!verificarOrigemPermitida(request) || !verificarCabecalhoCsrfEscritorio(request)) {
    return NextResponse.json(
      { ok: false, erro: "Origem do pedido não autorizada." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const sessao = await exigirSessaoEscritorioRequest(request);
  if (!sessao) {
    return NextResponse.json(
      { ok: false, erro: "Sessão expirada ou não autenticada. Inicie sessão novamente." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, erro: "Dados do envio inválidos." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const remetenteRaw = limparCampo(body.remetente, 120).toLowerCase();
  if (!ehContaRemetenteValida(remetenteRaw)) {
    return NextResponse.json(
      { ok: false, erro: "Conta remetente não autorizada." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
  const conta = obterContaRemetente(remetenteRaw);

  const destinatario = limparHeader(limparCampo(body.destinatario, 180)).toLowerCase();
  if (!EMAIL_RE.test(destinatario)) {
    return NextResponse.json(
      { ok: false, erro: "Indique um endereço de correio electrónico válido para o requerente." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const referencia = limparHeader(limparCampo(body.referencia, 60)).toUpperCase();
  const assunto = limparHeader(limparCampo(body.assunto, 200));
  if (!assunto) {
    return NextResponse.json(
      { ok: false, erro: "O assunto da mensagem não pode estar vazio." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const corpoRaw = limparCampo(body.corpo, 10000);
  if (!corpoRaw || corpoRaw.length < 15) {
    return NextResponse.json(
      { ok: false, erro: "O texto da resposta está vazio ou demasiado curto." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const modeloId = limparCampo(body.modeloId, 60) || "personalizado";
  const modeloEncontrado = MODELOS_RESPOSTA.find((m) => m.id === modeloId);
  const modeloTitulo = modeloEncontrado
    ? `${modeloEncontrado.numero} — ${modeloEncontrado.titulo}`
    : "Mensagem institucional";

  const idempotencyKey = limparCampo(body.idempotencyKey, 120);
  if (!idempotencyKey || idempotencyKey.length < 12) {
    return NextResponse.json(
      { ok: false, erro: "Identificador de segurança do envio em falta." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const confirmarReenvio = body.confirmarReenvio === true;
  const arquivarCopia = body.arquivarCopia !== false;

  // Garante no servidor a assinatura exacta correspondente à conta remetente
  const corpoFinal = aplicarAssinaturaRemetente(corpoRaw, conta.email);

  // Camada 1: Idempotência exacta (evita duplo clique / repetição de rede)
  const existentePorChave = procurarPorIdempotencyKey(idempotencyKey);
  if (existentePorChave) {
    return NextResponse.json(
      {
        ok: true,
        duplicadoEvitado: true,
        registo: existentePorChave,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const fingerprint = gerarFingerprintCorrespondencia({
    referencia,
    destinatario,
    modeloId,
    assunto,
    corpoTexto: corpoFinal,
  });

  // Camada 2: Bloqueio de envio idêntico nas últimas 24h (salvo confirmação explícita)
  if (!confirmarReenvio) {
    const duplicadoRecente = procurarDuplicadoRecente(fingerprint);
    if (duplicadoRecente) {
      return NextResponse.json(
        {
          ok: false,
          jaEnviado: true,
          envioAnterior: {
            id: duplicadoRecente.id,
            enviadoEmPt: duplicadoRecente.enviadoEmPt,
            remetente: duplicadoRecente.remetente,
            destinatario: duplicadoRecente.destinatario,
            assunto: duplicadoRecente.assunto,
          },
          erro: `Já foi enviada uma resposta idêntica em ${duplicadoRecente.enviadoEmPt}. Para evitar duplicação, confirme expressamente se pretende reenviar.`,
        },
        { status: 409, headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  const lockKey = `${idempotencyKey}:${fingerprint}`;
  if (!adquirirBloqueioEnvio(lockKey)) {
    return NextResponse.json(
      { ok: false, erro: "Este envio já está em curso. Aguarde alguns segundos." },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const html = construirEmailRespostaClienteHtml({
      remetenteEmail: conta.email,
      remetenteNome: conta.nomeExibicao,
      tipoAssinatura: conta.tipoAssinatura,
      referencia,
      assunto,
      corpoTexto: corpoFinal,
    });

    const resultado = await enviarRespostaInstitucional({
      fromEmail: conta.email,
      fromName: conta.nomeExibicao,
      toEmail: destinatario,
      bccEmail: arquivarCopia ? conta.email : undefined,
      subject: assunto,
      text: corpoFinal,
      html,
      referencia,
    });

    if (!resultado.ok || !resultado.canal) {
      return NextResponse.json(
        {
          ok: false,
          erro: resultado.erro || "Não foi possível enviar o correio electrónico.",
          detalhe: resultado.detalhe,
        },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const registo = registarCorrespondenciaEnviada({
      idempotencyKey,
      fingerprint,
      referencia,
      remetente: conta.email,
      destinatario,
      modeloId,
      modeloTitulo,
      assunto,
      corpoTexto: corpoFinal,
      canal: resultado.canal,
      messageId: resultado.messageId,
      copiaArquivada: resultado.copiaArquivada,
    });

    return NextResponse.json(
      {
        ok: true,
        duplicadoEvitado: false,
        registo,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    libertarBloqueioEnvio(lockKey);
  }
}
