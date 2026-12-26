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
  "largest-number-in-array": (nums: number[]) => {
    let best = nums[0];
    for (const n of nums) if (n > best) best = n;
    return best;
  },
  "second-largest-number": (nums: number[]) => {
    let [first, second] = [-1, -1];
    for (const n of nums) {
      if (n > first) [first, second] = [n, first];
      else if (n < first && n > second) second = n;
    }
    return second;
  },
  "sorted-then-rotated": (nums: number[]) =>
    nums.filter((n, i) => n > nums[(i + 1) % nums.length]).length <= 1,
  "keep-one-of-each": (nums: number[]) => {
    let kept = 1;
    for (let i = 1; i < nums.length; i++) if (nums[i] !== nums[kept - 1]) nums[kept++] = nums[i];
    while (kept < nums.length) nums[kept++] = 0;
  },
  "linear-search": (nums: number[], target: number) => {
    for (let i = 0; i < nums.length; i++) if (nums[i] === target) return i;
    return -1;
  },
  "union-of-sorted-arrays": (a: number[], b: number[]) => {
    const union: number[] = [];
    let [i, j] = [0, 0];
    while (i < a.length || j < b.length) {
      const next = j === b.length || (i < a.length && a[i] <= b[j]) ? a[i++] : b[j++];
      if (union[union.length - 1] !== next) union.push(next);
    }
    return union;
  },
  "missing-ticket": (tickets: number[]) => tickets.reduce((left, t, i) => left + i + 1 - t, 0),
  "longest-winning-streak": (games: number[]) => {
    let [best, streak] = [0, 0];
    for (const game of games) best = Math.max(best, (streak = game ? streak + 1 : 0));
    return best;
  },
  "longest-run-with-sum-positive": (nums: number[], k: number) => {
    let [start, sum, best] = [0, 0, 0];
    for (let end = 0; end < nums.length; end++) {
      sum += nums[end];
      while (sum > k) sum -= nums[start++];
      if (sum === k) best = Math.max(best, end - start + 1);
    }
    return best;
  },
  "odd-sock": (socks: number[]) => socks.reduce((all, sock) => all ^ sock, 0),
  "alternate-gains-and-losses": (changes: number[]) => {
    const losses = changes.filter((n) => n < 0);
    return changes.filter((n) => n > 0).flatMap((gain, i) => [gain, losses[i]]);
  },
  "next-arrangement": (nums: number[]) => {
    let i = nums.length - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
      let j = nums.length - 1;
      while (nums[j] <= nums[i]) j--;
      [nums[i], nums[j]] = [nums[j], nums[i]];
    }
    for (let l = i + 1, r = nums.length - 1; l < r; l++, r--) [nums[l], nums[r]] = [nums[r], nums[l]];
  },
  "clear-view-buildings": (heights: number[]) => {
    const seen: number[] = [];
    for (let i = heights.length - 1; i >= 0; i--) {
      if (!seen.length || heights[i] > seen[seen.length - 1]) seen.push(heights[i]);
    }
    return seen.reverse();
  },
  "spread-the-zeros": (grid: number[][]) => {
    const rows = grid.map((row) => row.includes(0));
    const cols = grid[0].map((_, c) => grid.some((row) => row[c] === 0));
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < cols.length; c++) if (rows[r] || cols[c]) grid[r][c] = 0;
    }
  },
  "pascals-triangle": (rows: number) => {
    const triangle = [[1]];
    while (triangle.length < rows) {
      const last = triangle[triangle.length - 1];
      triangle.push([...last, 0].map((n, i) => n + (last[i - 1] ?? 0)));
    }
    return triangle;
  },
  "over-a-third-of-votes": (votes: number[]) => {
    let [a, b, countA, countB] = [0, 0, 0, 0];
    for (const v of votes) {
      if (countA && v === a) countA++;
      else if (countB && v === b) countB++;
      else if (!countA) [a, countA] = [v, 1];
      else if (!countB) [b, countB] = [v, 1];
      else [countA, countB] = [countA - 1, countB - 1];
    }
    return [...new Set([a, b])].filter((id) => votes.filter((v) => v === id).length * 3 > votes.length);
  },
  "four-numbers-target": (nums: number[], target: number) => {
    const s = [...nums].sort((x, y) => x - y);
    const groups: number[][] = [];
    for (let i = 0; i < s.length; i++) {
      if (i > 0 && s[i] === s[i - 1]) continue;
      for (let j = i + 1; j < s.length; j++) {
        if (j > i + 1 && s[j] === s[j - 1]) continue;
        let [l, r] = [j + 1, s.length - 1];
        while (l < r) {
          const sum = s[i] + s[j] + s[l] + s[r];
          if (sum > target) r--;
          else if (sum < target) l++;
          else {
            groups.push([s[i], s[j], s[l], s[r]]);
            do l++;
            while (l < r && s[l] === s[l - 1]);
          }
        }
      }
    }
    return groups;
  },
  "longest-zero-sum-run": (nums: number[]) => {
    const first = new Map([[0, -1]]);
    let [sum, best] = [0, 0];
    for (const [i, n] of nums.entries()) {
      sum += n;
      if (first.has(sum)) best = Math.max(best, i - first.get(sum)!);
      else first.set(sum, i);
    }
    return best;
  },
  "count-runs-with-xor": (nums: number[], k: number) => {
    const seen = new Map([[0, 1]]);
    let [xor, count] = [0, 0];
    for (const n of nums) {
      xor ^= n;
      count += seen.get(xor ^ k) ?? 0;
      seen.set(xor, (seen.get(xor) ?? 0) + 1);
    }
    return count;
  },
  "merge-into-spare-space": (a: number[], b: number[]) => {
    let [i, j] = [a.length - b.length - 1, b.length - 1];
    for (let end = a.length - 1; j >= 0; end--) a[end] = i >= 0 && a[i] > b[j] ? a[i--] : b[j--];
  },
  "repeated-and-missing": (nums: number[]) => {
    // difference = repeated - missing, and squares = repeated² - missing².
    let [difference, squares] = [0, 0];
    for (const [i, n] of nums.entries()) {
      difference += n - (i + 1);
      squares += n * n - (i + 1) * (i + 1);
    }
    const sum = squares / difference;
    return [(sum + difference) / 2, (sum - difference) / 2];
  },
  "count-inversions": (nums: number[]) => {
    let count = 0;
    const sort = (list: number[]): number[] => {
      if (list.length < 2) return list;
      const mid = list.length >> 1;
      const [left, right] = [sort(list.slice(0, mid)), sort(list.slice(mid))];
      const merged: number[] = [];
      let [i, j] = [0, 0];
      while (i < left.length || j < right.length) {
        if (j === right.length || (i < left.length && left[i] <= right[j])) merged.push(left[i++]);
        else {
          count += left.length - i;
          merged.push(right[j++]);
        }
      }
      return merged;
    };
    sort(nums);
    return count;
  },
  "count-steep-drops": (nums: number[]) => {
    let count = 0;
    const sort = (list: number[]): number[] => {
      if (list.length < 2) return list;
      const mid = list.length >> 1;
      const [left, right] = [sort(list.slice(0, mid)), sort(list.slice(mid))];
      let j = 0;
      for (const n of left) {
        while (j < right.length && n > 2 * right[j]) j++;
        count += j;
      }
      return [...left, ...right].sort((x, y) => x - y);
    };
    sort(nums);
    return count;
  },
  "largest-product-run": (nums: number[]) => {
    let [best, high, low] = [nums[0], 1, 1];
    for (const n of nums) {
      [high, low] = [Math.max(n, n * high, n * low), Math.min(n, n * high, n * low)];
      best = Math.max(best, high);
    }
    return best;
  },
  "longest-run-with-sum-signed": (nums: number[], k: number) => {
    const first = new Map([[0, -1]]);
    let [sum, best] = [0, 0];
    for (const [i, n] of nums.entries()) {
      sum += n;
      if (first.has(sum - k)) best = Math.max(best, i - first.get(sum - k)!);
      if (!first.has(sum)) first.set(sum, i);
    }
    return best;
  },
};
