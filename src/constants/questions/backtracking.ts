import { questionsOn } from "../question";

export const BACKTRACKING = questionsOn("Backtracking", [
  {
    id: "topping-mixes",
    title: "Every Topping Mix",
    aka: "Subsets, Power Set",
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
    aka: "Permutations",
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
    aka: "Combination Sum",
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
    aka: "Generate Parentheses",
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
    aka: "Word Search",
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
    aka: "N Queens",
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
  {
    id: "subset-totals",
    title: "The Total of Every Subset",
    aka: "Subset Sums, Subset Sum I",
    difficulty: "Medium",
    minutes: 20,
    description:
      "You can make a subset of `nums` by keeping some of its numbers and leaving out the rest. You can also keep all of them or none of them.\n\nAdd up the numbers in every possible subset, and return all the totals sorted from smallest to largest. The empty subset has a total of `0`. If several subsets have the same total, list that total once for each of them, so the answer always has 2ⁿ numbers, where n is the length of `nums`.",
    examples: [
      { input: "nums = [4,7,1]", output: "[0,1,4,5,7,8,11,12]" },
      {
        input: "nums = [3,3]",
        output: "[0,3,3,6]",
        explanation: "The subsets are the empty one, the first 3, the second 3, and both.",
      },
    ],
    constraints: ["1 ≤ nums.length ≤ 12", "0 ≤ nums[i] ≤ 1000"],
    name: "subsetTotals",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number[]", "List<Integer>"],
    tests: [
      { args: [[4, 7, 1]], expected: [0, 1, 4, 5, 7, 8, 11, 12] },
      { args: [[3, 3]], expected: [0, 3, 3, 6] },
      { args: [[5]], expected: [0, 5] },
      { args: [[0, 2]], expected: [0, 0, 2, 2] },
      { args: [[10, 1, 4, 6]], expected: [0, 1, 4, 5, 6, 7, 10, 10, 11, 11, 14, 15, 16, 17, 20, 21] },
    ],
  },
  {
    id: "mixes-with-repeats",
    title: "Every Subset With Repeated Numbers",
    aka: "Subsets II, Subset Sum II",
    difficulty: "Medium",
    minutes: 25,
    description:
      "`nums` is a list of numbers, and some of them can appear more than once. A subset keeps any number of items from the list, including none or all of them.\n\nReturn every different subset. Two subsets are the same if they hold the same numbers the same number of times, so list each one only once. The empty subset `[]` counts too. The order of the subsets, and the order of the numbers inside them, does not matter.",
    examples: [
      {
        input: "nums = [6,3,6]",
        output: "[[],[3],[6],[3,6],[6,6],[3,6,6]]",
        explanation: "Two different items make [6], and two different pairs make [3,6], but each is listed once.",
      },
      { input: "nums = [8]", output: "[[],[8]]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10", "-10 ≤ nums[i] ≤ 10"],
    name: "differentSubsets",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number[][]", "List<List<Integer>>"],
    unordered: "deep",
    tests: [
      { args: [[6, 3, 6]], expected: [[], [3], [6], [3, 6], [6, 6], [3, 6, 6]] },
      { args: [[8]], expected: [[], [8]] },
      { args: [[2, 2, 2]], expected: [[], [2], [2, 2], [2, 2, 2]] },
      { args: [[1, 5, 1, 5]], expected: [[], [1], [5], [1, 1], [1, 5], [5, 5], [1, 1, 5], [1, 5, 5], [1, 1, 5, 5]] },
      {
        args: [[-1, 4, 0, -1]],
        expected: [
          [], [-1], [0], [4], [-1, -1], [-1, 0], [-1, 4], [0, 4], [-1, -1, 0], [-1, -1, 4], [-1, 0, 4],
          [-1, -1, 0, 4],
        ],
      },
    ],
  },
  {
    id: "gift-cards-to-spend",
    title: "Use Gift Cards to Pay Exactly",
    aka: "Combination Sum II",
    difficulty: "Medium",
    minutes: 25,
    description:
      "You have some gift cards, and `cards[i]` is the value of card `i`. You want to pay exactly `total` with them. You can use each card at most once, and you must spend the whole value of every card you use.\n\nReturn every different group of card values that adds up to `total`. Two groups are the same if they hold the same values the same number of times, so list each one only once. The groups, and the values inside them, can be in any order. If nothing fits, return an empty list.",
    examples: [
      {
        input: "cards = [5,3,8,3,2], total = 11",
        output: "[[3,8],[3,3,5]]",
        explanation: "Either card worth 3 can go with the 8, but the group is listed once.",
      },
      { input: "cards = [4,6], total = 5", output: "[]" },
    ],
    constraints: ["1 ≤ cards.length ≤ 20", "1 ≤ cards[i] ≤ 50", "1 ≤ total ≤ 30"],
    name: "payExactly",
    params: [["cards", "number[]", "int[]"], ["total", "number", "int"]],
    returns: ["number[][]", "List<List<Integer>>"],
    unordered: "deep",
    tests: [
      { args: [[5, 3, 8, 3, 2], 11], expected: [[3, 8], [3, 3, 5]] },
      { args: [[4, 6], 5], expected: [] },
      { args: [[2, 2, 2, 2], 4], expected: [[2, 2]] },
      { args: [[9], 9], expected: [[9]] },
      { args: [[4, 1, 3, 1, 6, 2, 3], 7], expected: [[1, 6], [3, 4], [1, 2, 4], [1, 3, 3], [1, 1, 2, 3]] },
      { args: [[3], 6], expected: [] },
    ],
  },
  {
    id: "digits-that-add-up",
    title: "Pick Digits That Add Up",
    aka: "Combination Sum III",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Pick exactly `k` different digits from `1` to `9` so that they add up to `total`.\n\nReturn every group of digits that works. Two groups with the same digits in a different order are the same group, so list each one only once. The groups, and the digits inside them, can be in any order. If nothing works, return an empty list.",
    examples: [
      { input: "k = 2, total = 6", output: "[[1,5],[2,4]]" },
      {
        input: "k = 3, total = 5",
        output: "[]",
        explanation: "The smallest total for three different digits is 1 + 2 + 3 = 6.",
      },
    ],
    constraints: ["1 ≤ k ≤ 9", "1 ≤ total ≤ 60"],
    name: "pickDigits",
    params: [["k", "number", "int"], ["total", "number", "int"]],
    returns: ["number[][]", "List<List<Integer>>"],
    unordered: "deep",
    tests: [
      { args: [2, 6], expected: [[1, 5], [2, 4]] },
      { args: [3, 5], expected: [] },
      { args: [3, 23], expected: [[6, 8, 9]] },
      { args: [1, 12], expected: [] },
      { args: [4, 14], expected: [[1, 2, 3, 8], [1, 2, 4, 7], [1, 2, 5, 6], [1, 3, 4, 6], [2, 3, 4, 5]] },
      { args: [9, 45], expected: [[1, 2, 3, 4, 5, 6, 7, 8, 9]] },
    ],
  },
  {
    id: "phone-keypad-words",
    title: "Letters on a Phone Keypad",
    aka: "Letter Combinations of a Phone Number",
    difficulty: "Medium",
    minutes: 20,
    description:
      "On an old phone, each number key also has letters: `2` is abc, `3` is def, `4` is ghi, `5` is jkl, `6` is mno, `7` is pqrs, `8` is tuv and `9` is wxyz.\n\nSomeone presses the keys in `digits`, in order. Each press stands for one of the letters on that key. Return every string of letters that the presses could stand for, in any order. The strings do not need to be real words.\n\nIf `digits` is empty, return an empty list.",
    examples: [
      { input: 'digits = "38"', output: '["dt","du","dv","et","eu","ev","ft","fu","fv"]' },
      { input: 'digits = ""', output: "[]" },
    ],
    constraints: ["0 ≤ digits.length ≤ 5", "Each character of digits is from 2 to 9."],
    name: "keypadWords",
    params: [["digits", "string", "String"]],
    returns: ["string[]", "List<String>"],
    unordered: true,
    tests: [
      { args: ["38"], expected: ["dt", "du", "dv", "et", "eu", "ev", "ft", "fu", "fv"] },
      { args: [""], expected: [] },
      { args: ["7"], expected: ["p", "q", "r", "s"] },
      { args: ["94"], expected: ["wg", "wh", "wi", "xg", "xh", "xi", "yg", "yh", "yi", "zg", "zh", "zi"] },
      { args: ["55"], expected: ["jj", "jk", "jl", "kj", "kk", "kl", "lj", "lk", "ll"] },
      {
        args: ["626"],
        expected: [
          "mam", "man", "mao", "mbm", "mbn", "mbo", "mcm", "mcn", "mco", "nam", "nan", "nao", "nbm", "nbn", "nbo",
          "ncm", "ncn", "nco", "oam", "oan", "oao", "obm", "obn", "obo", "ocm", "ocn", "oco",
        ],
      },
    ],
  },
  {
    id: "palindrome-pieces",
    title: "Cut a String Into Palindromes",
    aka: "Palindrome Partitioning",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A palindrome reads the same forwards and backwards. A single letter is a palindrome.\n\nCut the string `text` into one or more pieces so that every piece is a palindrome. The pieces must use all the letters in their original order. Leaving the string whole counts as one piece.\n\nReturn every way to do it. Each way is the list of its pieces from left to right. The ways can be in any order.",
    examples: [
      { input: 'text = "noon"', output: '[["noon"],["n","oo","n"],["n","o","o","n"]]' },
      { input: 'text = "cab"', output: '[["c","a","b"]]' },
    ],
    constraints: ["1 ≤ text.length ≤ 12", "Lowercase English letters only"],
    name: "palindromePieces",
    params: [["text", "string", "String"]],
    returns: ["string[][]", "List<List<String>>"],
    unordered: true,
    tests: [
      { args: ["noon"], expected: [["noon"], ["n", "oo", "n"], ["n", "o", "o", "n"]] },
      { args: ["cab"], expected: [["c", "a", "b"]] },
      { args: ["z"], expected: [["z"]] },
      { args: ["eee"], expected: [["eee"], ["e", "ee"], ["ee", "e"], ["e", "e", "e"]] },
      { args: ["refer"], expected: [["refer"], ["r", "efe", "r"], ["r", "e", "f", "e", "r"]] },
      {
        args: ["abbacc"],
        expected: [
          ["abba", "cc"], ["a", "bb", "a", "cc"], ["a", "b", "b", "a", "cc"], ["abba", "c", "c"],
          ["a", "bb", "a", "c", "c"], ["a", "b", "b", "a", "c", "c"],
        ],
      },
    ],
  },
  {
    id: "every-maze-path",
    title: "Every Path Through the Maze",
    aka: "Rat in a Maze",
    difficulty: "Medium",
    minutes: 30,
    description:
      '`grid` is a square maze. A cell with `1` is open, and a cell with `0` is a wall. You start in the top left cell and want to reach the bottom right cell.\n\nOne step moves you one cell down, left, right or up, written as `D`, `L`, `R` or `U`. You can only step on open cells, and you cannot visit the same cell twice on one path. A path ends as soon as it reaches the bottom right cell.\n\nReturn every possible path as a string of steps, in any order. If the start or the end is a wall, or there is no way through, return an empty list. If the maze has only one cell and it is open, the only path is the empty string `""`.',
    examples: [
      { input: "grid = [[1,1,0],[1,1,1],[0,1,1]]", output: '["RDRD","RDDR","DRRD","DRDR"]' },
      { input: "grid = [[1,0],[0,1]]", output: "[]", explanation: "You cannot move diagonally." },
    ],
    constraints: ["1 ≤ rows ≤ 5", "The grid has as many columns as rows.", "Each cell is 0 or 1."],
    name: "mazePaths",
    params: [["grid", "number[][]", "int[][]"]],
    returns: ["string[]", "List<String>"],
    unordered: true,
    tests: [
      { args: [[[1, 1, 0], [1, 1, 1], [0, 1, 1]]], expected: ["RDRD", "RDDR", "DRRD", "DRDR"] },
      { args: [[[1, 0], [0, 1]]], expected: [] },
      { args: [[[1]]], expected: [""] },
      { args: [[[0, 1], [1, 1]]], expected: [] },
      { args: [[[1, 1], [1, 0]]], expected: [] },
      {
        args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]],
        expected: [
          "RRDD", "RDRD", "RDDR", "DRRD", "DRDR", "DDRR", "RRDLDR", "RDLDRR", "DRURDD", "DDRURD", "RRDLLDRR",
          "DDRUURDD",
        ],
      },
      {
        args: [[[1, 0, 1, 1, 1], [1, 0, 1, 0, 1], [1, 1, 1, 0, 1], [0, 0, 0, 0, 1], [0, 0, 0, 0, 1]]],
        expected: ["DDRRUURRDDDD"],
      },
    ],
  },
  {
    id: "station-channels",
    title: "Give Radio Stations Channels",
    aka: "M Coloring Problem, Graph Colouring",
    difficulty: "Medium",
    minutes: 30,
    description:
      "There are `n` radio stations, numbered from `0` to `n - 1`. Each item in `close` is `[a, b]`, which means stations `a` and `b` are close to each other. Two stations that are close must use different channels, or their signals mix.\n\n`channels` is how many different channels there are to choose from. Every station needs exactly one channel, and you do not have to use all the channels. Return `true` if you can give every station a channel, and `false` if not.",
    examples: [
      {
        input: "n = 4, close = [[0,1],[1,2],[2,3],[3,0]], channels = 2",
        output: "true",
        explanation: "Stations 0 and 2 can share one channel, and stations 1 and 3 can share the other.",
      },
      {
        input: "n = 3, close = [[0,1],[1,2],[0,2]], channels = 2",
        output: "false",
        explanation: "All three stations are close to each other, so they need three channels.",
      },
    ],
    constraints: ["1 ≤ n ≤ 12", "0 ≤ close.length ≤ 66", "1 ≤ channels ≤ n", "a and b are different, and no pair is listed twice."],
    name: "canShareChannels",
    params: [["n", "number", "int"], ["close", "number[][]", "int[][]"], ["channels", "number", "int"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [4, [[0, 1], [1, 2], [2, 3], [3, 0]], 2], expected: true },
      { args: [3, [[0, 1], [1, 2], [0, 2]], 2], expected: false },
      { args: [1, [], 1], expected: true },
      { args: [3, [[0, 2]], 1], expected: false },
      { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], 3], expected: true },
      { args: [6, [[0, 3], [0, 5], [2, 1], [2, 5], [4, 1], [4, 3]], 2], expected: true },
      { args: [5, [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [3, 4]], 3], expected: false },
    ],
  },
  {
    id: "sentences-from-letters",
    title: "Every Way to Put the Spaces Back",
    aka: "Word Break II",
    difficulty: "Hard",
    minutes: 35,
    description:
      "Someone wrote a sentence without any spaces, and `letters` is what is left. `words` is the list of words they know, all different.\n\nPut spaces into `letters` so that it becomes a sentence made only of words from the list. You must use all the letters in order, and you can use the same word more than once.\n\nReturn every sentence you can make, with exactly one space between words and no space at the start or end. The sentences can be in any order. If there are none, return an empty list.",
    examples: [
      {
        input: 'letters = "carpetsand", words = ["car","pet","carpet","sand","pets","and"]',
        output: '["carpet sand","car pet sand","car pets and"]',
      },
      { input: 'letters = "teapots", words = ["tea","pot"]', output: "[]", explanation: "The last s is left over." },
    ],
    constraints: ["1 ≤ letters.length ≤ 20", "1 ≤ words.length ≤ 100", "1 ≤ words[i].length ≤ 10", "Lowercase English letters only", "The answer has at most 1000 sentences."],
    name: "putSpacesBack",
    params: [["letters", "string", "String"], ["words", "string[]", "String[]"]],
    returns: ["string[]", "List<String>"],
    unordered: true,
    tests: [
      {
        args: ["carpetsand", ["car", "pet", "carpet", "sand", "pets", "and"]],
        expected: ["carpet sand", "car pet sand", "car pets and"],
      },
      { args: ["teapots", ["tea", "pot"]], expected: [] },
      { args: ["go", ["go", "g"]], expected: ["go"] },
      { args: ["aaaa", ["a", "aa"]], expected: ["aa aa", "a a aa", "a aa a", "aa a a", "a a a a"] },
      {
        args: ["nownowhere", ["now", "nowhere", "here", "no", "where"]],
        expected: ["now nowhere", "now no where", "now now here"],
      },
      { args: ["aaaaaaaaaaaaaaab", ["a", "aa", "aaa"]], expected: [] },
    ],
  },
  {
    id: "solve-sudoku",
    title: "Fill In a Sudoku",
    aka: "Sudoku Solver",
    difficulty: "Hard",
    minutes: 45,
    description:
      "A sudoku board has 9 rows and 9 columns. It is also split into nine 3 by 3 boxes. A finished board has every digit from `1` to `9` exactly once in each row, in each column and in each box.\n\n`board` holds 9 strings, one per row. Each string has 9 characters: a digit from `1` to `9`, or `.` for an empty cell.\n\nFill in the empty cells without changing the digits that are already there, and return the finished board in the same form. Every board you get has exactly one solution.",
    examples: [
      {
        input: 'board = [".5.......",".9....864",".6437....","13..6.78.","78.1534.6","..67.8.35","9...3.612","6...8.5.3","57...1.48"]',
        output: '["251846397","397215864","864379251","135462789","789153426","426798135","948537612","612984573","573621948"]',
      },
      {
        input: 'board = ["7235189.6","581694327","649732185","8354.1792","297853614","41627.538","154926873","3.8145269","962387451"]',
        output: '["723518946","581694327","649732185","835461792","297853614","416279538","154926873","378145269","962387451"]',
        explanation: "Only four cells are empty.",
      },
    ],
    constraints: ["board.length = 9", "board[i].length = 9", "Each character is a digit from 1 to 9 or a dot.", "The board has exactly one solution."],
    name: "solveSudoku",
    params: [["board", "string[]", "String[]"]],
    returns: ["string[]", "String[]"],
    tests: [
      {
        args: [[".5.......", ".9....864", ".6437....", "13..6.78.", "78.1534.6", "..67.8.35", "9...3.612", "6...8.5.3", "57...1.48"]],
        expected: [
          "251846397", "397215864", "864379251", "135462789", "789153426", "426798135", "948537612", "612984573",
          "573621948",
        ],
      },
      {
        args: [["7235189.6", "581694327", "649732185", "8354.1792", "297853614", "41627.538", "154926873", "3.8145269", "962387451"]],
        expected: [
          "723518946", "581694327", "649732185", "835461792", "297853614", "416279538", "154926873", "378145269",
          "962387451",
        ],
      },
      {
        args: [["...9..85.", "....6...3", "658....7.", ".......97", "12.3...8.", "..34.8...", "2.519....", ".4..2613.", ".3.78..62"]],
        expected: [
          "312947856", "479865213", "658231974", "584612397", "126379485", "793458621", "265193748", "847526139",
          "931784562",
        ],
      },
      {
        args: [["9.2...7.4", ".742..6.5", ".....3...", "......9..", "..8.95.4.", "5.6.1.3.8", ".43...5..", ".....7...", "....4..69"]],
        expected: [
          "982561734", "374289615", "165473892", "417832956", "238695147", "596714328", "843926571", "629157483",
          "751348269",
        ],
      },
      {
        args: [["..95....4", "..27.....", "7....32..", ".58...361", "613......", "2........", "...8721..", "8..4...39", "....5...."]],
        expected: [
          "139528674", "582764913", "746193258", "958247361", "613985427", "274631895", "395872146", "827416539",
          "461359782",
        ],
      },
    ],
  },
]);
