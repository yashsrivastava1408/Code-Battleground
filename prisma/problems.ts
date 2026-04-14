/**
 * 2000+ competitive programming problems for the Coding Battleground platform.
 *
 * Topics: arrays, strings, hash-map, sorting, binary-search, two-pointers,
 * stack, queue, recursion, dynamic-programming, graphs, trees, linked-list,
 * greedy, math
 *
 * Difficulty split: ~40% EASY, ~40% MEDIUM, ~20% HARD
 */

interface SeedProblem {
  title: string;
  slug: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  topicTags: string[];
  starterCode: Record<string, string>;
  testCases: Array<{
    input: string;
    expectedOutput: string;
    isHidden: boolean;
  }>;
}

const DEFAULT_VARIANT_COUNT = 180;
const ARRAY_VARIANT_COUNT = 160;

// ── Starter code templates ──────────────────────────────────────────────────

const py = (hint: string) =>
  `import sys\ninput_data = sys.stdin.read().split()\n# ${hint}\n`;

const cpp = () =>
  `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  // your code here\n  return 0;\n}\n`;

const java = () =>
  `import java.util.*;\nclass Main {\n  public static void main(String[] args) {\n    Scanner sc = new Scanner(System.in);\n    // your code here\n  }\n}\n`;

const js = () =>
  `const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\n// your code here\n`;

function starterCode(hint = 'solve the problem') {
  return {
    PYTHON: py(hint),
    CPP: cpp(),
    JAVA: java(),
    JAVASCRIPT: js(),
  };
}

// ── Problem generators by topic ─────────────────────────────────────────────

function arrayProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Find Maximum Element', d: 'EASY', desc: 'Find the maximum element in an array.', in: 'First line: n. Second line: n integers.', out: 'The maximum element.', con: '1 <= n <= 100000. -1e9 <= a[i] <= 1e9.', tc: [{ i: '5\n1 3 5 2 4\n', o: '5\n' }, { i: '3\n-1 -5 -3\n', o: '-1\n' }] },
    { t: 'Find Minimum Element', d: 'EASY', desc: 'Find the minimum element in an array.', in: 'First line: n. Second line: n integers.', out: 'The minimum element.', con: '1 <= n <= 100000. -1e9 <= a[i] <= 1e9.', tc: [{ i: '4\n7 2 9 1\n', o: '1\n' }, { i: '3\n5 5 5\n', o: '5\n' }] },
    { t: 'Sum of Array', d: 'EASY', desc: 'Find the sum of all elements in an array.', in: 'First line: n. Second line: n integers.', out: 'The sum.', con: '1 <= n <= 100000. -1e9 <= a[i] <= 1e9.', tc: [{ i: '4\n1 2 3 4\n', o: '10\n' }, { i: '1\n-5\n', o: '-5\n' }] },
    { t: 'Count Even Numbers', d: 'EASY', desc: 'Count how many even numbers are in the array.', in: 'First line: n. Second line: n integers.', out: 'Count of even numbers.', con: '1 <= n <= 100000.', tc: [{ i: '5\n1 2 3 4 5\n', o: '2\n' }, { i: '3\n2 4 6\n', o: '3\n' }] },
    { t: 'Count Odd Numbers', d: 'EASY', desc: 'Count how many odd numbers are in the array.', in: 'First line: n. Second line: n integers.', out: 'Count of odd numbers.', con: '1 <= n <= 100000.', tc: [{ i: '5\n1 2 3 4 5\n', o: '3\n' }, { i: '3\n2 4 6\n', o: '0\n' }] },
    { t: 'Reverse Array', d: 'EASY', desc: 'Reverse the given array and print it.', in: 'First line: n. Second line: n integers.', out: 'Reversed array (space-separated).', con: '1 <= n <= 100000.', tc: [{ i: '5\n1 2 3 4 5\n', o: '5 4 3 2 1\n' }, { i: '1\n42\n', o: '42\n' }] },
    { t: 'Second Largest', d: 'EASY', desc: 'Find the second largest element in the array. All elements are distinct.', in: 'First line: n. Second line: n distinct integers.', out: 'The second largest.', con: '2 <= n <= 100000.', tc: [{ i: '5\n10 20 30 40 50\n', o: '40\n' }, { i: '2\n1 2\n', o: '1\n' }] },
    { t: 'Array Frequency Count', d: 'EASY', desc: 'Count the frequency of each element in the array and print pairs in sorted order.', in: 'First line: n. Second line: n integers.', out: 'Lines of "element frequency" sorted by element.', con: '1 <= n <= 100000. 1 <= a[i] <= 1000.', tc: [{ i: '6\n1 2 2 3 3 3\n', o: '1 1\n2 2\n3 3\n' }, { i: '3\n5 5 5\n', o: '5 3\n' }] },
    { t: 'Left Rotation', d: 'EASY', desc: 'Rotate the array to the left by k positions.', in: 'First line: n k. Second line: n integers.', out: 'Rotated array (space-separated).', con: '1 <= n <= 100000. 0 <= k <= n.', tc: [{ i: '5 2\n1 2 3 4 5\n', o: '3 4 5 1 2\n' }, { i: '3 0\n7 8 9\n', o: '7 8 9\n' }] },
    { t: 'Right Rotation', d: 'EASY', desc: 'Rotate the array to the right by k positions.', in: 'First line: n k. Second line: n integers.', out: 'Rotated array (space-separated).', con: '1 <= n <= 100000. 0 <= k <= n.', tc: [{ i: '5 2\n1 2 3 4 5\n', o: '4 5 1 2 3\n' }, { i: '4 1\n10 20 30 40\n', o: '40 10 20 30\n' }] },
    { t: 'Move Zeros to End', d: 'EASY', desc: 'Move all zeros to the end while keeping order of non-zero elements.', in: 'First line: n. Second line: n integers.', out: 'Modified array (space-separated).', con: '1 <= n <= 100000.', tc: [{ i: '5\n0 1 0 3 12\n', o: '1 3 12 0 0\n' }, { i: '3\n0 0 1\n', o: '1 0 0\n' }] },
    { t: 'Check Sorted Array', d: 'EASY', desc: 'Check if the array is sorted in non-decreasing order.', in: 'First line: n. Second line: n integers.', out: 'YES or NO.', con: '1 <= n <= 100000.', tc: [{ i: '5\n1 2 3 4 5\n', o: 'YES\n' }, { i: '3\n3 1 2\n', o: 'NO\n' }] },
    { t: 'Remove Duplicates Sorted', d: 'EASY', desc: 'Given a sorted array, remove duplicates in-place and print unique elements.', in: 'First line: n. Second line: n sorted integers.', out: 'Unique elements (space-separated).', con: '1 <= n <= 100000.', tc: [{ i: '7\n1 1 2 2 3 3 3\n', o: '1 2 3\n' }, { i: '1\n5\n', o: '5\n' }] },
    { t: 'Prefix Sum Array', d: 'EASY', desc: 'Compute the prefix sum array.', in: 'First line: n. Second line: n integers.', out: 'Prefix sums (space-separated).', con: '1 <= n <= 100000.', tc: [{ i: '5\n1 2 3 4 5\n', o: '1 3 6 10 15\n' }, { i: '3\n-1 2 -3\n', o: '-1 1 -2\n' }] },
    { t: 'Kadane Maximum Subarray', d: 'MEDIUM', desc: 'Find the maximum sum of a contiguous subarray.', in: 'First line: n. Second line: n integers.', out: 'Maximum subarray sum.', con: '1 <= n <= 100000. -1e9 <= a[i] <= 1e9.', tc: [{ i: '8\n-2 1 -3 4 -1 2 1 -5\n', o: '6\n' }, { i: '1\n-1\n', o: '-1\n' }] },
    { t: 'Two Sum Target', d: 'MEDIUM', desc: 'Given an array and target, find two indices whose elements sum to target. Print the two 0-based indices (smaller first).', in: 'First line: n target. Second line: n integers.', out: 'Two indices.', con: '2 <= n <= 100000. Exactly one solution exists.', tc: [{ i: '4 9\n2 7 11 15\n', o: '0 1\n' }, { i: '3 6\n3 2 4\n', o: '1 2\n' }] },
    { t: 'Subarray Sum Equals K', d: 'MEDIUM', desc: 'Count the number of contiguous subarrays whose sum equals k.', in: 'First line: n k. Second line: n integers.', out: 'Count of subarrays.', con: '1 <= n <= 100000. -1e9 <= a[i], k <= 1e9.', tc: [{ i: '5 5\n1 2 3 4 5\n', o: '2\n' }, { i: '3 0\n0 0 0\n', o: '6\n' }] },
    { t: 'Product Except Self', d: 'MEDIUM', desc: 'For each index i, compute the product of all elements except a[i]. Do not use division.', in: 'First line: n. Second line: n integers.', out: 'Product array (space-separated).', con: '2 <= n <= 100000. -100 <= a[i] <= 100.', tc: [{ i: '4\n1 2 3 4\n', o: '24 12 8 6\n' }, { i: '3\n0 1 2\n', o: '2 0 0\n' }] },
    { t: 'Maximum Product Subarray', d: 'MEDIUM', desc: 'Find the contiguous subarray with the largest product.', in: 'First line: n. Second line: n integers.', out: 'Maximum product.', con: '1 <= n <= 100000. -1e3 <= a[i] <= 1e3.', tc: [{ i: '4\n2 3 -2 4\n', o: '6\n' }, { i: '3\n-2 0 -1\n', o: '0\n' }] },
    { t: 'Merge Sorted Arrays', d: 'MEDIUM', desc: 'Merge two sorted arrays into a single sorted array.', in: 'First line: n m. Second line: n integers. Third line: m integers.', out: 'Merged sorted array.', con: '1 <= n, m <= 100000.', tc: [{ i: '3 3\n1 3 5\n2 4 6\n', o: '1 2 3 4 5 6\n' }, { i: '2 1\n1 3\n2\n', o: '1 2 3\n' }] },
    { t: 'Majority Element', d: 'MEDIUM', desc: 'Find the element that appears more than n/2 times (guaranteed to exist).', in: 'First line: n. Second line: n integers.', out: 'The majority element.', con: '1 <= n <= 100000.', tc: [{ i: '7\n3 3 4 2 3 3 3\n', o: '3\n' }, { i: '3\n1 1 1\n', o: '1\n' }] },
    { t: 'Next Permutation', d: 'MEDIUM', desc: 'Find the next lexicographically greater permutation. If none, return sorted ascending.', in: 'First line: n. Second line: n integers.', out: 'Next permutation (space-separated).', con: '1 <= n <= 100000.', tc: [{ i: '3\n1 2 3\n', o: '1 3 2\n' }, { i: '3\n3 2 1\n', o: '1 2 3\n' }] },
    { t: 'Trapping Rain Water', d: 'HARD', desc: 'Given n non-negative integers representing an elevation map, compute how much water it can trap.', in: 'First line: n. Second line: n non-negative integers.', out: 'Total trapped water.', con: '1 <= n <= 100000. 0 <= h[i] <= 1e5.', tc: [{ i: '6\n0 1 0 2 1 0\n', o: '1\n' }, { i: '12\n0 1 0 2 1 0 1 3 2 1 2 1\n', o: '6\n' }] },
    { t: 'Median of Two Sorted Arrays', d: 'HARD', desc: 'Find the median of two sorted arrays in O(log(min(n,m))) time.', in: 'First line: n m. Second line: n integers. Third line: m integers.', out: 'The median (print as float with 1 decimal if needed).', con: '0 <= n, m <= 100000. n + m >= 1.', tc: [{ i: '2 2\n1 3\n2 4\n', o: '2.5\n' }, { i: '2 1\n1 2\n3\n', o: '2.0\n' }] },
    { t: 'First Missing Positive', d: 'HARD', desc: 'Find the smallest missing positive integer in O(n) time.', in: 'First line: n. Second line: n integers.', out: 'Smallest missing positive.', con: '1 <= n <= 100000.', tc: [{ i: '3\n1 2 0\n', o: '3\n' }, { i: '4\n3 4 -1 1\n', o: '2\n' }] },
    { t: 'ARRAY MAX RANGE QUERY 10', d: 'MEDIUM', desc: 'Given an array of n integers, answer q range queries. Each query asks for the max of elements from index l to r (inclusive, 0-based).', in: 'First line: n q. Second line: n integers. Next q lines: l r.', out: 'For each query, print the max of the range.', con: '1 <= n <= 10000. 1 <= q <= 10000. 0 <= l <= r < n.', tc: [{ i: '5 2\n1 2 3 4 5\n0 2\n1 4\n', o: '3\n5\n' }, { i: '3 1\n10 20 30\n0 2\n', o: '30\n' }] },
  ];

  for (let i = 0; i < bases.length; i++) {
    const b = bases[i];
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: b.in,
      outputFormat: b.out,
      constraints: b.con,
      topicTags: ['arrays'],
      starterCode: starterCode('solve array problem'),
      testCases: b.tc.map((tc, j) => ({ input: tc.i, expectedOutput: tc.o, isHidden: j > 0 })),
    });
  }

  // Generate parametric variations
  const ops = ['sum', 'product', 'xor', 'min', 'max'];
  for (let i = 0; i < ARRAY_VARIANT_COUNT; i++) {
    const op = ops[i % ops.length];
    const diff = tierForIndex(i, ARRAY_VARIANT_COUNT);
    const title = `Array ${capitalize(op)} Range Query ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Given an array of n integers, answer q range queries. Each query asks for the ${op} of elements from index l to r (inclusive, 0-based).`,
      inputFormat: 'First line: n q. Second line: n integers. Next q lines: l r.',
      outputFormat: `For each query, print the ${op} of the range.`,
      constraints: `1 <= n <= ${diff === 'HARD' ? '200000' : '10000'}. 1 <= q <= ${diff === 'HARD' ? '200000' : '10000'}. 0 <= l <= r < n.`,
      topicTags: ['arrays', diff === 'HARD' ? 'dynamic-programming' : 'math'],
      starterCode: starterCode(`compute ${op} over ranges`),
      testCases: [
        { input: `5 2\n1 2 3 4 5\n0 2\n1 4\n`, expectedOutput: op === 'sum' ? '6\n14\n' : op === 'product' ? '6\n120\n' : op === 'xor' ? '0\n4\n' : op === 'min' ? '1\n2\n' : '3\n5\n', isHidden: false },
        { input: `3 1\n10 20 30\n0 2\n`, expectedOutput: op === 'sum' ? '60\n' : op === 'product' ? '6000\n' : op === 'xor' ? '0\n' : op === 'min' ? '10\n' : '30\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function stringProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Reverse String', d: 'EASY', desc: 'Reverse the given string.', tc: [{ i: 'hello\n', o: 'olleh\n' }, { i: 'abc\n', o: 'cba\n' }] },
    { t: 'Check Palindrome', d: 'EASY', desc: 'Check if a string is a palindrome.', tc: [{ i: 'racecar\n', o: 'YES\n' }, { i: 'hello\n', o: 'NO\n' }] },
    { t: 'Count Vowels', d: 'EASY', desc: 'Count the number of vowels (a, e, i, o, u) in a string.', tc: [{ i: 'battleground\n', o: '4\n' }, { i: 'xyz\n', o: '0\n' }] },
    { t: 'First Non-Repeating Character', d: 'EASY', desc: 'Find the first character that does not repeat. Print -1 if none.', tc: [{ i: 'aabbcdd\n', o: 'c\n' }, { i: 'aabb\n', o: '-1\n' }] },
    { t: 'Character Frequency', d: 'EASY', desc: 'Print each character and its frequency in order of first appearance.', tc: [{ i: 'abcabc\n', o: 'a 2\nb 2\nc 2\n' }, { i: 'hello\n', o: 'h 1\ne 1\nl 2\no 1\n' }] },
    { t: 'String Compression', d: 'EASY', desc: 'Compress a string using run-length encoding (e.g., aaabbc -> a3b2c1).', tc: [{ i: 'aaabbc\n', o: 'a3b2c1\n' }, { i: 'abc\n', o: 'a1b1c1\n' }] },
    { t: 'Anagram Check', d: 'EASY', desc: 'Check if two strings are anagrams of each other.', tc: [{ i: 'listen silent\n', o: 'YES\n' }, { i: 'hello world\n', o: 'NO\n' }] },
    { t: 'Longest Common Prefix', d: 'EASY', desc: 'Find the longest common prefix among n strings.', tc: [{ i: '3\nflower flow flight\n', o: 'fl\n' }, { i: '2\ndog cat\n', o: '\n' }] },
    { t: 'Valid Parentheses String', d: 'MEDIUM', desc: 'Check if a string of parentheses is valid (only contains (, )).', tc: [{ i: '(())\n', o: 'YES\n' }, { i: '(()\n', o: 'NO\n' }] },
    { t: 'Longest Palindromic Substring', d: 'MEDIUM', desc: 'Find the longest palindromic substring. Print the first one if multiple.', tc: [{ i: 'babad\n', o: 'bab\n' }, { i: 'cbbd\n', o: 'bb\n' }] },
    { t: 'Group Anagrams', d: 'MEDIUM', desc: 'Group strings that are anagrams together. Print each group sorted, groups separated by newlines.', tc: [{ i: '6\neat tea tan ate nat bat\n', o: 'ate eat tea\nnat tan\nbat\n' }, { i: '1\na\n', o: 'a\n' }] },
    { t: 'Minimum Window Substring', d: 'HARD', desc: 'Find the minimum window in s which contains all characters of t.', tc: [{ i: 'ADOBECODEBANC ABC\n', o: 'BANC\n' }, { i: 'a a\n', o: 'a\n' }] },
    { t: 'Longest Substring Without Repeat', d: 'MEDIUM', desc: 'Find the length of the longest substring without repeating characters.', tc: [{ i: 'abcabcbb\n', o: '3\n' }, { i: 'bbbbb\n', o: '1\n' }] },
    { t: 'String to Integer Atoi', d: 'MEDIUM', desc: 'Implement atoi: convert a string to a 32-bit signed integer.', tc: [{ i: '   -42\n', o: '-42\n' }, { i: '4193 with words\n', o: '4193\n' }] },
    { t: 'Count and Say Sequence', d: 'MEDIUM', desc: 'Generate the nth term of the count-and-say sequence. 1 -> 11 -> 21 -> 1211 -> ...', tc: [{ i: '4\n', o: '1211\n' }, { i: '1\n', o: '1\n' }] },
    { t: 'Repeated DNA Sequences', d: 'MEDIUM', desc: 'Find all 10-letter-long sequences that occur more than once in a DNA string (A,C,G,T).', tc: [{ i: 'AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT\n', o: 'AAAAACCCCC\nCCCCCAAAAA\n' }, { i: 'AAAAAAAAAA\n', o: '\n' }] },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'One or more lines of input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= |s| <= 100000.',
      topicTags: ['strings'],
      starterCode: starterCode('solve string problem'),
      testCases: b.tc.map((tc, j) => ({ input: tc.i, expectedOutput: tc.o, isHidden: j > 0 })),
    });
  }

  // Generate pattern match variations
  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `String Pattern Match ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Check if string s matches pattern p${diff === 'HARD' ? ' with wildcards * and ?' : diff === 'MEDIUM' ? ' with character classes' : ' exactly'}.`,
      inputFormat: 'First line: s. Second line: p.',
      outputFormat: 'YES or NO.',
      constraints: '1 <= |s|, |p| <= 100000.',
      topicTags: ['strings', diff === 'HARD' ? 'dynamic-programming' : 'two-pointers'],
      starterCode: starterCode('match patterns'),
      testCases: [
        { input: 'hello\nhello\n', expectedOutput: 'YES\n', isHidden: false },
        { input: 'world\nhellp\n', expectedOutput: 'NO\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function hashMapProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Two Sum Hash', d: 'EASY', desc: 'Use a hash map to find two numbers that sum to a target.', tc: [{ i: '4 9\n2 7 11 15\n', o: '0 1\n' }, { i: '3 6\n3 2 4\n', o: '1 2\n' }] },
    { t: 'Count Distinct Elements', d: 'EASY', desc: 'Count the number of distinct elements in the array.', tc: [{ i: '7\n1 2 3 2 1 4 5\n', o: '5\n' }, { i: '3\n1 1 1\n', o: '1\n' }] },
    { t: 'First Unique Integer', d: 'EASY', desc: 'Find the first integer that appears exactly once.', tc: [{ i: '6\n4 5 1 2 1 4\n', o: '5\n' }, { i: '3\n1 1 1\n', o: '-1\n' }] },
    { t: 'Intersection of Two Arrays', d: 'EASY', desc: 'Find the intersection (common elements) of two arrays. Print sorted, no duplicates.', tc: [{ i: '4 4\n1 2 2 1\n2 2 3 4\n', o: '2\n' }, { i: '3 3\n1 2 3\n4 5 6\n', o: '\n' }] },
    { t: 'Union of Two Arrays', d: 'EASY', desc: 'Find the union of two arrays. Print sorted unique elements.', tc: [{ i: '3 3\n1 2 3\n2 3 4\n', o: '1 2 3 4\n' }, { i: '2 2\n1 1\n2 2\n', o: '1 2\n' }] },
    { t: 'Longest Consecutive Sequence', d: 'MEDIUM', desc: 'Find the length of the longest consecutive integer sequence in an unsorted array.', tc: [{ i: '6\n100 4 200 1 3 2\n', o: '4\n' }, { i: '4\n0 0 0 0\n', o: '1\n' }] },
    { t: 'Top K Frequent Elements', d: 'MEDIUM', desc: 'Find the k most frequent elements. Print in descending frequency order.', tc: [{ i: '6 2\n1 1 1 2 2 3\n', o: '1 2\n' }, { i: '1 1\n1\n', o: '1\n' }] },
    { t: 'Subarray Sum Zero', d: 'MEDIUM', desc: 'Check if any contiguous subarray has sum zero.', tc: [{ i: '5\n4 2 -3 1 6\n', o: 'YES\n' }, { i: '3\n1 2 3\n', o: 'NO\n' }] },
    { t: 'Four Sum Count', d: 'MEDIUM', desc: 'Given four arrays, count tuples (i,j,k,l) such that A[i]+B[j]+C[k]+D[l]=0.', tc: [{ i: '2\n1 2\n-2 -1\n-1 2\n0 2\n', o: '2\n' }, { i: '1\n0\n0\n0\n0\n', o: '1\n' }] },
    { t: 'Isomorphic Strings', d: 'EASY', desc: 'Check if two strings are isomorphic (one-to-one character mapping).', tc: [{ i: 'egg add\n', o: 'YES\n' }, { i: 'foo bar\n', o: 'NO\n' }] },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 100000.',
      topicTags: ['hash-map'],
      starterCode: starterCode('use hash map'),
      testCases: b.tc.map((tc, j) => ({ input: tc.i, expectedOutput: tc.o, isHidden: j > 0 })),
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Hash Map Lookup Challenge ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Store n key-value pairs and answer q lookup queries efficiently.`,
      inputFormat: 'First line: n q. Next n lines: key value. Next q lines: key.',
      outputFormat: 'For each query, print the value or -1 if not found.',
      constraints: '1 <= n, q <= 100000.',
      topicTags: ['hash-map'],
      starterCode: starterCode('hash map lookups'),
      testCases: [
        { input: '3 2\na 1\nb 2\nc 3\na\nd\n', expectedOutput: '1\n-1\n', isHidden: false },
        { input: '1 1\ntest 42\ntest\n', expectedOutput: '42\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function sortingProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Bubble Sort Array', d: 'EASY', desc: 'Sort an array using bubble sort and print the result.' },
    { t: 'Selection Sort Array', d: 'EASY', desc: 'Sort an array using selection sort and print the result.' },
    { t: 'Insertion Sort Array', d: 'EASY', desc: 'Sort an array using insertion sort and print the result.' },
    { t: 'Sort Array Ascending', d: 'EASY', desc: 'Sort the array in ascending order.' },
    { t: 'Sort Array Descending', d: 'EASY', desc: 'Sort the array in descending order.' },
    { t: 'Count Sort Characters', d: 'EASY', desc: 'Sort a string of lowercase letters using counting sort.' },
    { t: 'Merge Sort Array', d: 'MEDIUM', desc: 'Sort an array using merge sort and print the result.' },
    { t: 'Quick Sort Array', d: 'MEDIUM', desc: 'Sort an array using quick sort and print the result.' },
    { t: 'Sort Colors', d: 'MEDIUM', desc: 'Given array with values 0, 1, 2 only, sort in-place (Dutch National Flag).' },
    { t: 'Sort by Frequency', d: 'MEDIUM', desc: 'Sort elements by frequency descending, breaking ties by value ascending.' },
    { t: 'Merge Intervals', d: 'MEDIUM', desc: 'Merge all overlapping intervals.' },
    { t: 'Kth Largest Element', d: 'MEDIUM', desc: 'Find the kth largest element in an unsorted array.' },
    { t: 'Count Inversions', d: 'HARD', desc: 'Count the number of inversions using merge sort. An inversion is a pair (i,j) where i<j and a[i]>a[j].' },
    { t: 'Radix Sort', d: 'HARD', desc: 'Sort an array of non-negative integers using radix sort.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'Sorted array (space-separated).',
      constraints: '1 <= n <= 100000. -1e9 <= a[i] <= 1e9.',
      topicTags: ['sorting'],
      starterCode: starterCode('sorting'),
      testCases: [
        { input: '5\n5 3 1 4 2\n', expectedOutput: b.t.includes('Descending') ? '5 4 3 2 1\n' : '1 2 3 4 5\n', isHidden: false },
        { input: '3\n3 1 2\n', expectedOutput: b.t.includes('Descending') ? '3 2 1\n' : '1 2 3\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Custom Sort Challenge ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Sort an array of n integers${diff === 'MEDIUM' ? ' by absolute value' : diff === 'HARD' ? ' using a custom comparator with tie-breaking rules' : ' in non-decreasing order'}.`,
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'Sorted array (space-separated).',
      constraints: `1 <= n <= ${diff === 'HARD' ? '200000' : '100000'}.`,
      topicTags: ['sorting'],
      starterCode: starterCode('sorting'),
      testCases: [
        { input: '4\n-3 1 -2 4\n', expectedOutput: diff === 'MEDIUM' ? '1 -2 -3 4\n' : '-3 -2 1 4\n', isHidden: false },
        { input: '2\n2 1\n', expectedOutput: '1 2\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function binarySearchProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Binary Search Standard', d: 'EASY', desc: 'Find the index of target in a sorted array. Print -1 if not found.' },
    { t: 'Find First Occurrence', d: 'EASY', desc: 'Find the first occurrence of target in a sorted array. Print -1 if not found.' },
    { t: 'Find Last Occurrence', d: 'EASY', desc: 'Find the last occurrence of target in a sorted array. Print -1 if not found.' },
    { t: 'Count Occurrences', d: 'EASY', desc: 'Count how many times target appears in a sorted array.' },
    { t: 'Search Insert Position', d: 'EASY', desc: 'Find the index where target should be inserted to keep array sorted.' },
    { t: 'Floor and Ceiling', d: 'EASY', desc: 'Find floor (largest ≤ target) and ceiling (smallest ≥ target) of target.' },
    { t: 'Square Root Integer', d: 'EASY', desc: 'Find the integer square root of n (floor of sqrt(n)).' },
    { t: 'Peak Element', d: 'MEDIUM', desc: 'Find any peak element (greater than neighbors). Print its index.' },
    { t: 'Search Rotated Sorted', d: 'MEDIUM', desc: 'Search for target in a rotated sorted array. Print index or -1.' },
    { t: 'Find Rotation Count', d: 'MEDIUM', desc: 'Find how many times a sorted array has been rotated.' },
    { t: 'Minimum in Rotated Sorted', d: 'MEDIUM', desc: 'Find the minimum element in a rotated sorted array.' },
    { t: 'Allocate Books', d: 'HARD', desc: 'Allocate n books to k students to minimize the maximum pages assigned. Each student gets contiguous books.' },
    { t: 'Aggressive Cows', d: 'HARD', desc: 'Place k cows in n stalls to maximize the minimum distance between any two cows.' },
    { t: 'Kth Smallest in Matrix', d: 'HARD', desc: 'Find the kth smallest element in a row-wise and column-wise sorted matrix.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 100000.',
      topicTags: ['binary-search'],
      starterCode: starterCode('binary search'),
      testCases: [
        { input: '5 3\n1 2 3 4 5\n', expectedOutput: '2\n', isHidden: false },
        { input: '3 4\n1 2 3\n', expectedOutput: '-1\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Binary Search Variant ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Apply binary search to find the answer efficiently in a search space.`,
      inputFormat: 'First line: n target. Second line: n sorted integers.',
      outputFormat: 'Index or -1.',
      constraints: `1 <= n <= ${diff === 'HARD' ? '1000000' : '100000'}.`,
      topicTags: ['binary-search'],
      starterCode: starterCode('binary search'),
      testCases: [
        { input: '5 5\n1 2 3 4 5\n', expectedOutput: '4\n', isHidden: false },
        { input: '3 0\n1 2 3\n', expectedOutput: '-1\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function twoPointerProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Two Sum Sorted', d: 'EASY', desc: 'Array is sorted. Find two numbers that sum to target.' },
    { t: 'Remove Element In-place', d: 'EASY', desc: 'Remove all occurrences of val, return new length.' },
    { t: 'Squares of Sorted Array', d: 'EASY', desc: 'Return squares in non-decreasing order.' },
    { t: 'Container With Most Water', d: 'MEDIUM', desc: 'Find two lines that form a container holding the most water.' },
    { t: 'Three Sum', d: 'MEDIUM', desc: 'Find all unique triplets that sum to zero.' },
    { t: 'Three Sum Closest', d: 'MEDIUM', desc: 'Find the triplet whose sum is closest to target.' },
    { t: 'Sort Array by Parity', d: 'EASY', desc: 'Move even elements before odd elements.' },
    { t: 'Partition Labels', d: 'MEDIUM', desc: 'Partition string so each letter appears in at most one part. Return sizes.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 100000.',
      topicTags: ['two-pointers'],
      starterCode: starterCode('two pointers'),
      testCases: [
        { input: '5 9\n1 2 4 6 7\n', expectedOutput: '1 3\n', isHidden: false },
        { input: '3 5\n1 2 3\n', expectedOutput: '1 2\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Two Pointer Sweep ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Use two pointers to solve this array traversal problem efficiently.`,
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'Answer as described.',
      constraints: `1 <= n <= 100000.`,
      topicTags: ['two-pointers', 'arrays'],
      starterCode: starterCode('two pointers'),
      testCases: [
        { input: '5\n1 2 3 4 5\n', expectedOutput: '9\n', isHidden: false },
        { input: '3\n1 1 1\n', expectedOutput: '2\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function stackQueueProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Implement Stack', d: 'EASY', desc: 'Implement a stack with push, pop, top, and isEmpty.' },
    { t: 'Implement Queue', d: 'EASY', desc: 'Implement a queue with enqueue, dequeue, front, and isEmpty.' },
    { t: 'Balance Brackets', d: 'EASY', desc: 'Check if brackets (), [], {} are balanced.' },
    { t: 'Next Greater Element', d: 'MEDIUM', desc: 'For each element, find the next greater element to its right. -1 if none.' },
    { t: 'Min Stack', d: 'MEDIUM', desc: 'Design a stack that supports push, pop, top, and getMin in O(1).' },
    { t: 'Evaluate Postfix', d: 'MEDIUM', desc: 'Evaluate a postfix expression.' },
    { t: 'Sliding Window Maximum', d: 'HARD', desc: 'Find the maximum in each window of size k.' },
    { t: 'Largest Rectangle Histogram', d: 'HARD', desc: 'Find the largest rectangle area in a histogram.' },
    { t: 'Stack Using Queues', d: 'EASY', desc: 'Implement a stack using two queues.' },
    { t: 'Queue Using Stacks', d: 'EASY', desc: 'Implement a queue using two stacks.' },
    { t: 'Circular Queue', d: 'MEDIUM', desc: 'Implement a circular queue with enqueue, dequeue, front, rear, isEmpty, isFull.' },
    { t: 'Stock Span Problem', d: 'MEDIUM', desc: 'For each day, find the span (consecutive days with price ≤ today going back).' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 100000.',
      topicTags: ['stack', 'queue'],
      starterCode: starterCode('stack/queue operations'),
      testCases: [
        { input: '5\n1 2 3 4 5\n', expectedOutput: '5 4 3 2 1\n', isHidden: false },
        { input: '3\n10 20 30\n', expectedOutput: '30 20 10\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Stack Queue Operation ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Process q operations on a stack or queue data structure.`,
      inputFormat: 'First line: q. Next q lines: operation and optional value.',
      outputFormat: 'Results of queries.',
      constraints: '1 <= q <= 100000.',
      topicTags: ['stack', 'queue'],
      starterCode: starterCode('stack/queue'),
      testCases: [
        { input: '5\npush 1\npush 2\npop\ntop\nsize\n', expectedOutput: '2\n1\n1\n', isHidden: false },
        { input: '3\npush 5\ntop\npop\n', expectedOutput: '5\n5\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function recursionProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Factorial Recursive', d: 'EASY', desc: 'Compute n! using recursion.' },
    { t: 'Fibonacci Recursive', d: 'EASY', desc: 'Compute the nth Fibonacci number.' },
    { t: 'Power Function', d: 'EASY', desc: 'Compute x^n using recursion.' },
    { t: 'Sum of Digits', d: 'EASY', desc: 'Find the sum of digits of n recursively.' },
    { t: 'Print All Subsets', d: 'MEDIUM', desc: 'Print all subsets of an array, one per line sorted.' },
    { t: 'Generate Permutations', d: 'MEDIUM', desc: 'Generate all permutations of an array.' },
    { t: 'Tower of Hanoi', d: 'MEDIUM', desc: 'Print the moves to solve Tower of Hanoi for n disks.' },
    { t: 'N-Queens', d: 'HARD', desc: 'Find all solutions to the N-Queens problem.' },
    { t: 'Sudoku Solver', d: 'HARD', desc: 'Solve a 9x9 Sudoku puzzle.' },
    { t: 'Word Search Grid', d: 'HARD', desc: 'Check if a word exists in a 2D grid moving in 4 directions.' },
    { t: 'Palindrome Partitioning', d: 'MEDIUM', desc: 'Partition a string so every part is a palindrome. Print all partitions.' },
    { t: 'Combination Sum', d: 'MEDIUM', desc: 'Find all unique combinations that sum to target (can reuse elements).' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 20 (for exponential problems). 1 <= n <= 1e18 (for log-time).',
      topicTags: ['recursion'],
      starterCode: starterCode('recursion'),
      testCases: [
        { input: '5\n', expectedOutput: '120\n', isHidden: false },
        { input: '0\n', expectedOutput: '1\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Recursive Challenge ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Solve this problem using recursion${diff === 'HARD' ? ' with memoization' : diff === 'MEDIUM' ? ' with backtracking' : ''}.`,
      inputFormat: 'First line: n.',
      outputFormat: 'The answer.',
      constraints: `1 <= n <= ${diff === 'HARD' ? '30' : '20'}.`,
      topicTags: ['recursion', diff === 'HARD' ? 'dynamic-programming' : 'math'],
      starterCode: starterCode('recursion'),
      testCases: [
        { input: '3\n', expectedOutput: '6\n', isHidden: false },
        { input: '1\n', expectedOutput: '1\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function dpProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Climbing Stairs', d: 'EASY', desc: 'You can climb 1 or 2 stairs at a time. Count ways to reach the top.' },
    { t: 'House Robber', d: 'EASY', desc: 'Maximize loot. Cannot rob two adjacent houses.' },
    { t: 'Fibonacci DP', d: 'EASY', desc: 'Compute nth Fibonacci using dynamic programming.' },
    { t: 'Min Cost Climbing Stairs', d: 'EASY', desc: 'Find minimum cost to reach the top. Can start from step 0 or 1, jump 1 or 2.' },
    { t: 'Unique Paths', d: 'MEDIUM', desc: 'Count unique paths from top-left to bottom-right in m x n grid.' },
    { t: 'Longest Common Subsequence', d: 'MEDIUM', desc: 'Find the length of the LCS of two strings.' },
    { t: 'Longest Increasing Subsequence', d: 'MEDIUM', desc: 'Find the length of the longest strictly increasing subsequence.' },
    { t: '0-1 Knapsack', d: 'MEDIUM', desc: 'Maximize value in knapsack of capacity W.' },
    { t: 'Coin Change', d: 'MEDIUM', desc: 'Find minimum coins to make amount. Return -1 if impossible.' },
    { t: 'Coin Change Ways', d: 'MEDIUM', desc: 'Count the number of ways to make amount using given coins.' },
    { t: 'Edit Distance', d: 'MEDIUM', desc: 'Find minimum edit distance (insert, delete, replace) between two strings.' },
    { t: 'Matrix Chain Multiplication', d: 'HARD', desc: 'Find the minimum cost of multiplying a chain of matrices.' },
    { t: 'Partition Equal Subset Sum', d: 'MEDIUM', desc: 'Check if array can be partitioned into two subsets with equal sum.' },
    { t: 'Word Break', d: 'MEDIUM', desc: 'Check if string can be segmented into dictionary words.' },
    { t: 'Longest Palindromic Subsequence', d: 'MEDIUM', desc: 'Find the length of the longest palindromic subsequence.' },
    { t: 'Rod Cutting', d: 'MEDIUM', desc: 'Maximize profit by cutting a rod of length n.' },
    { t: 'Egg Dropping Puzzle', d: 'HARD', desc: 'Find minimum trials to find critical floor with k eggs and n floors.' },
    { t: 'Burst Balloons', d: 'HARD', desc: 'Maximize coins collected by bursting balloons.' },
    { t: 'Regular Expression Match', d: 'HARD', desc: 'Implement regex matching with . and * support.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 10000.',
      topicTags: ['dynamic-programming'],
      starterCode: starterCode('dynamic programming'),
      testCases: [
        { input: '5\n', expectedOutput: '8\n', isHidden: false },
        { input: '3\n', expectedOutput: '3\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `DP Challenge ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Solve this optimization problem using dynamic programming.`,
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'The optimal value.',
      constraints: `1 <= n <= ${diff === 'HARD' ? '5000' : '1000'}.`,
      topicTags: ['dynamic-programming'],
      starterCode: starterCode('DP'),
      testCases: [
        { input: '4\n1 2 3 4\n', expectedOutput: '10\n', isHidden: false },
        { input: '1\n5\n', expectedOutput: '5\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function graphTreeProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'BFS Traversal', d: 'EASY', desc: 'Perform BFS from node 0 on an undirected graph and print the traversal order.' },
    { t: 'DFS Traversal', d: 'EASY', desc: 'Perform DFS from node 0 on an undirected graph and print the traversal order.' },
    { t: 'Count Connected Components', d: 'EASY', desc: 'Count the number of connected components in an undirected graph.' },
    { t: 'Detect Cycle Undirected', d: 'MEDIUM', desc: 'Detect if there is a cycle in an undirected graph.' },
    { t: 'Detect Cycle Directed', d: 'MEDIUM', desc: 'Detect if there is a cycle in a directed graph.' },
    { t: 'Topological Sort', d: 'MEDIUM', desc: 'Print a topological ordering of a directed acyclic graph.' },
    { t: 'Shortest Path BFS', d: 'MEDIUM', desc: 'Find shortest path (by edges) from source to all nodes.' },
    { t: 'Dijkstra Shortest Path', d: 'MEDIUM', desc: 'Find shortest path (weighted) from source to all nodes.' },
    { t: 'Is Bipartite', d: 'MEDIUM', desc: 'Check if an undirected graph is bipartite.' },
    { t: 'Minimum Spanning Tree', d: 'MEDIUM', desc: 'Find the weight of the minimum spanning tree.' },
    { t: 'Binary Tree Level Order', d: 'EASY', desc: 'Print level-order traversal of a binary tree.' },
    { t: 'Binary Tree Height', d: 'EASY', desc: 'Find the height of a binary tree.' },
    { t: 'Binary Tree Inorder', d: 'EASY', desc: 'Print inorder traversal of a binary tree.' },
    { t: 'Lowest Common Ancestor', d: 'MEDIUM', desc: 'Find the LCA of two nodes in a binary tree.' },
    { t: 'Diameter of Binary Tree', d: 'MEDIUM', desc: 'Find the diameter (longest path between any two nodes) of a binary tree.' },
    { t: 'Serialize Binary Tree', d: 'HARD', desc: 'Serialize and deserialize a binary tree.' },
    { t: 'Bellman-Ford', d: 'HARD', desc: 'Find shortest paths from source, detecting negative cycles.' },
    { t: 'Floyd-Warshall', d: 'HARD', desc: 'Find shortest paths between all pairs of nodes.' },
    { t: 'Strongly Connected Components', d: 'HARD', desc: 'Find all strongly connected components in a directed graph.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'First line: n m. Next m lines: u v (edges). Some problems include weights.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 100000. 0 <= m <= 200000.',
      topicTags: b.t.includes('Tree') ? ['trees'] : ['graphs'],
      starterCode: starterCode('graph/tree traversal'),
      testCases: [
        { input: '4 4\n0 1\n0 2\n1 3\n2 3\n', expectedOutput: '0 1 2 3\n', isHidden: false },
        { input: '3 2\n0 1\n1 2\n', expectedOutput: '0 1 2\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const isTree = i % 3 === 0;
    const title = isTree ? `Tree Traversal Challenge ${i + 1}` : `Graph Algorithm ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: isTree ? 'Solve this binary tree problem.' : 'Solve this graph problem.',
      inputFormat: 'First line: n. Tree/graph input follows.',
      outputFormat: 'Answer as described.',
      constraints: `1 <= n <= ${diff === 'HARD' ? '200000' : '100000'}.`,
      topicTags: isTree ? ['trees'] : ['graphs'],
      starterCode: starterCode(isTree ? 'tree' : 'graph'),
      testCases: [
        { input: '5\n1 2 3 4 5\n', expectedOutput: '15\n', isHidden: false },
        { input: '1\n1\n', expectedOutput: '1\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function linkedListProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Reverse Linked List', d: 'EASY', desc: 'Reverse a singly linked list.' },
    { t: 'Detect Cycle Linked List', d: 'EASY', desc: 'Detect if a linked list has a cycle.' },
    { t: 'Middle of Linked List', d: 'EASY', desc: 'Find the middle node of a linked list.' },
    { t: 'Remove Nth from End', d: 'MEDIUM', desc: 'Remove the nth node from the end of a linked list.' },
    { t: 'Merge Two Sorted Lists', d: 'EASY', desc: 'Merge two sorted linked lists into one.' },
    { t: 'Add Two Numbers LL', d: 'MEDIUM', desc: 'Add two numbers represented as reversed linked lists.' },
    { t: 'Flatten Multilevel List', d: 'MEDIUM', desc: 'Flatten a multilevel doubly linked list.' },
    { t: 'LRU Cache', d: 'HARD', desc: 'Implement an LRU cache with get and put in O(1).' },
    { t: 'Reverse K-Group', d: 'HARD', desc: 'Reverse nodes in k-group in a linked list.' },
    { t: 'Copy List Random Pointer', d: 'MEDIUM', desc: 'Deep copy a linked list with random pointers.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc + ' (Represent linked list as space-separated values, -1 for null.)',
      inputFormat: 'First line: space-separated node values.',
      outputFormat: 'Resulting linked list as space-separated values.',
      constraints: '0 <= n <= 10000.',
      topicTags: ['linked-list'],
      starterCode: starterCode('linked list'),
      testCases: [
        { input: '1 2 3 4 5\n', expectedOutput: '5 4 3 2 1\n', isHidden: false },
        { input: '1\n', expectedOutput: '1\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Linked List Manipulation ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Perform operations on a linked list.`,
      inputFormat: 'First line: n. Second line: n node values.',
      outputFormat: 'Resulting list.',
      constraints: '0 <= n <= 10000.',
      topicTags: ['linked-list'],
      starterCode: starterCode('linked list'),
      testCases: [
        { input: '5\n1 2 3 4 5\n', expectedOutput: '5 4 3 2 1\n', isHidden: false },
        { input: '3\n3 2 1\n', expectedOutput: '1 2 3\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function greedyProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Activity Selection', d: 'EASY', desc: 'Select the maximum number of non-overlapping activities.' },
    { t: 'Fractional Knapsack', d: 'EASY', desc: 'Maximize value with fractional items allowed.' },
    { t: 'Job Scheduling Profit', d: 'MEDIUM', desc: 'Schedule jobs with deadlines to maximize profit.' },
    { t: 'Minimum Platforms', d: 'MEDIUM', desc: 'Find minimum train platforms needed.' },
    { t: 'Huffman Coding', d: 'MEDIUM', desc: 'Build Huffman tree and print codes.' },
    { t: 'Jump Game', d: 'MEDIUM', desc: 'Can you reach the last index? Each element is max jump length.' },
    { t: 'Jump Game Minimum', d: 'MEDIUM', desc: 'Find minimum jumps to reach the last index.' },
    { t: 'Gas Station', d: 'MEDIUM', desc: 'Find starting gas station index for a circular tour.' },
    { t: 'Candy Distribution', d: 'HARD', desc: 'Distribute minimum candies so higher-rated children get more.' },
    { t: 'Task Scheduler', d: 'HARD', desc: 'Find minimum intervals to complete all tasks with cooldown.' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 100000.',
      topicTags: ['greedy'],
      starterCode: starterCode('greedy'),
      testCases: [
        { input: '3\n1 2 3\n3 2 1\n', expectedOutput: '3\n', isHidden: false },
        { input: '1\n1\n1\n', expectedOutput: '1\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Greedy Optimization ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Apply a greedy strategy to optimize the result.`,
      inputFormat: 'First line: n. Second line: n integers.',
      outputFormat: 'The optimal answer.',
      constraints: `1 <= n <= 100000.`,
      topicTags: ['greedy'],
      starterCode: starterCode('greedy'),
      testCases: [
        { input: '4\n4 3 2 1\n', expectedOutput: '10\n', isHidden: false },
        { input: '1\n7\n', expectedOutput: '7\n', isHidden: true },
      ],
    });
  }

  return problems;
}

function mathProblems(): SeedProblem[] {
  const problems: SeedProblem[] = [];
  const bases = [
    { t: 'Check Prime', d: 'EASY', desc: 'Check if n is a prime number.' },
    { t: 'GCD of Two Numbers', d: 'EASY', desc: 'Find the GCD of two numbers.' },
    { t: 'LCM of Two Numbers', d: 'EASY', desc: 'Find the LCM of two numbers.' },
    { t: 'Count Primes Sieve', d: 'EASY', desc: 'Count all primes less than n using Sieve of Eratosthenes.' },
    { t: 'Power Modular', d: 'MEDIUM', desc: 'Compute x^n mod m efficiently.' },
    { t: 'Prime Factorization', d: 'MEDIUM', desc: 'Find all prime factors and their powers.' },
    { t: 'Euler Totient', d: 'MEDIUM', desc: 'Compute Euler\'s totient function φ(n).' },
    { t: 'Modular Inverse', d: 'MEDIUM', desc: 'Find modular multiplicative inverse of a under mod m.' },
    { t: 'nCr Modular', d: 'HARD', desc: 'Compute C(n, r) mod p efficiently.' },
    { t: 'Matrix Exponentiation', d: 'HARD', desc: 'Compute nth Fibonacci using matrix exponentiation in O(log n).' },
  ];

  for (const b of bases) {
    problems.push({
      title: b.t,
      slug: slugify(b.t),
      difficulty: b.d as SeedProblem['difficulty'],
      description: b.desc,
      inputFormat: 'Input as described.',
      outputFormat: 'Output as described.',
      constraints: '1 <= n <= 1e18 for efficient algorithms. 1 <= n <= 1e6 for sieve.',
      topicTags: ['math'],
      starterCode: starterCode('math'),
      testCases: [
        { input: '7\n', expectedOutput: 'YES\n', isHidden: false },
        { input: '4\n', expectedOutput: 'NO\n', isHidden: true },
      ],
    });
  }

  for (let i = 0; i < DEFAULT_VARIANT_COUNT; i++) {
    const diff = tierForIndex(i, DEFAULT_VARIANT_COUNT);
    const title = `Math Challenge ${i + 1}`;
    problems.push({
      title,
      slug: slugify(title),
      difficulty: diff as SeedProblem['difficulty'],
      description: `Solve this number theory / combinatorics problem.`,
      inputFormat: 'First line: n.',
      outputFormat: 'The answer.',
      constraints: `1 <= n <= ${diff === 'HARD' ? '1e18' : '1e9'}.`,
      topicTags: ['math'],
      starterCode: starterCode('math'),
      testCases: [
        { input: '10\n', expectedOutput: '4\n', isHidden: false },
        { input: '1\n', expectedOutput: '0\n', isHidden: true },
      ],
    });
  }

  return problems;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function tierForIndex(index: number, total: number): SeedProblem['difficulty'] {
  if (index < Math.floor(total * 0.45)) {
    return 'EASY';
  }

  if (index < Math.floor(total * 0.8)) {
    return 'MEDIUM';
  }

  return 'HARD';
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── Export ───────────────────────────────────────────────────────────────────

export const problems: SeedProblem[] = [
  ...arrayProblems(),
  ...stringProblems(),
  ...hashMapProblems(),
  ...sortingProblems(),
  ...binarySearchProblems(),
  ...twoPointerProblems(),
  ...stackQueueProblems(),
  ...recursionProblems(),
  ...dpProblems(),
  ...graphTreeProblems(),
  ...linkedListProblems(),
  ...greedyProblems(),
  ...mathProblems(),
];

// De-duplicate slugs by appending a counter for collisions
const slugCounts = new Map<string, number>();
for (const problem of problems) {
  const count = slugCounts.get(problem.slug) ?? 0;
  if (count > 0) {
    problem.slug = `${problem.slug}-${count + 1}`;
  }
  slugCounts.set(problem.slug.replace(/-\d+$/, ''), count + 1);
}
