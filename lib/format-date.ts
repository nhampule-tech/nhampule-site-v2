const MESES_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

/**
 * Converte uma data ISO (YYYY-MM-DD ou timestamp ISO) ou Date para o formato português.
 * Exemplo: "2026-12-31" -> "31 de Dezembro de 2026"
 */
export function formatarDataPt(valor?: string | Date | null): string {
  if (!valor) return "";
  if (typeof valor === "string") {
    const limpo = valor.trim();
    if (!limpo) return "";
    const matchIsoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(limpo);
    if (matchIsoDate) {
      const ano = Number(matchIsoDate[1]);
      const mes = Number(matchIsoDate[2]);
      const dia = Number(matchIsoDate[3]);
      if (mes >= 1 && mes <= 12 && dia >= 1 && dia <= 31) {
        return `${dia} de ${MESES_PT[mes - 1]} de ${ano}`;
      }
    }
    const parsed = new Date(limpo);
    if (!Number.isNaN(parsed.getTime())) {
      return `${parsed.getUTCDate()} de ${MESES_PT[parsed.getUTCMonth()]} de ${parsed.getUTCFullYear()}`;
    }
    return limpo;
  }
  if (Number.isNaN(valor.getTime())) return "";
  return `${valor.getUTCDate()} de ${MESES_PT[valor.getUTCMonth()]} de ${valor.getUTCFullYear()}`;
}

/**
 * Formata data e hora num fuso horário específico no formato português.
 * Exemplo: "29 de Dezembro de 2026, às 14:06"
 */
export function formatarDataHoraPt(
  data: Date,
  timeZone = "Africa/Maputo"
): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(data);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const dia = Number(get("day"));
  const mes = Number(get("month"));
  const ano = get("year");
  const hora = get("hour");
  const minuto = get("minute");
  if (!dia || mes < 1 || mes > 12 || !ano) {
    return formatarDataPt(data);
  }
  return `${dia} de ${MESES_PT[mes - 1]} de ${ano}, às ${hora}:${minuto}`;
}
