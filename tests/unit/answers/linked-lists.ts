import type { Answers, ListNode } from "./types";

export const answers: Answers = {
  "lru-cache": (capacity: number, steps: [string, number, number?][]) => {
    const cache = new Map<number, number>();
    const out: number[] = [];
    for (const [kind, key, value] of steps) {
      const found = cache.get(key);
      cache.delete(key);
      if (kind === "put") cache.set(key, value!);
      else out.push(found ?? -1);
      if (kind === "get" && found !== undefined) cache.set(key, found);
      if (cache.size > capacity) cache.delete(cache.keys().next().value!);
    }
    return out;
  },
  "flip-linked-list": (head: ListNode | null) => {
    let flipped: ListNode | null = null;
    for (let node = head; node; node = node.next) flipped = { val: node.val, next: flipped };
    return flipped;
  },
  "middle-node": (head: ListNode | null) => {
    let [slow, fast] = [head, head];
    while (fast?.next) [slow, fast] = [slow!.next, fast.next.next];
    return slow;
  },
  "join-sorted-chains": (a: ListNode | null, b: ListNode | null) => {
    const start: ListNode = { val: 0, next: null };
    let tail = start;
    while (a && b) {
      if (a.val <= b.val) [tail.next, a] = [a, a.next];
      else [tail.next, b] = [b, b.next];
      tail = tail.next!;
    }
    tail.next = a ?? b;
    return start.next;
  },
  "remove-from-end": (head: ListNode | null, n: number) => {
    const start: ListNode = { val: 0, next: head };
    let ahead: ListNode | null = head;
    let before = start;
    for (let i = 0; i < n; i++) ahead = ahead!.next;
    for (; ahead; ahead = ahead.next) before = before.next!;
    before.next = before.next!.next;
    return start.next;
  },
  "palindrome-list": (head: ListNode | null) => {
    const values: number[] = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    return values.every((v, i) => v === values[values.length - 1 - i]);
  },
  "add-backward-numbers": (a: ListNode | null, b: ListNode | null) => {
    const start: ListNode = { val: 0, next: null };
    let tail = start;
    let carry = 0;
    while (a || b || carry) {
      const sum: number = (a?.val ?? 0) + (b?.val ?? 0) + carry;
      tail = tail.next = { val: sum % 10, next: null };
      carry = Math.floor(sum / 10);
      a = a?.next ?? null;
      b = b?.next ?? null;
    }
    return start.next;
  },
  "weave-list-ends": (head: ListNode | null) => {
    const nodes: ListNode[] = [];
    for (let node = head; node; node = node.next) nodes.push(node);
    const order: ListNode[] = [];
    while (nodes.length) {
      order.push(nodes.shift()!);
      if (nodes.length) order.push(nodes.pop()!);
    }
    order.forEach((node, i) => (node.next = order[i + 1] ?? null));
    return order[0];
  },
  "merge-many-chains": (lists: (ListNode | null)[]) => {
    const values: number[] = [];
    for (const head of lists) for (let node = head; node; node = node.next) values.push(node.val);
    values.sort((x, y) => x - y);
    return values.reduceRight<ListNode | null>((next, val) => ({ val, next }), null);
  },
};
