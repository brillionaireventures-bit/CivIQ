// Which Congress sits on a date. No runtime-specific imports: the app uses this file too.

/** The Congress in session on this date. A new one starts at noon Eastern on January 3 of odd years. */
export function congressAt(date: Date | string | number): number {
  // Noon Eastern in January is 17:00 UTC.
  const t = new Date(date).getTime();
  const year = new Date(t).getUTCFullYear();
  const latest = Math.floor((year - 1789) / 2) + 1;
  return t < congressStart(latest) ? latest - 1 : latest;
}

/** When a Congress starts, in milliseconds. */
export const congressStart = (congress: number): number => Date.UTC(1789 + (congress - 1) * 2, 0, 3, 17);
