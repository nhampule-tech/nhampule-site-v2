"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Mail, MessageCircle, RotateCcw } from "lucide-react";
import {
  CAMPOS_MODELO_DEFS,
  MODELOS_RESPOSTA,
  type CampoModeloKey,
  type SaudacaoOpcao,
  type ValoresModelo,
} from "@/lib/consultas/modelos-resposta";
import type { DadosTokenResposta } from "@/lib/consultas/resposta-token.server";

function normalizarTelefoneWa(telefone: string): string {
  const digits = telefone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("258") && digits.length >= 11) return digits;
  if (digits.length === 9 && (digits.startsWith("8") || digits.startsWith("2"))) {
    return `258${digits}`;
  }
  return digits.length >= 9 ? digits : "";
}

async function copiarTexto(texto: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    const temp = document.createElement("textarea");
    temp.value = texto;
    temp.setAttribute("readonly", "");
    temp.style.position = "absolute";
    temp.style.left = "-9999px";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  }
}

export default function ModelosRespostaClient({
  dadosIniciais = null,
  avisoToken = "",
}: {
  dadosIniciais?: DadosTokenResposta | null;
  avisoToken?: string;
}) {
  const [canal, setCanal] = useState<"email" | "whatsapp">("email");
  const [modeloId, setModeloId] = useState<string>(
    dadosIniciais?.prazoLegal ? "prazo-proximo" : "recepcao"
  );
  const [saudacao, setSaudacao] = useState<SaudacaoOpcao>("Exmo. Senhor");
  const [nome, setNome] = useState<string>(dadosIniciais?.nome ?? "");
  const [referencia, setReferencia] = useState<string>(dadosIniciais?.referencia ?? "");
  const [emailDestino, setEmailDestino] = useState<string>(dadosIniciais?.email ?? "");
  const [telefoneDestino, setTelefoneDestino] = useState<string>(dadosIniciais?.telefone ?? "");

  const [extras, setExtras] = useState<Partial<Record<CampoModeloKey, string>>>({
    modalidade: dadosIniciais?.modalidade ?? "",
    data: dadosIniciais?.prazoLegal || dadosIniciais?.dataPreferida || "",
    duracao: "45 minutos",
    beneficiario: "Paulino Nhampule",
    canalAcordado: "consultas@nhampule.com",
  });

  const [textoEditado, setTextoEditado] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<"" | "email" | "assunto" | "mensagem">("");

  const modelo = useMemo(
    () => MODELOS_RESPOSTA.find((m) => m.id === modeloId) ?? MODELOS_RESPOSTA[0],
    [modeloId]
  );

  const valores: ValoresModelo = useMemo(
    () => ({
      saudacao,
      nome,
      referencia,
      ...extras,
    }),
    [saudacao, nome, referencia, extras]
  );

  const assuntoGerado = useMemo(() => modelo.gerarAssunto(valores), [modelo, valores]);
  const corpoGerado = useMemo(
    () => (canal === "email" ? modelo.gerarEmail(valores) : modelo.gerarWhatsApp(valores)),
    [canal, modelo, valores]
  );

  const corpoFinal = textoEditado ?? corpoGerado;
  const waDigits = normalizarTelefoneWa(telefoneDestino);

  const mailtoHref = useMemo(() => {
    const dest = emailDestino.trim();
    if (!dest) return "";
    return `mailto:${encodeURIComponent(dest)}?subject=${encodeURIComponent(assuntoGerado)}&body=${encodeURIComponent(corpoFinal)}`;
  }, [emailDestino, assuntoGerado, corpoFinal]);

  const whatsappHref = useMemo(() => {
    if (!waDigits) return "";
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(corpoFinal)}`;
  }, [waDigits, corpoFinal]);

  function marcarCopiado(tipo: "email" | "assunto" | "mensagem") {
    setCopiado(tipo);
    window.setTimeout(() => setCopiado(""), 2200);
  }

  function trocarModelo(novoId: string) {
    setModeloId(novoId);
    setTextoEditado(null);
    if (novoId === "prazo-proximo" && dadosIniciais?.prazoLegal) {
      setExtras((prev) => ({ ...prev, data: dadosIniciais.prazoLegal }));
    }
  }

  function trocarCanal(novoCanal: "email" | "whatsapp") {
    setCanal(novoCanal);
    setTextoEditado(null);
  }

  function atualizarExtra(key: CampoModeloKey, value: string) {
    setExtras((prev) => ({ ...prev, [key]: value }));
    setTextoEditado(null);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {avisoToken && (
        <div className="border-l-2 border-amber-600 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {avisoToken}
        </div>
      )}

      {/* Resumo do pedido (quando aberto a partir da notificação) */}
      {dadosIniciais && (
        <div className="border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A58A55]">
                Uso interno · Pedido identificado
              </p>
              <h2 className="mt-1 text-lg font-bold text-[#172B46]">
                {dadosIniciais.referencia}
                {dadosIniciais.nome ? ` — ${dadosIniciais.nome}` : ""}
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                {[
                  dadosIniciais.modalidade,
                  dadosIniciais.prioridade,
                  dadosIniciais.prazoLegal ? `Prazo: ${dadosIniciais.prazoLegal}` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {emailDestino.trim() && (
              <button
                type="button"
                onClick={async () => {
                  await copiarTexto(emailDestino.trim());
                  marcarCopiado("email");
                }}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 border border-slate-300 bg-[#F8F8F6] px-4 py-2.5 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
              >
                {copiado === "email" ? (
                  <Check size={14} className="text-emerald-700" />
                ) : (
                  <Copy size={14} />
                )}
                {copiado === "email" ? "E-mail copiado" : "Copiar e-mail"}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="border border-slate-200 bg-white p-5 sm:p-8 space-y-6">
        {/* Canal + Modelo */}
        <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end border-b border-slate-200 pb-6">
          <div>
            <label
              htmlFor="modelo-select"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#172B46]"
            >
              Modelo institucional (01 a 10)
            </label>
            <select
              id="modelo-select"
              value={modeloId}
              onChange={(e) => trocarModelo(e.target.value)}
              className="mt-2 w-full border border-slate-300 bg-white px-3.5 py-3 text-sm font-medium text-[#172B46] focus:border-[#B69A62] focus:outline-none"
            >
              {MODELOS_RESPOSTA.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.numero} — {item.titulo}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 border border-slate-300">
            <button
              type="button"
              onClick={() => trocarCanal("email")}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold transition ${
                canal === "email"
                  ? "bg-[#172B46] text-white"
                  : "bg-white text-[#172B46] hover:bg-slate-50"
              }`}
            >
              <Mail size={14} />
              E-mail
            </button>
            <button
              type="button"
              onClick={() => trocarCanal("whatsapp")}
              className={`inline-flex items-center justify-center gap-2 border-l border-slate-300 px-4 py-3 text-xs font-semibold transition ${
                canal === "whatsapp"
                  ? "bg-[#1D9E4E] text-white"
                  : "bg-white text-[#172B46] hover:bg-slate-50"
              }`}
            >
              <MessageCircle size={14} />
              WhatsApp
            </button>
          </div>
        </div>

        {/* Dados base + campos específicos do modelo */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-600">Nome do requerente</label>
            <input
              type="text"
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                setTextoEditado(null);
              }}
              placeholder="Nome completo"
              className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600">Referência</label>
            <input
              type="text"
              value={referencia}
              onChange={(e) => {
                setReferencia(e.target.value);
                setTextoEditado(null);
              }}
              placeholder="NH-2026-000000"
              className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
            />
          </div>

          {canal === "email" ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Saudação</label>
                <select
                  value={saudacao}
                  onChange={(e) => {
                    setSaudacao(e.target.value as SaudacaoOpcao);
                    setTextoEditado(null);
                  }}
                  className="mt-1.5 w-full border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                >
                  <option value="Exmo. Senhor">Exmo. Senhor</option>
                  <option value="Exma. Senhora">Exma. Senhora</option>
                  <option value="Exmo(a). Senhor(a)">Exmo(a). Senhor(a)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  E-mail do requerente
                </label>
                <input
                  type="email"
                  value={emailDestino}
                  onChange={(e) => setEmailDestino(e.target.value)}
                  placeholder="cliente@exemplo.com"
                  className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600">
                Telefone / WhatsApp do requerente
              </label>
              <input
                type="tel"
                value={telefoneDestino}
                onChange={(e) => setTelefoneDestino(e.target.value)}
                placeholder="+258 84 000 0000"
                className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
              />
            </div>
          )}

          {modelo.campos.map((campoKey) => {
            const def = CAMPOS_MODELO_DEFS[campoKey];
            const isFull = def.type === "textarea";
            return (
              <div key={campoKey} className={isFull ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-semibold text-slate-600">{def.label}</label>
                {isFull ? (
                  <textarea
                    rows={2}
                    value={extras[campoKey] ?? ""}
                    onChange={(e) => atualizarExtra(campoKey, e.target.value)}
                    placeholder={def.placeholder}
                    className="mt-1.5 w-full resize-y border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                  />
                ) : (
                  <input
                    type="text"
                    value={extras[campoKey] ?? ""}
                    onChange={(e) => atualizarExtra(campoKey, e.target.value)}
                    placeholder={def.placeholder}
                    className="mt-1.5 w-full border border-slate-300 px-3 py-2.5 text-sm text-[#172B46] focus:border-[#B69A62] focus:outline-none"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Assunto (apenas e-mail) */}
        {canal === "email" && (
          <div className="bg-[#F6F6F4] p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                  Assunto
                </p>
                <p className="mt-0.5 break-words text-sm font-bold text-[#172B46]">
                  {assuntoGerado}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await copiarTexto(assuntoGerado);
                  marcarCopiado("assunto");
                }}
                className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
              >
                {copiado === "assunto" ? (
                  <Check size={14} className="text-emerald-700" />
                ) : (
                  <Copy size={14} />
                )}
                {copiado === "assunto" ? "Assunto copiado" : "Copiar assunto"}
              </button>
            </div>
          </div>
        )}

        {/* Texto pronto (editável) */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="mensagem-preview"
              className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-600"
            >
              Mensagem pronta a enviar
            </label>
            {textoEditado !== null && (
              <button
                type="button"
                onClick={() => setTextoEditado(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 underline underline-offset-4 hover:text-[#172B46]"
              >
                <RotateCcw size={12} />
                Repor modelo
              </button>
            )}
          </div>
          <textarea
            id="mensagem-preview"
            rows={canal === "email" ? 12 : 6}
            value={corpoFinal}
            onChange={(e) => setTextoEditado(e.target.value)}
            className="mt-2 w-full resize-y border border-slate-300 bg-[#FAF9F6] p-4 text-sm leading-6 text-[#172B46] focus:border-[#B69A62] focus:bg-white focus:outline-none"
          />
        </div>

        {modelo.notaInterna && (
          <p className="border-l-2 border-[#B69A62] bg-[#FAF9F6] px-4 py-3 text-xs leading-6 text-slate-600">
            <strong>Uso interno:</strong> {modelo.notaInterna}
          </p>
        )}

        {/* Acções finais */}
        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={async () => {
              await copiarTexto(corpoFinal);
              marcarCopiado("mensagem");
            }}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#172B46] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#243D5D] sm:w-auto"
          >
            {copiado === "mensagem" ? <Check size={16} /> : <Copy size={16} />}
            {copiado === "mensagem" ? "Mensagem copiada" : "Copiar mensagem"}
          </button>

          {canal === "email" && mailtoHref && (
            <a
              href={mailtoHref}
              className="inline-flex w-full items-center justify-center gap-2 border border-[#172B46] bg-white px-5 py-3.5 text-sm font-semibold text-[#172B46] transition hover:bg-[#F8F8F6] sm:w-auto"
            >
              <Mail size={16} />
              Abrir no Mail
            </a>
          )}

          {canal === "email" && emailDestino.trim() && (
            <button
              type="button"
              onClick={async () => {
                await copiarTexto(emailDestino.trim());
                marcarCopiado("email");
              }}
              className="inline-flex w-full items-center justify-center gap-2 border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#172B46] transition hover:border-[#B69A62] sm:w-auto"
            >
              {copiado === "email" ? (
                <Check size={16} className="text-emerald-700" />
              ) : (
                <Copy size={16} />
              )}
              {copiado === "email" ? "E-mail copiado" : "Copiar e-mail"}
            </button>
          )}

          {canal === "whatsapp" && whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 bg-[#1D9E4E] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#178240] sm:w-auto"
            >
              <MessageCircle size={16} />
              Abrir no WhatsApp
            </a>
          )}
        </div>

        <p className="text-xs leading-6 text-slate-500">
          Envie sempre uma mensagem nova a partir de <strong>consultas@nhampule.com</strong> (ou
          do WhatsApp Business do escritório), sem citar a notificação interna nem os procedimentos
          internos.
        </p>
      </div>
    </div>
  );
}
