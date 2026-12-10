// Fails when the static export has more files than one Worker version may hold with headroom.
// Cloudflare Workers Free allows 20,000 asset files per version; CI fails above 19,000.
// Usage: node scripts/check-files.ts [outDir] [--max=19000]
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function countFiles(dir: string): number {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    total += entry.isDirectory() ? countFiles(full) : 1;
  }
  return total;
}

export function runCli(argv: string[]): number {
  const outDir = resolve(argv.find((arg) => !arg.startsWith('--')) ?? 'out');
  const maxArg = argv.find((arg) => arg.startsWith('--max='));
  const max = maxArg ? Number(maxArg.slice('--max='.length)) : 19000;
  if (!existsSync(outDir) || !statSync(outDir).isDirectory()) {
    console.error(`file check FAILED: output folder not found: ${outDir}`);
    return 1;
  }
  const total = countFiles(outDir);
  if (total > max) {
    console.error(`file check FAILED: ${total} files in ${outDir}, limit ${max}`);
    return 1;
  }
  console.log(`file check OK: ${total} files (limit ${max})`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = runCli(process.argv.slice(2));
}
