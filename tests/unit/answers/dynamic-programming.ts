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
  "frog-stones-energy": (heights: number[]) => {
    let [before, last] = [0, 0];
    for (let i = 1; i < heights.length; i++) {
      const one = last + Math.abs(heights[i] - heights[i - 1]);
      const two = i > 1 ? before + Math.abs(heights[i] - heights[i - 2]) : Infinity;
      [before, last] = [last, Math.min(one, two)];
    }
    return last;
  },
  "frog-longer-jumps": (heights: number[], k: number) => {
    const best = [0];
    for (let i = 1; i < heights.length; i++) {
      best[i] = Infinity;
      for (let j = Math.max(0, i - k); j < i; j++) best[i] = Math.min(best[i], best[j] + Math.abs(heights[i] - heights[j]));
    }
    return best[heights.length - 1];
  },
  "ring-of-stalls": (samples: number[]) => {
    if (samples.length === 1) return samples[0];
    const row = (list: number[]) => {
      let [skipped, best] = [0, 0];
      for (const g of list) [skipped, best] = [best, Math.max(best, skipped + g)];
      return best;
    };
    return Math.max(row(samples.slice(1)), row(samples.slice(0, -1)));
  },
  "varied-training-plan": (points: number[][]) => {
    let best = [0, 0, 0];
    for (const day of points) best = day.map((p, i) => p + Math.max(...best.filter((_, j) => j !== i)));
    return Math.max(...best);
  },
  "count-grid-routes": (rows: number, columns: number) => {
    const ways: number[] = Array(columns).fill(1);
    for (let r = 1; r < rows; r++) for (let c = 1; c < columns; c++) ways[c] += ways[c - 1];
    return ways[columns - 1];
  },
  "cheapest-toll-route": (grid: number[][]) => {
    const best: number[] = Array(grid[0].length).fill(Infinity);
    best[0] = 0;
    for (const row of grid) row.forEach((t, c) => void (best[c] = t + Math.min(best[c], best[c - 1] ?? Infinity)));
    return best[best.length - 1];
  },
  "cheapest-way-down-triangle": (triangle: number[][]) => {
    let best = triangle[triangle.length - 1];
    for (let r = triangle.length - 2; r >= 0; r--) best = triangle[r].map((n, i) => n + Math.min(best[i], best[i + 1]));
    return best[0];
  },
  "cheapest-falling-path": (grid: number[][]) => {
    let best: number[] = grid[0].map(() => 0);
    for (const row of grid) best = row.map((n, c) => n + Math.min(...best.slice(Math.max(0, c - 1), c + 2)));
    return Math.min(...best);
  },
  "two-berry-pickers": (grid: number[][]) => {
    const n = grid[0].length;
    const empty = () => Array.from({ length: n }, (): number[] => Array(n).fill(-Infinity));
    let best = empty();
    best[0][n - 1] = grid[0][0] + grid[0][n - 1];
    for (const row of grid.slice(1)) {
      const next = empty();
      for (let a = 0; a < n; a++)
        for (let b = 0; b < n; b++) {
          let from = -Infinity;
          for (let i = Math.max(0, a - 1); i <= Math.min(n - 1, a + 1); i++)
            for (let j = Math.max(0, b - 1); j <= Math.min(n - 1, b + 1); j++) from = Math.max(from, best[i][j]);
          next[a][b] = from + row[a] + (a === b ? 0 : row[b]);
        }
      best = next;
    }
    return Math.max(...best.flat());
  },
  "subset-reaches-target": (nums: number[], k: number) => {
    const ok: boolean[] = Array(k + 1).fill(false);
    ok[0] = true;
    for (const n of nums) for (let s = k; s >= n; s--) if (ok[s - n]) ok[s] = true;
    return ok[k];
  },
  "smallest-load-gap": (weights: number[]) => {
    const total = weights.reduce((a, b) => a + b, 0);
    const ok: boolean[] = Array(total + 1).fill(false);
    ok[0] = true;
    for (const n of weights) for (let s = total; s >= n; s--) if (ok[s - n]) ok[s] = true;
    let half = Math.floor(total / 2);
    while (!ok[half]) half--;
    return total - 2 * half;
  },
  "count-subsets-with-sum": (nums: number[], k: number) => {
    const ways: number[] = Array(k + 1).fill(0);
    ways[0] = 1;
    for (const n of nums) for (let s = k; s >= n; s--) ways[s] += ways[s - n];
    return ways[k];
  },
  "count-splits-with-difference": (nums: number[], d: number) => {
    const total = nums.reduce((a, b) => a + b, 0);
    if (total < d || (total + d) % 2 === 1) return 0;
    const goal = (total + d) / 2;
    const ways: number[] = Array(goal + 1).fill(0);
    ways[0] = 1;
    for (const n of nums) for (let s = goal; s >= n; s--) ways[s] += ways[s - n];
    return ways[goal];
  },
  "pack-the-rucksack": (weights: number[], values: number[], capacity: number) => {
    const best: number[] = Array(capacity + 1).fill(0);
    weights.forEach((w, i) => {
      for (let c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + values[i]);
    });
    return best[capacity];
  },
  "plus-or-minus-target": (nums: number[], target: number) => {
    let ways = new Map([[0, 1]]);
    for (const n of nums) {
      const next = new Map<number, number>();
      for (const [sum, count] of ways) for (const s of [sum + n, sum - n]) next.set(s, (next.get(s) ?? 0) + count);
      ways = next;
    }
    return ways.get(target) ?? 0;
  },
  "count-coin-mixes": (coins: number[], amount: number) => {
    const ways: number[] = Array(amount + 1).fill(0);
    ways[0] = 1;
    for (const c of coins) for (let s = c; s <= amount; s++) ways[s] += ways[s - c];
    return ways[amount];
  },
  "endless-supply-rucksack": (weights: number[], values: number[], capacity: number) => {
    const best: number[] = Array(capacity + 1).fill(0);
    weights.forEach((w, i) => {
      for (let c = w; c <= capacity; c++) best[c] = Math.max(best[c], best[c - w] + values[i]);
    });
    return best[capacity];
  },
  "cut-the-rod": (prices: number[]) => {
    const best = [0];
    for (let n = 1; n <= prices.length; n++) best[n] = Math.max(...best.map((b, left) => b + prices[n - left - 1]));
    return best[prices.length];
  },
  "recover-shared-letters": (a: string, b: string) => {
    const len = Array.from({ length: a.length + 1 }, (): number[] => Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--)
      for (let j = b.length - 1; j >= 0; j--)
        len[i][j] = a[i] === b[j] ? 1 + len[i + 1][j + 1] : Math.max(len[i + 1][j], len[i][j + 1]);
    let [i, j, out] = [0, 0, ""];
    while (len[i][j] > 0) {
      if (a[i] === b[j]) {
        out += a[i];
        i++;
        j++;
      } else if (len[i + 1][j] >= len[i][j + 1]) i++;
      else j++;
    }
    return out;
  },
  "longest-common-block": (a: string, b: string) => {
    let best = 0;
    let row: number[] = Array(b.length + 1).fill(0);
    for (const letter of a) {
      const next = [0];
      for (let j = 1; j <= b.length; j++) {
        next[j] = letter === b[j - 1] ? row[j - 1] + 1 : 0;
        best = Math.max(best, next[j]);
      }
      row = next;
    }
    return best;
  },
  "longest-hidden-palindrome": (s: string) => {
    let row: number[] = Array(s.length + 1).fill(0);
    for (const letter of s) {
      const next = [0];
      for (let j = 1; j <= s.length; j++)
        next[j] = letter === s[s.length - j] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]);
      row = next;
    }
    return row[s.length];
  },
  "insertions-for-palindrome": (s: string) => {
    const need = Array.from({ length: s.length + 1 }, (): number[] => Array(s.length + 1).fill(0));
    for (let i = s.length - 1; i >= 0; i--)
      for (let j = i + 1; j < s.length; j++)
        need[i][j] = s[i] === s[j] ? need[i + 1][j - 1] : 1 + Math.min(need[i + 1][j], need[i][j - 1]);
    return need[0][Math.max(0, s.length - 1)];
  },
  "insert-delete-convert": (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = a[i - 1] === b[j - 1] ? row[j - 1] : 1 + Math.min(row[j], next[j - 1]);
      row = next;
    }
    return row[b.length];
  },
  "shortest-string-holding-both": (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = 1 + (a[i - 1] === b[j - 1] ? row[j - 1] : Math.min(row[j], next[j - 1]));
      row = next;
    }
    return row[b.length];
  },
  "ways-to-spell-word": (s: string, word: string) => {
    const ways: number[] = Array(word.length + 1).fill(0);
    ways[0] = 1;
    for (const letter of s) for (let j = word.length; j > 0; j--) if (letter === word[j - 1]) ways[j] += ways[j - 1];
    return ways[word.length];
  },
  "wildcard-file-search": (name: string, pattern: string) => {
    let ok = Array.from({ length: name.length + 1 }, (_, i) => i === 0);
    for (const p of pattern) {
      const next = [p === "*" && ok[0]];
      for (let i = 1; i <= name.length; i++)
        next[i] = p === "*" ? ok[i] || next[i - 1] : ok[i - 1] && (p === "?" || p === name[i - 1]);
      ok = next;
    }
    return ok[name.length];
  },
  "trade-as-often-as-you-like": (prices: number[]) =>
    prices.reduce((sum, p, i) => sum + (i > 0 ? Math.max(0, p - prices[i - 1]) : 0), 0),
  "at-most-two-trades": (prices: number[]) => {
    let [buyOne, sellOne, buyTwo, sellTwo] = [-Infinity, 0, -Infinity, 0];
    for (const p of prices) {
      buyOne = Math.max(buyOne, -p);
      sellOne = Math.max(sellOne, buyOne + p);
      buyTwo = Math.max(buyTwo, sellOne - p);
      sellTwo = Math.max(sellTwo, buyTwo + p);
    }
    return sellTwo;
  },
  "limited-number-of-trades": (k: number, prices: number[]) => {
    const held: number[] = Array(k + 1).fill(-Infinity);
    const free: number[] = Array(k + 1).fill(0);
    for (const p of prices)
      for (let t = 1; t <= k; t++) {
        held[t] = Math.max(held[t], free[t - 1] - p);
        free[t] = Math.max(free[t], held[t] + p);
      }
    return free[k];
  },
  "trade-then-rest": (prices: number[]) => {
    let [held, free, justSold] = [-Infinity, 0, -Infinity];
    for (const p of prices) [held, free, justSold] = [Math.max(held, free - p), Math.max(free, justSold), held + p];
    return Math.max(free, justSold);
  },
  "trade-with-a-fee": (prices: number[], fee: number) => {
    let [held, free] = [-Infinity, 0];
    for (const p of prices) [held, free] = [Math.max(held, free - p), Math.max(free, held + p - fee)];
    return free;
  },
  "recover-longest-rise": (nums: number[]) => {
    const best: number[][] = [];
    nums.forEach((n, i) => {
      let tail: number[] = [];
      for (let j = 0; j < i; j++) if (nums[j] < n && best[j].length > tail.length) tail = best[j];
      best[i] = [...tail, n];
    });
    return best.reduce((a, b) => (b.length > a.length ? b : a), []);
  },
  "largest-dividing-group": (nums: number[]) => {
    const sorted = [...nums].sort((a, b) => a - b);
    const best: number[] = [];
    sorted.forEach((n, i) => {
      best[i] = 1;
      for (let j = 0; j < i; j++) if (n % sorted[j] === 0) best[i] = Math.max(best[i], best[j] + 1);
    });
    return Math.max(...best);
  },
  "growing-word-chain": (words: string[]) => {
    const best = new Map<string, number>();
    for (const w of [...words].sort((a, b) => a.length - b.length)) {
      let longest = 1;
      for (let i = 0; i < w.length; i++) longest = Math.max(longest, 1 + (best.get(w.slice(0, i) + w.slice(i + 1)) ?? 0));
      best.set(w, longest);
    }
    return Math.max(...best.values());
  },
  "longest-hill-with-gaps": (nums: number[]) => {
    const rises = (list: number[]) => {
      const best: number[] = [];
      list.forEach((n, i) => {
        best[i] = 1;
        for (let j = 0; j < i; j++) if (list[j] < n) best[i] = Math.max(best[i], best[j] + 1);
      });
      return best;
    };
    const up = rises(nums);
    const down = rises([...nums].reverse()).reverse();
    return Math.max(...up.map((u, i) => u + down[i] - 1));
  },
  "count-longest-rises": (nums: number[]) => {
    const size: number[] = [];
    const ways: number[] = [];
    nums.forEach((n, i) => {
      [size[i], ways[i]] = [1, 1];
      for (let j = 0; j < i; j++) {
        if (nums[j] >= n) continue;
        if (size[j] + 1 > size[i]) [size[i], ways[i]] = [size[j] + 1, ways[j]];
        else if (size[j] + 1 === size[i]) ways[i] += ways[j];
      }
    });
    const longest = Math.max(...size);
    return ways.reduce((sum, w, i) => sum + (size[i] === longest ? w : 0), 0);
  },
  "cheapest-matrix-order": (sizes: number[]) => {
    const n = sizes.length;
    const cost = Array.from({ length: n }, (): number[] => Array(n).fill(0));
    for (let i = n - 1; i >= 0; i--)
      for (let j = i + 2; j < n; j++) {
        cost[i][j] = Infinity;
        for (let k = i + 1; k < j; k++)
          cost[i][j] = Math.min(cost[i][j], cost[i][k] + cost[k][j] + sizes[i] * sizes[k] * sizes[j]);
      }
    return cost[0][n - 1];
  },
  "cheapest-order-of-cuts": (length: number, cuts: number[]) => {
    const at = [0, ...[...cuts].sort((a, b) => a - b), length];
    const cost = at.map((): number[] => Array(at.length).fill(0));
    for (let i = at.length - 1; i >= 0; i--)
      for (let j = i + 2; j < at.length; j++) {
        cost[i][j] = Infinity;
        for (let k = i + 1; k < j; k++) cost[i][j] = Math.min(cost[i][j], cost[i][k] + cost[k][j] + at[j] - at[i]);
      }
    return cost[0][at.length - 1];
  },
  "pop-the-lanterns": (lanterns: number[]) => {
    const row = [1, ...lanterns, 1];
    const best = row.map((): number[] => Array(row.length).fill(0));
    for (let i = row.length - 1; i >= 0; i--)
      for (let j = i + 2; j < row.length; j++)
        for (let k = i + 1; k < j; k++)
          best[i][j] = Math.max(best[i][j], best[i][k] + best[k][j] + row[i] * row[k] * row[j]);
    return best[0][row.length - 1];
  },
  "bracket-to-make-true": (expression: string) => {
    const seen = new Map<string, [number, number]>();
    const count = (from: number, to: number): [number, number] => {
      if (from === to) return expression[from] === "T" ? [1, 0] : [0, 1];
      const key = `${from},${to}`;
      const known = seen.get(key);
      if (known) return known;
      let [yes, no] = [0, 0];
      for (let i = from + 1; i < to; i += 2) {
        const [leftYes, leftNo] = count(from, i - 1);
        const [rightYes, rightNo] = count(i + 1, to);
        const all = (leftYes + leftNo) * (rightYes + rightNo);
        const op = expression[i];
        const good =
          op === "&" ? leftYes * rightYes : op === "|" ? all - leftNo * rightNo : leftYes * rightNo + leftNo * rightYes;
        yes += good;
        no += all - good;
      }
      seen.set(key, [yes, no]);
      return [yes, no];
    };
    return count(0, expression.length - 1)[0];
  },
  "fewest-palindrome-cuts": (s: string) => {
    const cuts = Array.from({ length: s.length + 1 }, (_, i) => i - 1);
    for (let mid = 0; mid < s.length; mid++)
      for (const width of [0, 1])
        for (let l = mid, r = mid + width; l >= 0 && r < s.length && s[l] === s[r]; l--, r++)
          cuts[r + 1] = Math.min(cuts[r + 1], cuts[l] + 1);
    return cuts[s.length];
  },
  "raise-to-block-maximum": (nums: number[], k: number) => {
    const best = [0];
    for (let end = 1; end <= nums.length; end++) {
      best[end] = 0;
      let top = 0;
      for (let size = 1; size <= Math.min(k, end); size++) {
        top = Math.max(top, nums[end - size]);
        best[end] = Math.max(best[end], best[end - size] + top * size);
      }
    }
    return best[nums.length];
  },
  "largest-square-of-ones": (grid: number[][]) => {
    let side = 0;
    let above: number[] = grid[0].map(() => 0);
    for (const row of grid) {
      const now: number[] = [];
      row.forEach((cell, c) => {
        now[c] = cell === 0 ? 0 : c === 0 ? 1 : 1 + Math.min(above[c], above[c - 1], now[c - 1]);
        side = Math.max(side, now[c]);
      });
      above = now;
    }
    return side * side;
  },
  "count-squares-of-ones": (grid: number[][]) => {
    let total = 0;
    let above: number[] = grid[0].map(() => 0);
    for (const row of grid) {
      const now: number[] = [];
      row.forEach((cell, c) => {
        now[c] = cell === 0 ? 0 : c === 0 ? 1 : 1 + Math.min(above[c], above[c - 1], now[c - 1]);
        total += now[c];
      });
      above = now;
    }
    return total;
  },
};
