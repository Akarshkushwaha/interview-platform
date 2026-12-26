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
  "lower-bound": (nums: number[], target: number) => {
    let [low, high] = [0, nums.length];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (nums[mid] >= target) high = mid;
      else low = mid + 1;
    }
    return low;
  },
  "upper-bound": (nums: number[], target: number) => {
    let [low, high] = [0, nums.length];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (nums[mid] > target) high = mid;
      else low = mid + 1;
    }
    return low;
  },
  "floor-and-ceiling": (nums: number[], target: number) => {
    let [low, high] = [0, nums.length];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (nums[mid] >= target) high = mid;
      else low = mid + 1;
    }
    if (nums[low] === target) return [target, target];
    return [nums[low - 1] ?? -1, nums[low] ?? -1];
  },
  "count-in-sorted-array": (nums: number[], target: number) => {
    const firstAtLeast = (value: number) => {
      let [low, high] = [0, nums.length];
      while (low < high) {
        const mid = (low + high) >> 1;
        if (nums[mid] >= value) high = mid;
        else low = mid + 1;
      }
      return low;
    };
    return firstAtLeast(target + 1) - firstAtLeast(target);
  },
  "find-peak": (heights: number[]) => {
    let [low, high] = [0, heights.length - 1];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (heights[mid] < heights[mid + 1]) low = mid + 1;
      else high = mid;
    }
    return low;
  },
  "search-rotated-with-repeats": (nums: number[], target: number) => {
    let [low, high] = [0, nums.length - 1];
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (nums[mid] === target) return true;
      if (nums[low] === nums[mid] && nums[mid] === nums[high]) {
        low++;
        high--;
      } else if (nums[low] <= nums[mid]) {
        if (nums[low] <= target && target < nums[mid]) high = mid - 1;
        else low = mid + 1;
      } else if (nums[mid] < target && target <= nums[high]) low = mid + 1;
      else high = mid - 1;
    }
    return false;
  },
  "single-in-sorted-pairs": (nums: number[]) => {
    let [low, high] = [0, nums.length - 1];
    while (low < high) {
      let mid = (low + high) >> 1;
      if (mid % 2) mid--;
      if (nums[mid] === nums[mid + 1]) low = mid + 2;
      else high = mid;
    }
    return nums[low];
  },
  "count-rotations": (nums: number[]) => {
    let [low, high] = [0, nums.length - 1];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (nums[mid] > nums[high]) low = mid + 1;
      else high = mid;
    }
    return low;
  },
  "row-with-most-ones": (log: number[][]) => {
    let best = -1;
    let col = log[0].length - 1;
    log.forEach((row, i) => {
      while (col >= 0 && row[col] === 1) {
        best = i;
        col--;
      }
    });
    return best;
  },
  "search-sorted-matrix": (grid: number[][], target: number) => {
    const cols = grid[0].length;
    let [low, high] = [0, grid.length * cols - 1];
    while (low <= high) {
      const mid = (low + high) >> 1;
      const value = grid[Math.floor(mid / cols)][mid % cols];
      if (value === target) return true;
      if (value < target) low = mid + 1;
      else high = mid - 1;
    }
    return false;
  },
  "search-row-and-column-sorted": (grid: number[][], target: number) => {
    let [row, col] = [0, grid[0].length - 1];
    while (row < grid.length && col >= 0) {
      if (grid[row][col] === target) return true;
      if (grid[row][col] < target) row++;
      else col--;
    }
    return false;
  },
  "peak-in-grid": (grid: number[][]) => {
    let [low, high] = [0, grid[0].length - 1];
    while (true) {
      const col = (low + high) >> 1;
      let row = 0;
      for (let r = 1; r < grid.length; r++) if (grid[r][col] > grid[row][col]) row = r;
      if (col > low && grid[row][col - 1] > grid[row][col]) high = col - 1;
      else if (col < high && grid[row][col + 1] > grid[row][col]) low = col + 1;
      else return [row, col];
    }
  },
  "sorted-rows-median": (grid: number[][]) => {
    const half = (grid.length * grid[0].length + 1) / 2;
    let [low, high] = [1, 1e9];
    while (low < high) {
      const guess = Math.floor((low + high) / 2);
      let count = 0;
      for (const row of grid) {
        let [from, to] = [0, row.length];
        while (from < to) {
          const mid = (from + to) >> 1;
          if (row[mid] > guess) to = mid;
          else from = mid + 1;
        }
        count += from;
      }
      if (count >= half) high = guess;
      else low = guess + 1;
    }
    return low;
  },
  "exact-nth-root": (n: number, value: number) => {
    let [low, high] = [1, value];
    while (low <= high) {
      const guess = Math.floor((low + high) / 2);
      let power = 1;
      for (let i = 0; i < n && power <= value; i++) power *= guess;
      if (power === value) return guess;
      if (power < value) low = guess + 1;
      else high = guess - 1;
    }
    return -1;
  },
  "first-day-for-gift-boxes": (ready: number[], boxes: number, size: number) => {
    if (boxes * size > ready.length) return -1;
    let [low, high] = [1, Math.max(...ready)];
    while (low < high) {
      const day = Math.floor((low + high) / 2);
      let [filled, run] = [0, 0];
      for (const d of ready) {
        run = d <= day ? run + 1 : 0;
        if (run === size) {
          filled++;
          run = 0;
        }
      }
      if (filled >= boxes) high = day;
      else low = day + 1;
    }
    return low;
  },
  "smallest-divisor": (nums: number[], limit: number) => {
    let [low, high] = [1, Math.max(...nums)];
    while (low < high) {
      const d = Math.floor((low + high) / 2);
      if (nums.reduce((sum, n) => sum + Math.ceil(n / d), 0) <= limit) high = d;
      else low = d + 1;
    }
    return low;
  },
  "goods-lift-limit": (weights: number[], trips: number) => {
    let [low, high] = [Math.max(...weights), weights.reduce((a, b) => a + b, 0)];
    while (low < high) {
      const limit = Math.floor((low + high) / 2);
      let [used, load] = [1, 0];
      for (const w of weights) {
        if (load + w > limit) {
          used++;
          load = 0;
        }
        load += w;
      }
      if (used <= trips) high = limit;
      else low = limit + 1;
    }
    return low;
  },
  "tents-far-apart": (spots: number[], tents: number) => {
    const sorted = [...spots].sort((a, b) => a - b);
    let [low, high] = [1, sorted[sorted.length - 1] - sorted[0]];
    while (low < high) {
      const gap = Math.ceil((low + high) / 2);
      let [placed, last] = [1, sorted[0]];
      for (const spot of sorted) {
        if (spot - last >= gap) {
          placed++;
          last = spot;
        }
      }
      if (placed >= tents) low = gap;
      else high = gap - 1;
    }
    return low;
  },
  "share-the-chapters": (pages: number[], narrators: number) => {
    if (narrators > pages.length) return -1;
    let [low, high] = [Math.max(...pages), pages.reduce((a, b) => a + b, 0)];
    while (low < high) {
      const most = Math.floor((low + high) / 2);
      let [people, load] = [1, 0];
      for (const p of pages) {
        if (load + p > most) {
          people++;
          load = 0;
        }
        load += p;
      }
      if (people <= narrators) high = most;
      else low = most + 1;
    }
    return low;
  },
  "kth-missing-number": (nums: number[], k: number) => {
    let [low, high] = [0, nums.length];
    while (low < high) {
      const mid = (low + high) >> 1;
      if (nums[mid] - mid - 1 >= k) high = mid;
      else low = mid + 1;
    }
    return low + k;
  },
  "shorten-the-longest-gap": (taps: number[], extra: number) => {
    let [low, high] = [0, taps[taps.length - 1] - taps[0]];
    for (let i = 0; i < 100; i++) {
      const longest = (low + high) / 2;
      let needed = 0;
      for (let t = 1; t < taps.length; t++) needed += Math.ceil((taps[t] - taps[t - 1]) / longest) - 1;
      if (needed <= extra) high = longest;
      else low = longest;
    }
    return Math.round(high * 100) / 100;
  },
  "kth-of-two-sorted": (a: number[], b: number[], k: number) => {
    let [i, j, left] = [0, 0, k];
    while (true) {
      if (i === a.length) return b[j + left - 1];
      if (j === b.length) return a[i + left - 1];
      if (left === 1) return Math.min(a[i], b[j]);
      const half = left >> 1;
      const nextA = Math.min(i + half, a.length);
      const nextB = Math.min(j + half, b.length);
      if (a[nextA - 1] <= b[nextB - 1]) {
        left -= nextA - i;
        i = nextA;
      } else {
        left -= nextB - j;
        j = nextB;
      }
    }
  },
};
