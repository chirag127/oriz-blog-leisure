// Runs after `next build`. Next.js 16 static export writes RSC segment prefetch files as nested folders
// (chess/__next.chess/__PAGE__.txt), but the client router requests flat dotted names
// (chess/__next.chess.__PAGE__.txt). A static host has no rewrite, so flatten them here.
// It also checks that HTML points at the base path (/blog/leisure/_next/), never at a bare /_next/.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const out = resolve(process.cwd(), process.argv[2] ?? 'out');
const BASE = '/blog/leisure';

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = join(dir, entry.name);
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next' && entry.name !== 'pagefind') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const flattened = flattenSegments(out);
const bad = htmlFiles(out).filter((file) => /(?:src|href)="\/_next\//.test(readFileSync(file, 'utf8')));
if (bad.length > 0) {
  console.error(`HTML without the ${BASE} base path on /_next/ URLs: ${bad.join(', ')}`);
  process.exit(1);
}
console.log(`postbuild: flattened ${flattened} RSC segment files; all /_next/ URLs use ${BASE}.`);
