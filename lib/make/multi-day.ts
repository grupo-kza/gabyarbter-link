/**
 * Regra de datas do bloqueio de vários dias: a Gaby marca dias soltos ou um
 * período e o painel grava um bloqueio por dia. Funções puras, sem fuso: as
 * datas são 'YYYY-MM-DD' e as contas usam meio-dia UTC.
 */

export const MAX_BLOCK_DAYS = 60;

const YMD = /^\d{4}-\d{2}-\d{2}$/;

function toUtcNoon(ymd: string): Date {
  return new Date(`${ymd}T12:00:00Z`);
}

export function isValidYmd(ymd: string): boolean {
  if (!YMD.test(ymd)) return false;
  const d = toUtcNoon(ymd);
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === ymd;
}

/** Todos os dias de `from` a `to`, inclusive. Aceita as pontas invertidas. */
export function datesInRange(from: string, to: string): string[] {
  if (!isValidYmd(from) || !isValidYmd(to)) return [];
  let a = toUtcNoon(from).getTime();
  let b = toUtcNoon(to).getTime();
  if (a > b) [a, b] = [b, a];
  const out: string[] = [];
  // Teto de segurança: um período absurdo não trava a tela.
  for (let t = a; t <= b && out.length <= MAX_BLOCK_DAYS * 10; t += 86_400_000) {
    out.push(new Date(t).toISOString().slice(0, 10));
  }
  return out;
}

/** Sem repetição, só datas válidas, em ordem. */
export function normalizeDates(dates: readonly string[]): string[] {
  return [...new Set(dates.filter(isValidYmd))].sort();
}

/** Marca ou desmarca um dia. */
export function toggleDate(dates: readonly string[], ymd: string): string[] {
  if (!isValidYmd(ymd)) return normalizeDates(dates);
  return dates.includes(ymd)
    ? normalizeDates(dates.filter((d) => d !== ymd))
    : normalizeDates([...dates, ymd]);
}

/** Junta um período aos dias já marcados. */
export function addRange(dates: readonly string[], from: string, to: string): string[] {
  return normalizeDates([...dates, ...datesInRange(from, to)]);
}

/** Erro em português para a Gaby, ou null se dá para salvar. */
export function validateBlockDates(dates: readonly string[]): string | null {
  if (dates.length === 0) return "Escolha pelo menos um dia.";
  if (dates.some((d) => !isValidYmd(d))) return "Tem um dia inválido na lista.";
  const unique = normalizeDates(dates);
  if (unique.length > MAX_BLOCK_DAYS) {
    return `Dá para bloquear até ${MAX_BLOCK_DAYS} dias de uma vez. Você marcou ${unique.length}.`;
  }
  return null;
}

/** "sex 26/12" para a lista de dias marcados. */
export function shortDayLabel(ymd: string): string {
  const d = toUtcNoon(ymd);
  const wd = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" })
    .format(d)
    .replace(/\./g, "");
  return `${wd} ${ymd.slice(8, 10)}/${ymd.slice(5, 7)}`;
}
