"use client";
import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { Building2, CalendarDays, Clock3, FileText, Mail, MessageSquare, Phone, UserRound } from "lucide-react";
import Link from "next/link";
import type { PedidoConsultaResumo } from "@/components/consultas/area-reservada-consulta";
import type { PropostaViewData } from "@/components/consultas/consulta-fluxo";
import ConfirmacaoPedidoCard from "@/components/consultas/confirmacao-pedido-card";

export type RequestFormKind = "consulta" | "diligencia" | "institucional" | "contacto";

export type ConsultaCriadaPayload = {
  pedido: PedidoConsultaResumo;
  mensagem: string;
  proposta?: PropostaViewData | null;
  valoresFormulario: Record<string, string>;
};

type ContactValues = { nome: string; email: string; telefone: string };

type FieldIconType = "person" | "email" | "phone" | "building" | "calendar" | "clock" | "document" | "message";

const FIELD_ICONS: Record<FieldIconType, typeof UserRound> = {
  person: UserRound,
  email: Mail,
  phone: Phone,
  building: Building2,
  calendar: CalendarDays,
  clock: Clock3,
  document: FileText,
  message: MessageSquare,
};

function FieldIcon({ type }: { type: FieldIconType }) {
  const Icon = FIELD_ICONS[type];
  return <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[#B69A62]" strokeWidth={1.4} />;
}

export default function RequestForm({
  kind,
  defaultValues,
  onConsultaCriada,
  autoFocusOnHash = false,
  embedded = false,
}: {
  kind: RequestFormKind;
  defaultValues?: Record<string, string>;
  onConsultaCriada?: (payload: ConsultaCriadaPayload) => void;
  autoFocusOnHash?: boolean;
  embedded?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const nomeInputRef = useRef<HTMLInputElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [submittedMeta, setSubmittedMeta] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const confirmationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!submitted || kind === "consulta" || kind === "diligencia") return;
    const el = confirmationRef.current;
    if (!el) return;
    const targetTop = el.getBoundingClientRect().top + window.scrollY - 78;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: "instant" });
  }, [submitted, kind]);

  useEffect(() => {
    if (!autoFocusOnHash) return;
    const focusIfTarget = () => {
      if (window.location.hash !== "#formulario") return;
      const target = document.getElementById("formulario");
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      window.setTimeout(() => {
        nomeInputRef.current?.focus({ preventScroll: true });
      }, 280);
    };
    focusIfTarget();
    window.addEventListener("hashchange", focusIfTarget);
    return () => window.removeEventListener("hashchange", focusIfTarget);
  }, [autoFocusOnHash]);

  const field = (label: string, type: FieldIconType, control: ReactNode, className = "") => (
    <label className={`field ${className}`}>
      {label}
      <span className="form-field-control relative block">{control && <FieldIcon type={type} />}{control}</span>
    </label>
  );

  const contactFields = (values?: Partial<ContactValues>) => (
    <>
      <div>{field("Nome *", "person", <input required name="nome" defaultValue={values?.nome} autoComplete="name" />)}</div>
      <div>{field("Correio electrónico", "email", <input type="email" name="email" defaultValue={values?.email} autoComplete="email" />)}</div>
      <div>{field("Telefone ou WhatsApp", "phone", <input name="telefone" defaultValue={values?.telefone} autoComplete="tel" />)}</div>
      <p className="sm:col-span-2 -mt-2 text-sm leading-6 text-slate-600">Indique um telefone ou endereço de correio electrónico para podermos responder.</p>
    </>
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setFieldErrors({});
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const telefone = String(data.get("telefone") || "").trim();
    const contactoUnico = String(data.get("contacto") || "").trim();

    if (kind === "contacto") {
      const nextErrors: Record<string, string> = {};
      const nomeVal = String(data.get("nome") || "").trim();
      const assuntoVal = String(data.get("assunto") || "").trim();
      const mensagemVal = String(data.get("mensagem") || "").trim();
      const privChecked =
        form.querySelector<HTMLInputElement>('[name="privacidade"]')?.checked === true;

      if (!nomeVal) nextErrors.nome = "Preencha este campo antes de enviar a mensagem.";
      if (!contactoUnico) {
        nextErrors.contacto =
          "Indique um telefone ou um endereço de correio electrónico para podermos responder.";
      }
      if (!assuntoVal) nextErrors.assunto = "Preencha este campo antes de enviar a mensagem.";
      if (!mensagemVal) nextErrors.mensagem = "Preencha este campo antes de enviar a mensagem.";
      if (!privChecked) {
        nextErrors.privacidade =
          "Leia a Política de Privacidade e assinale a caixa para prosseguir.";
      }

      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors);
        const firstKey = ["nome", "contacto", "assunto", "mensagem", "privacidade"].find(
          (key) => key in nextErrors
        );
        if (firstKey) {
          form
            .querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${firstKey}"]`)
            ?.focus();
        }
        return;
      }
    } else {
      if (!form.checkValidity()) {
        setError("Verifique os campos assinalados antes de enviar o pedido.");
        form.reportValidity();
        return;
      }

      if (!email && !telefone) {
        setError("Indique um telefone ou um endereço de correio electrónico para podermos responder.");
        form.querySelector<HTMLInputElement>('[name="email"]')?.focus();
        return;
      }
    }

    const recipient = kind === "consulta" ? "consultas@nhampule.com" : "geral@nhampule.com";

    setSubmitting(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      if (kind === "consulta") {
        const response = await fetch("/api/consultas/pedido", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            ...Object.fromEntries(data.entries()),
            privacidade: form.querySelector<HTMLInputElement>('[name="privacidade"]')?.checked === true,
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result?.ok !== true) {
          setError(
            typeof result?.erro === "string"
              ? result.erro
              : `Não foi possível confirmar o envio. Antes de repetir o pedido, verifique se recebeu uma confirmação. Em caso de dúvida, contacte o escritório (${recipient} · +258 84 448 6666) e indique a hora aproximada do envio.`
          );
          return;
        }
        const msg =
          typeof result?.mensagem === "string" && result.mensagem
            ? result.mensagem
            : `Recebemos o seu pedido com a referência ${String(result.referencia || "")}.`;

        const valoresFormulario: Record<string, string> = {};
        for (const [k, v] of data.entries()) {
          valoresFormulario[k] = String(v);
        }
        if (onConsultaCriada && result?.pedido) {
          onConsultaCriada({
            pedido: result.pedido as PedidoConsultaResumo,
            mensagem: msg,
            proposta: null,
            valoresFormulario,
          });
          return;
        }
        setReference(String(result.referencia || ""));
        setSubmittedMeta({
          modalidade: String(result?.pedido?.modalidade || valoresFormulario.atendimento || "VIDEO"),
          prioridade: String(result?.pedido?.prioridade || valoresFormulario.prioridade || "NORMAL"),
          prazo_legal: String(result?.pedido?.prazoLegal || valoresFormulario.prazo_legal || ""),
        });
        setSubmitted(true);
        return;
      }

      const payload: Record<string, unknown> = {
        ...Object.fromEntries(data.entries()),
        kind,
        privacidade: form.querySelector<HTMLInputElement>('[name="privacidade"]')?.checked === true,
      };
      if (kind === "contacto" && contactoUnico) {
        if (contactoUnico.includes("@")) {
          payload.email = contactoUnico;
        } else {
          payload.telefone = contactoUnico;
        }
      }

      const response = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.ok !== true) {
        setError(
          typeof result?.erro === "string"
            ? result.erro
            : `Não foi possível confirmar o envio. Antes de repetir o pedido, verifique se recebeu uma confirmação. Em caso de dúvida, contacte o escritório (${recipient} · +258 84 448 6666) e indique a hora aproximada do envio.`
        );
        return;
      }
      if (kind === "diligencia") {
        setReference(typeof result?.referencia === "string" ? result.referencia : "");
        setSubmittedMeta({
          entidade: String(data.get("entidade") || "").trim(),
          localidade: String(data.get("localidade") || "").trim(),
          fase: String(data.get("fase") || "").trim(),
          prazo_legal: String(data.get("prazo_legal") || "").trim(),
        });
      }
      setSubmitted(true);
    } catch {
      setError(
        `Não foi possível confirmar o envio. Antes de repetir o pedido, verifique se recebeu uma confirmação. Em caso de dúvida, contacte o escritório (${recipient} · +258 84 448 6666) e indique a hora aproximada do envio.`
      );
    } finally {
      clearTimeout(timeoutId);
      setSubmitting(false);
    }
  }

  function handleResetForm() {
    setSubmitted(false);
    setReference("");
    setSubmittedMeta({});
    setError("");
    setFieldErrors({});
  }

  if (submitted) {
    if (kind === "consulta") {
      return (
        <div ref={confirmationRef} className="scroll-mt-24">
          <ConfirmacaoPedidoCard
            tipo="consulta"
            referencia={reference}
            prazoLegal={submittedMeta.prazo_legal || ""}
            linhasResumo={[
              {
                label: "Modalidade",
                value:
                  submittedMeta.modalidade === "PRESENCIAL"
                    ? "Presencialmente em Maputo"
                    : "Por videoconferência",
              },
              {
                label: "Prioridade",
                value:
                  submittedMeta.prioridade === "URGENTE" ? "Urgente" : "Normal",
              },
            ]}
            onNovoPedido={handleResetForm}
          />
        </div>
      );
    }

    if (kind === "diligencia") {
      return (
        <div ref={confirmationRef} className="scroll-mt-24">
          <ConfirmacaoPedidoCard
            tipo="diligencia"
            referencia={reference || "Em registo"}
            prazoLegal={submittedMeta.prazo_legal || ""}
            linhasResumo={[
              ...(submittedMeta.entidade
                ? [{ label: "Entidade", value: submittedMeta.entidade }]
                : []),
              ...(submittedMeta.localidade
                ? [{ label: "Localidade", value: submittedMeta.localidade }]
                : []),
              {
                label: "Fase",
                value: submittedMeta.fase || "Ainda não",
              },
            ]}
            onNovoPedido={handleResetForm}
          />
        </div>
      );
    }

    const title =
      kind === "institucional"
        ? "Pedido institucional recebido"
        : "Mensagem recebida";

    const body =
      kind === "institucional"
        ? "Contactaremos a pessoa indicada para confirmar o âmbito do trabalho, o prazo e os elementos necessários à análise."
        : "Recebemos a sua mensagem. Entraremos em contacto consigo pelo meio indicado. O envio desta mensagem não confirma uma consulta nem suspende prazos.";

    return (
      <div
        ref={confirmationRef}
        className="scroll-mt-24 border border-[#B69A62]/40 bg-white p-7 text-left space-y-5 hyphens-none md:p-10"
      >
        <h2 className="text-2xl font-semibold text-[#172B46]">{title}</h2>
        <p className="text-justify text-sm leading-7 text-[#172B46] hyphens-none">{body}</p>
        <p className="border-l-2 border-[#B69A62] pl-4 text-justify text-sm leading-7 text-slate-600 hyphens-none">
          <strong>Segurança das comunicações:</strong> Nunca lhe pediremos o PIN, palavras-passe ou códigos de confirmação. Se receber instruções diferentes das acordadas, suspenda a operação e confirme a informação através de um contacto do escritório que já conheça.
        </p>
      </div>
    );
  }

  return (
    <div className="pb-20 md:pb-0">
      <form
        ref={formRef}
        id="pedido-form"
        method="post"
        action="#pedido-form"
        noValidate
        onSubmit={submit}
        className={`scroll-mt-24 bg-white ${embedded ? "p-0 pt-2" : "p-6 md:p-10"}`}
      >
        {kind === "consulta" && (
          <div className="mb-7 space-y-5 border-b border-slate-200 pb-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A58A55]">
                Pedido
              </p>
              <ol className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <li className="font-semibold text-[#172B46]">1. Pedido</li>
                <li aria-hidden="true">/</li>
                <li>2. Análise</li>
                <li aria-hidden="true">/</li>
                <li>3. Resposta</li>
              </ol>
            </div>
            <div className="grid gap-4 text-xs leading-6 text-slate-600 md:grid-cols-3">
              <div className="bg-[#F8F8F6] p-4">
                <p className="font-semibold text-[#172B46]">Pedido</p>
                <p className="mt-1">Resuma o assunto em poucas palavras, como «revisão de contrato de arrendamento». Deixe um contacto que permita falar consigo em privado.</p>
              </div>
              <div className="bg-[#F8F8F6] p-4">
                <p className="font-semibold text-[#172B46]">Análise pelo escritório</p>
                <p className="mt-1">Verificamos a disponibilidade e eventuais conflitos de interesses. Se pudermos intervir, enviaremos a proposta em privado para sua apreciação.</p>
              </div>
              <div className="bg-[#F8F8F6] p-4">
                <p className="font-semibold text-[#172B46]">Resposta privada</p>
                <p className="mt-1">Pode pedir esclarecimentos antes de decidir. A consulta fica marcada quando receber a confirmação do escritório com a data, a hora e a modalidade de atendimento.</p>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 space-y-3">
          {kind === "diligencia" && (
            <p className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">
              Indique o acto, a localidade e, se souber, a entidade competente. O envio deste pedido ao escritório não inicia o procedimento nem suspende prazos.
            </p>
          )}
          {kind === "institucional" && (
            <p className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">
              Indique a entidade, o departamento, o trabalho pretendido e o prazo. A aceitação do trabalho depende de confirmação do escritório.
            </p>
          )}
          {kind === "contacto" && !embedded && (
            <p className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">
              Para esclarecimentos gerais, indique o seu nome, um contacto e o assunto da mensagem. Se pretende marcar uma consulta ou pedir uma diligência, utilize o formulário próprio.
            </p>
          )}
          {kind === "consulta" && (
            <p className="border-l-2 border-[#B69A62] pl-4 text-sm leading-7 text-slate-600">
              Indique apenas o seu nome, um contacto e o tema geral. Não envie documentos nem dados de terceiros. O envio do pedido não confirma a consulta nem suspende prazos.
            </p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {kind === "consulta" ? <>
            <div className="sm:col-span-2 scroll-mt-24" id="primeiro-campo">{field("Tema breve *", "document", <textarea required name="tema" rows={4} defaultValue={defaultValues?.tema} className="resize-y" placeholder="Ex.: revisão de contrato de arrendamento (sem documentos nem dados de terceiros)." />)}</div>
            {contactFields({ nome: defaultValues?.nome, email: defaultValues?.email, telefone: defaultValues?.telefone })}
            {field("Como prefere ser atendido? *", "message", <select required name="atendimento" defaultValue={defaultValues?.atendimento || "VIDEO"}><option value="VIDEO">Por videoconferência</option><option value="PRESENCIAL">Presencialmente em Maputo</option></select>)}
            {field("Qual é a prioridade? *", "clock", <select required name="prioridade" defaultValue={defaultValues?.prioridade || "NORMAL"}><option value="NORMAL">Normal</option><option value="URGENTE">Urgente</option></select>)}
            <p className="sm:col-span-2 -mt-2 text-sm leading-6 text-slate-600">
              Seleccione «Normal» ou «Urgente». Se recebeu uma notificação com prazo, indique a data no campo próprio, mesmo que tenha escolhido a opção normal. A indicação de urgência alerta o escritório. O pedido não suspende prazos nem garante uma vaga. Se o prazo estiver próximo, procure assistência de imediato.
            </p>
            <div className="sm:col-span-2">
              <label className="field">Quando está disponível?</label>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>{field("Data preferida", "calendar", <input type="date" name="data" defaultValue={defaultValues?.data} />)}</div>
                <div>{field("Período preferido", "clock", <select name="periodo" defaultValue={defaultValues?.periodo || "Manhã"}><option>Manhã</option><option>Tarde</option><option>Horário a combinar</option></select>)}</div>
              </div>
              <p className="mt-2 text-sm text-slate-600">As horas indicadas correspondem à hora de Maputo.</p>
            </div>
            <div className="sm:col-span-2">
              {field("Prazo legal assinalado (se existir)", "calendar", <input type="date" name="prazo_legal" defaultValue={defaultValues?.prazo_legal} />)}
              <p className="mt-2 text-sm text-slate-600">Se indicar um prazo legal numa consulta «Normal», o prazo será registado como alerta separado, sem alterar a prioridade seleccionada.</p>
            </div>
          </> : kind === "diligencia" ? <>
            <div className="sm:col-span-2 scroll-mt-24" id="primeiro-campo">{field("Qual é a diligência pretendida? *", "document", <textarea required name="diligencia" rows={4} placeholder="Por exemplo, obter uma certidão predial ou acompanhar um pedido de registo." />)}</div>
            {contactFields()}
            <div><label className="field">Onde deve ser tratada?</label><div className="form-field-control relative block"><FieldIcon type="building" /><input name="entidade" placeholder="Entidade ou serviço, se conhecido" /></div></div>
            {field("Localidade", "building", <input name="localidade" />)}
            <div className="sm:col-span-2">{field("Já iniciou o procedimento?", "document", <select name="fase"><option>Ainda não</option><option>Sim, aguardo resposta</option><option>Recebi um pedido de correcção ou de documentos</option></select>)}</div>
            <div className="sm:col-span-2">
              {field("Prazo legal assinalado (se existir)", "calendar", <input type="date" name="prazo_legal" />)}
              <p className="mt-2 text-sm text-slate-600">Se existir uma data limite ou prazo legal em curso, indique-a aqui.</p>
            </div>
          </> : kind === "institucional" ? <>
            <div className="sm:col-span-2 scroll-mt-24" id="primeiro-campo">{field("Entidade requerente *", "building", <input name="entidade" required placeholder="Nome da empresa ou instituição" />)}</div>
            <div className="sm:col-span-2">{field("Nome *", "person", <input required name="nome" autoComplete="name" />)}</div>
            {field("Departamento ou área requerente", "building", <input name="departamento" />)}
            {field("Função de quem apresenta o pedido", "person", <input name="funcao" />)}
            {field("Correio electrónico", "email", <input type="email" name="email" autoComplete="email" />)}
            {field("Telefone ou WhatsApp", "phone", <input name="telefone" autoComplete="tel" />)}
            <p className="sm:col-span-2 -mt-2 text-sm leading-6 text-slate-600">Indique um telefone ou endereço de correio electrónico para podermos responder.</p>
            <div className="sm:col-span-2">{field("Tipo de acompanhamento", "document", <select name="tipo"><option>Diligência pontual</option><option>Acompanhamento regular por avença</option><option>A definir em conjunto</option></select>)}</div>
            <div className="sm:col-span-2">{field("Trabalho pretendido e prazo *", "message", <textarea required name="resultado" rows={5} placeholder="Indique o objectivo e o prazo relevante. Para pedidos recorrentes, acrescente o volume aproximado e a periodicidade." />)}<p className="mt-2 text-sm text-slate-600">No primeiro contacto, omita dados de trabalhadores, clientes e devedores.</p></div>
          </> : <>
            <div className="sm:col-span-2 scroll-mt-24" id="primeiro-campo">
              {field(
                "Nome",
                "person",
                <input
                  ref={nomeInputRef}
                  required
                  name="nome"
                  autoComplete="name"
                  onChange={() =>
                    setFieldErrors((prev) => ({ ...prev, nome: "" }))
                  }
                />
              )}
              {fieldErrors.nome && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.nome}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              {field(
                "Correio electrónico ou telefone",
                "email",
                <input
                  required
                  name="contacto"
                  placeholder="exemplo@dominio.com ou +258 84 000 0000"
                  autoComplete="email"
                  onChange={() =>
                    setFieldErrors((prev) => ({ ...prev, contacto: "" }))
                  }
                />
              )}
              {fieldErrors.contacto && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.contacto}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              {field(
                "Assunto",
                "document",
                <input
                  required
                  name="assunto"
                  onChange={() =>
                    setFieldErrors((prev) => ({ ...prev, assunto: "" }))
                  }
                />
              )}
              {fieldErrors.assunto && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.assunto}
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              {field(
                "Mensagem",
                "message",
                <textarea
                  required
                  name="mensagem"
                  rows={5}
                  placeholder="Descreva o tema geral em poucas palavras."
                  onChange={() =>
                    setFieldErrors((prev) => ({ ...prev, mensagem: "" }))
                  }
                />
              )}
              <p className="mt-2 text-xs leading-6 text-slate-600">
                Neste primeiro contacto, evite indicar nomes de terceiros, dados bancários ou pormenores confidenciais. Não envie documentos.
              </p>
              {fieldErrors.mensagem && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {fieldErrors.mensagem}
                </p>
              )}
            </div>
          </>}
        </div>

        <label className="mt-6 flex items-start gap-3 text-sm leading-6 text-slate-600">
          <input
            required
            type="checkbox"
            name="privacidade"
            className="mt-1 h-4 w-4 shrink-0 accent-[#172B46]"
            onChange={() =>
              setFieldErrors((prev) => ({ ...prev, privacidade: "" }))
            }
          />
          <span>
            {kind === "contacto" ? (
              <>
                Li a{" "}
                <Link href="/politica-de-privacidade" className="underline underline-offset-4">
                  Política de Privacidade
                </Link>{" "}
                e autorizo a utilização dos dados indicados para análise e resposta à minha mensagem.
              </>
            ) : (
              <>
                Li a{" "}
                <Link href="/politica-de-privacidade" className="underline underline-offset-4">
                  Política de Privacidade
                </Link>{" "}
                e autorizo a utilização dos dados indicados para análise e resposta ao meu pedido. *
              </>
            )}
          </span>
        </label>
        {fieldErrors.privacidade && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
            {fieldErrors.privacidade}
          </p>
        )}

        {error && <p role="alert" className="mt-5 whitespace-pre-line text-sm font-medium text-red-700">{error}</p>}

        <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex shrink-0 items-center justify-center bg-[#172B46] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#B69A62] hover:text-[#172B46] disabled:cursor-wait disabled:opacity-60"
          >
            {submitting
              ? "A enviar..."
              : kind === "consulta"
                ? "Enviar pedido"
                : kind === "diligencia"
                  ? "Enviar pedido de diligência"
                  : kind === "institucional"
                    ? "Enviar pedido institucional"
                    : "Enviar mensagem"}
          </button>
          {kind === "consulta" && (
            <p className="text-xs leading-6 text-slate-600">
              Após verificarmos a disponibilidade e eventuais conflitos de interesses, entraremos em contacto consigo. Se pudermos intervir, enviar-lhe-emos a proposta em privado, para sua apreciação.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
