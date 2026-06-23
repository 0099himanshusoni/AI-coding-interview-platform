export interface PeerQuestion {
  id: string
  title: string
  description: string
  examples: { input: string; output: string }[]
}

export function getQuestionById(id: string): PeerQuestion | undefined {
  return PEER_QUESTIONS.find((q) => q.id === id)
}

export const PEER_QUESTIONS: PeerQuestion[] = [
  {
    id: "reverse-string",
    title: "Reverse a String",
    description: "Write a function that reverses a string. The input string is given as an array of characters.\n\nDo not allocate extra space for another array. You must do this by modifying the input array in-place with O(1) extra memory.",
    examples: [
      { input: '["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: '["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
  },
  {
    id: "fizzbuzz",
    title: "FizzBuzz",
    description: "Write a function that returns an array of strings from 1 to n.\n\nFor multiples of 3, use 'Fizz' instead of the number.\nFor multiples of 5, use 'Buzz' instead.\nFor multiples of both 3 and 5, use 'FizzBuzz'.",
    examples: [
      { input: "n = 3", output: '["1","2","Fizz"]' },
      { input: "n = 5", output: '["1","2","Fizz","4","Buzz"]' },
      { input: "n = 15", output: '["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]' },
    ],
  },
  {
    id: "two-sum",
    title: "Two Sum",
    description: "Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.\n\nYou may assume that each input has exactly one solution, and you may not use the same element twice.\n\nReturn the answer in any order.",
    examples: [
      { input: "nums = [2,7,11,15], target = 9", output: "[0,1]" },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
      { input: "nums = [3,3], target = 6", output: "[0,1]" },
    ],
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nA string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.",
    examples: [
      { input: 's = "()"', output: "true" },
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "([)]"', output: "false" },
    ],
  },
  {
    id: "palindrome-number",
    title: "Palindrome Number",
    description: "Given an integer x, return true if x is a palindrome, and false otherwise.\n\nA palindrome number reads the same forwards and backwards. For example, 121 is a palindrome while 123 is not.",
    examples: [
      { input: "x = 121", output: "true" },
      { input: "x = -121", output: "false (reads as 121- from right to left)" },
      { input: "x = 10", output: "false" },
    ],
  },
  {
    id: "maximum-subarray",
    title: "Maximum Subarray",
    description: "Given an integer array nums, find the subarray with the largest sum, and return its sum.\n\nA subarray is a contiguous non-empty sequence of elements within an array.",
    examples: [
      { input: "nums = [-2,1,-3,4,-1,2,1,-5,4]", output: "6 (subarray [4,-1,2,1])" },
      { input: "nums = [1]", output: "1" },
      { input: "nums = [5,4,-1,7,8]", output: "23" },
    ],
  },
  {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    description: "Given an integer array nums, return true if any value appears at least twice in the array, and return false if every element is distinct.",
    examples: [
      { input: "nums = [1,2,3,1]", output: "true" },
      { input: "nums = [1,2,3,4]", output: "false" },
      { input: "nums = [1,1,1,3,3,4,3,2,4,2]", output: "true" },
    ],
  },
  {
    id: "move-zeroes",
    title: "Move Zeroes",
    description: "Given an integer array nums, move all 0's to the end of it while maintaining the relative order of the non-zero elements.\n\nYou must do this in-place without making a copy of the array.",
    examples: [
      { input: "nums = [0,1,0,3,12]", output: "[1,3,12,0,0]" },
      { input: "nums = [0]", output: "[0]" },
    ],
  },
]
