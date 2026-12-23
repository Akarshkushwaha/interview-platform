import type { Answers } from "./types";

export const answers: Answers = {
  "climbing-stairs": (n: number) => {
    let [a, b] = [1, 1];
    for (let i = 1; i < n; i++) [a, b] = [b, a + b];
    return b;
  },
  "coin-change": (coins: number[], amount: number) => {
    const best = [0];
    for (let i = 1; i <= amount; i++) best[i] = Math.min(...coins.map((c) => (c <= i ? best[i - c] + 1 : Infinity)));
    return best[amount] === Infinity ? -1 : best[amount];
  },
  "word-break": (s: string, words: string[]) => {
    const ok = [true];
    for (let i = 1; i <= s.length; i++) ok[i] = words.some((w) => ok[i - w.length] && s.slice(i - w.length, i) === w);
    return ok[s.length];
  },
  "edit-distance": (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  },
  "most-fruit": (fruit: number[]) => {
    let [skipped, best] = [0, 0];
    for (const f of fruit) [skipped, best] = [best, Math.max(best, skipped + f)];
    return best;
  },
  "longest-rise": (nums: number[]) => {
    const best: number[] = [];
    nums.forEach((n, i) => {
      best[i] = 1 + Math.max(0, ...best.filter((_, j) => nums[j] < n));
    });
    return Math.max(0, ...best);
  },
  "longest-shared": (a: string, b: string) => {
    let row: number[] = Array(b.length + 1).fill(0);
    for (const letter of a) {
      const next = [0];
      for (let j = 1; j <= b.length; j++) next[j] = letter === b[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]);
      row = next;
    }
    return row[b.length];
  },
  "delivery-routes": (grid: number[][]) => {
    const ways: number[] = Array(grid[0].length).fill(0);
    ways[0] = 1;
    for (const row of grid) row.forEach((cell, c) => void (ways[c] = cell === 1 ? 0 : ways[c] + (ways[c - 1] ?? 0)));
    return ways[ways.length - 1];
  },
  "balance-bags": (weights: number[]) => {
    const total = weights.reduce((a, b) => a + b, 0);
    let sums = new Set([0]);
    for (const w of weights) sums = new Set([...sums, ...[...sums].map((s) => s + w)]);
    return sums.has(total / 2);
  },
};
