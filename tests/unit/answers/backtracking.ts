import type { Answers } from "./types";

export const answers: Answers = {
  "topping-mixes": (toppings: string[]) =>
    toppings.reduce<string[][]>((mixes, t) => [...mixes, ...mixes.map((mix) => [...mix, t])], [[]]),
  "playlist-orders": (songs: number[]) => {
    const out: number[][] = [];
    const go = (order: number[]) => {
      if (order.length === songs.length) out.push(order);
      for (const song of songs) if (!order.includes(song)) go([...order, song]);
    };
    go([]);
    return out;
  },
  "spend-it-all": (prices: number[], budget: number) => {
    const out: number[][] = [];
    const go = (from: number, left: number, picked: number[]) => {
      if (left === 0) out.push(picked);
      for (let i = from; i < prices.length; i++) if (prices[i] <= left) go(i, left - prices[i], [...picked, prices[i]]);
    };
    go(0, budget, []);
    return out;
  },
  "balanced-brackets": (n: number) => {
    const out: string[] = [];
    const go = (s: string, open: number, close: number) => {
      if (close === n) out.push(s);
      if (open < n) go(s + "(", open + 1, close);
      if (close < open) go(s + ")", open, close + 1);
    };
    go("", 0, 0);
    return out;
  },
  "word-in-grid": (grid: string[][], word: string) => {
    const go = (r: number, c: number, i: number): boolean => {
      if (i === word.length) return true;
      if (grid[r]?.[c] !== word[i]) return false;
      grid[r][c] = "";
      const found = go(r + 1, c, i + 1) || go(r - 1, c, i + 1) || go(r, c + 1, i + 1) || go(r, c - 1, i + 1);
      grid[r][c] = word[i];
      return found;
    };
    return grid.some((row, r) => row.some((_, c) => go(r, c, 0)));
  },
  "queen-layouts": (n: number) => {
    const place = (columns: number[]): number => {
      const row = columns.length;
      if (row === n) return 1;
      let total = 0;
      for (let c = 0; c < n; c++)
        if (columns.every((other, r) => other !== c && Math.abs(other - c) !== row - r)) total += place([...columns, c]);
      return total;
    };
    return place([]);
  },
  "subset-totals": (nums: number[]) =>
    nums.reduce<number[]>((totals, n) => [...totals, ...totals.map((t) => t + n)], [0]).sort((a, b) => a - b),
  "mixes-with-repeats": (nums: number[]) => {
    const sorted = [...nums].sort((a, b) => a - b);
    const out: number[][] = [];
    const go = (from: number, picked: number[]) => {
      out.push(picked);
      for (let i = from; i < sorted.length; i++)
        if (i === from || sorted[i] !== sorted[i - 1]) go(i + 1, [...picked, sorted[i]]);
    };
    go(0, []);
    return out;
  },
  "gift-cards-to-spend": (cards: number[], total: number) => {
    const sorted = [...cards].sort((a, b) => a - b);
    const out: number[][] = [];
    const go = (from: number, left: number, picked: number[]) => {
      if (left === 0) out.push(picked);
      for (let i = from; i < sorted.length && sorted[i] <= left; i++)
        if (i === from || sorted[i] !== sorted[i - 1]) go(i + 1, left - sorted[i], [...picked, sorted[i]]);
    };
    go(0, total, []);
    return out;
  },
  "digits-that-add-up": (k: number, total: number) => {
    const out: number[][] = [];
    const go = (from: number, left: number, picked: number[]) => {
      if (picked.length === k) {
        if (left === 0) out.push(picked);
        return;
      }
      for (let digit = from; digit <= 9 && digit <= left; digit++) go(digit + 1, left - digit, [...picked, digit]);
    };
    go(1, total, []);
    return out;
  },
  "phone-keypad-words": (digits: string) => {
    const keys = ["", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"];
    if (!digits) return [];
    return [...digits].reduce<string[]>((words, d) => words.flatMap((word) => [...keys[+d]].map((c) => word + c)), [""]);
  },
  "palindrome-pieces": (text: string) => {
    const out: string[][] = [];
    const go = (from: number, pieces: string[]) => {
      if (from === text.length) out.push(pieces);
      for (let end = from + 1; end <= text.length; end++) {
        const piece = text.slice(from, end);
        if (piece === [...piece].reverse().join("")) go(end, [...pieces, piece]);
      }
    };
    go(0, []);
    return out;
  },
  "every-maze-path": (grid: number[][]) => {
    const n = grid.length;
    const out: string[] = [];
    const go = (r: number, c: number, path: string) => {
      if (!grid[r]?.[c]) return;
      if (r === n - 1 && c === n - 1) {
        out.push(path);
        return;
      }
      grid[r][c] = 0;
      go(r + 1, c, path + "D");
      go(r, c - 1, path + "L");
      go(r, c + 1, path + "R");
      go(r - 1, c, path + "U");
      grid[r][c] = 1;
    };
    go(0, 0, "");
    return out;
  },
  "station-channels": (n: number, close: number[][], channels: number) => {
    const near: number[][] = Array.from({ length: n }, () => []);
    for (const [a, b] of close) {
      near[a].push(b);
      near[b].push(a);
    }
    const channel = new Array<number>(n).fill(-1);
    const go = (station: number): boolean => {
      if (station === n) return true;
      for (let c = 0; c < channels; c++) {
        if (near[station].some((other) => channel[other] === c)) continue;
        channel[station] = c;
        if (go(station + 1)) return true;
        channel[station] = -1;
      }
      return false;
    };
    return go(0);
  },
  "sentences-from-letters": (letters: string, words: string[]) => {
    // Every sentence that can be made from the letters after each position, worked out once.
    const known = new Map<number, string[]>([[letters.length, [""]]]);
    const go = (from: number): string[] => {
      if (!known.has(from)) {
        const fits = words.filter((word) => letters.startsWith(word, from));
        known.set(from, fits.flatMap((word) => go(from + word.length).map((rest) => (rest ? `${word} ${rest}` : word))));
      }
      return known.get(from)!;
    };
    return go(0);
  },
  "solve-sudoku": (board: string[]) => {
    const cells = board.map((row) => [...row]);
    const options = (r: number, c: number) => {
      const seen = new Set<string>();
      for (let i = 0; i < 9; i++) {
        seen.add(cells[r][i]).add(cells[i][c]);
        seen.add(cells[r - (r % 3) + Math.floor(i / 3)][c - (c % 3) + (i % 3)]);
      }
      return [..."123456789"].filter((d) => !seen.has(d));
    };
    const go = (): boolean => {
      // Fill the empty cell with the fewest options first.
      let best: { r: number; c: number; digits: string[] } | null = null;
      for (let r = 0; r < 9; r++)
        for (let c = 0; c < 9; c++) {
          if (cells[r][c] !== ".") continue;
          const digits = options(r, c);
          if (!best || digits.length < best.digits.length) best = { r, c, digits };
        }
      if (!best) return true;
      for (const digit of best.digits) {
        cells[best.r][best.c] = digit;
        if (go()) return true;
      }
      cells[best.r][best.c] = ".";
      return false;
    };
    go();
    return cells.map((row) => row.join(""));
  },
};
