import { questionsOn } from "../question";

// A candidate sees one question at a time, so each one explains how its trees are written.
const LEVELS = "Trees are written level by level, from left to right, with `null` where a child is missing.";

export const TREES = questionsOn("Trees", [
  {
    id: "tree-depth",
    title: "How Deep Is the Tree?",
    difficulty: "Easy",
    minutes: 10,
    description:
      "`root` is the top node of a binary tree. Return the depth of the tree, which is the number of nodes on the longest path from the root down to a leaf. A leaf is a node with no children. The depth of an empty tree is `0`.\n\nTrees are written level by level, from top to bottom and left to right, with `null` where a child is missing. Only nodes that exist list their children, and `null`s at the end are left out. So `[1,2,3,null,4]` is a root 1 with children 2 and 3, and node 2 has only a right child, 4. An empty tree is `[]`.",
    examples: [
      { input: "root = [6,2,9,null,4,7,null,5]", output: "4", explanation: "The longest path is 6, 2, 4, 5." },
      { input: "root = [8]", output: "1" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000"],
    name: "treeDepth",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["number", "int"],
    tests: [
      { args: [[6, 2, 9, null, 4, 7, null, 5]], expected: 4 },
      { args: [[8]], expected: 1 },
      { args: [[]], expected: 0 },
      { args: [[1, null, 2, null, 3]], expected: 3 },
      { args: [[5, 3, 8, 1, 4, 7, 9]], expected: 3 },
    ],
  },
  {
    id: "mirror-tree",
    title: "Mirror a Tree",
    difficulty: "Easy",
    minutes: 10,
    description:
      "`root` is the top node of a binary tree. Turn the tree into its mirror image by swapping the left and right child of every node.\n\nReturn the root of the mirrored tree. If the tree is empty, return an empty tree (`null`).\n\n" + LEVELS,
    examples: [
      { input: "root = [5,3,8,1,null,7,9]", output: "[5,8,3,9,7,null,1]" },
      { input: "root = [2,6]", output: "[2,null,6]", explanation: "The left child 6 becomes the right child." },
    ],
    constraints: ["0 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000"],
    name: "mirrorTree",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["TreeNode | null", "TreeNode"],
    tests: [
      { args: [[5, 3, 8, 1, null, 7, 9]], expected: [5, 8, 3, 9, 7, null, 1] },
      { args: [[2, 6]], expected: [2, null, 6] },
      { args: [[]], expected: [] },
      { args: [[1]], expected: [1] },
      { args: [[1, 2, null, 3]], expected: [1, null, 2, null, 3] },
    ],
  },
  {
    id: "matching-trees",
    title: "Do the Trees Match?",
    difficulty: "Easy",
    minutes: 10,
    description:
      "`a` and `b` are the top nodes of two binary trees. Return `true` if the trees have the same shape and the same value in every position. Otherwise return `false`. Two empty trees match.\n\n" + LEVELS,
    examples: [
      { input: "a = [6,4,9,null,5], b = [6,4,9,null,5]", output: "true" },
      { input: "a = [2,5], b = [2,null,5]", output: "false", explanation: "5 is a left child in one tree and a right child in the other." },
    ],
    constraints: ["0 ≤ number of nodes in each tree ≤ 1000", "-1000 ≤ node value ≤ 1000"],
    name: "treesMatch",
    params: [["a", "TreeNode | null", "TreeNode"], ["b", "TreeNode | null", "TreeNode"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [[6, 4, 9, null, 5], [6, 4, 9, null, 5]], expected: true },
      { args: [[2, 5], [2, null, 5]], expected: false },
      { args: [[], []], expected: true },
      { args: [[3], []], expected: false },
      { args: [[1, 2, 3], [1, 3, 2]], expected: false },
    ],
  },
  {
    id: "values-by-level",
    title: "Values by Level",
    difficulty: "Medium",
    minutes: 20,
    description:
      "`root` is the top node of a binary tree. Return a list with one inner list for each level of the tree. Start with the root's level and go down. Inside each level, list the node values from left to right.\n\nDo not add anything for missing children. If the tree is empty, return `[]`.\n\n" + LEVELS,
    examples: [
      { input: "root = [7,3,10,null,5,8]", output: "[[7],[3,10],[5,8]]" },
      { input: "root = [1,2,null,3]", output: "[[1],[2],[3]]" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000"],
    name: "valuesByLevel",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["number[][]", "List<List<Integer>>"],
    tests: [
      { args: [[7, 3, 10, null, 5, 8]], expected: [[7], [3, 10], [5, 8]] },
      { args: [[1, 2, null, 3]], expected: [[1], [2], [3]] },
      { args: [[]], expected: [] },
      { args: [[4]], expected: [[4]] },
      { args: [[9, -4, 6, 1, 2, null, 8]], expected: [[9], [-4, 6], [1, 2, 8]] },
    ],
  },
  {
    id: "valid-search-tree",
    title: "Is It a Search Tree?",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A binary tree is a search tree when this is true for every node: all values anywhere in its left side are smaller than the node's value, and all values anywhere in its right side are larger. Equal values are not allowed.\n\n`root` is the top node of a binary tree. Return `true` if it is a search tree and `false` if it is not. A tree with one node is a search tree.\n\n" + LEVELS,
    examples: [
      { input: "root = [10,6,15,4,8,12]", output: "true" },
      {
        input: "root = [9,4,14,2,11]",
        output: "false",
        explanation: "11 is larger than its parent 4, but it is in the left side of 9, where every value must be smaller than 9.",
      },
    ],
    constraints: ["1 ≤ number of nodes ≤ 4000", "-10⁹ ≤ node value ≤ 10⁹"],
    name: "isSearchTree",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [[10, 6, 15, 4, 8, 12]], expected: true },
      { args: [[9, 4, 14, 2, 11]], expected: false },
      { args: [[3]], expected: true },
      { args: [[5, 5]], expected: false },
      { args: [[20, 10, 30, null, null, 15, 40]], expected: false },
    ],
  },
  {
    id: "kth-smallest-in-tree",
    title: "K-th Smallest in a Search Tree",
    difficulty: "Medium",
    minutes: 20,
    description:
      "In a binary search tree, all values in a node's left side are smaller than the node's value, and all values in its right side are larger.\n\n`root` is the top node of a binary search tree. Return the `k`-th smallest value in the tree. `k = 1` means the smallest value.\n\n" + LEVELS,
    examples: [
      { input: "root = [12,5,18,3,9,15], k = 4", output: "12", explanation: "In order, the values are 3, 5, 9, 12, 15, 18. The fourth is 12." },
      { input: "root = [4,1,null,null,3], k = 2", output: "3" },
    ],
    constraints: ["1 ≤ number of nodes ≤ 4000", "1 ≤ k ≤ number of nodes", "All values are different."],
    name: "kthSmallest",
    params: [["root", "TreeNode | null", "TreeNode"], ["k", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[12, 5, 18, 3, 9, 15], 4], expected: 12 },
      { args: [[4, 1, null, null, 3], 2], expected: 3 },
      { args: [[7], 1], expected: 7 },
      { args: [[2, null, 6, null, 10], 3], expected: 10 },
      { args: [[12, 5, 18, 3, 9, 15], 1], expected: 3 },
    ],
  },
  {
    id: "shared-ancestor",
    title: "Lowest Shared Ancestor",
    difficulty: "Medium",
    minutes: 20,
    description:
      "In a binary search tree, all values in a node's left side are smaller than the node's value, and all values in its right side are larger.\n\nThe ancestors of a node are the node itself, its parent, its parent's parent, and so on up to the root. `root` is the top node of a binary search tree, and `p` and `q` are two different values in it.\n\nFind the lowest node in the tree (the one furthest from the root) that is an ancestor of both the node with value `p` and the node with value `q`. Return the value of that node.\n\n" + LEVELS,
    examples: [
      { input: "root = [20,8,30,4,12,25,40], p = 4, q = 12", output: "8", explanation: "20 is also above both nodes, but 8 is lower." },
      { input: "root = [20,8,30,4,12,25,40], p = 30, q = 25", output: "30", explanation: "30 is the parent of 25, and it counts as its own ancestor." },
    ],
    constraints: ["2 ≤ number of nodes ≤ 4000", "All values are different.", "p and q are both in the tree, and p ≠ q."],
    name: "sharedAncestor",
    params: [["root", "TreeNode | null", "TreeNode"], ["p", "number", "int"], ["q", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[20, 8, 30, 4, 12, 25, 40], 4, 12], expected: 8 },
      { args: [[20, 8, 30, 4, 12, 25, 40], 30, 25], expected: 30 },
      { args: [[20, 8, 30, 4, 12, 25, 40], 25, 12], expected: 20 },
      { args: [[1, null, 2, null, 3], 3, 2], expected: 2 },
      { args: [[15, 7, 22, 3, 11, null, null, null, null, 9, 13], 13, 3], expected: 7 },
    ],
  },
  {
    id: "tree-diameter",
    title: "Longest Path Between Two Nodes",
    difficulty: "Medium",
    minutes: 25,
    description:
      "In a binary tree, an edge is the link between a parent and its child. The length of a path between two nodes is the number of edges on it. A path cannot use the same node twice.\n\n`root` is the top node of a binary tree. Return the length of the longest path between any two nodes. The path does not have to go through the root. If the tree has only one node, return `0`.\n\n" + LEVELS,
    examples: [
      { input: "root = [8,4,9,2,6,null,null,1]", output: "4", explanation: "The path 1, 2, 4, 8, 9 has 4 edges." },
      {
        input: "root = [1,2,null,3,4,5,null,null,6,7]",
        output: "5",
        explanation: "The path 7, 5, 3, 2, 4, 6 has 5 edges. It does not go through the root.",
      },
    ],
    constraints: ["1 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000"],
    name: "longestPath",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["number", "int"],
    tests: [
      { args: [[8, 4, 9, 2, 6, null, null, 1]], expected: 4 },
      { args: [[1, 2, null, 3, 4, 5, null, null, 6, 7]], expected: 5 },
      { args: [[3]], expected: 0 },
      { args: [[1, 2]], expected: 1 },
      { args: [[1, null, 2, null, 3, null, 4]], expected: 3 },
    ],
  },
  {
    id: "view-from-right",
    title: "View From the Right",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Imagine standing to the right of a binary tree and looking at it from the side. On each level you can see only one node, the one furthest to the right.\n\n`root` is the top node of the tree. Return the values of the nodes you can see, from the top level to the bottom level. If the tree is empty, return `[]`.\n\n" + LEVELS,
    examples: [
      {
        input: "root = [6,2,9,1,4,null,null,null,3]",
        output: "[6,9,4,3]",
        explanation: "9 has no children, so nothing hides 4 on the third level or 3 on the fourth.",
      },
      { input: "root = [5,8]", output: "[5,8]", explanation: "8 is a left child, but it is the only node on its level." },
    ],
    constraints: ["0 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000"],
    name: "viewFromRight",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["number[]", "List<Integer>"],
    tests: [
      { args: [[6, 2, 9, 1, 4, null, null, null, 3]], expected: [6, 9, 4, 3] },
      { args: [[5, 8]], expected: [5, 8] },
      { args: [[]], expected: [] },
      { args: [[7]], expected: [7] },
      { args: [[1, 2, 3, 4, null, null, 5]], expected: [1, 3, 5] },
    ],
  },
  {
    id: "root-to-leaf-sum",
    title: "Root to Leaf Sum",
    difficulty: "Easy",
    minutes: 15,
    description:
      "`root` is the top node of a binary tree. Return `true` if there is a path from the root down to a leaf whose values add up to exactly `target`. Otherwise return `false`.\n\nThe path must start at the root and end at a leaf. A leaf is a node with no children. If the tree has one node, that node is both the root and a leaf. An empty tree has no paths, so return `false`.\n\n" + LEVELS,
    examples: [
      { input: "root = [8,3,10,1,6,null,2], target = 20", output: "true", explanation: "8 + 10 + 2 = 20, and 2 is a leaf." },
      { input: "root = [5,4], target = 5", output: "false", explanation: "The root alone adds up to 5, but it has a child, so it is not a leaf." },
    ],
    constraints: ["0 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000", "-10⁶ ≤ target ≤ 10⁶"],
    name: "rootToLeafSum",
    params: [["root", "TreeNode | null", "TreeNode"], ["target", "number", "int"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [[8, 3, 10, 1, 6, null, 2], 20], expected: true },
      { args: [[5, 4], 5], expected: false },
      { args: [[], 0], expected: false },
      { args: [[-3, -2, 4, null, -5], -10], expected: true },
      { args: [[8, 3, 10, 1, 6, null, 2], 18], expected: false },
    ],
  },
  {
    id: "largest-path-sum",
    title: "Largest Path Sum",
    difficulty: "Hard",
    minutes: 35,
    description:
      "A path in a binary tree is a chain of nodes where each step goes from a parent to its child or from a child to its parent. A path cannot use the same node twice. It can start and end at any node, and it does not have to go through the root. A single node is also a path.\n\n`root` is the top node of a binary tree. Add up the values on each path and return the largest sum you can get. The path must have at least one node, so the answer can be negative.\n\n" + LEVELS,
    examples: [
      {
        input: "root = [4,11,-6,3,9,7,2]",
        output: "25",
        explanation: "The path 9, 11, 4, -6, 7 adds up to 25. Going through -6 is worth it to reach 7.",
      },
      { input: "root = [-8,-3]", output: "-3", explanation: "Every value is negative, so the best path is the single node -3." },
    ],
    constraints: ["1 ≤ number of nodes ≤ 4000", "-1000 ≤ node value ≤ 1000"],
    name: "largestPathSum",
    params: [["root", "TreeNode | null", "TreeNode"]],
    returns: ["number", "int"],
    tests: [
      { args: [[4, 11, -6, 3, 9, 7, 2]], expected: 25 },
      { args: [[-8, -3]], expected: -3 },
      { args: [[5]], expected: 5 },
      { args: [[1, -2, -3]], expected: 1 },
      { args: [[-10, 6, 20, null, null, 15, -7]], expected: 35 },
    ],
  },
]);
