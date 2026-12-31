export type SaudacaoOpcao =
  | "Exmo. Senhor"
  | "Exma. Senhora"
  | "Exmo(a). Senhor(a)";

export type CampoModeloKey =
  | "data"
  | "hora"
  | "modalidade"
  | "duracao"
  | "objecto"
  | "valor"
  | "servicos"
  | "prazoAceitacao"
  | "elementos"
  | "canalAcordado"
  | "meio"
  | "beneficiario"
  | "dadosPagamento"
  | "prazoPagamento"
  | "ligacaoAcesso"
  | "moradaSala"
  | "opcaoA"
  | "opcaoB";

export type CampoModeloDef = {
  key: CampoModeloKey;
  label: string;
  placeholder: string;
  type?: "text" | "textarea";
};

export const CAMPOS_MODELO_DEFS: Record<CampoModeloKey, CampoModeloDef> = {
  data: {
    key: "data",
    label: "Data",
    placeholder: "ex.: 5 de Janeiro de 2027",
  },
  hora: {
    key: "hora",
    label: "Hora (Maputo)",
    placeholder: "ex.: 10h00",
  },
  modalidade: {
    key: "modalidade",
    label: "Modalidade",
    placeholder: "ex.: por videoconferência ou presencial",
  },
  duracao: {
    key: "duracao",
    label: "Duração prevista",
    placeholder: "ex.: 45 minutos",
  },
  objecto: {
    key: "objecto",
    label: "Objecto",
    placeholder: "ex.: análise preliminar do contrato de arrendamento",
  },
  valor: {
    key: "valor",
    label: "Valor (MT)",
    placeholder: "ex.: 7 000",
  },
  servicos: {
    key: "servicos",
    label: "Serviços incluídos",
    placeholder: "ex.: consulta e esclarecimento inicial",
  },
  prazoAceitacao: {
    key: "prazoAceitacao",
    label: "Aceitar até (data e hora)",
    placeholder: "ex.: 4 de Janeiro de 2027, às 17h00",
  },
  elementos: {
    key: "elementos",
    label: "Elementos estritamente necessários",
    placeholder: "ex.: cópia da notificação e comprovativo de pagamento",
    type: "textarea",
  },
  canalAcordado: {
    key: "canalAcordado",
    label: "Canal acordado",
    placeholder: "ex.: consultas@nhampule.com",
  },
  meio: {
    key: "meio",
    label: "Meio de pagamento",
    placeholder: "ex.: transferência bancária ou M-Pesa",
  },
  beneficiario: {
    key: "beneficiario",
    label: "Beneficiário",
    placeholder: "ex.: Paulino Nhampule",
  },
  dadosPagamento: {
    key: "dadosPagamento",
    label: "Dados confirmados para pagamento",
    placeholder: "ex.: NIB / número de carteira móvel confirmado",
    type: "textarea",
  },
  prazoPagamento: {
    key: "prazoPagamento",
    label: "Pagar até (data e hora de Maputo)",
    placeholder: "ex.: 4 de Janeiro de 2027, às 17h00",
  },
  ligacaoAcesso: {
    key: "ligacaoAcesso",
    label: "Ligação individual de acesso",
    placeholder: "ex.: https://...",
  },
  moradaSala: {
    key: "moradaSala",
    label: "Morada completa, edifício e sala",
    placeholder: "ex.: Avenida..., Edifício..., Sala...",
    type: "textarea",
  },
  opcaoA: {
    key: "opcaoA",
    label: "Opção A (data e hora)",
    placeholder: "ex.: 6 de Janeiro de 2027, às 10h00",
  },
  opcaoB: {
    key: "opcaoB",
    label: "Opção B (data e hora)",
    placeholder: "ex.: 7 de Janeiro de 2027, às 14h30",
  },
};

export type ValoresModelo = {
  saudacao: SaudacaoOpcao;
  nome: string;
  referencia: string;
} & Partial<Record<CampoModeloKey, string>>;

export type ContaRemetenteEmail =
  | "consultas@nhampule.com"
  | "geral@nhampule.com"
  | "paulino@nhampule.com";

export type ContaRemetenteDef = {
  email: ContaRemetenteEmail;
  nomeExibicao: string;
  descricao: string;
  tipoAssinatura: "institucional" | "pessoal";
  assinatura: string;
};

export const ASSINATURA_INSTITUCIONAL_CONSULTAS = `Com os melhores cumprimentos,
NHAMPULE — Advocacia & Solicitadoria Jurídica
consultas@nhampule.com | +258 84 448 6666
Maputo, Moçambique`;

export const ASSINATURA_INSTITUCIONAL_GERAL = `Com os melhores cumprimentos,
NHAMPULE — Advocacia & Solicitadoria Jurídica
geral@nhampule.com | +258 84 448 6666
Maputo, Moçambique`;

export const ASSINATURA_PESSOAL_PAULINO = `Com os melhores cumprimentos,
Paulino Nhampule | Advogado
Carteira profissional n.º 1468
NHAMPULE — Advocacia & Solicitadoria Jurídica
paulino@nhampule.com | +258 84 448 6666`;

export const CONTAS_REMETENTES: ContaRemetenteDef[] = [
  {
    email: "consultas@nhampule.com",
    nomeExibicao: "NHAMPULE Consultas",
    descricao: "Assinatura institucional exclusiva",
    tipoAssinatura: "institucional",
    assinatura: ASSINATURA_INSTITUCIONAL_CONSULTAS,
  },
  {
    email: "geral@nhampule.com",
    nomeExibicao: "NHAMPULE",
    descricao: "Assinatura institucional exclusiva",
    tipoAssinatura: "institucional",
    assinatura: ASSINATURA_INSTITUCIONAL_GERAL,
  },
  {
    email: "paulino@nhampule.com",
    nomeExibicao: "Paulino Nhampule",
    descricao: "Identificação pessoal e profissional (OAM n.º 1468)",
    tipoAssinatura: "pessoal",
    assinatura: ASSINATURA_PESSOAL_PAULINO,
  },
];

export const REMETENTE_PADRAO: ContaRemetenteEmail = "consultas@nhampule.com";

export function ehContaRemetenteValida(email: string): email is ContaRemetenteEmail {
  const limpo = email.trim().toLowerCase();
  return CONTAS_REMETENTES.some((c) => c.email === limpo);
}

export function obterContaRemetente(email?: string): ContaRemetenteDef {
  const limpo = (email ?? "").trim().toLowerCase();
  return CONTAS_REMETENTES.find((c) => c.email === limpo) ?? CONTAS_REMETENTES[0];
}

export function obterAssinaturaPorRemetente(email?: string): string {
  return obterContaRemetente(email).assinatura;
}

/**
 * Remove qualquer bloco de assinatura conhecido do final da mensagem (incluindo
 * "Com os melhores cumprimentos, ...") para evitar duplicação ou troca indevida.
 */
export function removerAssinaturaFinal(texto: string): string {
  const normalizado = texto.replace(/\r\n/g, "\n").trimEnd();
  const idx = normalizado.lastIndexOf("Com os melhores cumprimentos,");
  if (idx === -1) return normalizado;
  const sufixo = normalizado.slice(idx);
  const pareceAssinatura =
    sufixo.includes("NHAMPULE") || sufixo.includes("Paulino Nhampule");
  if (!pareceAssinatura) return normalizado;
  return normalizado.slice(0, idx).trimEnd();
}

export function aplicarAssinaturaRemetente(
  texto: string,
  remetente?: string
): string {
  const corpoSemAssinatura = removerAssinaturaFinal(texto);
  const assinatura = obterAssinaturaPorRemetente(remetente);
  if (!corpoSemAssinatura) return assinatura;
  return `${corpoSemAssinatura}\n\n${assinatura}`;
}

export type ModeloRespostaDef = {
  id: string;
  numero: string;
  titulo: string;
  campos: CampoModeloKey[];
  notaInterna?: string;
  gerarAssunto: (v: ValoresModelo) => string;
  gerarEmail: (v: ValoresModelo, remetente?: ContaRemetenteEmail) => string;
  gerarWhatsApp: (v: ValoresModelo) => string;
};

const ASSINATURA_EMAIL = ASSINATURA_INSTITUCIONAL_CONSULTAS;

function val(v: ValoresModelo, key: keyof ValoresModelo, fallback: string): string {
  const s = (v[key] ?? "").trim();
  return s || fallback;
}

function cabecalhoEmail(v: ValoresModelo): string {
  return `${v.saudacao} ${val(v, "nome", "[nome]")},`;
}

function cabecalhoWa(v: ValoresModelo): string {
  return `Olá, ${val(v, "nome", "[nome]")}. Aqui é a NHAMPULE. Ref. ${val(v, "referencia", "[referência]")}.`;
}

function modalidadeParaTexto(raw?: string): string {
  const s = (raw ?? "").trim().toLowerCase();
  if (!s) return "[modalidade]";
  if (s === "videoconferência" || s === "video" || s === "vídeo") {
    return "por videoconferência";
  }
  if (s === "presencial") return "presencial";
  return raw!.trim();
}

export const MODELOS_RESPOSTA: ModeloRespostaDef[] = [
  {
    id: "recepcao",
    numero: "01",
    titulo: "Recepção do pedido",
    campos: [],
    notaInterna:
      "Adapte a saudação e preencha os campos entre parênteses rectos. Envie uma mensagem nova, sem citar a notificação interna. Se houver prazo próximo, acrescente o aviso do modelo 02.",
    gerarAssunto: (v) => `Recepção do pedido | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Recebemos o seu pedido de consulta. Vamos verificar a nossa disponibilidade e se existe algum conflito de interesses. Entraremos em contacto pelo meio indicado.

A consulta ainda não está marcada. Guarde a referência para futuros contactos.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Recebemos o seu pedido. A consulta ainda não está marcada. Entraremos em contacto após a análise inicial.`,
  },
  {
    id: "prazo-proximo",
    numero: "02",
    titulo: "Prazo próximo",
    campos: ["data"],
    gerarAssunto: (v) => `Prazo próximo | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Indicou o dia ${val(v, "data", "[data]")} como prazo. Ainda não verificámos essa data nem confirmámos a nossa disponibilidade para intervir.

Procure assistência jurídica de imediato, sem aguardar pela nossa resposta. O envio do pedido não suspende prazos legais.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Indicou um prazo para ${val(v, "data", "[data]")}. O pedido não suspende prazos legais. Procure assistência jurídica de imediato, sem aguardar pela nossa resposta.`,
  },
  {
    id: "elementos-em-falta",
    numero: "03",
    titulo: "Elementos em falta",
    campos: ["elementos", "canalAcordado"],
    gerarAssunto: (v) => `Elementos em falta | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Para concluirmos a análise inicial do seu pedido, precisamos de ${val(v, "elementos", "[elementos estritamente necessários]")}.

Agradecemos que nos envie apenas esses elementos através de ${val(v, "canalAcordado", "[canal acordado]")}, indicando a referência do pedido.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Para prosseguirmos, precisamos de ${val(v, "elementos", "[elementos]")}. Pode enviá-los por ${val(v, "canalAcordado", "[canal acordado]")}, com a referência do pedido?`,
  },
  {
    id: "proposta-honorarios",
    numero: "04",
    titulo: "Proposta de honorários",
    campos: [
      "modalidade",
      "data",
      "hora",
      "duracao",
      "objecto",
      "valor",
      "servicos",
      "prazoAceitacao",
    ],
    gerarAssunto: (v) => `Proposta de honorários | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Propomos uma consulta ${modalidadeParaTexto(v.modalidade)} no dia ${val(v, "data", "[data]")}, às ${val(v, "hora", "[hora]")} de Maputo, com a duração prevista de ${val(v, "duracao", "[duração]")}, para ${val(v, "objecto", "[objecto]")}.

Os honorários totalizam ${val(v, "valor", "[valor]")} MT e abrangem ${val(v, "servicos", "[serviços incluídos]")}. Qualquer serviço adicional dependerá de acordo prévio.

Se concordar, responda até ${val(v, "prazoAceitacao", "[data e hora]")} com «Aceito a proposta ${val(v, "referencia", "[referência]")}». Enviaremos as instruções de pagamento. Confirmaremos a marcação após verificarmos o pagamento.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Propomos uma consulta ${modalidadeParaTexto(v.modalidade)} em ${val(v, "data", "[data]")}, às ${val(v, "hora", "[hora]")} de Maputo, com duração de ${val(v, "duracao", "[duração]")}. O total de ${val(v, "valor", "[valor]")} MT inclui ${val(v, "servicos", "[serviços]")}. Para aceitar, responda «Aceito a proposta ${val(v, "referencia", "[referência]")}» até ${val(v, "prazoAceitacao", "[data e hora]")}. A marcação depende da confirmação do pagamento.`,
  },
  {
    id: "instrucoes-pagamento",
    numero: "05",
    titulo: "Instruções de pagamento",
    campos: ["valor", "prazoPagamento", "meio", "beneficiario", "dadosPagamento"],
    gerarAssunto: (v) => `Instruções de pagamento | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Agradecemos a aceitação da proposta. Para concluir a marcação, efectue o pagamento de ${val(v, "valor", "[valor]")} MT até ${val(v, "prazoPagamento", "[data e hora de Maputo]")}.

Meio de pagamento — ${val(v, "meio", "[meio]")}

Beneficiário — ${val(v, "beneficiario", "[nome]")}

Dados para pagamento — ${val(v, "dadosPagamento", "[dados confirmados]")}

Indique a referência do pedido e comunique-nos o número da transacção. Confirmaremos a marcação após verificarmos o pagamento.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Para concluir a marcação, pague ${val(v, "valor", "[valor]")} MT por ${val(v, "meio", "[meio]")} até ${val(v, "prazoPagamento", "[data e hora de Maputo]")}. Beneficiário — ${val(v, "beneficiario", "[nome]")}. Dados — ${val(v, "dadosPagamento", "[dados confirmados]")}. Envie-nos o número da transacção. Aguardamos a verificação do pagamento para confirmar a consulta.`,
  },
  {
    id: "confirmacao-pagamento",
    numero: "06",
    titulo: "Confirmação do pagamento",
    campos: ["valor", "data"],
    gerarAssunto: (v) => `Confirmação do pagamento | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Confirmamos a recepção de ${val(v, "valor", "[valor]")} MT em ${val(v, "data", "[data]")}, referente à sua consulta.

Enviaremos em mensagem separada a confirmação da marcação e as indicações para o atendimento.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Confirmamos a recepção de ${val(v, "valor", "[valor]")} MT. Enviaremos de seguida a confirmação da marcação e as indicações para a consulta.`,
  },
  {
    id: "video-confirmada",
    numero: "07",
    titulo: "Consulta por videoconferência confirmada",
    campos: ["data", "hora", "ligacaoAcesso"],
    gerarAssunto: (v) =>
      `Consulta por videoconferência confirmada | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
A sua consulta por videoconferência está marcada para ${val(v, "data", "[data]")}, às ${val(v, "hora", "[hora]")} de Maputo.

Ligação de acesso — ${val(v, "ligacaoAcesso", "[ligação individual]")}

Agradecemos que aceda cinco minutos antes, a partir de um local reservado. Se tiver dificuldades de acesso, contacte-nos pelo número +258 84 448 6666.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Confirmamos a sua consulta por videoconferência em ${val(v, "data", "[data]")}, às ${val(v, "hora", "[hora]")} de Maputo. Aceda cinco minutos antes, num local reservado, através de ${val(v, "ligacaoAcesso", "[ligação individual]")}.`,
  },
  {
    id: "presencial-confirmada",
    numero: "08",
    titulo: "Consulta presencial confirmada",
    campos: ["data", "hora", "moradaSala"],
    gerarAssunto: (v) =>
      `Consulta presencial confirmada | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Confirmamos a sua consulta presencial para ${val(v, "data", "[data]")}, às ${val(v, "hora", "[hora]")} de Maputo.

Local — ${val(v, "moradaSala", "[morada completa, edifício e sala]")}

Agradecemos que chegue cinco minutos antes. Se precisar de indicações, contacte-nos pelo número +258 84 448 6666.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

A sua consulta presencial está marcada para ${val(v, "data", "[data]")}, às ${val(v, "hora", "[hora]")} de Maputo, em ${val(v, "moradaSala", "[morada e sala]")}. Agradecemos que chegue cinco minutos antes.`,
  },
  {
    id: "nova-data",
    numero: "09",
    titulo: "Proposta de nova data",
    campos: ["opcaoA", "opcaoB"],
    gerarAssunto: (v) => `Proposta de nova data | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Não temos disponibilidade no período solicitado. Podemos atendê-lo em ${val(v, "opcaoA", "[data e hora]")} ou ${val(v, "opcaoB", "[data e hora]")}, segundo a hora de Maputo.

Agradecemos que nos indique a sua preferência. A marcação ficará sujeita à nossa confirmação por escrito.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

O período solicitado está indisponível. Qual destas opções prefere, em horário de Maputo, ${val(v, "opcaoA", "[opção A]")} ou ${val(v, "opcaoB", "[opção B]")}? Enviaremos a confirmação por escrito.`,
  },
  {
    id: "impossibilidade",
    numero: "10",
    titulo: "Impossibilidade de intervenção",
    campos: [],
    gerarAssunto: (v) =>
      `Impossibilidade de intervenção | ${val(v, "referencia", "[referência]")}`,
    gerarEmail: (v, remetente) =>
      `${cabecalhoEmail(v)}
Agradecemos a confiança depositada na NHAMPULE. Após a análise inicial, informamos que não poderemos intervir no assunto apresentado.

O escritório não assumiu o acompanhamento do assunto nem dos respectivos prazos. Recomendamos que procure outro advogado com a maior brevidade possível.

${remetente ? obterAssinaturaPorRemetente(remetente) : ASSINATURA_EMAIL}`,
    gerarWhatsApp: (v) =>
      `${cabecalhoWa(v)}

Agradecemos a confiança. Não poderemos intervir neste assunto nem acompanhar os respectivos prazos. Recomendamos que procure outro advogado com a maior brevidade possível.`,
  },
];
