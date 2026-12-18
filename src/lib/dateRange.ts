/**
 * Helpers for the custom date + time range filter.
 * Values are "datetime-local" strings ("YYYY-MM-DDTHH:mm", local time) or "" when not set.
 */

export interface DateTimeRange {
  from: string;
  to: string;
}

export const emptyRange: DateTimeRange = { from: "", to: "" };

const pad = (n: number) => String(n).padStart(2, "0");

/** Date -> value usable by <input type="datetime-local">. */
export function toLocalInputValue(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "YYYY-MM-DDTHH:mm" (local) -> Date, or null when empty/invalid. */
export function parseLocalDateTime(v?: string | null): Date | null {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const hasRange = (r: DateTimeRange) => !!(r.from || r.to);

/** True when both ends are set and "to" is earlier than "from". */
export function isRangeInvalid(from?: string, to?: string): boolean {
  const a = parseLocalDateTime(from);
  const b = parseLocalDateTime(to);
  return !!a && !!b && b.getTime() < a.getTime();
}

/**
 * Is the ISO timestamp inside [from, to]? Empty ends are open.
 * "to" includes its whole minute (so 14:30 also matches 14:30:45).
 */
export function isWithinRange(iso: string, from?: string, to?: string): boolean {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return false;
  const a = parseLocalDateTime(from);
  const b = parseLocalDateTime(to);
  if (a && t < a.getTime()) return false;
  if (b && t > b.getTime() + 59_999) return false;
  return true;
}

export type RangePreset = "today" | "yesterday" | "last24h" | "7d" | "30d" | "month";

export const rangePresets: { key: RangePreset; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "last24h", label: "Last 24h" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "month", label: "This month" },
];

export function presetRange(kind: RangePreset, now = new Date()): DateTimeRange {
  const startOfDay = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const endOfDay = (d: Date) => { const x = new Date(d); x.setHours(23, 59, 0, 0); return x; };
  let from: Date;
  let to: Date = now;
  switch (kind) {
    case "today": from = startOfDay(now); to = endOfDay(now); break;
    case "yesterday": { const y = new Date(now); y.setDate(y.getDate() - 1); from = startOfDay(y); to = endOfDay(y); break; }
    case "last24h": from = new Date(now.getTime() - 24 * 3600_000); break;
    case "7d": from = startOfDay(new Date(now.getTime() - 6 * 86400_000)); to = endOfDay(now); break;
    case "30d": from = startOfDay(new Date(now.getTime() - 29 * 86400_000)); to = endOfDay(now); break;
    case "month": from = new Date(now.getFullYear(), now.getMonth(), 1); to = endOfDay(now); break;
  }
  return { from: toLocalInputValue(from), to: toLocalInputValue(to) };
}
