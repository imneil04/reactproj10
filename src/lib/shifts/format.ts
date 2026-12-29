// Date helpers for the calendars. Shifts are stored in UTC, and people see and enter
// times in their own time zone, so all of this runs in the browser.

export const pad = (n: number) => String(n).padStart(2, "0");

/** "2026-12-05" for a date, in the viewer's time zone */
export function dayKeyOf(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const dayKeyOfIso = (iso: string) => dayKeyOf(new Date(iso));

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const timeFmt = () => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

export const formatTime = (iso: string) => timeFmt().format(new Date(iso));

export const formatRange = (startIso: string, endIso: string) =>
  `${formatTime(startIso)} to ${formatTime(endIso)}`;

export function formatDayLong(key: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(parseDayKey(key));
}

/** "07:00", for <input type="time"> */
export function toTimeInput(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "2026-12-05", for <input type="date"> */
export const toDateInput = (iso: string) => dayKeyOf(new Date(iso));

/** Builds a Date from a date input and a time input, in the viewer's time zone. */
export function combineLocal(dateStr: string, timeStr: string): Date | null {
  if (!dateStr || !timeStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const [h, min] = timeStr.split(":").map(Number);
  if ([y, m, d, h, min].some((n) => Number.isNaN(n))) return null;
  return new Date(y, m - 1, d, h, min);
}
