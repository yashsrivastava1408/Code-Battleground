import fs from 'node:fs/promises';
import path from 'node:path';

const SOURCE_ROOT = process.argv[2] ?? '/tmp/kdn251-interviews/leetcode';
const OUTPUT_FILE =
  process.argv[3] ??
  path.resolve('/Users/yashsrivastava32/Desktop/coding-battleground-platform/prisma/kdn251-import.json');

const LANGUAGE_TEMPLATES = {
  PYTHON: 'import sys\n\ndef solve() -> None:\n    # write your solution here\n    pass\n\nif __name__ == "__main__":\n    solve()\n',
  CPP: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n  // write your solution here\n  return 0;\n}\n',
  JAVA: 'import java.io.*;\nimport java.util.*;\n\npublic class Main {\n  public static void main(String[] args) throws Exception {\n    // write your solution here\n  }\n}\n',
  JAVASCRIPT:
    'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8");\n\nfunction solve(data) {\n  // write your solution here\n}\n\nsolve(input);\n',
};

const TOPIC_MAP = {
  array: ['arrays'],
  backtracking: ['backtracking'],
  'binary-search': ['binary-search'],
  'bit-manipulation': ['bit-manipulation'],
  brainteaser: ['math', 'puzzles'],
  'breadth-first-search': ['graphs', 'bfs'],
  'depth-first-search': ['graphs', 'dfs'],
  design: ['design'],
  'divide-and-conquer': ['divide-and-conquer'],
  'dynamic-programming': ['dynamic-programming'],
  greedy: ['greedy'],
  'hash-table': ['hash-map'],
  'linked-list': ['linked-list'],
  math: ['math'],
  queue: ['queue'],
  sort: ['sorting'],
  stack: ['stack'],
  string: ['strings'],
  tree: ['trees'],
  trie: ['trie'],
  'two-pointers': ['two-pointers'],
};

const HARD_KEYWORDS = [
  'minimum window',
  'regular expression',
  'merge k',
  'maximum path',
  'word search',
  'word squares',
  'remove invalid',
  'expression add',
  'serialize',
  'shortest distance',
];

const EASY_KEYWORDS = [
  'best time to buy and sell stock',
  'plus one',
  'reverse string',
  'contains duplicate',
  'palindrome',
  'first bad version',
  'guess number',
  'power of two',
  'add digits',
  'judge route circle',
];

async function main() {
  const files = await collectJavaFiles(SOURCE_ROOT);
  const imported = [];
  const seenSlugs = new Map();

  for (const file of files) {
    const relative = path.relative(SOURCE_ROOT, file);
    const topicDir = relative.split(path.sep)[0];
    const source = await fs.readFile(file, 'utf8');
    const title = humanize(path.basename(file, '.java'));
    const baseSlug = slugify(`${topicDir}-${title}`);
    const slug = uniquifySlug(baseSlug, seenSlugs);
    const comment = extractLeadingComment(source);
    const description = buildDescription(title, comment, topicDir, relative);

    imported.push({
      title,
      slug,
      difficulty: inferDifficulty(title, comment, topicDir),
      description,
      inputFormat: `Input format is not standardized in the source repository. Curate this problem before enabling judged submissions.\n\nImported from ${relative}.`,
      outputFormat:
        'Return or print the result described in the problem statement. Curate this field before enabling judged submissions.',
      constraints:
        'Constraints were not provided in a machine-readable format by the source repository. Review and finalize before contest use.',
      topicTags: [...new Set([...(TOPIC_MAP[topicDir] ?? [topicDir]), 'source:kdn251-interviews', 'imported-reference'])],
      starterCode: LANGUAGE_TEMPLATES,
      timeLimitMs: 2000,
      memoryLimitMb: 256,
      testCases: [],
    });
  }

  await fs.writeFile(OUTPUT_FILE, `${JSON.stringify(imported, null, 2)}\n`, 'utf8');
  console.log(`Imported ${imported.length} problems into ${OUTPUT_FILE}`);
}

async function collectJavaFiles(root) {
  const entries = await fs.readdir(root, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) {
      continue;
    }

    const fullPath = path.join(root, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectJavaFiles(fullPath)));
      continue;
    }

    if (entry.isFile() && entry.name.endsWith('.java')) {
      results.push(fullPath);
    }
  }

  return results.sort();
}

function extractLeadingComment(source) {
  const lines = source.split(/\r?\n/);
  const collected = [];
  let inBlock = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!inBlock && line === '') {
      if (collected.length > 0) {
        break;
      }
      continue;
    }

    if (!inBlock && line.startsWith('//')) {
      collected.push(line.replace(/^\/\/\s?/, ''));
      continue;
    }

    if (!inBlock && line.startsWith('/*')) {
      inBlock = true;
      const cleaned = line.replace(/^\/\*\*?/, '').replace(/\*\/$/, '').trim();
      if (cleaned) {
        collected.push(cleaned);
      }
      if (line.endsWith('*/')) {
        inBlock = false;
      }
      continue;
    }

    if (inBlock) {
      const cleaned = line.replace(/^\*+\s?/, '').replace(/\*\/$/, '').trim();
      if (cleaned) {
        collected.push(cleaned);
      }
      if (line.endsWith('*/')) {
        inBlock = false;
      }
      continue;
    }

    break;
  }

  return collected.join('\n').trim();
}

function buildDescription(title, comment, topicDir, relativePath) {
  if (comment) {
    return `${comment}\n\nImported from the MIT-licensed kdn251/interviews repository (${relativePath}) and marked as a reference import until judge data is curated.`;
  }

  return `${title} is an imported reference problem from the ${topicDir} topic.\n\nThis entry was generated from the MIT-licensed kdn251/interviews repository (${relativePath}) and should be curated with exact input, output, constraints, and tests before it is used in judged contests.`;
}

function inferDifficulty(title, comment, topicDir) {
  const haystack = `${title} ${comment} ${topicDir}`.toLowerCase();

  if (HARD_KEYWORDS.some((keyword) => haystack.includes(keyword))) {
    return 'HARD';
  }

  if (EASY_KEYWORDS.some((keyword) => haystack.includes(keyword))) {
    return 'EASY';
  }

  if (['design', 'trie', 'divide-and-conquer', 'dynamic-programming'].includes(topicDir)) {
    return 'MEDIUM';
  }

  return 'MEDIUM';
}

function humanize(name) {
  const normalized = name
    .replace(/^3Sum$/, '3 Sum')
    .replace(/^3SumSmaller$/, '3 Sum Smaller')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');

  return normalized.trim();
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function uniquifySlug(baseSlug, seenSlugs) {
  const count = seenSlugs.get(baseSlug) ?? 0;
  seenSlugs.set(baseSlug, count + 1);
  return count === 0 ? baseSlug : `${baseSlug}-${count + 1}`;
}

await main();
