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
  "count-possible-graphs": (n: number) => 2 ** ((n * (n - 1)) / 2),
  "build-adjacency-lists": (count: number, edges: number[][]) => {
    const lists: number[][] = Array.from({ length: count }, () => []);
    for (const [a, b] of edges) {
      lists[a].push(b);
      lists[b].push(a);
    }
    return lists.map((list) => list.sort((a, b) => a - b));
  },
  "breadth-first-order": (neighbours: number[][]) => {
    const seen = new Set([0]);
    // A set can grow while it is being read, so it is the queue too.
    for (const node of seen) for (const next of neighbours[node]) seen.add(next);
    return [...seen];
  },
  "depth-first-order": (neighbours: number[][]) => {
    const seen = new Set<number>();
    const visit = (node: number) => {
      if (seen.has(node)) return;
      seen.add(node);
      neighbours[node].forEach(visit);
    };
    visit(0);
    return [...seen];
  },
  "undirected-cycle": (count: number, edges: number[][]) => {
    const parent = Array.from({ length: count }, (_, i) => i);
    const root = (x: number): number => (parent[x] === x ? x : (parent[x] = root(parent[x])));
    for (const [a, b] of edges) {
      if (root(a) === root(b)) return true;
      parent[root(a)] = root(b);
    }
    return false;
  },
  "nearest-zero": (grid: number[][]) => {
    const steps: number[][] = grid.map((row) => row.map((v) => (v === 0 ? 0 : -1)));
    const queue = grid.flatMap((row, r) => row.flatMap((v, c) => (v === 0 ? [[r, c]] : [])));
    for (const [r, c] of queue)
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (steps[y]?.[x] !== -1) continue;
        steps[y][x] = steps[r][c] + 1;
        queue.push([y, x]);
      }
    return steps;
  },
  "surrounded-regions": (grid: string[][]) => {
    const keep = (r: number, c: number) => {
      if (grid[r]?.[c] !== ".") return;
      grid[r][c] = "keep";
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => keep(r + y, c + x));
    };
    const edge = (r: number, c: number) => r === 0 || c === 0 || r === grid.length - 1 || c === grid[0].length - 1;
    grid.forEach((row, r) => row.forEach((_, c) => void (edge(r, c) && keep(r, c))));
    grid.forEach((row, r) => row.forEach((v, c) => void (grid[r][c] = v === "keep" ? "." : "#")));
  },
  "landlocked-cells": (grid: number[][]) => {
    const sink = (r: number, c: number) => {
      if (grid[r]?.[c] !== 1) return;
      grid[r][c] = 0;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => sink(r + y, c + x));
    };
    const edge = (r: number, c: number) => r === 0 || c === 0 || r === grid.length - 1 || c === grid[0].length - 1;
    grid.forEach((row, r) => row.forEach((_, c) => void (edge(r, c) && sink(r, c))));
    return grid.flat().filter((v) => v === 1).length;
  },
  "distinct-island-shapes": (grid: number[][]) => {
    const shapes = new Set<string>();
    grid.forEach((row, top) =>
      row.forEach((_, left) => {
        const cells: string[] = [];
        const sink = (r: number, c: number) => {
          if (grid[r]?.[c] !== 1) return;
          grid[r][c] = 0;
          cells.push(`${r - top},${c - left}`);
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([y, x]) => sink(r + y, c + x));
        };
        sink(top, left);
        if (cells.length > 0) shapes.add(cells.join(" "));
      })
    );
    return shapes.size;
  },
  "two-tables": (count: number, rivals: number[][]) => {
    const table: number[] = Array(count).fill(0);
    const seat = (guest: number, side: number): boolean => {
      if (table[guest] !== 0) return table[guest] === side;
      table[guest] = side;
      return rivals.every(([a, b]) => (a !== guest && b !== guest) || seat(a === guest ? b : a, -side));
    };
    return table.every((_, guest) => table[guest] !== 0 || seat(guest, 1));
  },
  "smallest-task-order": (count: number, rules: number[][]) => {
    const waits: number[] = Array(count).fill(0);
    for (const [, b] of rules) waits[b]++;
    const order: number[] = [];
    while (order.length < count) {
      const next = waits.indexOf(0);
      if (next < 0) return [];
      waits[next] = -1;
      order.push(next);
      for (const [a, b] of rules) if (a === next) waits[b]--;
    }
    return order;
  },
  "eventual-safe-nodes": (count: number, edges: number[][]) => {
    const safe = new Set<number>();
    for (let round = 0; round < count; round++)
      for (let node = 0; node < count; node++)
        if (edges.every(([a, b]) => a !== node || safe.has(b))) safe.add(node);
    return [...safe].sort((a, b) => a - b);
  },
  "alien-dictionary": (words: string[]) => {
    const rules: string[][] = [];
    words.slice(1).forEach((word, i) => {
      const at = [...word].findIndex((letter, k) => letter !== words[i][k]);
      if (words[i][at] !== undefined) rules.push([words[i][at], word[at]]);
    });
    const left = new Set(words.join(""));
    let order = "";
    while (left.size > 0) {
      const next = [...left].find((letter) => !rules.some(([a, b]) => b === letter && left.has(a)))!;
      left.delete(next);
      order += next;
    }
    return order;
  },
  "unit-distances": (count: number, edges: number[][], start: number) => {
    const lists: number[][] = Array.from({ length: count }, () => []);
    for (const [a, b] of edges) {
      lists[a].push(b);
      lists[b].push(a);
    }
    const steps: number[] = Array(count).fill(-1);
    steps[start] = 0;
    const queue = [start];
    for (const node of queue)
      for (const next of lists[node]) {
        if (steps[next] !== -1) continue;
        steps[next] = steps[node] + 1;
        queue.push(next);
      }
    return steps;
  },
  "one-way-distances": (count: number, edges: number[][]) => {
    const out: number[][][] = Array.from({ length: count }, () => []);
    const waits: number[] = Array(count).fill(0);
    for (const [a, b, length] of edges) {
      out[a].push([b, length]);
      waits[b]++;
    }
    const far: number[] = Array(count).fill(Infinity);
    far[0] = 0;
    const order = [...waits.keys()].filter((node) => waits[node] === 0);
    for (const node of order)
      for (const [next, length] of out[node]) {
        far[next] = Math.min(far[next], far[node] + length);
        if (--waits[next] === 0) order.push(next);
      }
    return far.map((d) => (d === Infinity ? -1 : d));
  },
  "road-distances": (count: number, roads: number[][], start: number) => {
    const far: number[] = Array(count).fill(Infinity);
    far[start] = 0;
    const waiting = new Set(far.keys());
    while (waiting.size > 0) {
      const next = [...waiting].reduce((a, b) => (far[b] < far[a] ? b : a));
      waiting.delete(next);
      for (const [a, b, length] of roads) {
        if (a === next) far[b] = Math.min(far[b], far[a] + length);
        if (b === next) far[a] = Math.min(far[a], far[b] + length);
      }
    }
    return far.map((d) => (d === Infinity ? -1 : d));
  },
  "gentlest-hike": (heights: number[][]) => {
    const effort = heights.map((row) => row.map(() => Infinity));
    effort[0][0] = 0;
    const queue = [[0, 0]];
    for (const [r, c] of queue)
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (heights[y]?.[x] === undefined) continue;
        const next = Math.max(effort[r][c], Math.abs(heights[y][x] - heights[r][c]));
        if (next >= effort[y][x]) continue;
        effort[y][x] = next;
        queue.push([y, x]);
      }
    return effort.at(-1)!.at(-1);
  },
  "cheapest-flights": (count: number, flights: number[][], start: number, end: number, stops: number) => {
    let cost: number[] = Array(count).fill(Infinity);
    cost[start] = 0;
    for (let flight = 0; flight <= stops; flight++) {
      const next = [...cost];
      for (const [a, b, price] of flights) next[b] = Math.min(next[b], cost[a] + price);
      cost = next;
    }
    return cost[end] === Infinity ? -1 : cost[end];
  },
  "negative-edge-distances": (count: number, edges: number[][], start: number) => {
    const cost: number[] = Array(count).fill(Infinity);
    cost[start] = 0;
    for (let round = 0; round < count; round++) {
      let changed = false;
      for (const [a, b, extra] of edges) {
        if (cost[a] + extra >= cost[b]) continue;
        cost[b] = cost[a] + extra;
        changed = true;
      }
      if (!changed) return cost;
    }
    return [];
  },
  "all-pairs-distances": (count: number, edges: number[][]) => {
    const far = Array.from({ length: count }, (_, i) => Array.from({ length: count }, (_, j) => (i === j ? 0 : Infinity)));
    for (const [a, b, length] of edges) far[a][b] = Math.min(far[a][b], length);
    for (let k = 0; k < count; k++)
      for (let i = 0; i < count; i++)
        for (let j = 0; j < count; j++) far[i][j] = Math.min(far[i][j], far[i][k] + far[k][j]);
    return far.map((row) => row.map((d) => (d === Infinity ? -1 : d)));
  },
  "quietest-city": (count: number, roads: number[][], limit: number) => {
    const far = Array.from({ length: count }, (_, i) => Array.from({ length: count }, (_, j) => (i === j ? 0 : Infinity)));
    for (const [a, b, length] of roads) far[a][b] = far[b][a] = length;
    for (let k = 0; k < count; k++)
      for (let i = 0; i < count; i++)
        for (let j = 0; j < count; j++) far[i][j] = Math.min(far[i][j], far[i][k] + far[k][j]);
    const near = far.map((row) => row.filter((d) => d <= limit).length);
    return near.lastIndexOf(Math.min(...near));
  },
  "count-shortest-routes": (count: number, roads: number[][]) => {
    const time: number[] = Array(count).fill(Infinity);
    const ways: number[] = Array(count).fill(0);
    time[0] = 0;
    ways[0] = 1;
    const waiting = new Set(time.keys());
    while (waiting.size > 0) {
      const now = [...waiting].reduce((a, b) => (time[b] < time[a] ? b : a));
      waiting.delete(now);
      for (const [a, b, minutes] of roads) {
        if (a !== now && b !== now) continue;
        const next = a === now ? b : a;
        if (time[now] + minutes < time[next]) {
          time[next] = time[now] + minutes;
          ways[next] = 0;
        }
        if (time[now] + minutes === time[next]) ways[next] += ways[now];
      }
    }
    return ways[count - 1];
  },
  "cheapest-cable-plan": (count: number, cables: number[][]) => {
    const parent = Array.from({ length: count }, (_, i) => i);
    const root = (x: number): number => (parent[x] === x ? x : (parent[x] = root(parent[x])));
    let total = 0;
    for (const [a, b, cost] of [...cables].sort((x, y) => x[2] - y[2])) {
      if (root(a) === root(b)) continue;
      parent[root(a)] = root(b);
      total += cost;
    }
    return total;
  },
  "reconnect-network": (count: number, cables: number[][]) => {
    if (cables.length < count - 1) return -1;
    const parent = Array.from({ length: count }, (_, i) => i);
    const root = (x: number): number => (parent[x] === x ? x : (parent[x] = root(parent[x])));
    for (const [a, b] of cables) parent[root(a)] = root(b);
    return parent.filter((p, i) => p === i).length - 1;
  },
  "most-stones-removed": (stones: number[][]) => {
    // Every group of linked stones can be cleared down to one stone.
    const left = new Set(stones);
    let groups = 0;
    for (const first of left) {
      groups++;
      const queue = [first];
      left.delete(first);
      for (const [row, col] of queue)
        for (const stone of left)
          if (stone[0] === row || stone[1] === col) {
            left.delete(stone);
            queue.push(stone);
          }
    }
    return stones.length - groups;
  },
  "merge-accounts": (accounts: string[][]) => {
    let people: { name: string; emails: Set<string> }[] = [];
    for (const [name, ...list] of accounts) {
      const emails = new Set(list);
      const same = people.filter((person) => list.some((email) => person.emails.has(email)));
      for (const person of same) for (const email of person.emails) emails.add(email);
      people = [...people.filter((person) => !same.includes(person)), { name, emails }];
    }
    return people.map(({ name, emails }) => [name, ...[...emails].sort()]);
  },
  "islands-as-land-appears": (rows: number, cols: number, cells: number[][]) => {
    const parent = new Map<number, number>();
    const root = (x: number): number => {
      while (parent.get(x) !== x) x = parent.get(x)!;
      return x;
    };
    let islands = 0;
    return cells.map(([r, c]) => {
      const cell = r * cols + c;
      if (parent.has(cell)) return islands;
      parent.set(cell, cell);
      islands++;
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (y < 0 || x < 0 || y >= rows || x >= cols || !parent.has(y * cols + x)) continue;
        const other = root(y * cols + x);
        if (other === cell) continue;
        parent.set(other, cell);
        islands--;
      }
      return islands;
    });
  },
  "grow-largest-island": (grid: number[][]) => {
    // Islands get the ids 2, 3, 4 and so on. sizes[id] is the size.
    const sizes = [0, 0];
    const mark = (r: number, c: number, id: number): number => {
      if (grid[r]?.[c] !== 1) return 0;
      grid[r][c] = id;
      return 1 + mark(r + 1, c, id) + mark(r - 1, c, id) + mark(r, c + 1, id) + mark(r, c - 1, id);
    };
    grid.forEach((row, r) => row.forEach((_, c) => void (grid[r][c] === 1 && sizes.push(mark(r, c, sizes.length)))));
    let best = Math.max(...sizes);
    grid.forEach((row, r) =>
      row.forEach((v, c) => {
        if (v !== 0) return;
        const around = new Set([grid[r + 1]?.[c], grid[r - 1]?.[c], row[c + 1], row[c - 1]]);
        best = Math.max(best, [...around].reduce((sum, id) => sum + (sizes[id] ?? 0), 1));
      })
    );
    return best;
  },
  "rising-water": (heights: number[][]) => {
    const edge = [[0, 0]];
    const seen = new Set(["0,0"]);
    let time = 0;
    for (;;) {
      // Always step into the lowest cell next to the ones reached so far.
      const at = edge.reduce((best, [r, c], i) => (heights[r][c] < heights[edge[best][0]][edge[best][1]] ? i : best), 0);
      const [[r, c]] = edge.splice(at, 1);
      time = Math.max(time, heights[r][c]);
      if (r === heights.length - 1 && c === heights[0].length - 1) return time;
      for (const [y, x] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (heights[y]?.[x] === undefined || seen.has(`${y},${x}`)) continue;
        seen.add(`${y},${x}`);
        edge.push([y, x]);
      }
    }
  },
  "critical-links": (count: number, links: number[][]) => {
    const lists: number[][] = Array.from({ length: count }, () => []);
    for (const [a, b] of links) {
      lists[a].push(b);
      lists[b].push(a);
    }
    const found: number[] = Array(count).fill(-1);
    const low: number[] = Array(count).fill(0);
    const critical: number[][] = [];
    let clock = 0;
    const visit = (node: number, from: number) => {
      found[node] = low[node] = clock++;
      for (const next of lists[node]) {
        if (next === from) continue;
        if (found[next] === -1) {
          visit(next, node);
          if (low[next] > found[node]) critical.push([Math.min(node, next), Math.max(node, next)]);
          low[node] = Math.min(low[node], low[next]);
        } else low[node] = Math.min(low[node], found[next]);
      }
    };
    for (let node = 0; node < count; node++) if (found[node] === -1) visit(node, -1);
    return critical.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  },
  "strongly-connected-groups": (count: number, edges: number[][]) => {
    const out: number[][] = Array.from({ length: count }, () => []);
    const back: number[][] = Array.from({ length: count }, () => []);
    for (const [a, b] of edges) {
      out[a].push(b);
      back[b].push(a);
    }
    const finished: number[] = [];
    const seen = new Set<number>();
    const visit = (node: number) => {
      if (seen.has(node)) return;
      seen.add(node);
      out[node].forEach(visit);
      finished.push(node);
    };
    for (let node = 0; node < count; node++) visit(node);
    let groups = 0;
    const grouped = new Set<number>();
    const collect = (node: number) => {
      if (grouped.has(node)) return;
      grouped.add(node);
      back[node].forEach(collect);
    };
    for (const node of finished.reverse()) {
      if (grouped.has(node)) continue;
      groups++;
      collect(node);
    }
    return groups;
  },
  "all-letter-ladders": (start: string, end: string, words: string[]) => {
    const left = new Set(words);
    left.delete(start);
    let ladders = [[start]];
    while (ladders.length > 0) {
      const done = ladders.filter((ladder) => ladder.at(-1) === end);
      if (done.length > 0) return done;
      ladders = ladders.flatMap((ladder) =>
        [...left]
          .filter((word) => [...word].filter((letter, i) => letter !== ladder.at(-1)![i]).length === 1)
          .map((word) => [...ladder, word])
      );
      for (const ladder of ladders) left.delete(ladder.at(-1)!);
    }
    return [];
  },
};
