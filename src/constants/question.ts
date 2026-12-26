// Pure data and types, used by the web app and the Convex functions alike.

export const LANGUAGE_IDS = ["javascript", "typescript", "python", "java", "cpp", "notepad"] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export interface TestCase {
  args: Json[];
  expected: Json;
}

export const TOPICS = [
  "Arrays and hashing",
  "Strings",
  "Two pointers",
  "Sliding window",
  "Stacks",
  "Binary search",
  "Linked lists",
  "Trees",
  "Heaps",
  "Backtracking",
  "Graphs and grids",
  "Dynamic programming",
  "Greedy and intervals",
  "Bits and maths",
] as const;
export type Topic = (typeof TOPICS)[number];

/**
 * How a test value reaches the candidate's function. Test data is always plain JSON: a linked list
 * is written [1,2,3], and a tree is written level by level, [1,2,3,null,4]. The sandbox builds nodes
 * from it before the call and turns a returned node back into the same form.
 */
export type Kind = "json" | "list" | "lists" | "tree";

export interface CodeQuestion {
  id: string;
  title: string;
  /** The name this problem is widely known by, so that searching for it finds the question. */
  aka?: string;
  topic: Topic;
  difficulty: "Easy" | "Medium" | "Hard";
  minutes: number;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints?: string[];
  starterCode: Record<LanguageId, string>;
  /** Function the runner calls, per runnable language. */
  entry: { js: string; python: string };
  /** One per parameter. */
  kinds: Kind[];
  returnKind: Kind;
  tests: TestCase[];
  /** "return" compares the return value, "firstArg" compares args[0] after the call. */
  compare?: "return" | "firstArg";
  /** true ignores order at the top level. "deep" also ignores order inside each item. */
  unordered?: boolean | "deep";
}

type QuestionInput = Omit<CodeQuestion, "topic" | "starterCode" | "entry" | "kinds" | "returnKind"> & {
  /** The function's name in camelCase. Python gets the same name in snake_case. */
  name: string;
  params: [name: string, ts: string, java: string][];
  returns: [ts: string, java: string];
};

const snake = (name: string) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

function kindOf(ts: string): Kind {
  if (ts.includes("TreeNode")) return "tree";
  if (ts.includes("ListNode")) return ts.endsWith("[]") ? "lists" : "list";
  return "json";
}

// Written into the file, so nothing about the node is hidden from the candidate.
const NODE_CODE = {
  list: {
    javascript: "class ListNode {\n  constructor(val, next = null) {\n    this.val = val;\n    this.next = next;\n  }\n}\n\n",
    typescript: "class ListNode {\n  constructor(public val: number, public next: ListNode | null = null) {}\n}\n\n",
    python: "class ListNode:\n    def __init__(self, val, next=None):\n        self.val = val\n        self.next = next\n\n\n",
    java: "class ListNode {\n    int val;\n    ListNode next;\n    ListNode(int val) { this.val = val; }\n}\n\n",
    cpp: "struct ListNode {\n    int val;\n    ListNode *next = nullptr;\n    ListNode(int val) : val(val) {}\n};\n\n",
  },
  tree: {
    javascript:
      "class TreeNode {\n  constructor(val, left = null, right = null) {\n    this.val = val;\n    this.left = left;\n    this.right = right;\n  }\n}\n\n",
    typescript:
      "class TreeNode {\n  constructor(\n    public val: number,\n    public left: TreeNode | null = null,\n    public right: TreeNode | null = null\n  ) {}\n}\n\n",
    python:
      "class TreeNode:\n    def __init__(self, val, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right\n\n\n",
    java: "class TreeNode {\n    int val;\n    TreeNode left, right;\n    TreeNode(int val) { this.val = val; }\n}\n\n",
    cpp: "struct TreeNode {\n    int val;\n    TreeNode *left = nullptr, *right = nullptr;\n    TreeNode(int val) : val(val) {}\n};\n\n",
  },
};

const CPP_TYPES: Record<string, string> = {
  int: "int", Integer: "int", long: "long long", double: "double", boolean: "bool", char: "char", void: "void",
  String: "string", ListNode: "ListNode*", TreeNode: "TreeNode*",
};

/** The C++ type for a Java one: int[][] and List<List<Integer>> are both vector<vector<int>>. */
function cppType(java: string): string {
  // The one answer that mixes numbers with true and false.
  if (java === "List<Object>") return "vector<variant<int, bool>>";
  const inner = java.match(/^(.*)\[\]$/)?.[1] ?? java.match(/^List<(.*)>$/)?.[1];
  if (inner) return `vector<${cppType(inner)}>`;
  const stack = java.match(/^Stack<(.*)>$/)?.[1];
  if (stack) return `stack<${cppType(stack)}>`;
  // A row that mixes words and numbers.
  if (java === "Object") return "variant<int, string>";
  const type = CPP_TYPES[java];
  if (!type) throw new Error(`No C++ type for ${java}`);
  return type;
}

/** Lists go in by reference, so that a question about changing one in place makes sense. */
const cppParam = (java: string) => cppType(java) + (/[\]>]$/.test(java) ? "&" : "");

/** Fills in the starter code of every language from one signature. */
export function questionsOn(topic: Topic, list: QuestionInput[]): CodeQuestion[] {
  return list.map(({ name, params, returns, ...rest }) => {
    const kinds = params.map(([, ts]) => kindOf(ts));
    const returnKind = kindOf(returns[0]);
    const used = [...kinds, returnKind];
    const nodes = (language: keyof (typeof NODE_CODE)["list"]) =>
      (used.some((k) => k === "list" || k === "lists") ? NODE_CODE.list[language] : "") +
      (used.includes("tree") ? NODE_CODE.tree[language] : "");
    const names = params.map(([param]) => param);
    return {
      ...rest,
      topic,
      kinds,
      returnKind,
      entry: { js: name, python: snake(name) },
      starterCode: {
        javascript: `${nodes("javascript")}function ${name}(${names.join(", ")}) {\n  // Write your solution here\n\n}\n`,
        typescript: `${nodes("typescript")}function ${name}(${params
          .map(([param, ts]) => `${param}: ${ts}`)
          .join(", ")}): ${returns[0]} {\n  // Write your solution here\n\n}\n`,
        python: `${nodes("python")}def ${snake(name)}(${names.map(snake).join(", ")}):\n    # Write your solution here\n    pass\n`,
        java: `${nodes("java")}class Solution {\n    public ${returns[1]} ${name}(${params
          .map(([param, , java]) => `${java} ${param}`)
          .join(", ")}) {\n        // Write your solution here\n\n    }\n}\n`,
        cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\n${nodes("cpp")}class Solution {\npublic:\n    ${cppType(
          returns[1]
        )} ${name}(${params
          .map(([param, , java]) => `${cppParam(java)} ${param}`)
          .join(", ")}) {\n        // Write your solution here\n\n    }\n};\n`,
        notepad: "",
      },
    };
  });
}
