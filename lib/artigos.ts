export interface ArtigoJuridico {
  slug: string;
  categoria: string;
  titulo: string;
  resumo: string;
  tempoLeitura: string;
  paragrafos: string[];
  pontosChave: string[];
}

export const ARTIGOS: ArtigoJuridico[] = [
  {
    slug: "nome-comercial-e-marca",
    categoria: "Propriedade Industrial",
    titulo: "Nome comercial e marca protegem a mesma coisa?",
    resumo:
      "Uma empresa pode usar um nome na fachada e outro nas embalagens. Saiba que elementos convém distinguir antes de preparar um pedido de registo.",
    tempoLeitura: "4 min de leitura",
    paragrafos: [
      "Imagine uma padaria em Maputo. Na fachada lê-se o nome do estabelecimento. Nos pacotes de bolachas aparece outra expressão, acompanhada de um desenho. Se o proprietário quiser proteger estes dois sinais, por onde deve começar?",
    ],
    pontosChave: [
      "Identifique o sinal exacto e a versão do desenho.",
      "Descreva a actividade, produtos e serviços com precisão.",
      "Confirme quem será o titular do pedido.",
      "Verifique os pedidos e sinais anteriores antes de investir na impressão.",
    ],
  },
  {
    slug: "contratos-escritos-prevencao-de-litigios",
    categoria: "Contratos e Empresas",
    titulo: "Contratos e acordos escritos: como prevenir litígios desde o início",
    resumo:
      "Um acordo claro evita dúvidas sobre prazos, pagamentos, responsabilidades e formas de cessação. Saiba que elementos essenciais merecem revisão antes de assinar.",
    tempoLeitura: "4 min de leitura",
    paragrafos: [
      "Muitos conflitos comerciais e civis nascem de compromissos assumidos verbalmente ou através de minutas genéricas que não reflectem a realidade do negócio. Quando surge um atraso ou uma divergência sobre o que foi combinado, a ausência de cláusulas claras torna a solução mais demorada e onerosa.",
      "Antes de assinar qualquer contrato de prestação de serviços, fornecimento, arrendamento ou parceria, convém confirmar se a identificação das partes está completa, se o objecto do acordo é descrito com precisão e se os prazos e formas de pagamento não deixam margem para interpretações contraditórias.",
      "Outro ponto frequentemente ignorado diz respeito à resolução de disputas e às condições de cessação do contrato. Definir previamente mecanismos de interpelação, renegociação ou mediação reduz significativamente o risco de paralisação da actividade e facilita acordos equilibrados.",
    ],
    pontosChave: [
      "Identificação completa e poderes de representação de quem assina.",
      "Descrição exacta dos bens, serviços, prazos de entrega e critérios de aceitação.",
      "Condições de pagamento, penalidades por atraso e regras de rescisão.",
      "Cláusula clara sobre confidencialidade e resolução de divergências.",
    ],
  },
  {
    slug: "documentos-essenciais-diligencias-e-registos",
    categoria: "Solicitadoria Jurídica",
    titulo: "Preparar documentos para diligências, reconhecimentos e registos",
    resumo:
      "Antes de iniciar um acto notarial ou um pedido junto de conservatórias e entidades públicas, organizar correctamente os elementos reduz atrasos e devoluções.",
    tempoLeitura: "3 min de leitura",
    paragrafos: [
      "A formalização de actos e o acompanhamento de procedimentos junto de cartórios notariais, conservatórias ou outras repartições públicas exigem cuidado prévio na conferência dos documentos. Pequenas divergências de nomes, datas ou datas de validade podem suspender um pedido durante semanas.",
      "Sempre que se prepare uma diligência, é recomendável verificar se os documentos de identificação estão válidos, se eventuais procurações especificam com clareza os poderes conferidos e se existem certidões anteriores que necessitem de actualização.",
      "No acompanhamento de solicitadoria jurídica, o escritório auxilia na organização do dossiê, na confirmação dos requisitos aplicáveis junto da entidade competente e na entrega final dos comprovativos disponíveis ao cliente.",
    ],
    pontosChave: [
      "Conferir validade de documentos de identificação e coerência dos nomes.",
      "Verificar se procurações descrevem expressamente os actos autorizados.",
      "Reunir comprovativos e certidões anteriores antes de submeter o pedido.",
      "Confirmar previamente taxas, prazos estimados e eventuais exigências locais.",
    ],
  },
  {
    slug: "quando-procurar-apoio-juridico-preventivo",
    categoria: "Orientação Prática",
    titulo: "Quando faz sentido procurar apoio jurídico antes de existir um processo",
    resumo:
      "A consulta preventiva permite esclarecer direitos, avaliar riscos reais e tomar decisões documentadas antes que uma divergência chegue a tribunal.",
    tempoLeitura: "3 min de leitura",
    paragrafos: [
      "É habitual procurar um advogado apenas depois de receber uma notificação judicial ou de sofrer um incumprimento grave. Contudo, uma análise jurídica atempada costuma poupar tempo, custos e desgaste desnecessário.",
      "Situações como a assinatura de contratos de valor relevante, alterações societárias, cessação de relações laborais, dívidas pendentes ou recepção de notificações bancárias e administrativas justificam um parecer inicial objectivo sobre as opções disponíveis.",
      "Numa primeira consulta, o objectivo é compreender os factos, identificar eventuais prazos legais em curso e delinear os próximos passos — seja por via negocial, através de interpelação escrita ou, quando necessário, com preparação adequada para o contencioso.",
    ],
    pontosChave: [
      "Rever compromissos relevantes antes de efectuar pagamentos ou assinaturas.",
      "Actuar rapidamente sempre que exista notificação formal ou prazo legal.",
      "Avaliar alternativas de acordo extrajudicial com base em direitos concretos.",
      "Preservar comunicações e comprovativos relevantes de forma organizada.",
    ],
  },
];

export function obterArtigoPorSlug(slug: string): ArtigoJuridico | undefined {
  return ARTIGOS.find((artigo) => artigo.slug === slug);
}
