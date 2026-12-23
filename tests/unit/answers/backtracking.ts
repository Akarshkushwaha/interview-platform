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
};
