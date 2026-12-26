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
  "count-list-nodes": (head: ListNode | null) => {
    let count = 0;
    for (let node = head; node; node = node.next) count++;
    return count;
  },
  "search-linked-list": (head: ListNode | null, target: number) => {
    let position = 0;
    for (let node = head; node; node = node.next, position++) if (node.val === target) return position;
    return -1;
  },
  "insert-list-node": (head: ListNode | null, value: number, position: number) => {
    const start: ListNode = { val: 0, next: head };
    let before = start;
    for (let i = 0; i < position; i++) before = before.next!;
    before.next = { val: value, next: before.next };
    return start.next;
  },
  "delete-list-node": (head: ListNode | null, position: number) => {
    const start: ListNode = { val: 0, next: head };
    let before: ListNode | null = start;
    for (let i = 0; i < position && before; i++) before = before.next;
    if (before?.next) before.next = before.next.next;
    return start.next;
  },
  "remove-list-value": (head: ListNode | null, target: number) => {
    const start: ListNode = { val: 0, next: head };
    let node = start;
    while (node.next) {
      if (node.next.val === target) node.next = node.next.next;
      else node = node.next;
    }
    return start.next;
  },
  "remove-list-repeats": (head: ListNode | null) => {
    let node = head;
    while (node?.next) {
      if (node.next.val === node.val) node.next = node.next.next;
      else node = node.next;
    }
    return head;
  },
  "sorted-list-pairs": (head: ListNode | null, target: number) => {
    const values: number[] = [];
    for (let node = head; node; node = node.next) values.push(node.val);
    const pairs: number[][] = [];
    let [low, high] = [0, values.length - 1];
    while (low < high) {
      const sum = values[low] + values[high];
      if (sum === target) pairs.push([values[low], values[high]]);
      if (sum <= target) low++;
      else high--;
    }
    return pairs;
  },
  "odd-places-first": (head: ListNode | null) => {
    if (!head) return null;
    const firstEven = head.next;
    let [odd, even] = [head, firstEven];
    while (even?.next) {
      odd.next = even.next;
      odd = odd.next;
      even.next = odd.next;
      even = even.next;
    }
    odd.next = firstEven;
    return head;
  },
  "delete-middle-node": (head: ListNode | null) => {
    const start: ListNode = { val: 0, next: head };
    let before = start;
    let fast = head;
    while (fast?.next) {
      before = before.next!;
      fast = fast.next.next;
    }
    before.next = before.next!.next;
    return start.next;
  },
  "sort-linked-list": (head: ListNode | null) => {
    const sort = (list: ListNode | null): ListNode | null => {
      if (!list?.next) return list;
      let [slow, fast] = [list, list.next as ListNode | null];
      while (fast?.next) [slow, fast] = [slow.next!, fast.next.next];
      const second = slow.next;
      slow.next = null;
      let [a, b] = [sort(list), sort(second)];
      const start: ListNode = { val: 0, next: null };
      let tail = start;
      while (a && b) {
        if (a.val <= b.val) [tail.next, a] = [a, a.next];
        else [tail.next, b] = [b, b.next];
        tail = tail.next!;
      }
      tail.next = a ?? b;
      return start.next;
    };
    return sort(head);
  },
  "sort-list-of-tickets": (head: ListNode | null) => {
    const starts: ListNode[] = [0, 1, 2].map((val) => ({ val, next: null }));
    const tails = [...starts];
    for (let node = head; node; node = node.next) {
      tails[node.val].next = node;
      tails[node.val] = node;
    }
    tails[2].next = null;
    tails[1].next = starts[2].next;
    tails[0].next = starts[1].next;
    return starts[0].next;
  },
  "add-one-to-list": (head: ListNode | null) => {
    // Everything after the last digit below 9 turns to 0, and that digit goes up by one.
    const start: ListNode = { val: 0, next: head };
    let last = start;
    for (let node = head; node; node = node.next) if (node.val < 9) last = node;
    last.val++;
    for (let node = last.next; node; node = node.next) node.val = 0;
    return start.val ? start : head;
  },
  "flip-list-in-groups": (head: ListNode | null, k: number) => {
    const start: ListNode = { val: 0, next: head };
    let before = start;
    for (;;) {
      let end: ListNode | null = before;
      for (let i = 0; i < k && end; i++) end = end.next;
      if (!end) return start.next;
      const first = before.next!;
      const after = end.next;
      let flipped = after;
      for (let node: ListNode | null = first; node !== after; ) {
        const next: ListNode | null = node!.next;
        node!.next = flipped;
        flipped = node;
        node = next;
      }
      before.next = flipped;
      before = first;
    }
  },
  "rotate-linked-list": (head: ListNode | null, k: number) => {
    if (!head) return null;
    let [last, length] = [head, 1];
    for (; last.next; last = last.next) length++;
    last.next = head;
    for (let i = 0; i < length - (k % length); i++) last = last.next!;
    const first = last.next;
    last.next = null;
    return first;
  },
  "loop-start": (links: number[]) => {
    let [slow, fast] = [0, 0];
    do {
      if (links[fast] === -1 || links[links[fast]] === -1) return -1;
      slow = links[slow];
      fast = links[links[fast]];
    } while (slow !== fast);
    for (slow = 0; slow !== fast; slow = links[slow]) fast = links[fast];
    return slow;
  },
  "loop-length": (links: number[]) => {
    let [slow, fast] = [0, 0];
    do {
      if (links[fast] === -1 || links[links[fast]] === -1) return 0;
      slow = links[slow];
      fast = links[links[fast]];
    } while (slow !== fast);
    let count = 1;
    for (let node = links[slow]; node !== slow; node = links[node]) count++;
    return count;
  },
};
