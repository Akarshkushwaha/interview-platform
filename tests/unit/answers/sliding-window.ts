import type { Answers } from "./types";

export const answers: Answers = {
  "longest-substring": (s: string) => {
    let best = 0;
    for (let i = 0; i < s.length; i++) {
      const seen = new Set<string>();
      for (let j = i; j < s.length && !seen.has(s[j]); j++) seen.add(s[j]);
      best = Math.max(best, seen.size);
    }
    return best;
  },
  "minimum-window": (s: string, need: string) => {
    const pieces: string[] = [];
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j <= s.length; j++) pieces.push(s.slice(i, j));
    const count = (text: string, c: string) => text.split(c).length;
    const good = pieces.filter((p) => [...need].every((c) => count(p, c) >= count(need, c)));
    const shortest = good.filter((p) => p.length === Math.min(...good.map((g) => g.length)));
    if (new Set(shortest).size > 1) throw new Error(`More than one answer: ${shortest}`);
    return shortest[0] ?? "";
  },
  "best-k-neighbours": (nums: number[], k: number) => {
    let sum = 0;
    let best = -Infinity;
    for (let i = 0; i < nums.length; i++) {
      sum += nums[i] - (i >= k ? nums[i - k] : 0);
      if (i >= k - 1) best = Math.max(best, sum);
    }
    return best;
  },
  "longest-run-with-changes": (s: string, k: number) => {
    let best = 0;
    for (const letter of new Set(s)) {
      let [start, others] = [0, 0];
      for (let end = 0; end < s.length; end++) {
        if (s[end] !== letter) others++;
        while (others > k) if (s[start++] !== letter) others--;
        best = Math.max(best, end - start + 1);
      }
    }
    return best;
  },
  "shortest-run-with-target": (nums: number[], target: number) => {
    let [start, sum, best] = [0, 0, Infinity];
    for (let end = 0; end < nums.length; end++) {
      sum += nums[end];
      while (sum >= target) {
        best = Math.min(best, end - start + 1);
        sum -= nums[start++];
      }
    }
    return best === Infinity ? 0 : best;
  },
  "window-maximums": (nums: number[], k: number) =>
    nums.slice(k - 1).map((_, i) => Math.max(...nums.slice(i, i + k))),
  "find-shuffled-word": (text: string, word: string) => {
    const sorted = [...word].sort().join("");
    for (let i = 0; i + word.length <= text.length; i++) {
      if ([...text.slice(i, i + word.length)].sort().join("") === sorted) return true;
    }
    return false;
  },
};
