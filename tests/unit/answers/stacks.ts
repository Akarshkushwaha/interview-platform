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
  "queue-from-stacks": (steps: [string, number?][]) => {
    const back: number[] = [];
    const front: number[] = [];
    const out: number[] = [];
    for (const [kind, x] of steps) {
      if (kind === "add") {
        back.push(x!);
        continue;
      }
      if (!front.length) while (back.length) front.push(back.pop()!);
      out.push(kind === "take" ? front.pop()! : front[front.length - 1]);
    }
    return out;
  },
  "stack-from-queues": (steps: [string, number?][]) => {
    // The front of `main` is always the top of the stack.
    let main: number[] = [];
    let spare: number[] = [];
    const out: number[] = [];
    for (const [kind, x] of steps) {
      if (kind === "push") {
        spare.push(x!);
        while (main.length) spare.push(main.shift()!);
        [main, spare] = [spare, main];
      } else out.push(kind === "pop" ? main.shift()! : kind === "top" ? main[0] : main.length);
    }
    return out;
  },
  "infix-to-postfix": (s: string) => {
    const level: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
    const waiting: string[] = [];
    let out = "";
    for (const c of s) {
      if (c === "(") waiting.push(c);
      else if (c === ")") {
        while (waiting[waiting.length - 1] !== "(") out += waiting.pop();
        waiting.pop();
      } else if (level[c]) {
        // An equal operator that is waiting goes first, except for ^.
        const least = c === "^" ? 4 : level[c];
        while (waiting.length && level[waiting[waiting.length - 1]] >= least) out += waiting.pop();
        waiting.push(c);
      } else out += c;
    }
    return out + waiting.reverse().join("");
  },
  "infix-to-prefix": (s: string) => {
    const level: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
    const waiting: string[] = [];
    const done: string[] = [];
    const finish = () => {
      const right = done.pop()!;
      const left = done.pop()!;
      done.push(waiting.pop() + left + right);
    };
    for (const c of s) {
      if (c === "(") waiting.push(c);
      else if (c === ")") {
        while (waiting[waiting.length - 1] !== "(") finish();
        waiting.pop();
      } else if (level[c]) {
        const least = c === "^" ? 4 : level[c];
        while (waiting.length && level[waiting[waiting.length - 1]] >= least) finish();
        waiting.push(c);
      } else done.push(c);
    }
    while (waiting.length) finish();
    return done[0];
  },
  "prefix-to-infix": (s: string) => {
    const done: string[] = [];
    for (const c of [...s].reverse()) done.push(/[a-z]/.test(c) ? c : `(${done.pop()}${c}${done.pop()})`);
    return done[0];
  },
  "prefix-to-postfix": (s: string) => {
    const done: string[] = [];
    for (const c of [...s].reverse()) done.push(/[a-z]/.test(c) ? c : `${done.pop()}${done.pop()}${c}`);
    return done[0];
  },
  "postfix-to-infix": (s: string) => {
    const done: string[] = [];
    for (const c of s) {
      const right = /[a-z]/.test(c) ? "" : done.pop();
      done.push(right ? `(${done.pop()}${c}${right})` : c);
    }
    return done[0];
  },
  "postfix-to-prefix": (s: string) => {
    const done: string[] = [];
    for (const c of s) {
      const right = /[a-z]/.test(c) ? "" : done.pop();
      done.push(right ? `${c}${done.pop()}${right}` : c);
    }
    return done[0];
  },
  "next-greater-in-circle": (nums: number[]) => {
    const out: number[] = nums.map(() => -1);
    const waiting: number[] = [];
    for (let i = 0; i < 2 * nums.length; i++) {
      const n = nums[i % nums.length];
      while (waiting.length && nums[waiting[waiting.length - 1]] < n) out[waiting.pop()!] = n;
      if (i < nums.length) waiting.push(i);
    }
    return out;
  },
  "previous-smaller": (nums: number[]) => {
    const stack: number[] = [];
    return nums.map((n) => {
      while (stack.length && stack[stack.length - 1] >= n) stack.pop();
      const found = stack.length ? stack[stack.length - 1] : -1;
      stack.push(n);
      return found;
    });
  },
  "sum-of-run-minimums": (nums: number[]) => {
    // `ending` is the sum for all runs that end at the current number.
    const stack: { value: number; count: number }[] = [];
    let ending = 0;
    let total = 0;
    for (const value of nums) {
      let count = 1;
      while (stack.length && stack[stack.length - 1].value >= value) {
        const old = stack.pop()!;
        count += old.count;
        ending -= old.value * old.count;
      }
      stack.push({ value, count });
      ending += value * count;
      total += ending;
    }
    return total;
  },
  "sum-of-run-ranges": (nums: number[]) => {
    const sumOfMinimums = (list: number[]) => {
      const stack: { value: number; count: number }[] = [];
      let ending = 0;
      let total = 0;
      for (const value of list) {
        let count = 1;
        while (stack.length && stack[stack.length - 1].value >= value) {
          const old = stack.pop()!;
          count += old.count;
          ending -= old.value * old.count;
        }
        stack.push({ value, count });
        ending += value * count;
        total += ending;
      }
      return total;
    };
    // The largest number of a run is minus the smallest one after all the signs are changed.
    return 0 - sumOfMinimums(nums.map((n) => -n)) - sumOfMinimums(nums);
  },
  "smallest-after-removing-digits": (num: string, k: number) => {
    const kept: string[] = [];
    const length = num.length - k;
    for (const digit of num) {
      while (k && kept.length && kept[kept.length - 1] > digit) {
        kept.pop();
        k--;
      }
      kept.push(digit);
    }
    return kept.slice(0, length).join("").replace(/^0+/, "") || "0";
  },
  "largest-rectangle-of-ones": (grid: number[][]) => {
    const heights = [...grid[0].map(() => 0), 0];
    let best = 0;
    for (const row of grid) {
      row.forEach((cell, x) => (heights[x] = cell ? heights[x] + 1 : 0));
      const stack: number[] = [];
      heights.forEach((height, x) => {
        while (stack.length && heights[stack[stack.length - 1]] >= height) {
          const tall = heights[stack.pop()!];
          best = Math.max(best, tall * (x - 1 - (stack.length ? stack[stack.length - 1] : -1)));
        }
        stack.push(x);
      });
    }
    return best;
  },
  "asteroid-crash": (asteroids: number[]) => {
    const left: number[] = [];
    for (const a of asteroids) {
      let alive = true;
      while (alive && a < 0 && left.length && left[left.length - 1] > 0) {
        const other = left[left.length - 1];
        if (other <= -a) left.pop();
        alive = other < -a;
      }
      if (alive) left.push(a);
    }
    return left;
  },
  "stock-span": (prices: number[]) => {
    const higher: number[] = [];
    return prices.map((price, day) => {
      while (higher.length && prices[higher[higher.length - 1]] <= price) higher.pop();
      const span = day - (higher.length ? higher[higher.length - 1] : -1);
      higher.push(day);
      return span;
    });
  },
  "find-the-celebrity": (knows: number[][]) => {
    let person = 0;
    for (let other = 1; other < knows.length; other++) if (knows[person][other]) person = other;
    const right = knows.every((row, other) => other === person || (row[person] && !knows[person][other]));
    return right ? person : -1;
  },
  "reverse-stack-with-recursion": (stack: number[]) => {
    const putUnder = (x: number) => {
      if (!stack.length) {
        stack.push(x);
        return;
      }
      const top = stack.pop()!;
      putUnder(x);
      stack.push(top);
    };
    const reverse = () => {
      if (!stack.length) return;
      const top = stack.pop()!;
      reverse();
      putUnder(top);
    };
    reverse();
  },
  "sort-stack-with-recursion": (stack: number[]) => {
    const putInOrder = (x: number) => {
      if (!stack.length || stack[stack.length - 1] <= x) {
        stack.push(x);
        return;
      }
      const top = stack.pop()!;
      putInOrder(x);
      stack.push(top);
    };
    const sort = () => {
      if (!stack.length) return;
      const top = stack.pop()!;
      sort();
      putInOrder(top);
    };
    sort();
  },
};
