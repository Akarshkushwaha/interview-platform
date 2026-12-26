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
  "longest-lit-stretch": (lamps: number[], k: number) => {
    let [start, broken, best] = [0, 0, 0];
    for (let end = 0; end < lamps.length; end++) {
      if (!lamps[end]) broken++;
      while (broken > k) if (!lamps[start++]) broken--;
      best = Math.max(best, end - start + 1);
    }
    return best;
  },
  "two-fruit-baskets": (trees: number[]) => {
    const inside = new Map<number, number>();
    let [start, best] = [0, 0];
    for (let end = 0; end < trees.length; end++) {
      inside.set(trees[end], (inside.get(trees[end]) ?? 0) + 1);
      while (inside.size > 2) {
        const left = inside.get(trees[start])! - 1;
        if (left) inside.set(trees[start], left);
        else inside.delete(trees[start]);
        start++;
      }
      best = Math.max(best, end - start + 1);
    }
    return best;
  },
  "count-binary-runs-with-sum": (bits: number[], goal: number) => {
    const atMost = (limit: number) => {
      if (limit < 0) return 0;
      let [start, ones, count] = [0, 0, 0];
      for (let end = 0; end < bits.length; end++) {
        ones += bits[end];
        while (ones > limit) ones -= bits[start++];
        count += end - start + 1;
      }
      return count;
    };
    return atMost(goal) - atMost(goal - 1);
  },
  "count-runs-with-k-odds": (nums: number[], k: number) => {
    // seen[x] is how many starting points have x odd numbers before them.
    const seen = [1];
    let [odds, count] = [0, 0];
    for (const n of nums) {
      odds += n % 2;
      count += seen[odds - k] ?? 0;
      seen[odds] = (seen[odds] ?? 0) + 1;
    }
    return count;
  },
  "count-pieces-with-abc": (s: string) => {
    const last: Record<string, number> = { a: -1, b: -1, c: -1 };
    let count = 0;
    for (let end = 0; end < s.length; end++) {
      last[s[end]] = end;
      count += Math.min(last.a, last.b, last.c) + 1;
    }
    return count;
  },
  "cards-from-the-ends": (cards: number[], k: number) => {
    let sum = cards.slice(0, k).reduce((x, y) => x + y, 0);
    let best = sum;
    for (let i = 1; i <= k; i++) best = Math.max(best, (sum += cards[cards.length - i] - cards[k - i]));
    return best;
  },
  "longest-piece-k-letters": (s: string, k: number) => {
    const last = new Map<string, number>();
    let [start, best] = [0, 0];
    for (let end = 0; end < s.length; end++) {
      last.set(s[end], end);
      if (last.size > k) {
        const [letter, at] = [...last].reduce((x, y) => (y[1] < x[1] ? y : x));
        last.delete(letter);
        start = at + 1;
      }
      best = Math.max(best, end - start + 1);
    }
    return best;
  },
  "count-runs-k-different": (nums: number[], k: number) => {
    const atMost = (limit: number) => {
      const inside = new Map<number, number>();
      let [start, count] = [0, 0];
      for (let end = 0; end < nums.length; end++) {
        inside.set(nums[end], (inside.get(nums[end]) ?? 0) + 1);
        while (inside.size > limit) {
          const left = inside.get(nums[start])! - 1;
          if (left) inside.set(nums[start], left);
          else inside.delete(nums[start]);
          start++;
        }
        count += end - start + 1;
      }
      return count;
    };
    return atMost(k) - atMost(k - 1);
  },
};
