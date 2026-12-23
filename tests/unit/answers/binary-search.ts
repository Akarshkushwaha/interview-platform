import type { Answers } from "./types";

export const answers: Answers = {
  "binary-search": (nums: number[], target: number) => nums.indexOf(target),
  "first-last-position": (nums: number[], target: number) => [nums.indexOf(target), nums.lastIndexOf(target)],
  "search-rotated": (nums: number[], target: number) => nums.indexOf(target),
  "rotated-minimum": (nums: number[]) => Math.min(...nums),
  "square-root": (n: number) => {
    let root = 0;
    while ((root + 1) * (root + 1) <= n) root++;
    return root;
  },
  "slowest-speed": (batches: number[], hours: number) => {
    let [low, high] = [1, Math.max(...batches)];
    while (low < high) {
      const speed = Math.floor((low + high) / 2);
      if (batches.reduce((sum, tiles) => sum + Math.ceil(tiles / speed), 0) <= hours) high = speed;
      else low = speed + 1;
    }
    return low;
  },
  "median-two-arrays": (a: number[], b: number[]) => {
    const all = [...a, ...b].sort((x, y) => x - y);
    return (all[Math.floor((all.length - 1) / 2)] + all[Math.floor(all.length / 2)]) / 2;
  },
};
