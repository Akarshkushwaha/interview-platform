import type { Answers, TreeNode } from "./types";

export const answers: Answers = {
  "tree-depth": (root: TreeNode | null) => {
    const depth = (node: TreeNode | null): number => (node ? 1 + Math.max(depth(node.left), depth(node.right)) : 0);
    return depth(root);
  },
  "mirror-tree": (root: TreeNode | null) => {
    const mirror = (node: TreeNode | null): TreeNode | null =>
      node && { val: node.val, left: mirror(node.right), right: mirror(node.left) };
    return mirror(root);
  },
  "matching-trees": (a: TreeNode | null, b: TreeNode | null) => {
    const match = (x: TreeNode | null, y: TreeNode | null): boolean =>
      x && y ? x.val === y.val && match(x.left, y.left) && match(x.right, y.right) : x === y;
    return match(a, b);
  },
  "values-by-level": (root: TreeNode | null) => {
    const levels: number[][] = [];
    const visit = (node: TreeNode | null, depth: number) => {
      if (!node) return;
      (levels[depth] ??= []).push(node.val);
      visit(node.left, depth + 1);
      visit(node.right, depth + 1);
    };
    visit(root, 0);
    return levels;
  },
  "valid-search-tree": (root: TreeNode | null) => {
    const valid = (node: TreeNode | null, low: number, high: number): boolean =>
      !node || (low < node.val && node.val < high && valid(node.left, low, node.val) && valid(node.right, node.val, high));
    return valid(root, -Infinity, Infinity);
  },
  "kth-smallest-in-tree": (root: TreeNode | null, k: number) => {
    const inOrder = (node: TreeNode | null): number[] =>
      node ? [...inOrder(node.left), node.val, ...inOrder(node.right)] : [];
    return inOrder(root)[k - 1];
  },
  "shared-ancestor": (root: TreeNode | null, p: number, q: number) => {
    let node = root!;
    while ((p < node.val && q < node.val) || (p > node.val && q > node.val)) node = (p < node.val ? node.left : node.right)!;
    return node.val;
  },
  "tree-diameter": (root: TreeNode | null) => {
    let best = 0;
    const depth = (node: TreeNode | null): number => {
      if (!node) return 0;
      const [left, right] = [depth(node.left), depth(node.right)];
      best = Math.max(best, left + right);
      return 1 + Math.max(left, right);
    };
    depth(root);
    return best;
  },
  "view-from-right": (root: TreeNode | null) => {
    const seen: number[] = [];
    const visit = (node: TreeNode | null, depth: number) => {
      if (!node) return;
      seen[depth] = node.val;
      visit(node.left, depth + 1);
      visit(node.right, depth + 1);
    };
    visit(root, 0);
    return seen;
  },
  "root-to-leaf-sum": (root: TreeNode | null, target: number) => {
    const reaches = (node: TreeNode | null, left: number): boolean => {
      if (!node) return false;
      if (!node.left && !node.right) return node.val === left;
      return reaches(node.left, left - node.val) || reaches(node.right, left - node.val);
    };
    return reaches(root, target);
  },
  "largest-path-sum": (root: TreeNode | null) => {
    let best = -Infinity;
    const down = (node: TreeNode | null): number => {
      if (!node) return 0;
      const [left, right] = [Math.max(0, down(node.left)), Math.max(0, down(node.right))];
      best = Math.max(best, node.val + left + right);
      return node.val + Math.max(left, right);
    };
    down(root);
    return best;
  },
  "preorder-walk": (root: TreeNode | null) => {
    const out: number[] = [];
    const stack = [root];
    while (stack.length) {
      const node = stack.pop();
      if (!node) continue;
      out.push(node.val);
      stack.push(node.right, node.left);
    }
    return out;
  },
  "inorder-walk": (root: TreeNode | null) => {
    const out: number[] = [];
    const stack: TreeNode[] = [];
    let node = root;
    while (node || stack.length) {
      for (; node; node = node.left) stack.push(node);
      const next = stack.pop()!;
      out.push(next.val);
      node = next.right;
    }
    return out;
  },
  "postorder-walk": (root: TreeNode | null) => {
    const out: number[] = [];
    const visit = (node: TreeNode | null) => {
      if (!node) return;
      visit(node.left);
      visit(node.right);
      out.push(node.val);
    };
    visit(root);
    return out;
  },
  "balanced-tree": (root: TreeNode | null) => {
    // The height, or -1 if something below is out of balance.
    const height = (node: TreeNode | null): number => {
      if (!node) return 0;
      const [left, right] = [height(node.left), height(node.right)];
      return left < 0 || right < 0 || Math.abs(left - right) > 1 ? -1 : 1 + Math.max(left, right);
    };
    return height(root) >= 0;
  },
  "zigzag-levels": (root: TreeNode | null) => {
    const out: number[][] = [];
    let level = root ? [root] : [];
    while (level.length) {
      const values = level.map((node) => node.val);
      out.push(out.length % 2 ? values.reverse() : values);
      level = level.flatMap((node) => [node.left, node.right]).filter((node) => node !== null);
    }
    return out;
  },
  "tree-boundary": (root: TreeNode | null) => {
    const isLeaf = (node: TreeNode) => !node.left && !node.right;
    if (!root || isLeaf(root)) return root ? [root.val] : [];
    const left: number[] = [];
    for (let node = root.left; node && !isLeaf(node); node = node.left ?? node.right) left.push(node.val);
    const right: number[] = [];
    for (let node = root.right; node && !isLeaf(node); node = node.right ?? node.left) right.push(node.val);
    const leaves: number[] = [];
    const visit = (node: TreeNode | null) => {
      if (!node) return;
      if (isLeaf(node)) leaves.push(node.val);
      visit(node.left);
      visit(node.right);
    };
    visit(root);
    return [root.val, ...left, ...leaves, ...right.reverse()];
  },
  "tree-columns": (root: TreeNode | null) => {
    const nodes: { row: number; column: number; val: number }[] = [];
    const visit = (node: TreeNode | null, row: number, column: number) => {
      if (!node) return;
      nodes.push({ row, column, val: node.val });
      visit(node.left, row + 1, column - 1);
      visit(node.right, row + 1, column + 1);
    };
    visit(root, 0, 0);
    nodes.sort((a, b) => a.column - b.column || a.row - b.row || a.val - b.val);
    const columns = new Map<number, number[]>();
    for (const { column, val } of nodes) columns.set(column, [...(columns.get(column) ?? []), val]);
    return [...columns.values()];
  },
  "view-from-above": (root: TreeNode | null) => {
    const seen = new Map<number, number>();
    const queue: [TreeNode | null, number][] = [[root, 0]];
    for (const [node, column] of queue) {
      if (!node) continue;
      if (!seen.has(column)) seen.set(column, node.val);
      queue.push([node.left, column - 1], [node.right, column + 1]);
    }
    return [...seen].sort((a, b) => a[0] - b[0]).map(([, val]) => val);
  },
  "view-from-below": (root: TreeNode | null) => {
    const seen = new Map<number, number>();
    const queue: [TreeNode | null, number][] = [[root, 0]];
    for (const [node, column] of queue) {
      if (!node) continue;
      seen.set(column, node.val);
      queue.push([node.left, column - 1], [node.right, column + 1]);
    }
    return [...seen].sort((a, b) => a[0] - b[0]).map(([, val]) => val);
  },
  "symmetric-tree": (root: TreeNode | null) => {
    const mirrored = (a: TreeNode | null, b: TreeNode | null): boolean =>
      a && b ? a.val === b.val && mirrored(a.left, b.right) && mirrored(a.right, b.left) : a === b;
    return !root || mirrored(root.left, root.right);
  },
  "root-to-leaf-paths": (root: TreeNode | null) => {
    const paths = (node: TreeNode | null): number[][] => {
      if (!node) return [];
      if (!node.left && !node.right) return [[node.val]];
      return [...paths(node.left), ...paths(node.right)].map((path) => [node.val, ...path]);
    };
    return paths(root);
  },
  "widest-level": (root: TreeNode | null) => {
    let best = 0;
    let level: [TreeNode, number][] = root ? [[root, 0]] : [];
    while (level.length) {
      const first = level[0][1];
      best = Math.max(best, level[level.length - 1][1] - first + 1);
      const next: [TreeNode, number][] = [];
      // Counting places from the first node keeps the numbers small in a deep tree.
      for (const [node, place] of level) {
        if (node.left) next.push([node.left, 2 * (place - first)]);
        if (node.right) next.push([node.right, 2 * (place - first) + 1]);
      }
      level = next;
    }
    return best;
  },
  "children-add-up": (root: TreeNode | null) => {
    const right = (node: TreeNode | null): boolean =>
      !node ||
      (!node.left && !node.right) ||
      (node.val === (node.left?.val ?? 0) + (node.right?.val ?? 0) && right(node.left) && right(node.right));
    return right(root);
  },
  "nodes-at-distance": (root: TreeNode | null, target: number, k: number) => {
    const near = new Map<number, number[]>();
    const visit = (node: TreeNode | null, parent: TreeNode | null) => {
      if (!node) return;
      near.set(node.val, [parent, node.left, node.right].filter((n) => n !== null).map((n) => n.val));
      visit(node.left, node);
      visit(node.right, node);
    };
    visit(root, null);
    const seen = new Set([target]);
    let ring = [target];
    for (let step = 0; step < k; step++) {
      ring = ring.flatMap((val) => near.get(val)!).filter((val) => !seen.has(val));
      ring.forEach((val) => seen.add(val));
    }
    return ring;
  },
  "burn-the-tree": (root: TreeNode | null, start: number) => {
    let minutes = 0;
    // depth is the height of the node's part, and fire is the distance from the node to the start (-1 if it is not below).
    const visit = (node: TreeNode | null): { depth: number; fire: number } => {
      if (!node) return { depth: 0, fire: -1 };
      const [left, right] = [visit(node.left), visit(node.right)];
      const depth = 1 + Math.max(left.depth, right.depth);
      let fire = -1;
      if (node.val === start) {
        fire = 0;
        minutes = Math.max(minutes, depth - 1);
      } else if (left.fire >= 0 || right.fire >= 0) {
        const other = left.fire >= 0 ? right : left;
        fire = 1 + Math.max(left.fire, right.fire);
        minutes = Math.max(minutes, fire + other.depth);
      }
      return { depth, fire };
    };
    visit(root);
    return minutes;
  },
  "count-complete-tree": (root: TreeNode | null) => {
    const count = (node: TreeNode | null): number => {
      let [left, right] = [0, 0];
      for (let n = node; n; n = n.left) left++;
      for (let n = node; n; n = n.right) right++;
      return left === right ? 2 ** left - 1 : 1 + count(node!.left) + count(node!.right);
    };
    return count(root);
  },
  "tree-from-preorder-inorder": (preorder: number[], inorder: number[]) => {
    const place = new Map(inorder.map((val, i) => [val, i]));
    let next = 0;
    const build = (from: number, to: number): TreeNode | null => {
      if (from > to) return null;
      const val = preorder[next++];
      const left = build(from, place.get(val)! - 1);
      return { val, left, right: build(place.get(val)! + 1, to) };
    };
    return build(0, inorder.length - 1);
  },
  "tree-from-inorder-postorder": (inorder: number[], postorder: number[]) => {
    const place = new Map(inorder.map((val, i) => [val, i]));
    let next = postorder.length - 1;
    const build = (from: number, to: number): TreeNode | null => {
      if (from > to) return null;
      const val = postorder[next--];
      const right = build(place.get(val)! + 1, to);
      return { val, left: build(from, place.get(val)! - 1), right };
    };
    return build(0, inorder.length - 1);
  },
  "flatten-tree": (root: TreeNode | null) => {
    for (let node = root; node; node = node.right) {
      if (!node.left) continue;
      let last = node.left;
      while (last.right) last = last.right;
      last.right = node.right;
      node.right = node.left;
      node.left = null;
    }
    return root;
  },
  "find-in-search-tree": (root: TreeNode | null, value: number) => {
    let node = root;
    while (node && node.val !== value) node = value < node.val ? node.left : node.right;
    return node;
  },
  "smallest-in-search-tree": (root: TreeNode | null) => {
    let node = root!;
    while (node.left) node = node.left;
    return node.val;
  },
  "search-tree-ceiling": (root: TreeNode | null, x: number) => {
    let best = -1;
    for (let node = root; node; node = node.val >= x ? node.left : node.right) if (node.val >= x) best = node.val;
    return best;
  },
  "search-tree-floor": (root: TreeNode | null, x: number) => {
    let best = -1;
    for (let node = root; node; node = node.val <= x ? node.right : node.left) if (node.val <= x) best = node.val;
    return best;
  },
  "insert-into-search-tree": (root: TreeNode | null, value: number) => {
    const insert = (node: TreeNode | null): TreeNode => {
      if (!node) return { val: value, left: null, right: null };
      if (value < node.val) node.left = insert(node.left);
      else node.right = insert(node.right);
      return node;
    };
    return insert(root);
  },
  "delete-from-search-tree": (root: TreeNode | null, value: number) => {
    const remove = (node: TreeNode | null, val: number): TreeNode | null => {
      if (!node) return null;
      if (val < node.val) node.left = remove(node.left, val);
      else if (val > node.val) node.right = remove(node.right, val);
      else if (!node.left || !node.right) return node.left ?? node.right;
      else {
        let smallest = node.right;
        while (smallest.left) smallest = smallest.left;
        node.val = smallest.val;
        node.right = remove(node.right, smallest.val);
      }
      return node;
    };
    return remove(root, value);
  },
  "search-tree-from-preorder": (preorder: number[]) => {
    let next = 0;
    const build = (limit: number): TreeNode | null => {
      if (next === preorder.length || preorder[next] > limit) return null;
      const val = preorder[next++];
      const left = build(val);
      return { val, left, right: build(limit) };
    };
    return build(Infinity);
  },
  "search-tree-iterator": (root: TreeNode | null, steps: string[]) => {
    const stack: TreeNode[] = [];
    const goLeft = (node: TreeNode | null) => {
      for (let n = node; n; n = n.left) stack.push(n);
    };
    goLeft(root);
    return steps.map((step) => {
      if (step === "more") return stack.length > 0;
      const node = stack.pop()!;
      goLeft(node.right);
      return node.val;
    });
  },
  "pair-in-search-tree": (root: TreeNode | null, target: number) => {
    const seen = new Set<number>();
    const visit = (node: TreeNode | null): boolean => {
      if (!node) return false;
      if (seen.has(target - node.val)) return true;
      seen.add(node.val);
      return visit(node.left) || visit(node.right);
    };
    return visit(root);
  },
  "repair-search-tree": (root: TreeNode | null) => {
    const drops: [TreeNode, TreeNode][] = [];
    let last: TreeNode | null = null;
    const visit = (node: TreeNode | null) => {
      if (!node) return;
      visit(node.left);
      if (last && last.val > node.val) drops.push([last, node]);
      last = node;
      visit(node.right);
    };
    visit(root);
    const [first, second] = [drops[0][0], drops[drops.length - 1][1]];
    [first.val, second.val] = [second.val, first.val];
    return root;
  },
  "largest-search-tree-inside": (root: TreeNode | null) => {
    let best = 0;
    // The size and value range of a search tree, or null if this part is not one.
    const visit = (node: TreeNode | null): { size: number; low: number; high: number } | null => {
      if (!node) return { size: 0, low: Infinity, high: -Infinity };
      const [left, right] = [visit(node.left), visit(node.right)];
      if (!left || !right || left.high >= node.val || right.low <= node.val) return null;
      const size = left.size + right.size + 1;
      best = Math.max(best, size);
      return { size, low: Math.min(left.low, node.val), high: Math.max(right.high, node.val) };
    };
    visit(root);
    return best;
  },
  "shared-ancestor-any-tree": (root: TreeNode | null, a: number, b: number) => {
    const find = (node: TreeNode | null): TreeNode | null => {
      if (!node || node.val === a || node.val === b) return node;
      const [left, right] = [find(node.left), find(node.right)];
      return left && right ? node : (left ?? right);
    };
    return find(root)?.val;
  },
};
