/**
 * Product tables store `timestamp without time zone`. Drizzle returns them as Postgres text
 * ("2026-12-04 09:58:12.12345"). The Java service serialises the same values as Jackson LocalDateTime
 * ("2026-12-04T09:58:12.12345"): ISO, no zone, trailing fractional zeros dropped, which is also how
 * Postgres prints them. So only the separator changes, and no timezone conversion ever happens.
 */
export function toLocalDateTime(value: string): string;
export function toLocalDateTime(value: string | null | undefined): string | null;
export function toLocalDateTime(value: string | null | undefined): string | null {
  return value ? value.replace(' ', 'T') : null;
}

/** "Now" in the same zone-less format, for error responses (mirrors LocalDateTime.now()). */
export function localNow(date = new Date()): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, '0');
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`
  );
}
