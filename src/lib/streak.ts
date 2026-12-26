// Pure date sums on "YYYY-MM-DD", used by the web app and the Convex functions alike.

const DAY = 86_400_000;
const HOUR = 3_600_000;
const write = (time: number) => new Date(time).toISOString().slice(0, 10);

/** The calendar day where this person is, not in Greenwich. */
export function localDay(now = new Date()) {
  return write(now.getTime() - now.getTimezoneOffset() * 60_000);
}

export const shiftDay = (day: string, by: number) => write(Date.parse(day) + by * DAY);

/** Days in a row up to today. Today still being empty does not break it; yesterday being empty does. */
export function streakOf(days: Iterable<string>, today: string) {
  const done = new Set(days);
  let day = done.has(today) ? today : shiftDay(today, -1);
  let count = 0;
  while (done.has(day)) {
    count++;
    day = shiftDay(day, -1);
  }
  return count;
}

/** A day the browser names is only believed if it is today somewhere on Earth. */
export function believableDay(day: string, now: number) {
  const utc = write(now);
  return [write(now - 12 * HOUR), utc, write(now + 14 * HOUR)].includes(day) ? day : utc;
}
