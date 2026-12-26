import type { Answers } from "./types";

export const answers: Answers = {
  "peel-outer-brackets": (s: string) => {
    let depth = 0;
    let out = "";
    for (const c of s) {
      if (c === ")") depth--;
      if (depth > 0) out += c;
      if (c === "(") depth++;
    }
    return out;
  },
  "reverse-word-order": (s: string) => s.trim().split(/ +/).reverse().join(" "),
  "largest-odd-piece": (num: string) => num.replace(/[02468]+$/, ""),
  "longest-shared-beginning": (words: string[]) => {
    let start = words[0];
    for (const word of words) while (!word.startsWith(start)) start = start.slice(0, -1);
    return start;
  },
  "letter-swap-match": (s: string, t: string) => {
    const there = new Map<string, string>();
    const back = new Map<string, string>();
    for (let i = 0; i < s.length; i++) {
      if ((there.get(s[i]) ?? t[i]) !== t[i] || (back.get(t[i]) ?? s[i]) !== s[i]) return false;
      there.set(s[i], t[i]);
      back.set(t[i], s[i]);
    }
    return true;
  },
  "string-rotation": (s: string, goal: string) => s.length === goal.length && (s + s).includes(goal),
  "letters-by-frequency": (s: string) => {
    const count = new Map<string, number>();
    for (const c of s) count.set(c, (count.get(c) ?? 0) + 1);
    return [...count]
      .sort(([a, m], [b, n]) => n - m || (a < b ? -1 : 1))
      .map(([c, n]) => c.repeat(n))
      .join("");
  },
  "bracket-depth": (s: string) => {
    let open = 0;
    let most = 0;
    for (const c of s) {
      if (c === "(") most = Math.max(most, ++open);
      if (c === ")") open--;
    }
    return most;
  },
  "read-roman-number": (s: string) => {
    const value: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) total += value[s[i]] < (value[s[i + 1]] ?? 0) ? -value[s[i]] : value[s[i]];
    return total;
  },
  "text-to-integer": (s: string) => {
    let i = 0;
    while (s[i] === " ") i++;
    const negative = s[i] === "-";
    if (s[i] === "-" || s[i] === "+") i++;
    let n = 0;
    for (; s[i] >= "0" && s[i] <= "9"; i++) n = Math.min(n * 10 + (s.charCodeAt(i) - 48), 2 ** 31);
    return negative ? 0 - n : Math.min(n, 2 ** 31 - 1);
  },
  "pieces-with-k-letters": (s: string, k: number) => {
    // Pieces with at most `limit` different letters.
    const atMost = (limit: number) => {
      const count = new Map<string, number>();
      let total = 0;
      let left = 0;
      for (let right = 0; right < s.length; right++) {
        count.set(s[right], (count.get(s[right]) ?? 0) + 1);
        while (count.size > limit) {
          const n = count.get(s[left])! - 1;
          if (n) count.set(s[left], n);
          else count.delete(s[left]);
          left++;
        }
        total += right - left + 1;
      }
      return total;
    };
    return atMost(k) - atMost(k - 1);
  },
  "longest-mirror-piece": (s: string) => {
    let best = "";
    for (let middle = 0; middle < s.length; middle++) {
      for (const width of [0, 1]) {
        let left = middle;
        let right = middle + width;
        while (left >= 0 && right < s.length && s[left] === s[right]) {
          left--;
          right++;
        }
        // Middles go from left to right, so the first of equal length also starts first.
        if (right - left - 1 > best.length) best = s.slice(left + 1, right);
      }
    }
    return best;
  },
  "total-piece-beauty": (s: string) => {
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const count: Record<string, number> = {};
      for (let j = i; j < s.length; j++) {
        count[s[j]] = (count[s[j]] ?? 0) + 1;
        const all = Object.values(count);
        total += Math.max(...all) - Math.min(...all);
      }
    }
    return total;
  },
  "fewest-brackets-to-add": (s: string) => {
    let open = 0;
    let added = 0;
    for (const c of s) {
      if (c === "(") open++;
      else if (open) open--;
      else added++;
    }
    return added + open;
  },
  "read-digits-aloud": (n: number) => {
    let text = "1";
    for (let i = 1; i < n; i++) text = text.replace(/(\d)\1*/g, (group) => group.length + group[0]);
    return text;
  },
  "find-every-match": (text: string, word: string) => {
    // KMP: back[i] is the length of the longest start of `word` that also ends at i.
    const back = [0];
    for (let i = 1, k = 0; i < word.length; i++) {
      while (k && word[i] !== word[k]) k = back[k - 1];
      if (word[i] === word[k]) k++;
      back.push(k);
    }
    const found: number[] = [];
    for (let i = 0, k = 0; i < text.length; i++) {
      while (k && text[i] !== word[k]) k = back[k - 1];
      if (text[i] === word[k]) k++;
      if (k === word.length) {
        found.push(i - k + 1);
        k = back[k - 1];
      }
    }
    return found;
  },
  "start-equals-end": (s: string) => {
    const back = [0];
    for (let i = 1, k = 0; i < s.length; i++) {
      while (k && s[i] !== s[k]) k = back[k - 1];
      if (s[i] === s[k]) k++;
      back.push(k);
    }
    return s.slice(0, back[s.length - 1]);
  },
  "palindrome-by-adding-in-front": (s: string) => {
    // The longest start of `s` that also ends the reversed `s` is its longest palindrome at the front.
    const reversed = [...s].reverse().join("");
    const both = `${s}#${reversed}`;
    const back = [0];
    for (let i = 1, k = 0; i < both.length; i++) {
      while (k && both[i] !== both[k]) k = back[k - 1];
      if (both[i] === both[k]) k++;
      back.push(k);
    }
    return reversed.slice(0, s.length - back[both.length - 1]) + s;
  },
  "prefix-tree": (steps: [string, string][]) => {
    interface Node {
      next: Map<string, Node>;
      word: boolean;
    }
    const root: Node = { next: new Map(), word: false };
    const out: boolean[] = [];
    for (const [kind, word] of steps) {
      let node: Node | undefined = root;
      for (const c of word) {
        if (kind === "insert" && !node.next.has(c)) node.next.set(c, { next: new Map(), word: false });
        node = node.next.get(c);
        if (!node) break;
      }
      if (kind === "insert") node!.word = true;
      else out.push(kind === "search" ? !!node?.word : !!node);
    }
    return out;
  },
  "counting-prefix-tree": (steps: [string, string][]) => {
    interface Node {
      next: Map<string, Node>;
      through: number;
      ends: number;
    }
    const root: Node = { next: new Map(), through: 0, ends: 0 };
    const out: number[] = [];
    for (const [kind, word] of steps) {
      const change = kind === "insert" ? 1 : kind === "erase" ? -1 : 0;
      let node: Node | undefined = root;
      for (const c of word) {
        if (change === 1 && !node.next.has(c)) node.next.set(c, { next: new Map(), through: 0, ends: 0 });
        node = node.next.get(c);
        if (!node) break;
        node.through += change;
      }
      if (change) node!.ends += change;
      else out.push((kind === "countWordsEqualTo" ? node?.ends : node?.through) ?? 0);
    }
    return out;
  },
  "word-built-by-letters": (words: string[]) => {
    const complete = new Set([""]);
    let best = "";
    // Alphabetical order puts every start of a word before the word, and the first of a tie first.
    for (const word of [...words].sort()) {
      if (!complete.has(word.slice(0, -1))) continue;
      complete.add(word);
      if (word.length > best.length) best = word;
    }
    return best;
  },
  "count-different-pieces": (s: string) => {
    // Each new node of a prefix tree of all endings is one new piece.
    type Node = Map<string, Node>;
    const root: Node = new Map();
    let count = 0;
    for (let i = 0; i < s.length; i++) {
      let node = root;
      for (let j = i; j < s.length; j++) {
        if (!node.has(s[j])) {
          node.set(s[j], new Map());
          count++;
        }
        node = node.get(s[j])!;
      }
    }
    return count;
  },
  "largest-xor-pair": (nums: number[]) => {
    // Decide the answer bit by bit, from the highest.
    let best = 0;
    for (let bit = 29; bit >= 0; bit--) {
      const goal = best | (1 << bit);
      const starts = new Set(nums.map((n) => (n >> bit) << bit));
      if ([...starts].some((n) => starts.has(n ^ goal))) best = goal;
    }
    return best;
  },
};
