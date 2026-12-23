import type { Answers } from "./types";

export const answers: Answers = {
  "number-of-islands": (grid: (string | number)[][]) => {
    const sink = (r: number, c: number): boolean => {
      if (String(grid[r]?.[c]) !== "1") return false;
      grid[r][c] = "0";
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => sink(r + y, c + x));
      return true;
    };
    let count = 0;
    grid.forEach((row, r) => row.forEach((_, c) => void (sink(r, c) && count++)));
    return count;
  },
  "spreading-fire": (grid: number[][]) => {
    for (let minute = 0; ; minute++) {
      if (!grid.flat().includes(1)) return minute;
      const next = grid.map((row, r) =>
        row.map((v, c) =>
          v === 1 && [grid[r - 1]?.[c], grid[r + 1]?.[c], row[c - 1], row[c + 1]].includes(2) ? 2 : v
        )
      );
      if (JSON.stringify(next) === JSON.stringify(grid)) return -1;
      grid = next;
    }
  },
  "course-order": (count: number, rules: number[][]) => {
    const done = new Set<number>();
    for (let round = 0; round < count; round++)
      for (let c = 0; c < count; c++) if (rules.every(([a, b]) => a !== c || done.has(b))) done.add(c);
    return done.size === count;
  },
  "spiral-order": (grid: number[][]) => {
    const out: number[] = [];
    while (grid.length > 0) {
      out.push(...grid[0]);
      const rest = grid.slice(1);
      grid = rest.length > 0 ? rest[0].map((_, i) => rest.map((row) => row[row.length - 1 - i])) : [];
    }
    return out;
  },
  "paint-bucket": (grid: number[][], row: number, col: number, color: number) => {
    const old = grid[row][col];
    const paint = (r: number, c: number) => {
      if (grid[r]?.[c] !== old || old === color) return;
      grid[r][c] = color;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => paint(r + y, c + x));
    };
    paint(row, col);
    return grid;
  },
  "turn-photo": (grid: number[][]) => {
    grid.reverse();
    for (let r = 0; r < grid.length; r++)
      for (let c = 0; c < r; c++) [grid[r][c], grid[c][r]] = [grid[c][r], grid[r][c]];
  },
  "friend-groups": (count: number, pairs: number[][]) => {
    const group = Array.from({ length: count }, (_, i) => i);
    for (const [a, b] of pairs) {
      const [keep, drop] = [group[a], group[b]];
      group.forEach((g, i) => void (g === drop && (group[i] = keep)));
    }
    return new Set(group).size;
  },
  "maze-exit": (grid: number[][]) => {
    if (grid[0][0] === 1) return -1;
    const last = [grid.length - 1, grid[0].length - 1];
    const queue = [[0, 0, 0]];
    const seen = new Set(["0,0"]);
    for (const [r, c, steps] of queue) {
      if (r === last[0] && c === last[1]) return steps;
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (grid[y]?.[x] !== 0 || seen.has(`${y},${x}`)) continue;
        seen.add(`${y},${x}`);
        queue.push([y, x, steps + 1]);
      }
    }
    return -1;
  },
  "signal-time": (count: number, links: number[][], start: number) => {
    const time: number[] = Array(count).fill(Infinity);
    time[start] = 0;
    const waiting = new Set(time.keys());
    while (waiting.size > 0) {
      const next = [...waiting].reduce((a, b) => (time[b] < time[a] ? b : a));
      waiting.delete(next);
      for (const [a, b, delay] of links) if (a === next) time[b] = Math.min(time[b], time[a] + delay);
    }
    const last = Math.max(...time);
    return last === Infinity ? -1 : last;
  },
  "letter-steps": (start: string, end: string, words: string[]) => {
    const left = new Set(words);
    let now = [start];
    for (let steps = 0; now.length > 0; steps++) {
      if (now.includes(end)) return steps;
      const next = [...left].filter((w) => now.some((n) => [...w].filter((letter, i) => letter !== n[i]).length === 1));
      next.forEach((w) => left.delete(w));
      now = next;
    }
    return -1;
  },
};
