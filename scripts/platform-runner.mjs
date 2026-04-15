import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootCwd = path.join(__dirname, '..');
const importFile = path.join(rootCwd, 'prisma', 'kdn251-import.json');
const pnpmCmd = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

const children = [];
let shuttingDown = false;

const mode = process.argv[2] ?? 'start';

main().catch((error) => {
  console.error('\n[platform] Startup failed.');
  console.error(error instanceof Error ? error.message : error);
  shutdown(1);
});

async function main() {
  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));

  console.log('[platform] Starting Docker services...');
  await runCommand('docker', ['compose', 'up', '-d']);

  if (mode === 'boot') {
    console.log('[platform] Generating Prisma client...');
    await runCommand(pnpmCmd, ['db:generate']);

    console.log('[platform] Applying database migrations...');
    await runCommand(pnpmCmd, ['exec', 'prisma', 'migrate', 'deploy']);

    if (!fs.existsSync(importFile)) {
      console.log('[platform] Import file missing; generating kdn251 reference catalog...');
      await runCommand(pnpmCmd, ['db:import:kdn251']);
    } else {
      console.log('[platform] Reusing existing kdn251 import file.');
    }

    console.log('[platform] Seeding database...');
    await runCommand(pnpmCmd, ['db:seed']);
  }

  console.log('[platform] Starting API and web dev servers...');
  startManagedProcess('api', [pnpmCmd, '--filter', '@battle/api', 'dev']);
  startManagedProcess('web', [pnpmCmd, '--filter', '@battle/web', 'dev']);
}

function runCommand(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: rootCwd,
      env: process.env,
      stdio: 'inherit',
    });

    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${command} ${args.join(' ')} exited with code ${code ?? 'unknown'}`));
    });
  });
}

function startManagedProcess(name, args) {
  const child = spawn(args[0], args.slice(1), {
    cwd: rootCwd,
    env: process.env,
    stdio: 'inherit',
  });

  children.push(child);

  child.on('error', (error) => {
    console.error(`[platform] ${name} failed: ${error.message}`);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    if (shuttingDown) {
      return;
    }

    const reason = signal ? `signal ${signal}` : `code ${code ?? 'unknown'}`;
    console.error(`[platform] ${name} stopped with ${reason}.`);
    shutdown(code ?? 1);
  });
}

function shutdown(exitCode) {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }

  setTimeout(() => process.exit(exitCode), 200);
}
