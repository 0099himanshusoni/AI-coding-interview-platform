import { PrismaClient, Difficulty } from "../src/generated/prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import "dotenv/config"

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
})
const prisma = new PrismaClient({ adapter })

const problems = [
  {
    title: "Two Sum",
    slug: "two-sum",
    difficulty: "EASY" as Difficulty,
    description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.",
    constraints: JSON.stringify(["2 <= nums.length <= 10^4", "-10^9 <= nums[i] <= 10^9", "-10^9 <= target <= 10^9"]),
    starterCode: `function twoSum(nums, target) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]", explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]." },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
      { input: "nums = [3,3], target = 6", output: "[0,1]" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [2, 7, 11, 15], target: 9 }), expected: JSON.stringify([0, 1]), order: 0 },
      { input: JSON.stringify({ nums: [3, 2, 4], target: 6 }), expected: JSON.stringify([1, 2]), order: 1 },
      { input: JSON.stringify({ nums: [3, 3], target: 6 }), expected: JSON.stringify([0, 1]), order: 2 },
      { input: JSON.stringify({ nums: [1, 5, 8, 3], target: 9 }), expected: JSON.stringify([0, 2]), isHidden: true, order: 3 },
    ],
    hints: [
      { content: "A brute force approach would be to check every pair. Can you think of a more efficient way?", order: 0 },
      { content: "What if you store each number's index in a hash map as you iterate?", order: 1 },
      { content: "For each number, check if target - number exists in the hash map. If it does, you've found your pair.", order: 2 },
    ],
    solutions: [
      { approach: "brute_force", code: `function twoSum(nums, target) {\n  for (let i = 0; i < nums.length; i++) {\n    for (let j = i + 1; j < nums.length; j++) {\n      if (nums[i] + nums[j] === target) return [i, j];\n    }\n  }\n}`, explanation: "Check every pair of numbers. O(n²) time, O(1) space.", timeComplexity: "O(n²)", spaceComplexity: "O(1)" },
      { approach: "optimal", code: `function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) return [map.get(complement), i];\n    map.set(nums[i], i);\n  }\n}`, explanation: "Use a hash map to store seen numbers. O(n) time, O(n) space.", timeComplexity: "O(n)", spaceComplexity: "O(n)" },
    ],
    topics: ["Arrays", "Hash Maps"],
  },
  {
    title: "Valid Parentheses",
    slug: "valid-parentheses",
    difficulty: "EASY" as Difficulty,
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    constraints: JSON.stringify(["1 <= s.length <= 10^4", "s consists of parentheses only '()[]{}'"]),
    starterCode: `function isValid(s) {\n  // Your code here\n}`,
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "([)]"', output: "false" },
    ],
    testCases: [
      { input: JSON.stringify({ s: "()" }), expected: "true", order: 0 },
      { input: JSON.stringify({ s: "()[]{}" }), expected: "true", order: 1 },
      { input: JSON.stringify({ s: "(]" }), expected: "false", order: 2 },
      { input: JSON.stringify({ s: "([)]" }), expected: "false", order: 3 },
      { input: JSON.stringify({ s: "{[]}" }), expected: "true", isHidden: true, order: 4 },
    ],
    hints: [
      { content: "Think about using a stack data structure.", order: 0 },
      { content: "Push opening brackets onto the stack. When you see a closing bracket, check if it matches the top of the stack.", order: 1 },
      { content: "Use a hash map to pair closing brackets with their corresponding opening brackets.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function isValid(s) {\n  const stack = [];\n  const pairs = { ')': '(', '}': '{', ']': '[' };\n  for (const c of s) {\n    if (c in pairs) {\n      if (stack.pop() !== pairs[c]) return false;\n    } else {\n      stack.push(c);\n    }\n  }\n  return stack.length === 0;\n}`, explanation: "Use a stack to track opening brackets. O(n) time, O(n) space.", timeComplexity: "O(n)", spaceComplexity: "O(n)" },
    ],
    topics: ["Stack", "Strings"],
  },
  {
    title: "Reverse Linked List",
    slug: "reverse-linked-list",
    difficulty: "EASY" as Difficulty,
    description: "Given the head of a singly linked list, reverse the list, and return the reversed list.",
    constraints: JSON.stringify(["The number of nodes in the list is the range [0, 5000]", "-5000 <= Node.val <= 5000"]),
    starterCode: `function reverseList(head) {\n  // Your code here\n}`,
    examples: [
      { input: "head = [1,2,3,4,5]", output: "[5,4,3,2,1]" },
      { input: "head = [1,2]", output: "[2,1]" },
      { input: "head = []", output: "[]" },
    ],
    testCases: [
      { input: JSON.stringify({ head: [1, 2, 3, 4, 5] }), expected: JSON.stringify([5, 4, 3, 2, 1]), order: 0 },
      { input: JSON.stringify({ head: [1, 2] }), expected: JSON.stringify([2, 1]), order: 1 },
      { input: JSON.stringify({ head: [] }), expected: JSON.stringify([]), order: 2 },
    ],
    hints: [
      { content: "Think about changing the next pointer of each node.", order: 0 },
      { content: "Use a prev pointer to keep track of the previous node as you traverse.", order: 1 },
      { content: "Save the next node before changing the pointer, then advance.", order: 2 },
    ],
    solutions: [
      { approach: "iterative", code: `function reverseList(head) {\n  let prev = null;\n  let curr = head;\n  while (curr) {\n    const next = curr.next;\n    curr.next = prev;\n    prev = curr;\n    curr = next;\n  }\n  return prev;\n}`, explanation: "Iteratively reverse pointers. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
      { approach: "recursive", code: `function reverseList(head) {\n  if (!head || !head.next) return head;\n  const reversed = reverseList(head.next);\n  head.next.next = head;\n  head.next = null;\n  return reversed;\n}`, explanation: "Recursively reverse. O(n) time, O(n) space due to call stack.", timeComplexity: "O(n)", spaceComplexity: "O(n)" },
    ],
    topics: ["Linked Lists", "Recursion"],
  },
  {
    title: "Maximum Subarray",
    slug: "maximum-subarray",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
    constraints: JSON.stringify(["1 <= nums.length <= 10^5", "-10^4 <= nums[i] <= 10^4"]),
    starterCode: `function maxSubArray(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6", explanation: "The subarray [4,-1,2,1] has the largest sum 6." },
      { input: "nums = [1]", output: "1" },
      { input: "nums = [5,4,-1,7,8]", output: "23" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }), expected: "6", order: 0 },
      { input: JSON.stringify({ nums: [1] }), expected: "1", order: 1 },
      { input: JSON.stringify({ nums: [5, 4, -1, 7, 8] }), expected: "23", order: 2 },
      { input: JSON.stringify({ nums: [-1] }), expected: "-1", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Think about whether extending the current subarray is beneficial.", order: 0 },
      { content: "Kadane's algorithm: keep track of current sum and reset it if it goes negative.", order: 1 },
      { content: "At each step, decide: extend the current subarray or start a new one?", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function maxSubArray(nums) {\n  let maxSum = nums[0];\n  let currSum = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    currSum = Math.max(nums[i], currSum + nums[i]);\n    maxSum = Math.max(maxSum, currSum);\n  }\n  return maxSum;\n}`, explanation: "Kadane's algorithm. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Dynamic Programming"],
  },
  {
    title: "Product of Array Except Self",
    slug: "product-of-array-except-self",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an integer array nums, return an array answer such that answer[i] is equal to the product of all the elements of nums except nums[i].\n\nYou must solve it without using division and in O(n) time.",
    constraints: JSON.stringify(["2 <= nums.length <= 10^5", "-30 <= nums[i] <= 30"]),
    starterCode: `function productExceptSelf(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [1, 2, 3, 4] }), expected: JSON.stringify([24, 12, 8, 6]), order: 0 },
      { input: JSON.stringify({ nums: [-1, 1, 0, -3, 3] }), expected: JSON.stringify([0, 0, 9, 0, 0]), order: 1 },
    ],
    hints: [
      { content: "Think about using prefix and suffix products.", order: 0 },
      { content: "Calculate the product of all elements to the left of each index, then multiply by the product of all elements to the right.", order: 1 },
      { content: "You can do this with two passes: one left-to-right and one right-to-left.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function productExceptSelf(nums) {\n  const result = new Array(nums.length).fill(1);\n  let prefix = 1;\n  for (let i = 0; i < nums.length; i++) {\n    result[i] = prefix;\n    prefix *= nums[i];\n  }\n  let suffix = 1;\n  for (let i = nums.length - 1; i >= 0; i--) {\n    result[i] *= suffix;\n    suffix *= nums[i];\n  }\n  return result;\n}`, explanation: "Prefix and suffix products. O(n) time, O(1) extra space (excluding output).", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Prefix Sum"],
  },
  {
    title: "LRU Cache",
    slug: "lru-cache",
    difficulty: "MEDIUM" as Difficulty,
    description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class:\n- LRUCache(capacity) Initialize the LRU cache with positive size capacity.\n- get(key) Return the value of the key if the key exists, otherwise return -1.\n- put(key, value) Update the value of the key if the key exists. Otherwise, add the key-value pair to the cache. If the number of keys exceeds the capacity, evict the least recently used key.",
    constraints: JSON.stringify(["1 <= capacity <= 3000", "0 <= key <= 10^4", "0 <= value <= 10^5", "At most 2 * 10^5 calls will be made to get and put."]),
    starterCode: `class LRUCache {\n  constructor(capacity) {\n    \n  }\n\n  get(key) {\n    \n  }\n\n  put(key, value) {\n    \n  }\n}`,
    examples: [
      { input: 'LRUCache lRUCache = new LRUCache(2);\nlRUCache.put(1, 1);\nlRUCache.put(2, 2);\nlRUCache.get(1);\nlRUCache.put(3, 3);\nlRUCache.get(2);\nlRUCache.put(4, 4);\nlRUCache.get(1);\nlRUCache.get(3);\nlRUCache.get(4);', output: "[null, null, null, 1, null, -1, null, -1, 3, 4]" },
    ],
    testCases: [
      { input: JSON.stringify({ operations: ["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"], args: [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]] }), expected: JSON.stringify([null, null, null, 1, null, -1, null, -1, 3, 4]), order: 0 },
    ],
    hints: [
      { content: "You need O(1) operations. A hash map alone won't maintain order.", order: 0 },
      { content: "Combine a hash map with a doubly linked list.", order: 1 },
      { content: "The hash map stores key -> node references. The linked list maintains usage order.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.map = new Map();\n  }\n\n  get(key) {\n    if (!this.map.has(key)) return -1;\n    const value = this.map.get(key);\n    this.map.delete(key);\n    this.map.set(key, value);\n    return value;\n  }\n\n  put(key, value) {\n    if (this.map.has(key)) this.map.delete(key);\n    this.map.set(key, value);\n    if (this.map.size > this.capacity) {\n      const firstKey = this.map.keys().next().value;\n      this.map.delete(firstKey);\n    }\n  }\n}`, explanation: "Using JS Map which maintains insertion order. O(1) amortized for all operations.", timeComplexity: "O(1)", spaceComplexity: "O(capacity)" },
    ],
    topics: ["Hash Maps", "Design", "Linked Lists"],
  },
  {
    title: "Merge K Sorted Lists",
    slug: "merge-k-sorted-lists",
    difficulty: "HARD" as Difficulty,
    description: "You are given an array of k linked-lists lists, each linked-list is sorted in ascending order.\n\nMerge all the linked-lists into one sorted linked-list and return it.",
    constraints: JSON.stringify(["k == lists.length", "0 <= k <= 10^4", "0 <= lists[i].length <= 500", "-10^4 <= lists[i][j] <= 10^4"]),
    starterCode: `function mergeKLists(lists) {\n  // Your code here\n}`,
    examples: [
      { input: "lists = [[1,4,5],[1,3,4],[2,6]]", output: "[1,1,2,3,4,4,5,6]" },
      { input: "lists = []", output: "[]" },
      { input: "lists = [[]]", output: "[]" },
    ],
    testCases: [
      { input: JSON.stringify({ lists: [[1, 4, 5], [1, 3, 4], [2, 6]] }), expected: JSON.stringify([1, 1, 2, 3, 4, 4, 5, 6]), order: 0 },
      { input: JSON.stringify({ lists: [] }), expected: JSON.stringify([]), order: 1 },
    ],
    hints: [
      { content: "Think about using a min-heap/priority queue.", order: 0 },
      { content: "Start by pushing the head of each list into a min-heap. Then repeatedly extract the min and add the next node.", order: 1 },
      { content: "Alternatively, use divide and conquer: merge pairs of lists recursively.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function mergeKLists(lists) {\n  if (!lists.length) return null;\n  \n  function mergeTwo(l1, l2) {\n    const dummy = new ListNode(0);\n    let curr = dummy;\n    while (l1 && l2) {\n      if (l1.val < l2.val) { curr.next = l1; l1 = l1.next; }\n      else { curr.next = l2; l2 = l2.next; }\n      curr = curr.next;\n    }\n    curr.next = l1 || l2;\n    return dummy.next;\n  }\n\n  while (lists.length > 1) {\n    const merged = [];\n    for (let i = 0; i < lists.length; i += 2) {\n      const l1 = lists[i];\n      const l2 = i + 1 < lists.length ? lists[i + 1] : null;\n      merged.push(mergeTwo(l1, l2));\n    }\n    lists = merged;\n  }\n  return lists[0];\n}`, explanation: "Divide and conquer approach. O(N log k) time, O(1) extra space.", timeComplexity: "O(N log k)", spaceComplexity: "O(1)" },
    ],
    topics: ["Linked Lists", "Divide and Conquer", "Heap"],
  },
  {
    title: "Longest Substring Without Repeating Characters",
    slug: "longest-substring-without-repeating-characters",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    constraints: JSON.stringify(["0 <= s.length <= 5 * 10^4", "s consists of English letters, digits, symbols and spaces."]),
    starterCode: `function lengthOfLongestSubstring(s) {\n  // Your code here\n}`,
    examples: [
      { input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: "1" },
      { input: 's = "pwwkew"', output: "3", explanation: 'The answer is "wke", with the length of 3.' },
    ],
    testCases: [
      { input: JSON.stringify({ s: "abcabcbb" }), expected: "3", order: 0 },
      { input: JSON.stringify({ s: "bbbbb" }), expected: "1", order: 1 },
      { input: JSON.stringify({ s: "pwwkew" }), expected: "3", order: 2 },
      { input: JSON.stringify({ s: "" }), expected: "0", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Use a sliding window approach with two pointers.", order: 0 },
      { content: "Use a hash set to track characters in the current window.", order: 1 },
      { content: "When you find a duplicate, move the left pointer past the previous occurrence.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function lengthOfLongestSubstring(s) {\n  let left = 0, maxLen = 0;\n  const seen = new Set();\n  for (let right = 0; right < s.length; right++) {\n    while (seen.has(s[right])) {\n      seen.delete(s[left]);\n      left++;\n    }\n    seen.add(s[right]);\n    maxLen = Math.max(maxLen, right - left + 1);\n  }\n  return maxLen;\n}`, explanation: "Sliding window with hash set. O(n) time, O(min(n, m)) space where m is charset size.", timeComplexity: "O(n)", spaceComplexity: "O(min(n, m))" },
    ],
    topics: ["Strings", "Sliding Window", "Hash Sets"],
  },
  {
    title: "Climbing Stairs",
    slug: "climbing-stairs",
    difficulty: "EASY" as Difficulty,
    description: "You are climbing a staircase. It takes n steps to reach the top.\n\nEach time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
    constraints: JSON.stringify(["1 <= n <= 45"]),
    starterCode: `function climbStairs(n) {\n  // Your code here\n}`,
    examples: [
      { input: "n = 2", output: "2", explanation: "There are two ways: 1+1, 2" },
      { input: "n = 3", output: "3", explanation: "There are three ways: 1+1+1, 1+2, 2+1" },
    ],
    testCases: [
      { input: JSON.stringify({ n: 2 }), expected: "2", order: 0 },
      { input: JSON.stringify({ n: 3 }), expected: "3", order: 1 },
      { input: JSON.stringify({ n: 5 }), expected: "8", isHidden: true, order: 2 },
    ],
    hints: [
      { content: "This is a classic Fibonacci-style dynamic programming problem.", order: 0 },
      { content: "To reach step i, you can come from step i-1 (1 step) or step i-2 (2 steps).", order: 1 },
      { content: "dp[i] = dp[i-1] + dp[i-2]. Start with dp[1] = 1 and dp[2] = 2.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function climbStairs(n) {\n  if (n <= 2) return n;\n  let prev = 1, curr = 2;\n  for (let i = 3; i <= n; i++) {\n    const next = prev + curr;\n    prev = curr;\n    curr = next;\n  }\n  return curr;\n}`, explanation: "Fibonacci with O(1) space. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Dynamic Programming"],
  },
  {
    title: "Binary Tree Level Order Traversal",
    slug: "binary-tree-level-order-traversal",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).",
    constraints: JSON.stringify(["The number of nodes in the tree is in the range [0, 2000]", "-1000 <= Node.val <= 1000"]),
    starterCode: `function levelOrder(root) {\n  // Your code here\n}`,
    examples: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]" },
      { input: "root = [1]", output: "[[1]]" },
      { input: "root = []", output: "[]" },
    ],
    testCases: [
      { input: JSON.stringify({ root: [3, 9, 20, null, null, 15, 7] }), expected: JSON.stringify([[3], [9, 20], [15, 7]]), order: 0 },
      { input: JSON.stringify({ root: [1] }), expected: JSON.stringify([[1]]), order: 1 },
      { input: JSON.stringify({ root: [] }), expected: JSON.stringify([]), order: 2 },
    ],
    hints: [
      { content: "Use a queue to perform a breadth-first search.", order: 0 },
      { content: "Process nodes level by level. Get the size of the queue at the start of each level.", order: 1 },
      { content: "For each level, pop all nodes at that level and push their children.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function levelOrder(root) {\n  if (!root) return [];\n  const result = [];\n  const queue = [root];\n  while (queue.length) {\n    const levelSize = queue.length;\n    const level = [];\n    for (let i = 0; i < levelSize; i++) {\n      const node = queue.shift();\n      level.push(node.val);\n      if (node.left) queue.push(node.left);\n      if (node.right) queue.push(node.right);\n    }\n    result.push(level);\n  }\n  return result;\n}`, explanation: "BFS using a queue. O(n) time, O(n) space.", timeComplexity: "O(n)", spaceComplexity: "O(n)" },
    ],
    topics: ["Trees", "BFS"],
  },
  {
    title: "FizzBuzz",
    slug: "fizz-buzz",
    difficulty: "EASY" as Difficulty,
    description: "Given an integer n, return a string array answer (1-indexed) where:\n\n- answer[i] == \"FizzBuzz\" if i is divisible by 3 and 5.\n- answer[i] == \"Fizz\" if i is divisible by 3.\n- answer[i] == \"Buzz\" if i is divisible by 5.\n- answer[i] == i (as a string) otherwise.",
    constraints: JSON.stringify(["1 <= n <= 10^4"]),
    starterCode: `function fizzBuzz(n) {\n  // Your code here\n}`,
    examples: [
      { input: "n = 3", output: '["1","2","Fizz"]' },
      { input: "n = 5", output: '["1","2","Fizz","4","Buzz"]' },
      { input: "n = 15", output: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]' },
    ],
    testCases: [
      { input: JSON.stringify({ n: 3 }), expected: JSON.stringify(["1", "2", "Fizz"]), order: 0 },
      { input: JSON.stringify({ n: 5 }), expected: JSON.stringify(["1", "2", "Fizz", "4", "Buzz"]), order: 1 },
      { input: JSON.stringify({ n: 1 }), expected: JSON.stringify(["1"]), isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Iterate from 1 to n and check divisibility conditions in the right order.", order: 0 },
      { content: "Check for divisibility by 15 first (since 15 is divisible by both 3 and 5).", order: 1 },
      { content: "Use modulo operator (%) to check divisibility.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function fizzBuzz(n) {\n  const result = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) result.push("FizzBuzz");\n    else if (i % 3 === 0) result.push("Fizz");\n    else if (i % 5 === 0) result.push("Buzz");\n    else result.push(String(i));\n  }\n  return result;\n}`, explanation: "Iterate and check divisibility. O(n) time, O(1) extra space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Strings", "Math"],
  },
  {
    title: "Palindrome Number",
    slug: "palindrome-number",
    difficulty: "EASY" as Difficulty,
    description: "Given an integer x, return true if x is a palindrome, and false otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward.",
    constraints: JSON.stringify(["-2^31 <= x <= 2^31 - 1"]),
    starterCode: `function isPalindrome(x) {\n  // Your code here\n}`,
    examples: [
      { input: "x = 121", output: "true", explanation: "121 reads as 121 from left to right and from right to left." },
      { input: "x = -121", output: "false", explanation: "From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome." },
      { input: "x = 10", output: "false" },
    ],
    testCases: [
      { input: JSON.stringify({ x: 121 }), expected: "true", order: 0 },
      { input: JSON.stringify({ x: -121 }), expected: "false", order: 1 },
      { input: JSON.stringify({ x: 10 }), expected: "false", order: 2 },
      { input: JSON.stringify({ x: 0 }), expected: "true", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Negative numbers cannot be palindromes due to the minus sign.", order: 0 },
      { content: "Try reversing half of the number and compare with the other half.", order: 1 },
      { content: "You can extract the last digit using x % 10 and build the reversed number.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function isPalindrome(x) {\n  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;\n  let reversed = 0;\n  while (x > reversed) {\n    reversed = reversed * 10 + (x % 10);\n    x = Math.floor(x / 10);\n  }\n  return x === reversed || x === Math.floor(reversed / 10);\n}`, explanation: "Reverse half the number. O(log n) time, O(1) space.", timeComplexity: "O(log n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Math"],
  },
  {
    title: "Find Max in Array",
    slug: "find-max-in-array",
    difficulty: "EASY" as Difficulty,
    description: "Given an array of integers nums, find and return the maximum element in the array.",
    constraints: JSON.stringify(["1 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"]),
    starterCode: `function findMax(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [3, 7, 2, 9, 5]", output: "9" },
      { input: "nums = [-5, -2, -10, -1]", output: "-1" },
      { input: "nums = [100]", output: "100" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [3, 7, 2, 9, 5] }), expected: "9", order: 0 },
      { input: JSON.stringify({ nums: [-5, -2, -10, -1] }), expected: "-1", order: 1 },
      { input: JSON.stringify({ nums: [100] }), expected: "100", order: 2 },
      { input: JSON.stringify({ nums: [-1, -2, -3] }), expected: "-1", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Initialize max to the first element and iterate through the array.", order: 0 },
      { content: "Compare each element with the current max and update if larger.", order: 1 },
      { content: "You can also use Math.max with spread operator for a concise solution.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function findMax(nums) {\n  let max = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    if (nums[i] > max) max = nums[i];\n  }\n  return max;\n}`, explanation: "Linear scan. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays"],
  },
  {
    title: "Count Vowels",
    slug: "count-vowels",
    difficulty: "EASY" as Difficulty,
    description: "Given a string s, return the number of vowels (a, e, i, o, u) in the string. The check is case-insensitive.",
    constraints: JSON.stringify(["0 <= s.length <= 10^5", "s consists of printable ASCII characters."]),
    starterCode: `function countVowels(s) {\n  // Your code here\n}`,
    examples: [
      { input: 's = "hello"', output: "2", explanation: "e and o are vowels." },
      { input: 's = "AEIOU"', output: "5" },
      { input: 's = "bcdfg"', output: "0" },
    ],
    testCases: [
      { input: JSON.stringify({ s: "hello" }), expected: "2", order: 0 },
      { input: JSON.stringify({ s: "AEIOU" }), expected: "5", order: 1 },
      { input: JSON.stringify({ s: "bcdfg" }), expected: "0", order: 2 },
      { input: JSON.stringify({ s: "" }), expected: "0", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Convert the string to lowercase for case-insensitive comparison.", order: 0 },
      { content: "Use a set of vowels for O(1) lookup.", order: 1 },
      { content: "Iterate through each character and increment a counter when a vowel is found.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function countVowels(s) {\n  const vowels = new Set(['a', 'e', 'i', 'o', 'u']);\n  let count = 0;\n  for (const c of s.toLowerCase()) {\n    if (vowels.has(c)) count++;\n  }\n  return count;\n}`, explanation: "Iterate with a vowel set. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Strings"],
  },
  {
    title: "Reverse String",
    slug: "reverse-string",
    difficulty: "EASY" as Difficulty,
    description: "Write a function that reverses a string. The input string is given as an array of characters s.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.",
    constraints: JSON.stringify(["1 <= s.length <= 10^5", "s[i] is a printable ASCII character."]),
    starterCode: `function reverseString(s) {\n  // Your code here\n}`,
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
    testCases: [
      { input: JSON.stringify({ s: ["h", "e", "l", "l", "o"] }), expected: JSON.stringify(["o", "l", "l", "e", "h"]), order: 0 },
      { input: JSON.stringify({ s: ["H", "a", "n", "n", "a", "h"] }), expected: JSON.stringify(["h", "a", "n", "n", "a", "H"]), order: 1 },
      { input: JSON.stringify({ s: ["a"] }), expected: JSON.stringify(["a"]), isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Use two pointers: one at the start and one at the end.", order: 0 },
      { content: "Swap the characters at the two pointers and move them towards the center.", order: 1 },
      { content: "Stop when the pointers meet or cross.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function reverseString(s) {\n  let left = 0, right = s.length - 1;\n  while (left < right) {\n    [s[left], s[right]] = [s[right], s[left]];\n    left++;\n    right--;\n  }\n}`, explanation: "Two-pointer swap. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Strings", "Two Pointers"],
  },
  {
    title: "Remove Duplicates from Sorted Array",
    slug: "remove-duplicates-from-sorted-array",
    difficulty: "EASY" as Difficulty,
    description: "Given an integer array nums sorted in non-decreasing order, remove the duplicates in-place such that each unique element appears only once. The relative order of the elements should be kept the same. Then return the number of unique elements in nums.",
    constraints: JSON.stringify(["1 <= nums.length <= 3 * 10^4", "-100 <= nums[i] <= 100", "nums is sorted in non-decreasing order."]),
    starterCode: `function removeDuplicates(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [1,1,2]", output: "2, nums = [1,2,_]", explanation: "Your function should return 2, with the first two elements being 1 and 2." },
      { input: "nums = [0,0,1,1,1,2,2,3,3,4]", output: "5, nums = [0,1,2,3,4,_,_,_,_,_]", explanation: "Your function should return 5." },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [1, 1, 2] }), expected: "2", order: 0 },
      { input: JSON.stringify({ nums: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4] }), expected: "5", order: 1 },
      { input: JSON.stringify({ nums: [1, 2, 3] }), expected: "3", isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Since the array is sorted, duplicates are adjacent.", order: 0 },
      { content: "Use a slow pointer to track the position to insert the next unique element.", order: 1 },
      { content: "Iterate with a fast pointer; when nums[fast] != nums[slow], advance slow and copy nums[fast] to nums[slow].", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function removeDuplicates(nums) {\n  if (nums.length === 0) return 0;\n  let k = 1;\n  for (let i = 1; i < nums.length; i++) {\n    if (nums[i] !== nums[k - 1]) {\n      nums[k] = nums[i];\n      k++;\n    }\n  }\n  return k;\n}`, explanation: "Two-pointer technique. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Two Pointers"],
  },
  {
    title: "Plus One",
    slug: "plus-one",
    difficulty: "EASY" as Difficulty,
    description: "You are given a large integer represented as an integer array digits, where each digits[i] is the ith digit of the integer. The digits are ordered from most significant to least significant in left-to-right order. The large integer does not contain any leading 0's.\n\nIncrement the large integer by one and return the resulting array of digits.",
    constraints: JSON.stringify(["1 <= digits.length <= 100", "0 <= digits[i] <= 9", "digits does not contain any leading 0's."]),
    starterCode: `function plusOne(digits) {\n  // Your code here\n}`,
    examples: [
      { input: "digits = [1,2,3]", output: "[1,2,4]", explanation: "The array represents 123. 123 + 1 = 124." },
      { input: "digits = [4,3,2,1]", output: "[4,3,2,2]" },
      { input: "digits = [9]", output: "[1,0]", explanation: "The array represents 9. 9 + 1 = 10." },
    ],
    testCases: [
      { input: JSON.stringify({ digits: [1, 2, 3] }), expected: JSON.stringify([1, 2, 4]), order: 0 },
      { input: JSON.stringify({ digits: [4, 3, 2, 1] }), expected: JSON.stringify([4, 3, 2, 2]), order: 1 },
      { input: JSON.stringify({ digits: [9] }), expected: JSON.stringify([1, 0]), order: 2 },
      { input: JSON.stringify({ digits: [9, 9, 9] }), expected: JSON.stringify([1, 0, 0, 0]), isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Start from the least significant digit (rightmost).", order: 0 },
      { content: "If a digit is less than 9, just increment it and return.", order: 1 },
      { content: "If a digit is 9, set it to 0 and carry over to the next digit to the left.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function plusOne(digits) {\n  for (let i = digits.length - 1; i >= 0; i--) {\n    if (digits[i] < 9) {\n      digits[i]++;\n      return digits;\n    }\n    digits[i] = 0;\n  }\n  digits.unshift(1);\n  return digits;\n}`, explanation: "Process from right to left, handling carry. O(n) time, O(1) space (or O(n) in worst case when prepending).", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Math"],
  },
  {
    title: "Single Number",
    slug: "single-number",
    difficulty: "EASY" as Difficulty,
    description: "Given a non-empty array of integers nums, every element appears twice except for one. Find that single one.\n\nYou must implement a solution with linear runtime complexity and use only constant extra space.",
    constraints: JSON.stringify(["1 <= nums.length <= 3 * 10^4", "-3 * 10^4 <= nums[i] <= 3 * 10^4", "Each element appears twice except for one."]),
    starterCode: `function singleNumber(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [2,2,1]", output: "1" },
      { input: "nums = [4,1,2,1,2]", output: "4" },
      { input: "nums = [1]", output: "1" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [2, 2, 1] }), expected: "1", order: 0 },
      { input: JSON.stringify({ nums: [4, 1, 2, 1, 2] }), expected: "4", order: 1 },
      { input: JSON.stringify({ nums: [1] }), expected: "1", order: 2 },
      { input: JSON.stringify({ nums: [-1, -1, 0] }), expected: "0", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Think about using XOR operation. a XOR a = 0 and a XOR 0 = a.", order: 0 },
      { content: "XOR is commutative and associative, so the order doesn't matter.", order: 1 },
      { content: "XOR all numbers together. Pairs cancel each other out, leaving the single number.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function singleNumber(nums) {\n  let result = 0;\n  for (const num of nums) {\n    result ^= num;\n  }\n  return result;\n}`, explanation: "XOR all elements. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Bit Manipulation"],
  },
  {
    title: "Merge Sorted Array",
    slug: "merge-sorted-array",
    difficulty: "EASY" as Difficulty,
    description: "You are given two integer arrays nums1 and nums2, sorted in non-decreasing order, and two integers m and n, representing the number of elements in nums1 and nums2 respectively.\n\nMerge nums1 and nums2 into a single array sorted in non-decreasing order.\n\nThe final sorted array should not be returned by the function, but instead be stored inside the array nums1. To accommodate this, nums1 has a length of m + n, where the first m elements denote the elements that should be merged, and the last n elements are set to 0 and should be ignored.",
    constraints: JSON.stringify(["nums1.length == m + n", "nums2.length == n", "0 <= m, n <= 200", "1 <= m + n <= 200", "-10^9 <= nums1[i], nums2[i] <= 10^9"]),
    starterCode: `function merge(nums1, m, nums2, n) {\n  // Your code here\n}`,
    examples: [
      { input: "nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3", output: "[1,2,2,3,5,6]" },
      { input: "nums1 = [1], m = 1, nums2 = [], n = 0", output: "[1]" },
      { input: "nums1 = [0], m = 0, nums2 = [1], n = 1", output: "[1]" },
    ],
    testCases: [
      { input: JSON.stringify({ nums1: [1, 2, 3, 0, 0, 0], m: 3, nums2: [2, 5, 6], n: 3 }), expected: JSON.stringify([1, 2, 2, 3, 5, 6]), order: 0 },
      { input: JSON.stringify({ nums1: [1], m: 1, nums2: [], n: 0 }), expected: JSON.stringify([1]), order: 1 },
      { input: JSON.stringify({ nums1: [0], m: 0, nums2: [1], n: 1 }), expected: JSON.stringify([1]), order: 2 },
      { input: JSON.stringify({ nums1: [4, 5, 6, 0, 0, 0], m: 3, nums2: [1, 2, 3], n: 3 }), expected: JSON.stringify([1, 2, 3, 4, 5, 6]), isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Start filling from the end of nums1 where the extra space is.", order: 0 },
      { content: "Use three pointers: one for the current position in nums1 (from end), and one each for the last elements of nums1 and nums2.", order: 1 },
      { content: "Compare the last valid elements and place the larger one at the end of nums1.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function merge(nums1, m, nums2, n) {\n  let i = m - 1, j = n - 1, k = m + n - 1;\n  while (j >= 0) {\n    if (i >= 0 && nums1[i] > nums2[j]) {\n      nums1[k] = nums1[i];\n      i--;\n    } else {\n      nums1[k] = nums2[j];\n      j--;\n    }\n    k--;\n  }\n}`, explanation: "Merge from the end. O(m + n) time, O(1) space.", timeComplexity: "O(m + n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Two Pointers"],
  },
  {
    title: "Contains Duplicate",
    slug: "contains-duplicate",
    difficulty: "EASY" as Difficulty,
    description: "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.",
    constraints: JSON.stringify(["1 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"]),
    starterCode: `function containsDuplicate(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [1,2,3,1]", output: "true" },
      { input: "nums = [1,2,3,4]", output: "false" },
      { input: "nums = [1,1,1,3,3,4,3,2,4,2]", output: "true" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [1, 2, 3, 1] }), expected: "true", order: 0 },
      { input: JSON.stringify({ nums: [1, 2, 3, 4] }), expected: "false", order: 1 },
      { input: JSON.stringify({ nums: [1, 1, 1, 3, 3, 4, 3, 2, 4, 2] }), expected: "true", order: 2 },
      { input: JSON.stringify({ nums: [] }), expected: "false", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "A brute-force approach would compare every pair, but that's too slow.", order: 0 },
      { content: "Use a hash set to track seen numbers.", order: 1 },
      { content: "If adding a number to the set returns false (already exists), return true.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function containsDuplicate(nums) {\n  const seen = new Set();\n  for (const num of nums) {\n    if (seen.has(num)) return true;\n    seen.add(num);\n  }\n  return false;\n}`, explanation: "Use a hash set. O(n) time, O(n) space.", timeComplexity: "O(n)", spaceComplexity: "O(n)" },
    ],
    topics: ["Arrays", "Hash Sets"],
  },
  {
    title: "3Sum",
    slug: "3sum",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.\n\nNotice that the solution set must not contain duplicate triplets.",
    constraints: JSON.stringify(["3 <= nums.length <= 3000", "-10^5 <= nums[i] <= 10^5"]),
    starterCode: `function threeSum(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" },
      { input: "nums = [0,1,1]", output: "[]" },
      { input: "nums = [0,0,0]", output: "[[0,0,0]]" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [-1, 0, 1, 2, -1, -4] }), expected: JSON.stringify([[-1, -1, 2], [-1, 0, 1]]), order: 0 },
      { input: JSON.stringify({ nums: [0, 1, 1] }), expected: JSON.stringify([]), order: 1 },
      { input: JSON.stringify({ nums: [0, 0, 0] }), expected: JSON.stringify([[0, 0, 0]]), order: 2 },
      { input: JSON.stringify({ nums: [1, 2, -2, -1] }), expected: JSON.stringify([]), isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Sort the array first to make duplicate handling easier.", order: 0 },
      { content: "Fix one element and use two pointers for the remaining two.", order: 1 },
      { content: "Skip duplicates by comparing with the previous element to avoid duplicate triplets.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function threeSum(nums) {\n  nums.sort((a, b) => a - b);\n  const result = [];\n  for (let i = 0; i < nums.length - 2; i++) {\n    if (i > 0 && nums[i] === nums[i - 1]) continue;\n    let left = i + 1, right = nums.length - 1;\n    while (left < right) {\n      const sum = nums[i] + nums[left] + nums[right];\n      if (sum === 0) {\n        result.push([nums[i], nums[left], nums[right]]);\n        while (left < right && nums[left] === nums[left + 1]) left++;\n        while (left < right && nums[right] === nums[right - 1]) right--;\n        left++;\n        right--;\n      } else if (sum < 0) {\n        left++;\n      } else {\n        right--;\n      }\n    }\n  }\n  return result;\n}`, explanation: "Sort + two-pointer. O(n²) time, O(1) extra space (excluding output).", timeComplexity: "O(n²)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Two Pointers", "Sorting"],
  },
  {
    title: "Group Anagrams",
    slug: "group-anagrams",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an array of strings strs, group the anagrams together. You can return the answer in any order.\n\nAn anagram is a word formed by rearranging the letters of another word, using all the original letters exactly once.",
    constraints: JSON.stringify(["1 <= strs.length <= 10^4", "0 <= strs[i].length <= 100", "strs[i] consists of lowercase English letters."]),
    starterCode: `function groupAnagrams(strs) {\n  // Your code here\n}`,
    examples: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' },
      { input: 'strs = [""]', output: '[[""]]' },
      { input: 'strs = ["a"]', output: '[["a"]]' },
    ],
    testCases: [
      { input: JSON.stringify({ strs: ["eat", "tea", "tan", "ate", "nat", "bat"] }), expected: JSON.stringify([["bat"], ["nat", "tan"], ["ate", "eat", "tea"]]), order: 0 },
      { input: JSON.stringify({ strs: [""] }), expected: JSON.stringify([[""]]), order: 1 },
      { input: JSON.stringify({ strs: ["a"] }), expected: JSON.stringify([["a"]]), order: 2 },
      { input: JSON.stringify({ strs: ["cab", "bac", "abc"] }), expected: JSON.stringify([["cab", "bac", "abc"]]), isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Anagrams have the same characters when sorted.", order: 0 },
      { content: "Use a hash map where the key is the sorted version of the string.", order: 1 },
      { content: "You can also use character count arrays as keys.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function groupAnagrams(strs) {\n  const map = new Map();\n  for (const s of strs) {\n    const key = s.split('').sort().join('');\n    if (!map.has(key)) map.set(key, []);\n    map.get(key).push(s);\n  }\n  return Array.from(map.values());\n}`, explanation: "Hash map with sorted string keys. O(n * k log k) time, O(n * k) space where k is max string length.", timeComplexity: "O(n * k log k)", spaceComplexity: "O(n * k)" },
    ],
    topics: ["Strings", "Hash Maps", "Sorting"],
  },
  {
    title: "Find All Duplicates in an Array",
    slug: "find-all-duplicates-in-an-array",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an integer array nums of length n where all the integers of nums are in the range [1, n] and each integer appears once or twice, return an array of all the integers that appear twice.\n\nYou must write an algorithm that runs in O(n) time and uses only constant extra space.",
    constraints: JSON.stringify(["1 <= n <= 10^5", "1 <= nums[i] <= n", "Each element appears once or twice."]),
    starterCode: `function findDuplicates(nums) {\n  // Your code here\n}`,
    examples: [
      { input: "nums = [4,3,2,7,8,2,3,1]", output: "[2,3]" },
      { input: "nums = [1,1,2]", output: "[1]" },
      { input: "nums = [1]", output: "[]" },
    ],
    testCases: [
      { input: JSON.stringify({ nums: [4, 3, 2, 7, 8, 2, 3, 1] }), expected: JSON.stringify([2, 3]), order: 0 },
      { input: JSON.stringify({ nums: [1, 1, 2] }), expected: JSON.stringify([1]), order: 1 },
      { input: JSON.stringify({ nums: [1] }), expected: JSON.stringify([]), order: 2 },
      { input: JSON.stringify({ nums: [2, 2, 3, 3] }), expected: JSON.stringify([2, 3]), isHidden: true, order: 3 },
    ],
    hints: [
      { content: "The values are in the range [1, n], which means they can be used as indices.", order: 0 },
      { content: "Mark visited numbers by negating the value at the corresponding index.", order: 1 },
      { content: "If you encounter a number at an index that is already negative, that number is a duplicate.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function findDuplicates(nums) {\n  const result = [];\n  for (const num of nums) {\n    const idx = Math.abs(num) - 1;\n    if (nums[idx] < 0) {\n      result.push(Math.abs(num));\n    } else {\n      nums[idx] = -nums[idx];\n    }\n  }\n  return result;\n}`, explanation: "Use indices as markers by negating values. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Hash Maps"],
  },
  {
    title: "Rotate Image",
    slug: "rotate-image",
    difficulty: "MEDIUM" as Difficulty,
    description: "You are given an n x n 2D matrix representing an image, rotate the image by 90 degrees (clockwise).\n\nYou have to rotate the image in-place, which means you have to modify the input 2D matrix directly.",
    constraints: JSON.stringify(["n == matrix.length == matrix[i].length", "1 <= n <= 20", "-1000 <= matrix[i][j] <= 1000"]),
    starterCode: `function rotate(matrix) {\n  // Your code here\n}`,
    examples: [
      { input: "matrix = [[1,2,3],[4,5,6],[7,8,9]]", output: "[[7,4,1],[8,5,2],[9,6,3]]" },
      { input: "matrix = [[5,1,9,11],[2,4,8,10],[13,3,6,7],[15,14,12,16]]", output: "[[15,13,2,5],[14,3,4,1],[12,6,8,9],[16,7,10,11]]" },
    ],
    testCases: [
      { input: JSON.stringify({ matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }), expected: JSON.stringify([[7, 4, 1], [8, 5, 2], [9, 6, 3]]), order: 0 },
      { input: JSON.stringify({ matrix: [[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]] }), expected: JSON.stringify([[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]]), order: 1 },
      { input: JSON.stringify({ matrix: [[1]] }), expected: JSON.stringify([[1]]), isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Try transposing the matrix first (swap rows with columns).", order: 0 },
      { content: "After transposing, reverse each row to get a 90-degree clockwise rotation.", order: 1 },
      { content: "For a counter-clockwise rotation, reverse each column after transposing.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function rotate(matrix) {\n  const n = matrix.length;\n  for (let i = 0; i < n; i++) {\n    for (let j = i; j < n; j++) {\n      [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]];\n    }\n  }\n  for (let i = 0; i < n; i++) {\n    matrix[i].reverse();\n  }\n}`, explanation: "Transpose then reverse each row. O(n²) time, O(1) space.", timeComplexity: "O(n²)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Matrix"],
  },
  {
    title: "Word Search",
    slug: "word-search",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an m x n grid of characters board and a string word, return true if word exists in the grid.\n\nThe word can be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once.",
    constraints: JSON.stringify(["m == board.length", "n == board[i].length", "1 <= m, n <= 6", "1 <= word.length <= 15", "board and word consist of only lowercase and uppercase English letters."]),
    starterCode: `function exist(board, word) {\n  // Your code here\n}`,
    examples: [
      { input: "board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]], word = ABCCED", output: "true" },
      { input: "board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]], word = SEE", output: "true" },
      { input: "board = [[A,B,C,E],[S,F,C,S],[A,D,E,E]], word = ABCB", output: "false" },
    ],
    testCases: [
      { input: JSON.stringify({ board: [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], word: "ABCCED" }), expected: "true", order: 0 },
      { input: JSON.stringify({ board: [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], word: "SEE" }), expected: "true", order: 1 },
      { input: JSON.stringify({ board: [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], word: "ABCB" }), expected: "false", order: 2 },
      { input: JSON.stringify({ board: [["a"]], word: "a" }), expected: "true", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "Use depth-first search (DFS) starting from each cell.", order: 0 },
      { content: "Mark visited cells temporarily to avoid reusing the same cell.", order: 1 },
      { content: "Prune branches where the current character doesn't match the word's character at that position.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function exist(board, word) {\n  const m = board.length, n = board[0].length;\n  function dfs(i, j, idx) {\n    if (idx === word.length) return true;\n    if (i < 0 || i >= m || j < 0 || j >= n || board[i][j] !== word[idx]) return false;\n    const temp = board[i][j];\n    board[i][j] = '#';\n    const found = dfs(i + 1, j, idx + 1) || dfs(i - 1, j, idx + 1) || dfs(i, j + 1, idx + 1) || dfs(i, j - 1, idx + 1);\n    board[i][j] = temp;\n    return found;\n  }\n  for (let i = 0; i < m; i++) {\n    for (let j = 0; j < n; j++) {\n      if (dfs(i, j, 0)) return true;\n    }\n  }\n  return false;\n}`, explanation: "DFS with backtracking. O(m * n * 4^L) time where L is word length, O(L) space.", timeComplexity: "O(m * n * 4^L)", spaceComplexity: "O(L)" },
    ],
    topics: ["Arrays", "Backtracking", "DFS"],
  },
  {
    title: "Coin Change",
    slug: "coin-change",
    difficulty: "MEDIUM" as Difficulty,
    description: "You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.\n\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.\n\nYou may assume that you have an infinite number of each kind of coin.",
    constraints: JSON.stringify(["1 <= coins.length <= 12", "1 <= coins[i] <= 2^31 - 1", "0 <= amount <= 10^4"]),
    starterCode: `function coinChange(coins, amount) {\n  // Your code here\n}`,
    examples: [
      { input: "coins = [1,2,5], amount = 11", output: "3", explanation: "5 + 5 + 1 = 11, which uses 3 coins." },
      { input: "coins = [2], amount = 3", output: "-1" },
      { input: "coins = [1], amount = 0", output: "0" },
    ],
    testCases: [
      { input: JSON.stringify({ coins: [1, 2, 5], amount: 11 }), expected: "3", order: 0 },
      { input: JSON.stringify({ coins: [2], amount: 3 }), expected: "-1", order: 1 },
      { input: JSON.stringify({ coins: [1], amount: 0 }), expected: "0", order: 2 },
      { input: JSON.stringify({ coins: [186, 419, 83, 408], amount: 6249 }), expected: "20", isHidden: true, order: 3 },
    ],
    hints: [
      { content: "This is a classic dynamic programming problem (unbounded knapsack).", order: 0 },
      { content: "Define dp[i] as the minimum number of coins needed to make amount i.", order: 1 },
      { content: "For each coin, dp[i] = min(dp[i], dp[i - coin] + 1). Initialize dp array with amount + 1 as a sentinel.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function coinChange(coins, amount) {\n  const dp = new Array(amount + 1).fill(amount + 1);\n  dp[0] = 0;\n  for (let i = 1; i <= amount; i++) {\n    for (const coin of coins) {\n      if (coin <= i) {\n        dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n      }\n    }\n  }\n  return dp[amount] > amount ? -1 : dp[amount];\n}`, explanation: "Dynamic programming bottom-up. O(amount * n) time, O(amount) space.", timeComplexity: "O(amount * n)", spaceComplexity: "O(amount)" },
    ],
    topics: ["Dynamic Programming", "Arrays"],
  },
  {
    title: "Validate Binary Search Tree",
    slug: "validate-bst",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given the root of a binary tree, determine if it is a valid binary search tree (BST).\n\nA valid BST is defined as follows:\n- The left subtree of a node contains only nodes with keys less than the node's key.\n- The right subtree of a node contains only nodes with keys greater than the node's key.\n- Both the left and right subtrees must also be binary search trees.",
    constraints: JSON.stringify(["The number of nodes in the tree is in the range [1, 10^4]", "-2^31 <= Node.val <= 2^31 - 1"]),
    starterCode: `function isValidBST(root) {\n  // Your code here\n}`,
    examples: [
      { input: "root = [2,1,3]", output: "true" },
      { input: "root = [5,1,4,null,null,3,6]", output: "false", explanation: "The root node's value is 5 but its right child's value is 4." },
    ],
    testCases: [
      { input: JSON.stringify({ root: [2, 1, 3] }), expected: "true", order: 0 },
      { input: JSON.stringify({ root: [5, 1, 4, null, null, 3, 6] }), expected: "false", order: 1 },
      { input: JSON.stringify({ root: [2, 2, 2] }), expected: "false", isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Perform an in-order traversal. A valid BST should yield values in ascending order.", order: 0 },
      { content: "Alternatively, pass down min and max bounds to each subtree.", order: 1 },
      { content: "For the root, use -Infinity and Infinity as initial bounds.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function isValidBST(root) {\n  function validate(node, min, max) {\n    if (!node) return true;\n    if (node.val <= min || node.val >= max) return false;\n    return validate(node.left, min, node.val) && validate(node.right, node.val, max);\n  }\n  return validate(root, -Infinity, Infinity);\n}`, explanation: "DFS with min/max bounds. O(n) time, O(h) space where h is tree height.", timeComplexity: "O(n)", spaceComplexity: "O(h)" },
    ],
    topics: ["Trees", "BST", "DFS"],
  },
  {
    title: "Number of Islands",
    slug: "number-of-islands",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given an m x n 2D binary grid grid which represents a map of '1's (land) and '0's (water), return the number of islands.\n\nAn island is surrounded by water and is formed by connecting adjacent lands horizontally or vertically. You may assume all four edges of the grid are all surrounded by water.",
    constraints: JSON.stringify(["m == grid.length", "n == grid[i].length", "1 <= m, n <= 300", "grid[i][j] is '0' or '1'."]),
    starterCode: `function numIslands(grid) {\n  // Your code here\n}`,
    examples: [
      { input: "grid = [[1,1,1,1,0],[1,1,0,1,0],[1,1,0,0,0],[0,0,0,0,0]]", output: "1" },
      { input: "grid = [[1,1,0,0,0],[1,1,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]", output: "3" },
    ],
    testCases: [
      { input: JSON.stringify({ grid: [["1", "1", "1", "1", "0"], ["1", "1", "0", "1", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "0", "0", "0"]] }), expected: "1", order: 0 },
      { input: JSON.stringify({ grid: [["1", "1", "0", "0", "0"], ["1", "1", "0", "0", "0"], ["0", "0", "1", "0", "0"], ["0", "0", "0", "1", "1"]] }), expected: "3", order: 1 },
      { input: JSON.stringify({ grid: [["0"]] }), expected: "0", isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Use DFS or BFS to traverse each island.", order: 0 },
      { content: "When you find a '1', increment the count and sink the entire island by marking all connected '1's as '0'.", order: 1 },
      { content: "DFS can be implemented recursively; BFS can use a queue.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function numIslands(grid) {\n  let count = 0;\n  const m = grid.length, n = grid[0].length;\n  function dfs(i, j) {\n    if (i < 0 || i >= m || j < 0 || j >= n || grid[i][j] === '0') return;\n    grid[i][j] = '0';\n    dfs(i + 1, j); dfs(i - 1, j); dfs(i, j + 1); dfs(i, j - 1);\n  }\n  for (let i = 0; i < m; i++) {\n    for (let j = 0; j < n; j++) {\n      if (grid[i][j] === '1') {\n        count++;\n        dfs(i, j);\n      }\n    }\n  }\n  return count;\n}`, explanation: "DFS to sink islands. O(m * n) time, O(m * n) space in worst case.", timeComplexity: "O(m * n)", spaceComplexity: "O(m * n)" },
    ],
    topics: ["Arrays", "DFS", "BFS"],
  },
  {
    title: "Course Schedule",
    slug: "course-schedule",
    difficulty: "MEDIUM" as Difficulty,
    description: "There are a total of numCourses courses you have to take, labeled from 0 to numCourses - 1. You are given an array prerequisites where prerequisites[i] = [ai, bi] indicates that you must take course bi first if you want to take course ai.\n\nReturn true if you can finish all courses. Otherwise, return false.",
    constraints: JSON.stringify(["1 <= numCourses <= 2000", "0 <= prerequisites.length <= 5000", "prerequisites[i].length == 2", "0 <= ai, bi < numCourses", "All the pairs prerequisites[i] are unique."]),
    starterCode: `function canFinish(numCourses, prerequisites) {\n  // Your code here\n}`,
    examples: [
      { input: "numCourses = 2, prerequisites = [[1,0]]", output: "true", explanation: "To take course 1 you need to take course 0. So it is possible." },
      { input: "numCourses = 2, prerequisites = [[1,0],[0,1]]", output: "false", explanation: "There is a cycle: to take course 1 you need course 0, and to take course 0 you need course 1." },
    ],
    testCases: [
      { input: JSON.stringify({ numCourses: 2, prerequisites: [[1, 0]] }), expected: "true", order: 0 },
      { input: JSON.stringify({ numCourses: 2, prerequisites: [[1, 0], [0, 1]] }), expected: "false", order: 1 },
      { input: JSON.stringify({ numCourses: 1, prerequisites: [] }), expected: "true", isHidden: true, order: 2 },
    ],
    hints: [
      { content: "This is a cycle detection problem in a directed graph.", order: 0 },
      { content: "Use Kahn's algorithm (topological sort with BFS) using in-degree counts.", order: 1 },
      { content: "Alternatively, use DFS with visited states (0 = unvisited, 1 = visiting, 2 = visited) to detect cycles.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function canFinish(numCourses, prerequisites) {\n  const inDegree = new Array(numCourses).fill(0);\n  const graph = Array.from({ length: numCourses }, () => []);\n  for (const [course, prereq] of prerequisites) {\n    graph[prereq].push(course);\n    inDegree[course]++;\n  }\n  const queue = [];\n  for (let i = 0; i < numCourses; i++) {\n    if (inDegree[i] === 0) queue.push(i);\n  }\n  let taken = 0;\n  while (queue.length) {\n    const node = queue.shift();\n    taken++;\n    for (const neighbor of graph[node]) {\n      inDegree[neighbor]--;\n      if (inDegree[neighbor] === 0) queue.push(neighbor);\n    }\n  }\n  return taken === numCourses;\n}`, explanation: "Kahn's algorithm (topological sort). O(V + E) time, O(V + E) space.", timeComplexity: "O(V + E)", spaceComplexity: "O(V + E)" },
    ],
    topics: ["Graphs", "Topological Sort", "BFS"],
  },
  {
    title: "Longest Palindromic Substring",
    slug: "longest-palindromic-substring",
    difficulty: "MEDIUM" as Difficulty,
    description: "Given a string s, return the longest palindromic substring in s.\n\nA palindrome is a string that reads the same forward and backward.",
    constraints: JSON.stringify(["1 <= s.length <= 1000", "s consists of only digits and English letters."]),
    starterCode: `function longestPalindrome(s) {\n  // Your code here\n}`,
    examples: [
      { input: 's = "babad"', output: '"bab"', explanation: '"aba" is also a valid answer.' },
      { input: 's = "cbbd"', output: '"bb"' },
      { input: 's = "a"', output: '"a"' },
    ],
    testCases: [
      { input: JSON.stringify({ s: "babad" }), expected: '"bab"', order: 0 },
      { input: JSON.stringify({ s: "cbbd" }), expected: '"bb"', order: 1 },
      { input: JSON.stringify({ s: "a" }), expected: '"a"', order: 2 },
      { input: JSON.stringify({ s: "ac" }), expected: '"a"', isHidden: true, order: 3 },
    ],
    hints: [
      { content: "A palindrome mirrors around its center. There are 2n - 1 possible centers.", order: 0 },
      { content: "Expand around each center and track the longest palindrome found.", order: 1 },
      { content: "Handle both odd-length (single center) and even-length (two centers) palindromes.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function longestPalindrome(s) {\n  let start = 0, maxLen = 0;\n  function expand(l, r) {\n    while (l >= 0 && r < s.length && s[l] === s[r]) {\n      l--; r++;\n    }\n    return r - l - 1;\n  }\n  for (let i = 0; i < s.length; i++) {\n    const len1 = expand(i, i);\n    const len2 = expand(i, i + 1);\n    const len = Math.max(len1, len2);\n    if (len > maxLen) {\n      maxLen = len;\n      start = i - Math.floor((len - 1) / 2);\n    }\n  }\n  return s.substring(start, start + maxLen);\n}`, explanation: "Expand around center. O(n²) time, O(1) space.", timeComplexity: "O(n²)", spaceComplexity: "O(1)" },
    ],
    topics: ["Strings", "Two Pointers"],
  },
  {
    title: "Serialize and Deserialize Binary Tree",
    slug: "serialize-deserialize-binary-tree",
    difficulty: "HARD" as Difficulty,
    description: "Serialization is the process of converting a data structure or object into a sequence of bits so that it can be stored in a file or memory buffer, or transmitted across a network connection link to be reconstructed later.\n\nDesign an algorithm to serialize and deserialize a binary tree. There is no restriction on how your serialization/deserialization algorithm should work. You just need to ensure that a binary tree can be serialized to a string and this string can be deserialized to the original tree structure.",
    constraints: JSON.stringify(["The number of nodes in the tree is in the range [0, 10^4]", "-1000 <= Node.val <= 1000"]),
    starterCode: `function serialize(root) {\n  // Your code here\n}\n\nfunction deserialize(data) {\n  // Your code here\n}`,
    examples: [
      { input: "root = [1,2,3,null,null,4,5]", output: "[1,2,3,null,null,4,5]", explanation: "After serializing and deserializing, the tree should be identical." },
      { input: "root = []", output: "[]" },
    ],
    testCases: [
      { input: JSON.stringify({ root: [1, 2, 3, null, null, 4, 5] }), expected: JSON.stringify([1, 2, 3, null, null, 4, 5]), order: 0 },
      { input: JSON.stringify({ root: [] }), expected: JSON.stringify([]), order: 1 },
      { input: JSON.stringify({ root: [1] }), expected: JSON.stringify([1]), isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Use a pre-order traversal to serialize the tree.", order: 0 },
      { content: "Mark null children with a sentinel value like 'null' or '#'.", order: 1 },
      { content: "For deserialization, use a queue and recursively rebuild nodes.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function serialize(root) {\n  const result = [];\n  function dfs(node) {\n    if (!node) {\n      result.push('null');\n      return;\n    }\n    result.push(String(node.val));\n    dfs(node.left);\n    dfs(node.right);\n  }\n  dfs(root);\n  return result.join(',');\n}\n\nfunction deserialize(data) {\n  const values = data.split(',');\n  let idx = 0;\n  function build() {\n    if (values[idx] === 'null') {\n      idx++;\n      return null;\n    }\n    const node = new TreeNode(Number(values[idx]));\n    idx++;\n    node.left = build();\n    node.right = build();\n    return node;\n  }\n  return build();\n}`, explanation: "Pre-order DFS serialization. O(n) time and space.", timeComplexity: "O(n)", spaceComplexity: "O(n)" },
    ],
    topics: ["Trees", "Design", "DFS"],
  },
  {
    title: "Trapping Rain Water",
    slug: "trapping-rain-water",
    difficulty: "HARD" as Difficulty,
    description: "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
    constraints: JSON.stringify(["n == height.length", "1 <= n <= 2 * 10^4", "0 <= height[i] <= 10^5"]),
    starterCode: `function trap(height) {\n  // Your code here\n}`,
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6", explanation: "The elevation map (black) and trapped water (blue) are shown in the description." },
      { input: "height = [4,2,0,3,2,5]", output: "9" },
    ],
    testCases: [
      { input: JSON.stringify({ height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }), expected: "6", order: 0 },
      { input: JSON.stringify({ height: [4, 2, 0, 3, 2, 5] }), expected: "9", order: 1 },
      { input: JSON.stringify({ height: [1, 1] }), expected: "0", isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Water trapped at any bar depends on the min of the max heights to its left and right.", order: 0 },
      { content: "Use two pointers moving inward, tracking the max height seen from each side.", order: 1 },
      { content: "At each step, process the side with the smaller height to compute trapped water.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function trap(height) {\n  let left = 0, right = height.length - 1;\n  let leftMax = 0, rightMax = 0, water = 0;\n  while (left < right) {\n    if (height[left] < height[right]) {\n      if (height[left] >= leftMax) {\n        leftMax = height[left];\n      } else {\n        water += leftMax - height[left];\n      }\n      left++;\n    } else {\n      if (height[right] >= rightMax) {\n        rightMax = height[right];\n      } else {\n        water += rightMax - height[right];\n      }\n      right--;\n    }\n  }\n  return water;\n}`, explanation: "Two-pointer approach. O(n) time, O(1) space.", timeComplexity: "O(n)", spaceComplexity: "O(1)" },
    ],
    topics: ["Arrays", "Two Pointers", "Stack"],
  },
  {
    title: "Sudoku Solver",
    slug: "sudoku-solver",
    difficulty: "HARD" as Difficulty,
    description: "Write a program to solve a Sudoku puzzle by filling the empty cells.\n\nA sudoku solution must satisfy all of the following rules:\n1. Each of the digits 1-9 must occur exactly once in each row.\n2. Each of the digits 1-9 must occur exactly once in each column.\n3. Each of the digits 1-9 must occur exactly once in each of the 9 3x3 sub-boxes.\n\nThe '.' character indicates empty cells.",
    constraints: JSON.stringify(["board.length == 9", "board[i].length == 9", "board[i][j] is a digit or '.'", "The input board is guaranteed to have one solution."]),
    starterCode: `function solveSudoku(board) {\n  // Your code here\n}`,
    examples: [
      { input: "board = [[5,3,.,.,7,.,.,.,.],[6,.,.,1,9,5,.,.,.],[.,9,8,.,.,.,.,6,.],[8,.,.,.,6,.,.,.,3],[4,.,.,8,.,3,.,.,1],[7,.,.,.,2,.,.,.,6],[.,6,.,.,.,.,2,8,.],[.,.,.,4,1,9,.,.,5],[.,.,.,.,8,.,.,7,9]]", output: "[[5,3,4,6,7,8,9,1,2],[6,7,2,1,9,5,3,4,8],[1,9,8,3,4,2,5,6,7],[8,5,9,7,6,1,4,2,3],[4,2,6,8,5,3,7,9,1],[7,1,3,9,2,4,8,5,6],[9,6,1,5,3,7,2,8,4],[2,8,7,4,1,9,6,3,5],[3,4,5,2,8,6,1,7,9]]" },
    ],
    testCases: [
      { input: JSON.stringify({ board: [["5","3",".",".","7",".",".",".","."],["6",".",".","1","9","5",".",".","."],[".","9","8",".",".",".",".","6","."],["8",".",".",".","6",".",".",".","3"],["4",".",".","8",".","3",".",".","1"],["7",".",".",".","2",".",".",".","6"],[".","6",".",".",".",".","2","8","."],[".",".",".","4","1","9",".",".","5"],[".",".",".",".","8",".",".","7","9"]] }), expected: JSON.stringify([["5","3","4","6","7","8","9","1","2"],["6","7","2","1","9","5","3","4","8"],["1","9","8","3","4","2","5","6","7"],["8","5","9","7","6","1","4","2","3"],["4","2","6","8","5","3","7","9","1"],["7","1","3","9","2","4","8","5","6"],["9","6","1","5","3","7","2","8","4"],["2","8","7","4","1","9","6","3","5"],["3","4","5","2","8","6","1","7","9"]]), order: 0 },
    ],
    hints: [
      { content: "Use backtracking to try digits 1-9 in each empty cell.", order: 0 },
      { content: "Check row, column, and 3x3 box constraints before placing a digit.", order: 1 },
      { content: "Optimize by tracking which digits are already used in each row, column, and box.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function solveSudoku(board) {\n  const rows = Array.from({ length: 9 }, () => new Set());\n  const cols = Array.from({ length: 9 }, () => new Set());\n  const boxes = Array.from({ length: 9 }, () => new Set());\n  for (let i = 0; i < 9; i++) {\n    for (let j = 0; j < 9; j++) {\n      if (board[i][j] !== '.') {\n        const d = board[i][j];\n        rows[i].add(d); cols[j].add(d);\n        boxes[Math.floor(i / 3) * 3 + Math.floor(j / 3)].add(d);\n      }\n    }\n  }\n  function backtrack(i, j) {\n    if (i === 9) return true;\n    if (j === 9) return backtrack(i + 1, 0);\n    if (board[i][j] !== '.') return backtrack(i, j + 1);\n    const boxIdx = Math.floor(i / 3) * 3 + Math.floor(j / 3);\n    for (let d = 1; d <= 9; d++) {\n      const digit = String(d);\n      if (rows[i].has(digit) || cols[j].has(digit) || boxes[boxIdx].has(digit)) continue;\n      board[i][j] = digit;\n      rows[i].add(digit); cols[j].add(digit); boxes[boxIdx].add(digit);\n      if (backtrack(i, j + 1)) return true;\n      board[i][j] = '.';\n      rows[i].delete(digit); cols[j].delete(digit); boxes[boxIdx].delete(digit);\n    }\n    return false;\n  }\n  backtrack(0, 0);\n}`, explanation: "Backtracking with constraint sets. O(9^(empty cells)) time, O(1) space.", timeComplexity: "O(9^(n))", spaceComplexity: "O(1)" },
    ],
    topics: ["Backtracking", "Matrix"],
  },
  {
    title: "N-Queens",
    slug: "n-queens",
    difficulty: "HARD" as Difficulty,
    description: "The n-queens puzzle is the problem of placing n queens on an n x n chessboard such that no two queens attack each other.\n\nGiven an integer n, return all distinct solutions to the n-queens puzzle. You may return the answer in any order.\n\nEach solution contains a distinct board configuration of the n-queens' placement, where 'Q' and '.' indicate a queen and an empty space, respectively.",
    constraints: JSON.stringify(["1 <= n <= 9"]),
    starterCode: `function solveNQueens(n) {\n  // Your code here\n}`,
    examples: [
      { input: "n = 4", output: '[[\".Q..\",\"...Q\",\"Q...\",\"..Q.\"],[\"..Q.\",\"Q...\",\"...Q\",\".Q..\"]]' },
      { input: "n = 1", output: '[[\"Q\"]]' },
    ],
    testCases: [
      { input: JSON.stringify({ n: 4 }), expected: JSON.stringify([[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]]), order: 0 },
      { input: JSON.stringify({ n: 1 }), expected: JSON.stringify([["Q"]]), order: 1 },
      { input: JSON.stringify({ n: 2 }), expected: JSON.stringify([]), isHidden: true, order: 2 },
    ],
    hints: [
      { content: "Place queens row by row, checking column and diagonal conflicts.", order: 0 },
      { content: "Use sets to track occupied columns and diagonals (row + col and row - col are constant on diagonals).", order: 1 },
      { content: "Backtrack when a placement leads to no valid configuration for remaining rows.", order: 2 },
    ],
    solutions: [
      { approach: "optimal", code: `function solveNQueens(n) {\n  const result = [];\n  const cols = new Set();\n  const diag1 = new Set();\n  const diag2 = new Set();\n  const board = Array.from({ length: n }, () => '.'.repeat(n).split(''));\n  function backtrack(row) {\n    if (row === n) {\n      result.push(board.map(r => r.join('')));\n      return;\n    }\n    for (let col = 0; col < n; col++) {\n      if (cols.has(col) || diag1.has(row + col) || diag2.has(row - col)) continue;\n      board[row][col] = 'Q';\n      cols.add(col); diag1.add(row + col); diag2.add(row - col);\n      backtrack(row + 1);\n      board[row][col] = '.';\n      cols.delete(col); diag1.delete(row + col); diag2.delete(row - col);\n    }\n  }\n  backtrack(0);\n  return result;\n}`, explanation: "Backtracking with diagonal tracking. O(n!) time, O(n) space.", timeComplexity: "O(n!)", spaceComplexity: "O(n)" },
    ],
    topics: ["Backtracking"],
  },
]

async function main() {
  console.log("Seeding database...")

  for (const problem of problems) {
    const { topics, hints, solutions, examples, testCases, ...problemData } = problem

    const existing = await prisma.problem.findUnique({ where: { slug: problemData.slug } })
    if (existing) {
      console.log(`Skipping existing problem: ${problemData.title}`)
      continue
    }

    const topicRecords = await Promise.all(
      topics.map((name) =>
        prisma.topic.upsert({
          where: { name },
          update: {},
          create: { name },
        })
      )
    )

    await prisma.problem.create({
      data: {
        ...problemData,
        topics: {
          connect: topicRecords.map((t) => ({ id: t.id })),
        },
        examples: {
          create: examples,
        },
        testCases: {
          create: testCases,
        },
        hints: {
          create: hints,
        },
        solutions: {
          create: solutions,
        },
      },
    })

    console.log(`Created problem: ${problemData.title}`)
  }

  console.log("Seeding complete!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
