import type { Answers } from "./types";

export const answers: Answers = {
  "merge-intervals": (list: number[][]) => {
    const out: number[][] = [];
    for (const [a, b] of [...list].sort((x, y) => x[0] - y[0])) {
      const last = out.at(-1);
      if (last && a <= last[1]) last[1] = Math.max(last[1], b);
      else out.push([a, b]);
    }
    return out;
  },
  "last-stone": (jumps: number[]) => {
    let far = 0;
    for (let i = 0; i <= far && i < jumps.length; i++) far = Math.max(far, i + jumps[i]);
    return far >= jumps.length - 1;
  },
  "most-talks": (talks: number[][]) => {
    let [count, free] = [0, 0];
    for (const [start, end] of [...talks].sort((a, b) => a[1] - b[1])) if (start >= free) [count, free] = [count + 1, end];
    return count;
  },
  "fewest-rooms": (meetings: number[][]) => {
    const changes = meetings.flatMap(([start, end]) => [[start, 1], [end, -1]]);
    let [used, most] = [0, 0];
    for (const [, change] of changes.sort((a, b) => a[0] - b[0] || a[1] - b[1])) most = Math.max(most, (used += change));
    return most;
  },
  "round-trip": (charge: number[], cost: number[]) => {
    let [start, left, total] = [0, 0, 0];
    charge.forEach((gain, i) => {
      left += gain - cost[i];
      total += gain - cost[i];
      if (left < 0) [start, left] = [i + 1, 0];
    });
    return total < 0 ? -1 : start;
  },
  "treats-for-dogs": (needs: number[], sizes: number[]) => {
    const waiting = [...needs].sort((a, b) => a - b);
    let happy = 0;
    for (const size of [...sizes].sort((a, b) => a - b)) if (waiting[happy] <= size) happy++;
    return happy;
  },
  "fill-the-bag": (goods: number[][], capacity: number) => {
    let [left, total] = [capacity, 0];
    for (const [weight, value] of [...goods].sort((a, b) => b[1] / b[0] - a[1] / a[0])) {
      const taken = Math.min(weight, left);
      total += (value * taken) / weight;
      left -= taken;
    }
    return Math.round(total * 100) / 100;
  },
  "ticket-booth-change": (payments: number[]) => {
    let [fives, tens] = [0, 0];
    for (const note of payments) {
      if (note === 5) fives++;
      else if (note === 10) [fives, tens] = [fives - 1, tens + 1];
      else if (tens > 0) [fives, tens] = [fives - 1, tens - 1];
      else fives -= 3;
      if (fives < 0) return false;
    }
    return true;
  },
  "brackets-with-wildcards": (s: string) => {
    // The fewest and the most brackets that can be open at this point.
    let [low, high] = [0, 0];
    for (const c of s) {
      low = Math.max(0, low + (c === "(" ? 1 : -1));
      high += c === ")" ? -1 : 1;
      if (high < 0) return false;
    }
    return low === 0;
  },
  "fewest-jumps": (jumps: number[]) => {
    let [count, edge, far] = [0, 0, 0];
    for (let i = 0; i < jumps.length - 1; i++) {
      far = Math.max(far, i + jumps[i]);
      if (i === edge) {
        if (far === i) return -1;
        [count, edge] = [count + 1, far];
      }
    }
    return count;
  },
  "jobs-before-deadlines": (jobs: number[][]) => {
    const busy = new Set<number>();
    let total = 0;
    for (const [deadline, pay] of [...jobs].sort((a, b) => b[1] - a[1])) {
      let hour = deadline;
      while (busy.has(hour)) hour--;
      if (hour === 0) continue;
      busy.add(hour);
      total += pay;
    }
    return [busy.size, total];
  },
  "fair-stickers": (scores: number[]) => {
    const stickers = scores.map(() => 1);
    for (let i = 1; i < scores.length; i++) if (scores[i] > scores[i - 1]) stickers[i] = stickers[i - 1] + 1;
    for (let i = scores.length - 2; i >= 0; i--)
      if (scores[i] > scores[i + 1]) stickers[i] = Math.max(stickers[i], stickers[i + 1] + 1);
    return stickers.reduce((a, b) => a + b, 0);
  },
  "add-a-booking": (bookings: number[][], extra: number[]) => {
    let [start, end] = extra;
    const before = bookings.filter((b) => b[1] < start);
    const after = bookings.filter((b) => b[0] > end);
    for (const [from, to] of bookings.slice(before.length, bookings.length - after.length))
      [start, end] = [Math.min(start, from), Math.max(end, to)];
    return [...before, [start, end], ...after];
  },
  "fewest-cancellations": (bookings: number[][]) => {
    let [kept, free] = [0, 0];
    for (const [start, end] of [...bookings].sort((a, b) => a[1] - b[1])) if (start >= free) [kept, free] = [kept + 1, end];
    return bookings.length - kept;
  },
  "shortest-total-wait": (times: number[]) => {
    let [clock, total] = [0, 0];
    for (const time of [...times].sort((a, b) => a - b)) {
      total += clock;
      clock += time;
    }
    return total;
  },
};
