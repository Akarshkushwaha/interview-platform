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
};
