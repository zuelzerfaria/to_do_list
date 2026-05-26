export const APP_TIMEZONE = "America/Sao_Paulo";

function tzOffsetString(tz: string, at: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    timeZoneName: "longOffset",
  }).formatToParts(at);
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "GMT+00:00";
  const match = name.match(/GMT([+-]\d{2}:\d{2})/);
  return match ? match[1] : "+00:00";
}

export function todayDateString(tz: string = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function startOfTodayIso(tz: string = APP_TIMEZONE): string {
  const now = new Date();
  const ymd = todayDateString(tz);
  const offset = tzOffsetString(tz, now);
  return new Date(`${ymd}T00:00:00${offset}`).toISOString();
}

export function formatDateBr(iso: string, tz: string = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: tz,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Quantos dias entre duas datas (formato YYYY-MM-DD), inclusivo nos dois lados.
// Ex.: hoje e hoje -> 1. ontem e hoje -> 2.
export function daysBetweenInclusive(startYmd: string, endYmd: string): number {
  const start = new Date(startYmd + "T00:00:00Z").getTime();
  const end = new Date(endYmd + "T00:00:00Z").getTime();
  return Math.max(1, Math.floor((end - start) / 86_400_000) + 1);
}

// Para o calendario: retorna [hoje, hoje+1, ..., hoje+n-1] em YYYY-MM-DD
export function nextNDays(n: number, tz: string = APP_TIMEZONE): string[] {
  const today = todayDateString(tz);
  return Array.from({ length: n }, (_, i) => addDays(today, i));
}

const WEEKDAY_PT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];

export function weekdayShort(ymd: string): string {
  const d = new Date(ymd + "T12:00:00Z");
  return WEEKDAY_PT[d.getUTCDay()];
}

export function dayOfMonth(ymd: string): number {
  return Number(ymd.slice(8, 10));
}

export function monthShort(ymd: string): string {
  const m = Number(ymd.slice(5, 7)) - 1;
  return ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][m];
}
