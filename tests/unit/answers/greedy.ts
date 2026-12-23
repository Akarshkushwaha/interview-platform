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
};
