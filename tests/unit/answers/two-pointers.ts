import type { Answers } from "./types";

export const answers: Answers = {
  "reverse-string": (s: string[]) => void s.reverse(),
  "palindrome-number": (x: number) => String(x) === [...String(x)].reverse().join(""),
  "merge-sorted": (a: number[], b: number[]) => [...a, ...b].sort((x, y) => x - y),
  "trapping-rain-water": (h: number[]) =>
    h.reduce((sum, x, i) => sum + Math.min(Math.max(...h.slice(0, i + 1)), Math.max(...h.slice(i))) - x, 0),
  "three-numbers-zero": (nums: number[]) => {
    const a = [...nums].sort((x, y) => x - y);
    const groups: number[][] = [];
    for (let i = 0; i < a.length; i++) {
      if (i > 0 && a[i] === a[i - 1]) continue;
      let [l, r] = [i + 1, a.length - 1];
      while (l < r) {
        const sum = a[i] + a[l] + a[r];
        if (sum === 0) {
          groups.push([a[i], a[l], a[r]]);
          while (l < r && a[l] === a[l + 1]) l++;
        }
        if (sum > 0) r--;
        else l++;
      }
    }
    return groups;
  },
  "largest-tank": (walls: number[]) => {
    let [l, r, best] = [0, walls.length - 1, 0];
    while (l < r) {
      best = Math.max(best, (r - l) * Math.min(walls[l], walls[r]));
      if (walls[l] < walls[r]) l++;
      else r--;
    }
    return best;
  },
  "move-zeros": (nums: number[]) => {
    let next = 0;
    for (let i = 0; i < nums.length; i++) {
      if (nums[i] !== 0) {
        [nums[next], nums[i]] = [nums[i], nums[next]];
        next++;
      }
    }
  },
  "sort-parcels": (p: number[]) => {
    let [low, i, high] = [0, 0, p.length - 1];
    while (i <= high) {
      if (p[i] === 0) {
        [p[low], p[i]] = [p[i], p[low]];
        low++;
        i++;
      } else if (p[i] === 2) {
        [p[high], p[i]] = [p[i], p[high]];
        high--;
      } else i++;
    }
  },
  "palindrome-phrase": (s: string) => {
    const clean = s.toLowerCase().replace(/[^a-z0-9]/g, "");
    return clean === [...clean].reverse().join("");
  },
};
