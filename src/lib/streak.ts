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

/** The most days in a row, ever. */
export function longestStreak(days: Iterable<string>) {
  const done = new Set(days);
  let best = 0;
  for (const day of done) {
    if (done.has(shiftDay(day, -1))) continue;
    let count = 1;
    while (done.has(shiftDay(day, count))) count++;
    best = Math.max(best, count);
  }
  return best;
}

/** Every day from first to last in columns of seven, Sunday on top. Days outside the range are null. */
export function weeksBetween(first: string, last: string) {
  const weeks: (string | null)[][] = [];
  for (let day = shiftDay(first, -new Date(first).getUTCDay()); day <= last; day = shiftDay(day, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => shiftDay(day, i)).map((d) => (d >= first && d <= last ? d : null))
    );
  }
  return weeks;
}

/**
 * Which questions were solved on each active day. Days from before that was kept fall back to the
 * questions whose first solve was that day, and may come out empty.
 */
export function solvesByDay(
  days: { day: string; questionIds?: string[] }[],
  solved: { id: string; at: number }[]
) {
  const firsts = new Map<string, string[]>();
  for (const { id, at } of solved) {
    const day = localDay(new Date(at));
    firsts.set(day, [...(firsts.get(day) ?? []), id]);
  }
  return new Map(days.map((d) => [d.day, d.questionIds ?? firsts.get(d.day) ?? []]));
}
