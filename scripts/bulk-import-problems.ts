import { PrismaClient, Difficulty } from '@prisma/client';

const prisma = new PrismaClient();

const DATASET_URL = 'https://gist.githubusercontent.com/rajibdpi/793bfc0a9aed343f51abf1a26036ad1e/raw/leetcode.json';

interface RawProblem {
  id: string;
  title: string;
  question: string;
  examples: string[];
  constraints: string[];
}

async function main() {
  console.log('🚀 INITIALIZING BULK IMPORT SEQUENCE...');
  
  try {
    const response = await fetch(DATASET_URL);
    const data = await response.json() as RawProblem[];
    
    console.log(`📦 DATASET LOADED: ${data.length} PROBLEMS FOUND.`);
    
    // Pick the first 120 problems
    const problemsToImport = data.slice(0, 120);
    
    for (const raw of problemsToImport) {
      const slug = raw.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      
      // Check if already exists
      const existing = await prisma.problem.findUnique({ where: { slug } });
      if (existing) {
        console.log(`⏩ SKIPPING [${raw.title}]: ALREADY EXISTS`);
        continue;
      }

      // Heuristic Difficulty
      const idNum = parseInt(raw.id);
      let difficulty: Difficulty = Difficulty.EASY;
      if (idNum > 300 && idNum <= 700) difficulty = Difficulty.MEDIUM;
      else if (idNum > 700) difficulty = Difficulty.HARD;

      // Extract Test Cases
      const testCases = [];
      let currentInput = '';
      let currentOutput = '';
      
      for (const line of raw.examples) {
        if (line.includes('Input:')) {
            currentInput = line.replace('Input:', '').trim();
        } else if (line.includes('Output:')) {
            currentOutput = line.replace('Output:', '').trim();
            if (currentInput && currentOutput) {
                testCases.push({ input: currentInput, expectedOutput: currentOutput, isHidden: testCases.length > 0 });
                currentInput = '';
                currentOutput = '';
            }
        }
      }

      // Generate Starter Code
      const starterCode = {
        PYTHON: `class Solution:\n    def solve(self, input_val):\n        # Write your code here\n        pass`,
        CPP: `class Solution {\npublic:\n    void solve() {\n        // Write your code here\n    }\n};`,
        JAVASCRIPT: `/**\n * @param {any} input\n * @return {any}\n */\nfunction solve(input) {\n    // Write your code here\n}`
      };

      try {
        await prisma.problem.create({
          data: {
            title: raw.title,
            slug,
            difficulty,
            description: raw.question,
            inputFormat: 'Standard Input / Parameters',
            outputFormat: 'Expected Return Value',
            constraints: raw.constraints.join('\n') || 'No additional constraints.',
            topicTags: ['imported', 'leetcode'],
            starterCode,
            testCases: {
              create: testCases.length > 0 ? testCases : [
                  { input: 'default_input', expectedOutput: 'default_output', isHidden: false }
              ]
            }
          }
        });
        console.log(`✅ IMPORTED: ${raw.title} (${difficulty})`);
      } catch (err) {
        console.error(`❌ FAILED TO IMPORT [${raw.title}]:`, err instanceof Error ? err.message : err);
      }
    }

    console.log('🏁 BULK IMPORT COMPLETE.');
  } catch (error) {
    console.error('💥 SYSTEM FAULT DURING IMPORT:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
