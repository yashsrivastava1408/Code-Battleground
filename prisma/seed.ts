import { PrismaClient } from '@prisma/client';
import { hash } from 'argon2';
import { problems } from './problems';

const prisma = new PrismaClient();

const BATCH_SIZE = 50;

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
  console.log(`Seeding ${problems.length} problems in batches of ${BATCH_SIZE}...`);

  let created = 0;
  let skipped = 0;

  for (let i = 0; i < problems.length; i += BATCH_SIZE) {
    const batch = problems.slice(i, i + BATCH_SIZE);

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

    const progress = Math.min(i + BATCH_SIZE, problems.length);
    console.log(`  Progress: ${progress}/${problems.length}`);
  }

  console.log(`✓ Problems seeded: ${created} created, ${skipped} skipped`);
  console.log('Seeding complete!');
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
