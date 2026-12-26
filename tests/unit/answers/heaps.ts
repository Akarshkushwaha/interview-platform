import type { Answers } from "./types";

export const answers: Answers = {
  "top-k-frequent": (nums: number[], k: number) => {
    const count = (n: number) => nums.filter((x) => x === n).length;
    return [...new Set(nums)].sort((a, b) => count(b) - count(a)).slice(0, k);
  },
  "kth-largest": (nums: number[], k: number) => nums.sort((a, b) => b - a)[k - 1],
  "closest-points": (points: number[][], k: number) =>
    points.sort((a, b) => a[0] ** 2 + a[1] ** 2 - b[0] ** 2 - b[1] ** 2).slice(0, k),
  "last-robot": (power: number[]) => {
    while (power.length > 1) {
      power.sort((a, b) => b - a);
      const left = power.shift()! - power.shift()!;
      if (left > 0) power.push(left);
    }
    return power[0] ?? 0;
  },
  "running-median": (nums: number[]) =>
    nums.map((_, i) => {
      const seen = nums.slice(0, i + 1).sort((a, b) => a - b);
      return (seen[Math.floor(i / 2)] + seen[Math.ceil(i / 2)]) / 2;
    }),
  "task-cooldown": (jobs: string[], rest: number) => {
    // Each minute, run the allowed type that has the most jobs left.
    const left = new Map<string, number>();
    for (const job of jobs) left.set(job, (left.get(job) ?? 0) + 1);
    const readyAt = new Map<string, number>();
    let minute = 0;
    for (let done = 0; done < jobs.length; minute++) {
      const ready = [...left.keys()].filter((job) => left.get(job)! > 0 && (readyAt.get(job) ?? 0) <= minute);
      if (ready.length === 0) continue;
      const next = ready.reduce((a, b) => (left.get(b)! > left.get(a)! ? b : a));
      left.set(next, left.get(next)! - 1);
      readyAt.set(next, minute + rest + 1);
      done++;
    }
    return minute;
  },
  "min-heap-steps": (steps: (string | number)[][]) => {
    const heap: number[] = [];
    const swap = (i: number, j: number) => ([heap[i], heap[j]] = [heap[j], heap[i]]);
    const out: number[] = [];
    for (const [step, x] of steps) {
      if (step === "add") {
        let i = heap.push(x as number) - 1;
        while (i > 0 && heap[(i - 1) >> 1] > heap[i]) {
          swap(i, (i - 1) >> 1);
          i = (i - 1) >> 1;
        }
      } else if (step === "min") {
        out.push(heap[0]);
      } else if (step === "size") {
        out.push(heap.length);
      } else {
        swap(0, heap.length - 1);
        out.push(heap.pop()!);
        for (let i = 0; ; ) {
          let least = i;
          for (const child of [2 * i + 1, 2 * i + 2]) if (child < heap.length && heap[child] < heap[least]) least = child;
          if (least === i) break;
          swap(i, least);
          i = least;
        }
      }
    }
    return out;
  },
  "is-min-heap": (nums: number[]) => nums.every((n, i) => i === 0 || nums[(i - 1) >> 1] <= n),
  "min-heap-to-max-heap": (heap: number[]) => {
    for (let start = (heap.length >> 1) - 1; start >= 0; start--) {
      for (let i = start; ; ) {
        let largest = i;
        for (const child of [2 * i + 1, 2 * i + 2]) if (child < heap.length && heap[child] > heap[largest]) largest = child;
        if (largest === i) break;
        [heap[i], heap[largest]] = [heap[largest], heap[i]];
        i = largest;
      }
    }
    return heap;
  },
  "kth-smallest-number": (nums: number[], k: number) => nums.sort((a, b) => a - b)[k - 1],
  "merge-many-arrays": (arrays: number[][]) => {
    const merge = (a: number[], b: number[]) => {
      const out: number[] = [];
      let [i, j] = [0, 0];
      while (i < a.length || j < b.length) out.push(j === b.length || a[i] <= b[j] ? a[i++] : b[j++]);
      return out;
    };
    // Merge in pairs, so each number is copied only O(log k) times.
    let left = arrays;
    while (left.length > 1) left = left.flatMap((a, i) => (i % 2 ? [] : [merge(a, left[i + 1] ?? [])]));
    return left[0];
  },
  "replace-with-rank": (nums: number[]) => {
    const rank = new Map([...new Set(nums)].sort((a, b) => a - b).map((n, i) => [n, i + 1]));
    return nums.map((n) => rank.get(n)!);
  },
  "groups-in-a-row": (cards: number[], size: number) => {
    const left = new Map<number, number>();
    for (const card of cards) left.set(card, (left.get(card) ?? 0) + 1);
    // The smallest card left must be the start of a group.
    for (const card of [...left.keys()].sort((a, b) => a - b)) {
      const groups = left.get(card)!;
      if (groups === 0) continue;
      for (let next = card; next < card + size; next++) {
        if ((left.get(next) ?? 0) < groups) return false;
        left.set(next, left.get(next)! - groups);
      }
    }
    return true;
  },
  "small-social-feed": (limit: number, steps: (string | number)[][]) => {
    const posts: { user: number; id: number }[] = [];
    const follows = new Map<number, Set<number>>();
    const feeds: number[][] = [];
    for (const [step, ...rest] of steps) {
      const [user, other] = rest as number[];
      if (!follows.has(user)) follows.set(user, new Set([user]));
      const seen = follows.get(user)!;
      if (step === "post") posts.unshift({ user, id: other });
      else if (step === "follow") seen.add(other);
      else if (step === "unfollow") seen.delete(other);
      else feeds.push(posts.filter((post) => seen.has(post.user)).slice(0, limit).map((post) => post.id));
    }
    return feeds;
  },
  "join-the-ropes": (ropes: number[]) => {
    let cost = 0;
    while (ropes.length > 1) {
      ropes.sort((a, b) => a - b);
      const joined = ropes.shift()! + ropes.shift()!;
      cost += joined;
      ropes.push(joined);
    }
    return cost;
  },
  "kth-largest-as-they-arrive": (k: number, start: number[], arrivals: number[]) => {
    let top = start;
    return arrivals.map((n) => {
      top = [...top, n].sort((a, b) => b - a).slice(0, k);
      return top[k - 1];
    });
  },
  "largest-pair-sums": (a: number[], b: number[], k: number) => {
    a.sort((x, y) => y - x);
    b.sort((x, y) => y - x);
    // place[i] is the next partner in b for a[i].
    const place = a.map(() => 0);
    return Array.from({ length: k }, () => {
      let best = -1;
      for (let i = 0; i < a.length; i++) {
        if (place[i] < b.length && (best < 0 || a[i] + b[place[i]] > a[best] + b[place[best]])) best = i;
      }
      return a[best] + b[place[best]++];
    });
  },
};
