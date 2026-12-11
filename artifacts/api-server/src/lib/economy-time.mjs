export const ECONOMY_TIMEZONE = "Europe/Kyiv";

export function kyivDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: ECONOMY_TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function previousDateKey(dateKey) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) throw new Error(`Invalid calendar date key: ${dateKey}`);
  const previous = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) - 1));
  const pad = (value) => String(value).padStart(2, "0");
  return `${previous.getUTCFullYear()}-${pad(previous.getUTCMonth() + 1)}-${pad(previous.getUTCDate())}`;
}

export function refundableDailyCredits(currentDailyDate, chargedDailyDate, dailyCreditsSpent, currentDailyCredits = 0) {
  if (!currentDailyDate || !chargedDailyDate || currentDailyDate !== chargedDailyDate) return 0;
  const spent = Number(dailyCreditsSpent);
  const current = Number(currentDailyCredits);
  if (!Number.isFinite(spent) || !Number.isFinite(current)) return 0;
  return Math.min(Math.max(0, Math.floor(spent)), Math.max(0, 10 - Math.max(0, current)));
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
