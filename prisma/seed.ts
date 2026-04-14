import { PrismaClient } from '@prisma/client';
import { hash } from 'argon2';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { problems } from './problems';

const prisma = new PrismaClient();

const BATCH_SIZE = 50;

type SeedProblem = (typeof problems)[number];

async function main() {
  console.log('Seeding database...');

  // ── Demo user (admin) ──
  const passwordHash = await hash('password123');

  await prisma.user.upsert({
    where: { email: 'demo@battle.dev' },
    update: { isAdmin: true },
    create: {
      username: 'demo_player',
      email: 'demo@battle.dev',
      passwordHash,
      isAdmin: true,
    },
  });

  console.log('✓ Demo user seeded (admin)');

  // ── Problems ──
  const importedProblems = await loadImportedProblems();
  const allProblems = [...problems, ...importedProblems];

  console.log(`Seeding ${allProblems.length} problems in batches of ${BATCH_SIZE}...`);

  let created = 0;
  let skipped = 0;

  for (let i = 0; i < allProblems.length; i += BATCH_SIZE) {
    const batch = allProblems.slice(i, i + BATCH_SIZE);

    for (const problem of batch) {
      try {
        await prisma.problem.upsert({
          where: { slug: problem.slug },
          update: {},
          create: {
            title: problem.title,
            slug: problem.slug,
            difficulty: problem.difficulty,
            description: problem.description,
            inputFormat: problem.inputFormat,
            outputFormat: problem.outputFormat,
            constraints: problem.constraints,
            topicTags: problem.topicTags,
            starterCode: problem.starterCode,
            testCases: {
              create: problem.testCases,
            },
          },
        });
        created++;
      } catch {
        skipped++;
      }
    }

    const progress = Math.min(i + BATCH_SIZE, allProblems.length);
    console.log(`  Progress: ${progress}/${allProblems.length}`);
  }

  console.log(`✓ Problems seeded: ${created} created, ${skipped} skipped`);
  console.log('Seeding complete!');
}

async function loadImportedProblems(): Promise<SeedProblem[]> {
  const importPath = resolve(__dirname, 'kdn251-import.json');

  try {
    const raw = await readFile(importPath, 'utf8');
    const parsed = JSON.parse(raw) as SeedProblem[];
    console.log(`✓ Loaded ${parsed.length} imported reference problems from kdn251-import.json`);
    return parsed;
  } catch {
    console.log('• No imported reference problem file found; continuing with generated problem set only');
    return [];
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
