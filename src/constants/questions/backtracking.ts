import { questionsOn } from "../question";

export const BACKTRACKING = questionsOn("Backtracking", [
  {
    id: "topping-mixes",
    title: "Every Topping Mix",
    difficulty: "Medium",
    minutes: 20,
    description:
      "A pizza shop has a list of `toppings`, all different. A customer can pick any number of them, including none or all of them.\n\nReturn every possible mix. Each mix is a list of toppings, and the empty mix `[]` counts too. The order of the mixes, and the order of toppings inside a mix, does not matter.",
    examples: [
      { input: 'toppings = ["corn","olive"]', output: '[[],["corn"],["olive"],["corn","olive"]]' },
      { input: "toppings = []", output: "[[]]", explanation: "With no toppings, the only mix is the empty one." },
    ],
    constraints: ["0 ≤ toppings.length ≤ 10", "All toppings are different."],
    name: "toppingMixes",
    params: [["toppings", "string[]", "String[]"]],
    returns: ["string[][]", "List<List<String>>"],
    unordered: "deep",
    tests: [
      { args: [["corn", "olive"]], expected: [[], ["corn"], ["olive"], ["corn", "olive"]] },
      { args: [[]], expected: [[]] },
      { args: [["basil"]], expected: [[], ["basil"]] },
      {
        args: [["ham", "egg", "kale"]],
        expected: [[], ["ham"], ["egg"], ["kale"], ["ham", "egg"], ["ham", "kale"], ["egg", "kale"], ["ham", "egg", "kale"]],
      },
    ],
  },
  {
    id: "playlist-orders",
    title: "Every Playlist Order",
    difficulty: "Medium",
    minutes: 20,
    description:
      "You have a list of song numbers `songs`, all different. A playlist plays every song exactly once.\n\nReturn every possible playlist. You can return the playlists in any order, but each one must be a full list of the songs in the order they play.",
    examples: [
      { input: "songs = [4,7,9]", output: "[[4,7,9],[4,9,7],[7,4,9],[7,9,4],[9,4,7],[9,7,4]]" },
      { input: "songs = [5]", output: "[[5]]" },
    ],
    constraints: ["1 ≤ songs.length ≤ 7", "All song numbers are different."],
    name: "playlistOrders",
    params: [["songs", "number[]", "int[]"]],
    returns: ["number[][]", "List<List<Integer>>"],
    unordered: true,
    tests: [
      { args: [[4, 7, 9]], expected: [[4, 7, 9], [4, 9, 7], [7, 4, 9], [7, 9, 4], [9, 4, 7], [9, 7, 4]] },
      { args: [[5]], expected: [[5]] },
      { args: [[8, 2]], expected: [[8, 2], [2, 8]] },
      {
        args: [[1, 2, 3, 6]],
        expected: [
          [1, 2, 3, 6], [1, 2, 6, 3], [1, 3, 2, 6], [1, 3, 6, 2], [1, 6, 2, 3], [1, 6, 3, 2],
          [2, 1, 3, 6], [2, 1, 6, 3], [2, 3, 1, 6], [2, 3, 6, 1], [2, 6, 1, 3], [2, 6, 3, 1],
          [3, 1, 2, 6], [3, 1, 6, 2], [3, 2, 1, 6], [3, 2, 6, 1], [3, 6, 1, 2], [3, 6, 2, 1],
          [6, 1, 2, 3], [6, 1, 3, 2], [6, 2, 1, 3], [6, 2, 3, 1], [6, 3, 1, 2], [6, 3, 2, 1],
        ],
      },
    ],
  },
  {
    id: "spend-it-all",
    title: "Ways to Spend It All",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A shop sells items at the given `prices`, all different. You want to spend exactly `budget`, and you can buy the same item as many times as you like.\n\nReturn every combination of prices that adds up to `budget`. Two combinations are the same if they use each price the same number of times, so list each one only once. The combinations, and the prices inside them, can be in any order. If nothing fits, return an empty list.",
    examples: [
      {
        input: "prices = [3,4,6], budget = 12",
        output: "[[3,3,3,3],[3,3,6],[4,4,4],[6,6]]",
      },
      { input: "prices = [5,9], budget = 13", output: "[]" },
    ],
    constraints: ["1 ≤ prices.length ≤ 10", "2 ≤ prices[i] ≤ 40, all different", "1 ≤ budget ≤ 40"],
    name: "waysToSpend",
    params: [["prices", "number[]", "int[]"], ["budget", "number", "int"]],
    returns: ["number[][]", "List<List<Integer>>"],
    unordered: "deep",
    tests: [
      { args: [[3, 4, 6], 12], expected: [[3, 3, 3, 3], [3, 3, 6], [4, 4, 4], [6, 6]] },
      { args: [[5, 9], 13], expected: [] },
      { args: [[4], 12], expected: [[4, 4, 4]] },
      { args: [[10, 3], 3], expected: [[3]] },
      { args: [[5, 2, 4], 11], expected: [[2, 2, 2, 5], [2, 4, 5]] },
    ],
  },
  {
    id: "balanced-brackets",
    title: "Build Balanced Brackets",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A string of round brackets is balanced when every `(` is closed by a later `)`, and no `)` comes before the `(` it closes.\n\nGiven `n`, return every balanced string that uses exactly `n` opening and `n` closing brackets. List each string once, in any order.",
    examples: [
      { input: "n = 2", output: '["(())","()()"]' },
      { input: "n = 1", output: '["()"]' },
    ],
    constraints: ["1 ≤ n ≤ 8"],
    name: "buildBrackets",
    params: [["n", "number", "int"]],
    returns: ["string[]", "List<String>"],
    unordered: true,
    tests: [
      { args: [2], expected: ["(())", "()()"] },
      { args: [1], expected: ["()"] },
      { args: [3], expected: ["((()))", "(()())", "(())()", "()(())", "()()()"] },
      {
        args: [4],
        expected: [
          "(((())))", "((()()))", "((())())", "((()))()", "(()(()))", "(()()())", "(()())()",
          "(())(())", "(())()()", "()((()))", "()(()())", "()(())()", "()()(())", "()()()()",
        ],
      },
    ],
  },
  {
    id: "word-in-grid",
    title: "Find a Word in a Letter Grid",
    difficulty: "Medium",
    minutes: 30,
    description:
      "Each cell of `grid` holds one letter. To spell a word, start at any cell and keep moving to the cell directly above, below, left or right. Diagonal moves are not allowed, and you cannot use the same cell twice in one word.\n\nReturn `true` if `word` can be spelled this way, and `false` if not.",
    examples: [
      {
        input: 'grid = [["p","l","a"],["e","t","n"]], word = "plant"',
        output: "true",
        explanation: "Go right along the top row, down to n, then left to t.",
      },
      { input: 'grid = [["d","a"]], word = "dad"', output: "false", explanation: 'There is only one "d", and it cannot be used twice.' },
    ],
    constraints: ["1 ≤ rows, columns ≤ 6", "1 ≤ word.length ≤ 12", "Lowercase English letters only"],
    name: "findWord",
    params: [["grid", "string[][]", "char[][]"], ["word", "string", "String"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [[["p", "l", "a"], ["e", "t", "n"]], "plant"], expected: true },
      { args: [[["d", "a"]], "dad"], expected: false },
      { args: [[["k"]], "k"], expected: true },
      { args: [[["p", "l", "a"], ["e", "t", "n"]], "plane"], expected: false },
      { args: [[["a", "b", "c"], ["b", "a", "d"]], "abadcb"], expected: true },
    ],
  },
  {
    id: "queen-layouts",
    title: "Count the Queen Layouts",
    difficulty: "Hard",
    minutes: 35,
    description:
      "You have a chessboard with `n` rows and `n` columns, and `n` queens to place on it. Two queens attack each other if they share a row, a column or a diagonal, even if other queens stand between them.\n\nReturn how many ways there are to place all `n` queens so that no two attack each other. The queens all look the same, so only the set of cells used matters. Layouts that are rotations or mirror images of each other count as different.",
    examples: [
      { input: "n = 5", output: "10" },
      { input: "n = 3", output: "0", explanation: "Three queens always attack each other on a board this small." },
    ],
    constraints: ["1 ≤ n ≤ 9"],
    name: "queenLayouts",
    params: [["n", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [5], expected: 10 },
      { args: [3], expected: 0 },
      { args: [1], expected: 1 },
      { args: [6], expected: 4 },
      { args: [8], expected: 92 },
    ],
  },
]);
