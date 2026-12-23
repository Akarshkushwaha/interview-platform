import { questionsOn } from "../question";

export const GRAPHS = questionsOn("Graphs and grids", [
  {
    id: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Medium",
    minutes: 25,
    description:
      'Given a `grid` of "1" (land) and "0" (water), return the number of islands.\n\nLand cells connect horizontally and vertically, not diagonally. Everything outside the grid is water.',
    examples: [
      { input: 'grid = [["1","1","0"],["0","1","0"],["0","0","1"]]', output: "2" },
    ],
    constraints: ["1 ≤ rows, columns ≤ 300"],
    name: "numIslands",
    params: [["grid", "string[][]", "char[][]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]], expected: 2 },
      { args: [[["0", "0"], ["0", "0"]]], expected: 0 },
      { args: [[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]], expected: 5 },
      { args: [[["1", "1"], ["1", "1"]]], expected: 1 },
    ],
  },
  {
    id: "spreading-fire",
    title: "Spreading Fire",
    difficulty: "Medium",
    minutes: 30,
    description:
      "In `grid`, `0` is empty ground, `1` is a tree and `2` is a burning tree. Every minute, fire spreads from each burning tree to the trees directly above, below, left and right of it.\n\nReturn how many minutes pass until no unburnt tree is left. Return `-1` if some tree never catches fire.",
    examples: [
      { input: "grid = [[2,1,1],[0,1,1]]", output: "3" },
      { input: "grid = [[2,0,1]]", output: "-1", explanation: "The empty ground stops the fire." },
    ],
    constraints: ["1 ≤ rows, columns ≤ 100"],
    name: "burnTime",
    params: [["grid", "number[][]", "int[][]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[[2, 1, 1], [0, 1, 1]]], expected: 3 },
      { args: [[[2, 0, 1]]], expected: -1 },
      { args: [[[0, 2]]], expected: 0 },
      { args: [[[2, 1, 1, 1, 2]]], expected: 2 },
    ],
  },
  {
    id: "course-order",
    title: "Can You Finish the Courses?",
    difficulty: "Medium",
    minutes: 30,
    description:
      "There are `count` courses numbered from `0`. Each pair `[a, b]` in `rules` means course `b` must be finished before course `a`.\n\nReturn `true` if there is an order in which all the courses can be finished.",
    examples: [
      { input: "count = 3, rules = [[1,0],[2,1]]", output: "true", explanation: "Take 0, then 1, then 2." },
      { input: "count = 2, rules = [[0,1],[1,0]]", output: "false", explanation: "Each course waits for the other." },
    ],
    constraints: ["1 ≤ count ≤ 2000", "0 ≤ rules.length ≤ 5000"],
    name: "canFinish",
    params: [["count", "number", "int"], ["rules", "number[][]", "int[][]"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [3, [[1, 0], [2, 1]]], expected: true },
      { args: [2, [[0, 1], [1, 0]]], expected: false },
      { args: [1, []], expected: true },
      { args: [5, [[1, 0], [2, 1], [3, 2], [1, 3]]], expected: false },
      { args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: true },
    ],
  },
  {
    id: "spiral-order",
    title: "Read a Grid in a Spiral",
    difficulty: "Medium",
    minutes: 25,
    description:
      "Given a rectangular `grid` of numbers, return all of them in spiral order: along the top row, down the right side, back along the bottom, up the left side, and then inwards.",
    examples: [
      { input: "grid = [[1,2,3],[4,5,6],[7,8,9]]", output: "[1,2,3,6,9,8,7,4,5]" },
      { input: "grid = [[1,2],[3,4],[5,6]]", output: "[1,2,4,6,5,3]" },
    ],
    constraints: ["1 ≤ rows, columns ≤ 100"],
    name: "spiral",
    params: [["grid", "number[][]", "int[][]"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
      { args: [[[1, 2], [3, 4], [5, 6]]], expected: [1, 2, 4, 6, 5, 3] },
      { args: [[[1, 2, 3, 4]]], expected: [1, 2, 3, 4] },
      { args: [[[1], [2], [3]]], expected: [1, 2, 3] },
    ],
  },
  {
    id: "paint-bucket",
    title: "Paint Bucket Tool",
    difficulty: "Easy",
    minutes: 15,
    description:
      "A picture is stored as a `grid` of colour numbers. A user clicks the cell at (`row`, `col`) with the paint bucket and picks the new colour `color`.\n\nThe clicked cell changes to `color`. So does every cell that has the same old colour and can be reached from the clicked cell by moving up, down, left or right through cells of that old colour. Diagonal moves do not count.\n\nReturn the picture after painting. You may change `grid` itself or build a new one, but you must return the result. Rows and columns are numbered from `0`.",
    examples: [
      {
        input: "grid = [[3,3,5],[3,5,5],[3,3,1]], row = 0, col = 0, color = 8",
        output: "[[8,8,5],[8,5,5],[8,8,1]]",
      },
      {
        input: "grid = [[4,4],[2,4]], row = 0, col = 1, color = 4",
        output: "[[4,4],[2,4]]",
        explanation: "The cell already has the new colour, so nothing changes.",
      },
    ],
    constraints: ["1 ≤ rows, columns ≤ 50", "0 ≤ grid[r][c], color ≤ 1000", "(row, col) is inside the grid."],
    name: "paintBucket",
    params: [["grid", "number[][]", "int[][]"], ["row", "number", "int"], ["col", "number", "int"], ["color", "number", "int"]],
    returns: ["number[][]", "int[][]"],
    tests: [
      { args: [[[3, 3, 5], [3, 5, 5], [3, 3, 1]], 0, 0, 8], expected: [[8, 8, 5], [8, 5, 5], [8, 8, 1]] },
      { args: [[[4, 4], [2, 4]], 0, 1, 4], expected: [[4, 4], [2, 4]] },
      { args: [[[1, 0], [0, 1]], 1, 1, 7], expected: [[1, 0], [0, 7]] },
      { args: [[[6]], 0, 0, 0], expected: [[0]] },
      { args: [[[2, 2, 2], [2, 9, 2]], 1, 2, 9], expected: [[9, 9, 9], [9, 9, 9]] },
    ],
  },
  {
    id: "turn-photo",
    title: "Turn a Photo Sideways",
    difficulty: "Medium",
    minutes: 20,
    description:
      "A square photo is stored as a `grid` of numbers. Turn it 90 degrees clockwise, so that the top row becomes the right column.\n\nChange `grid` in place with O(1) extra memory. The tests check the grid itself, not a return value.",
    examples: [
      { input: "grid = [[1,2],[3,4]]", output: "[[3,1],[4,2]]" },
      { input: "grid = [[5,0,2],[7,1,9],[3,8,4]]", output: "[[3,7,5],[8,1,0],[4,9,2]]" },
    ],
    constraints: ["1 ≤ grid.length ≤ 100", "The grid has as many columns as rows."],
    name: "turnPhoto",
    params: [["grid", "number[][]", "int[][]"]],
    returns: ["void", "void"],
    compare: "firstArg",
    tests: [
      { args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]] },
      { args: [[[5, 0, 2], [7, 1, 9], [3, 8, 4]]], expected: [[3, 7, 5], [8, 1, 0], [4, 9, 2]] },
      { args: [[[6]]], expected: [[6]] },
      {
        args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]],
        expected: [[13, 9, 5, 1], [14, 10, 6, 2], [15, 11, 7, 3], [16, 12, 8, 4]],
      },
    ],
  },
  {
    id: "friend-groups",
    title: "Count the Friend Groups",
    difficulty: "Medium",
    minutes: 20,
    description:
      "There are `count` people, numbered from `0`. Each pair `[a, b]` in `pairs` means `a` and `b` are friends with each other.\n\nTwo people are in the same group if they are friends, or if a chain of friends links them. A person with no friends is a group of one. Return the number of groups.",
    examples: [
      {
        input: "count = 6, pairs = [[0,3],[3,5],[1,2]]",
        output: "3",
        explanation: "The groups are 0, 3 and 5, then 1 and 2, then 4 alone.",
      },
      { input: "count = 3, pairs = []", output: "3" },
    ],
    constraints: ["1 ≤ count ≤ 2000", "0 ≤ pairs.length ≤ 5000", "0 ≤ a, b < count, and a ≠ b"],
    name: "friendGroups",
    params: [["count", "number", "int"], ["pairs", "number[][]", "int[][]"]],
    returns: ["number", "int"],
    tests: [
      { args: [6, [[0, 3], [3, 5], [1, 2]]], expected: 3 },
      { args: [3, []], expected: 3 },
      { args: [1, []], expected: 1 },
      { args: [5, [[0, 1], [1, 2], [2, 0], [3, 4]]], expected: 2 },
      { args: [4, [[0, 1], [2, 3], [1, 2]]], expected: 1 },
    ],
  },
  {
    id: "maze-exit",
    title: "Shortest Way Out of a Maze",
    difficulty: "Medium",
    minutes: 25,
    description:
      "In `grid`, `0` is an open cell and `1` is a wall. You start in the top left cell, and the exit is the bottom right cell. Each step moves you one cell up, down, left or right, and you can only stand on open cells.\n\nReturn the smallest number of steps needed to get to the exit. Count the moves, not the cells, so if the start is also the exit the answer is `0`. Return `-1` if you cannot get there, or if the start or the exit is a wall.",
    examples: [
      { input: "grid = [[0,0,1],[1,0,1],[1,0,0]]", output: "4", explanation: "Right, down, down, right." },
      { input: "grid = [[0,1],[1,0]]", output: "-1" },
    ],
    constraints: ["1 ≤ rows, columns ≤ 100"],
    name: "shortestWayOut",
    params: [["grid", "number[][]", "int[][]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[[0, 0, 1], [1, 0, 1], [1, 0, 0]]], expected: 4 },
      { args: [[[0, 1], [1, 0]]], expected: -1 },
      { args: [[[0]]], expected: 0 },
      { args: [[[1, 0], [0, 0]]], expected: -1 },
      { args: [[[0, 0, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 1, 1, 1], [0, 0, 0, 0]]], expected: 13 },
    ],
  },
  {
    id: "signal-time",
    title: "Signal to Every Tower",
    difficulty: "Medium",
    minutes: 30,
    description:
      "There are `count` radio towers, numbered from `0`. Each link `[a, b, delay]` in `links` means tower `a` can send a signal to tower `b`, and it takes `delay` seconds. Links work in one direction only.\n\nTower `start` sends a signal at time `0`. As soon as a tower gets the signal, it passes it on along all of its links at once.\n\nReturn how many seconds pass until every tower has the signal. Tower `start` has it from the beginning. Return `-1` if some tower never gets it.",
    examples: [
      {
        input: "count = 4, links = [[0,1,3],[1,2,4],[0,2,9],[2,3,2]], start = 0",
        output: "9",
        explanation: "Tower 1 gets it at 3, tower 2 at 7 (through tower 1), and tower 3 at 9.",
      },
      {
        input: "count = 3, links = [[0,1,5],[2,1,1]], start = 0",
        output: "-1",
        explanation: "Tower 2 can send, but no link leads to it.",
      },
    ],
    constraints: ["1 ≤ count ≤ 500, and 0 ≤ start < count", "0 ≤ links.length ≤ 5000", "0 ≤ a, b < count, a ≠ b, and 1 ≤ delay ≤ 100"],
    name: "signalTime",
    params: [["count", "number", "int"], ["links", "number[][]", "int[][]"], ["start", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [4, [[0, 1, 3], [1, 2, 4], [0, 2, 9], [2, 3, 2]], 0], expected: 9 },
      { args: [3, [[0, 1, 5], [2, 1, 1]], 0], expected: -1 },
      { args: [1, [], 0], expected: 0 },
      { args: [5, [[3, 0, 2], [3, 1, 10], [0, 1, 3], [1, 4, 1], [0, 4, 8], [3, 2, 5]], 3], expected: 6 },
      { args: [2, [[0, 1, 4]], 1], expected: -1 },
    ],
  },
  {
    id: "letter-steps",
    title: "Word to Word in Letter Steps",
    difficulty: "Hard",
    minutes: 35,
    description:
      "You want to turn the word `start` into the word `end`. In one step you replace a single letter with another letter. After every step, the word you have must be in the list `words`. That includes `end`, but `start` does not have to be in the list.\n\nReturn the smallest number of steps. Return `-1` if it cannot be done. If `start` and `end` are the same word, return `0`, even if that word is not in the list.",
    examples: [
      {
        input: 'start = "bag", end = "cot", words = ["bat","cat","cot","big"]',
        output: "3",
        explanation: "bag, bat, cat, cot. That is 3 steps.",
      },
      {
        input: 'start = "sun", end = "sky", words = ["sin","say","sky"]',
        output: "-1",
        explanation: 'From "sun" you can only get to "sin", and no other listed word is one letter away from it.',
      },
    ],
    constraints: [
      "1 ≤ start.length ≤ 8, and every word has the same length",
      "1 ≤ words.length ≤ 1000, with no repeats",
      "Lowercase English letters only",
    ],
    name: "letterSteps",
    params: [["start", "string", "String"], ["end", "string", "String"], ["words", "string[]", "String[]"]],
    returns: ["number", "int"],
    tests: [
      { args: ["bag", "cot", ["bat", "cat", "cot", "big"]], expected: 3 },
      { args: ["sun", "sky", ["sin", "say", "sky"]], expected: -1 },
      { args: ["dog", "dig", ["dot", "cog"]], expected: -1 },
      { args: ["pen", "pen", ["pan"]], expected: 0 },
      { args: ["map", "cup", ["mop", "cop", "cup", "mud"]], expected: 3 },
    ],
  },
]);
