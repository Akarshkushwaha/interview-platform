import type { Answers } from "./types";

export const answers: Answers = {
  "top-k-frequent": (nums: number[], k: number) => {
    const count = (n: number) => nums.filter((x) => x === n).length;
    return [...new Set(nums)].sort((a, b) => count(b) - count(a)).slice(0, k);
  },
  "kth-largest": (nums: number[], k: number) => nums.sort((a, b) => b - a)[k - 1],
  "closest-points": (points: number[][], k: number) =>
    points.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2).slice(0, k),
  "last-robot": (power: number[]) => {
    while (power.length > 1) {
      power.sort((a, b) => b - a);
      const left = power.shift()! - power.shift()!;
      if (left > 0) power.push(left);
    }
    return power[0] ?? 0;
  },
  "running-median": (nums: number[]) =>
    nums.map((_, i) => {
      const seen = nums.slice(0, i + 1).sort((a, b) => a - b);
      return (seen[Math.floor(i / 2)] + seen[Math.ceil(i / 2)]) / 2;
    }),
  "task-cooldown": (jobs: string[], rest: number) => {
    // Each minute, run the allowed type that has the most jobs left.
    const left = new Map<string, number>();
    for (const job of jobs) left.set(job, (left.get(job) ?? 0) + 1);
    const readyAt = new Map<string, number>();
    let minute = 0;
    for (let done = 0; done < jobs.length; minute++) {
      const ready = [...left.keys()].filter((job) => left.get(job)! > 0 && (readyAt.get(job) ?? 0) <= minute);
      if (ready.length === 0) continue;
      const next = ready.reduce((a, b) => (left.get(b)! > left.get(a)! ? b : a));
      left.set(next, left.get(next)! - 1);
      readyAt.set(next, minute + rest + 1);
      done++;
    }
    return minute;
  },
};
