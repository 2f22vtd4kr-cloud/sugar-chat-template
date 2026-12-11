export const ECONOMY_TIMEZONE = "Europe/Kyiv";

export function kyivDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: ECONOMY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function nextKyivResetAt(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ECONOMY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, Number(part.value)]));
  const guess = new Date(Date.UTC(values.year, values.month - 1, values.day + 1, 0, 0, 0));
  const zoned = new Intl.DateTimeFormat("en-US", { timeZone: ECONOMY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(guess);
  const local = Object.fromEntries(zoned.map((part) => [part.type, Number(part.value)]));
  const representedAsUtc = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
  return new Date(guess.getTime() - (representedAsUtc - guess.getTime()));
}
