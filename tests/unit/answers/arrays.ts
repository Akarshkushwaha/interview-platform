import type { Answers } from "./types";

export const answers: Answers = {
  "two-sum": (nums: number[], target: number) => {
    const seen = new Map<number, number>();
    for (const [i, n] of nums.entries()) {
      if (seen.has(target - n)) return [seen.get(target - n), i];
      seen.set(n, i);
    }
  },
  "best-trade": (p: number[]) => Math.max(0, ...p.flatMap((buy, i) => p.slice(i + 1).map((sell) => sell - buy))),
  "maximum-subarray": (nums: number[]) => {
    let [best, here] = [-Infinity, 0];
    for (const n of nums) best = Math.max(best, (here = Math.max(n, here + n)));
    return best;
  },
  "product-except-self": (nums: number[]) => nums.map((_, i) => nums.reduce((p, n, j) => (i === j ? p : p * n), 1) + 0),
  "first-missing-positive": (nums: number[]) => {
    let n = 1;
    while (nums.includes(n)) n++;
    return n;
  },
  "valid-anagram": (a: string, b: string) => [...a].sort().join("") === [...b].sort().join(""),
  "first-unique": (s: string) => [...s].findIndex((c) => s.split(c).length === 2),
  "group-anagrams": (words: string[]) => {
    const groups = new Map<string, string[]>();
    for (const word of words) {
      const key = [...word].sort().join("");
      groups.set(key, [...(groups.get(key) ?? []), word]);
    }
    return [...groups.values()];
  },
  "longest-consecutive-run": (nums: number[]) => {
    const all = new Set(nums);
    let best = 0;
    for (const n of all) {
      if (all.has(n - 1)) continue;
      let end = n;
      while (all.has(end + 1)) end++;
      best = Math.max(best, end - n + 1);
    }
    return best;
  },
  "count-runs-with-sum": (nums: number[], k: number) => {
    const seen = new Map([[0, 1]]);
    let [sum, count] = [0, 0];
    for (const n of nums) {
      sum += n;
      count += seen.get(sum - k) ?? 0;
      seen.set(sum, (seen.get(sum) ?? 0) + 1);
    }
    return count;
  },
  "majority-element": (votes: number[]) => votes.find((v) => votes.filter((x) => x === v).length > votes.length / 2),
  "rotate-array": (nums: number[], k: number) => void nums.unshift(...nums.splice(nums.length - (k % nums.length))),
  "find-duplicate": (nums: number[]) => {
    let [slow, fast] = [nums[0], nums[nums[0]]];
    while (slow !== fast) [slow, fast] = [nums[slow], nums[nums[fast]]];
    slow = 0;
    while (slow !== fast) [slow, fast] = [nums[slow], nums[fast]];
    return slow;
  },
  "valid-sudoku": (board: string[]) => {
    const seen = new Set<string>();
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const d = board[r][c];
        if (d === ".") continue;
        for (const key of [`row ${r} ${d}`, `col ${c} ${d}`, `box ${Math.floor(r / 3)} ${Math.floor(c / 3)} ${d}`]) {
          if (seen.has(key)) return false;
          seen.add(key);
        }
      }
    }
    return true;
  },
};
