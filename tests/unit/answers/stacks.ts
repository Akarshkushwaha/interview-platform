import type { Answers } from "./types";

export const answers: Answers = {
  "valid-parentheses": (s: string) => {
    while (/\(\)|\[\]|\{\}/.test(s)) s = s.replace(/\(\)|\[\]|\{\}/g, "");
    return s === "";
  },
  "min-stack": (steps: [string, number?][]) => {
    const stack: number[] = [];
    const out: number[] = [];
    for (const [kind, x] of steps) {
      if (kind === "push") stack.push(x!);
      else if (kind === "pop") stack.pop();
      else out.push(kind === "top" ? stack[stack.length - 1] : Math.min(...stack));
    }
    return out;
  },
  "reverse-polish": (tokens: string[]) => {
    const stack: number[] = [];
    for (const t of tokens) {
      if (!["+", "-", "*", "/"].includes(t)) {
        stack.push(Number(t));
        continue;
      }
      const b = stack.pop()!;
      const a = stack.pop()!;
      stack.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : Math.trunc(a / b));
    }
    return stack[0];
  },
  "warmer-day": (temps: number[]) => temps.map((t, i) => Math.max(0, temps.slice(i).findIndex((later) => later > t))),
  "next-greater": (nums: number[]) => nums.map((n, i) => nums.slice(i + 1).find((later) => later > n) ?? -1),
  "largest-rectangle": (heights: number[]) => {
    let best = 0;
    for (let i = 0; i < heights.length; i++) {
      let low = Infinity;
      for (let j = i; j < heights.length; j++) best = Math.max(best, (low = Math.min(low, heights[j])) * (j - i + 1));
    }
    return best;
  },
  "decode-string": (s: string) => {
    while (s.includes("[")) s = s.replace(/(\d+)\[([a-z]*)\]/g, (_, count, part) => part.repeat(Number(count)));
    return s;
  },
};
