import { questionsOn } from "../question";

export const ARRAYS = questionsOn("Arrays and hashing", [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    minutes: 15,
    description:
      "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.\n\nEach input has exactly one solution, and you may not use the same element twice. The two indices can be in any order.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "nums[0] + nums[1] == 9, so the answer is [0, 1].",
      },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i], target ≤ 10⁹", "Only one valid answer exists."],
    name: "twoSum",
    params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
    returns: ["number[]", "int[]"],
    unordered: true,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-4, 10, 1, 4], 0], expected: [0, 3] },
    ],
  },
  {
    id: "best-trade",
    title: "Best Single Trade",
    difficulty: "Easy",
    minutes: 15,
    description:
      "`prices[i]` is the price of a share on day `i`. You may buy once and sell once on a later day.\n\nReturn the largest profit you can make. If every trade would lose money, return `0`.",
    examples: [
      { input: "prices = [8,2,6,1,5,9]", output: "8", explanation: "Buy at 1 and sell at 9." },
      { input: "prices = [9,7,4]", output: "0" },
    ],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    name: "bestTrade",
    params: [["prices", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[8, 2, 6, 1, 5, 9]], expected: 8 },
      { args: [[9, 7, 4]], expected: 0 },
      { args: [[5]], expected: 0 },
      { args: [[3, 10, 1, 6]], expected: 7 },
    ],
  },
  {
    id: "maximum-subarray",
    title: "Best Run of Numbers",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given an array `nums`, choose a run of neighbouring numbers with the largest total and return that total. The run must contain at least one number.",
    examples: [
      { input: "nums = [3,-5,4,-1,6,-9]", output: "9", explanation: "The run [4,-1,6] adds up to 9." },
      { input: "nums = [-4,-2,-7]", output: "-2" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    name: "bestRun",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[3, -5, 4, -1, 6, -9]], expected: 9 },
      { args: [[-4, -2, -7]], expected: -2 },
      { args: [[5]], expected: 5 },
      { args: [[1, 2, -1, 3]], expected: 5 },
    ],
  },
  {
    id: "product-except-self",
    title: "Product Except Self",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given an integer array `nums`, return an array where each item is the product of every other item in `nums`.\n\nSolve it in O(n) without using division.",
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁵"],
    name: "productExceptSelf",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { args: [[5, 2]], expected: [2, 5] },
    ],
  },
  {
    id: "first-missing-positive",
    title: "First Missing Number",
    difficulty: "Hard",
    minutes: 30,
    description:
      "Given an unsorted array `nums`, return the smallest whole number starting from `1` that is not in it.\n\nAim for O(n) time and O(1) extra memory. You may change the array.",
    examples: [
      { input: "nums = [2,4,1,-3]", output: "3" },
      { input: "nums = [7,8]", output: "1" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵"],
    name: "firstMissing",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[2, 4, 1, -3]], expected: 3 },
      { args: [[7, 8]], expected: 1 },
      { args: [[1, 2, 3]], expected: 4 },
      { args: [[1, 1]], expected: 2 },
    ],
  },
  {
    id: "valid-anagram",
    title: "Same Letters",
    difficulty: "Easy",
    minutes: 10,
    description:
      "Two words are anagrams when they use exactly the same letters, the same number of times, in any order.\n\nGiven strings `a` and `b`, return `true` if they are anagrams.",
    examples: [
      { input: 'a = "listen", b = "silent"', output: "true" },
      { input: 'a = "aab", b = "abb"', output: "false", explanation: "The letters match, but not how often each one appears." },
    ],
    constraints: ["0 ≤ a.length, b.length ≤ 10⁵", "Lowercase English letters only"],
    name: "sameLetters",
    params: [["a", "string", "String"], ["b", "string", "String"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: ["listen", "silent"], expected: true },
      { args: ["aab", "abb"], expected: false },
      { args: ["", ""], expected: true },
      { args: ["abc", "abcd"], expected: false },
    ],
  },
  {
    id: "first-unique",
    title: "First Letter Seen Once",
    difficulty: "Easy",
    minutes: 10,
    description:
      "Given a string `s`, return the index of the first letter that appears only once in the whole string. Return `-1` if every letter repeats.",
    examples: [
      { input: 's = "swiss"', output: "1", explanation: 'Both "w" and "i" appear once, and "w" comes first.' },
      { input: 's = "noon"', output: "-1" },
    ],
    constraints: ["0 ≤ s.length ≤ 10⁵", "Lowercase English letters only"],
    name: "firstUnique",
    params: [["s", "string", "String"]],
    returns: ["number", "int"],
    tests: [
      { args: ["swiss"], expected: 1 },
      { args: ["noon"], expected: -1 },
      { args: ["z"], expected: 0 },
      { args: ["aabbc"], expected: 4 },
    ],
  },
  {
    id: "group-anagrams",
    title: "Group Words by Their Letters",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Two words belong together when they use exactly the same letters, the same number of times, in any order.\n\nGiven a list `words`, put every word into its group and return the list of groups. A word with no partner gets a group of its own. If the same word appears twice in `words`, it appears twice in its group.\n\nThe groups can be in any order, and so can the words inside a group.",
    examples: [
      {
        input: 'words = ["stop","lamp","pots","palm","kite"]',
        output: '[["stop","pots"],["lamp","palm"],["kite"]]',
      },
      {
        input: 'words = ["to","too","ot"]',
        output: '[["to","ot"],["too"]]',
        explanation: '"too" has two o\'s, so it does not belong with "to".',
      },
    ],
    constraints: ["1 ≤ words.length ≤ 10⁴", "0 ≤ words[i].length ≤ 100", "Lowercase English letters only"],
    name: "groupWords",
    params: [["words", "string[]", "String[]"]],
    returns: ["string[][]", "List<List<String>>"],
    unordered: "deep",
    tests: [
      { args: [["stop", "lamp", "pots", "palm", "kite"]], expected: [["stop", "pots"], ["lamp", "palm"], ["kite"]] },
      { args: [["to", "too", "ot"]], expected: [["to", "ot"], ["too"]] },
      { args: [[""]], expected: [[""]] },
      { args: [["dog", "god", "dog"]], expected: [["dog", "god", "dog"]] },
      { args: [["ad", "bc", "", "cb"]], expected: [["ad"], ["bc", "cb"], [""]] },
    ],
  },
  {
    id: "longest-consecutive-run",
    title: "Longest Chain of Consecutive Numbers",
    difficulty: "Medium",
    minutes: 20,
    description:
      "A chain is a set of whole numbers that follow each other with no gaps, such as 6, 7, 8.\n\nGiven an unsorted array `nums`, return the length of the longest chain you can build from its numbers. The numbers of a chain can be anywhere in the array, in any order. Repeated numbers count once. Return `0` if the array is empty.\n\nAim for O(n) time.",
    examples: [
      { input: "nums = [14,3,12,5,13,40,4,15]", output: "4", explanation: "The chain 12, 13, 14, 15 is longer than 3, 4, 5." },
      { input: "nums = [8,6,8,7]", output: "3", explanation: "The chain is 6, 7, 8. The second 8 adds nothing." },
    ],
    constraints: ["0 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i] ≤ 10⁹"],
    name: "longestChain",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[14, 3, 12, 5, 13, 40, 4, 15]], expected: 4 },
      { args: [[8, 6, 8, 7]], expected: 3 },
      { args: [[]], expected: 0 },
      { args: [[1, -2, 0, -1, 10]], expected: 4 },
      { args: [[10, 30, 20]], expected: 1 },
    ],
  },
  {
    id: "count-runs-with-sum",
    title: "Count Runs That Add Up to K",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A run is one or more neighbouring numbers in an array.\n\nGiven an array `nums` and a number `k`, return how many runs add up to exactly `k`. Runs that start or end at different positions are counted separately, even if they hold the same numbers. The numbers can be negative.",
    examples: [
      { input: "nums = [2,-1,1,3,-2], k = 2", output: "3", explanation: "The runs are [2], [2,-1,1] and [1,3,-2]." },
      { input: "nums = [0,0], k = 0", output: "3", explanation: "Each 0 on its own, and both together." },
    ],
    constraints: ["1 ≤ nums.length ≤ 2 × 10⁴", "-1000 ≤ nums[i] ≤ 1000", "-10⁷ ≤ k ≤ 10⁷"],
    name: "countRuns",
    params: [["nums", "number[]", "int[]"], ["k", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[2, -1, 1, 3, -2], 2], expected: 3 },
      { args: [[0, 0], 0], expected: 3 },
      { args: [[5], -5], expected: 0 },
      { args: [[4, 4, 4, 4], 8], expected: 3 },
      { args: [[3, -3, 3], 3], expected: 3 },
    ],
  },
  {
    id: "majority-element",
    title: "Winner With Over Half the Votes",
    difficulty: "Easy",
    minutes: 10,
    description:
      "Each number in `votes` is the id of the candidate that one person voted for. One candidate got more than half of all the votes. Return the id of that candidate.\n\nFollow-up: can you do it with O(1) extra memory?",
    examples: [
      { input: "votes = [4,9,4,4,1]", output: "4", explanation: "Candidate 4 got 3 of the 5 votes." },
      { input: "votes = [6,2,2]", output: "2" },
    ],
    constraints: ["1 ≤ votes.length ≤ 10⁵", "1 ≤ votes[i] ≤ 10⁹", "There is always a candidate with more than half of the votes."],
    name: "findWinner",
    params: [["votes", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[4, 9, 4, 4, 1]], expected: 4 },
      { args: [[6, 2, 2]], expected: 2 },
      { args: [[7]], expected: 7 },
      { args: [[5, 5, 5, 8, 3, 8, 5]], expected: 5 },
      { args: [[1, 3, 2, 3, 3, 1, 3]], expected: 3 },
    ],
  },
  {
    id: "rotate-array",
    title: "Rotate an Array to the Right",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Move every number in `nums` to the right by `k` places. A number that goes past the end comes back in at the start. `k` can be larger than the length of the array.\n\nModify the input array in place, and aim for O(1) extra memory. The tests check the array itself, not a return value.",
    examples: [
      { input: "nums = [6,1,8,3,5], k = 2", output: "[3,5,6,1,8]", explanation: "The last two numbers, 3 and 5, come back in at the start." },
      { input: "nums = [9,4,7], k = 4", output: "[7,9,4]", explanation: "Three moves change nothing, so this is the same as moving by 1." },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "0 ≤ k ≤ 10⁹"],
    name: "rotateRight",
    params: [["nums", "number[]", "int[]"], ["k", "number", "int"]],
    returns: ["void", "void"],
    compare: "firstArg",
    tests: [
      { args: [[6, 1, 8, 3, 5], 2], expected: [3, 5, 6, 1, 8] },
      { args: [[9, 4, 7], 4], expected: [7, 9, 4] },
      { args: [[2, 3], 0], expected: [2, 3] },
      { args: [[5], 1000000000], expected: [5] },
      { args: [[1, 2, 3, 4], 8], expected: [1, 2, 3, 4] },
    ],
  },
  {
    id: "find-duplicate",
    title: "Find the Repeated Number",
    difficulty: "Medium",
    minutes: 30,
    description:
      "The array `nums` holds `n + 1` numbers, and each one is between `1` and `n`. That means at least one number must repeat. Here, exactly one number repeats, and it can appear two or more times.\n\nReturn the number that repeats. Do not change the array, and aim for O(1) extra memory.",
    examples: [
      { input: "nums = [3,1,4,2,3]", output: "3" },
      { input: "nums = [2,4,2,1,2]", output: "2", explanation: "2 appears three times. The number 3 is missing, which is allowed." },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁵", "1 ≤ nums[i] ≤ nums.length - 1", "Exactly one number appears more than once."],
    name: "findRepeated",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[3, 1, 4, 2, 3]], expected: 3 },
      { args: [[2, 4, 2, 1, 2]], expected: 2 },
      { args: [[1, 1]], expected: 1 },
      { args: [[3, 3, 3, 3]], expected: 3 },
      { args: [[1, 4, 6, 6, 2, 3, 5]], expected: 6 },
    ],
  },
  {
    id: "valid-sudoku",
    title: "Check a Sudoku Board",
    difficulty: "Medium",
    minutes: 25,
    description:
      'A sudoku board has 9 rows and 9 columns. It is also split into nine 3 by 3 boxes.\n\n`board` holds 9 strings, one per row. Each string has 9 characters: a digit from `1` to `9`, or `.` for an empty cell.\n\nReturn `true` if no digit appears twice in the same row, the same column or the same box. Otherwise return `false`. Only check the digits that are already there. The board does not need to be full, and it does not matter whether it can be solved.',
    examples: [
      {
        input:
          'board = ["1..4..7..",".5..8..2.","..9..3..6","2..5..8..",".6..9..3.","..1..4..7","3..6..9..",".7..1..4.","..2..5..8"]',
        output: "true",
      },
      {
        input:
          'board = ["1........",".1.......",".........",".........",".........",".........",".........",".........","........."]',
        output: "false",
        explanation: "The two 1s are in different rows and columns, but they share the top left box.",
      },
    ],
    constraints: ["board.length = 9", "board[i].length = 9", "Each character is a digit from 1 to 9 or a dot."],
    name: "checkSudoku",
    params: [["board", "string[]", "String[]"]],
    returns: ["boolean", "boolean"],
    tests: [
      {
        args: [["1..4..7..", ".5..8..2.", "..9..3..6", "2..5..8..", ".6..9..3.", "..1..4..7", "3..6..9..", ".7..1..4.", "..2..5..8"]],
        expected: true,
      },
      {
        args: [["1........", ".1.......", ".........", ".........", ".........", ".........", ".........", ".........", "........."]],
        expected: false,
      },
      {
        args: [[".........", ".........", ".........", "..7.....7", ".........", ".........", ".........", ".........", "........."]],
        expected: false,
      },
      {
        args: [["......4..", ".........", ".........", ".........", ".........", ".........", ".........", ".........", "......4.."]],
        expected: false,
      },
      {
        args: [["12345678.", ".........", ".........", ".........", ".........", "........9", ".........", ".........", "........."]],
        expected: true,
      },
    ],
  },
]);
