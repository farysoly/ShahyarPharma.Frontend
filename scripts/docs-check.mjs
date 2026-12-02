// Business-docs drift check (cross-platform twin of scripts/sync-business-docs.* --check).
// Source of truth = ShahyarPharma.Backend/docs; this repo holds a read-only copy verified by docs/business/CHECKSUMS.sha256.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const skip = new Set(['CHECKSUMS.sha256', 'VERSION', '.master', '.synced-copy']);
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return skip.has(name) ? [] : [relative(docs, full).replaceAll('\\', '/')];
  });

const actual = [
  ...walk(join(docs, 'business')),
  'API-CONTRACT.md',
  'ARCHITECTURE-GUARDRAILS.md',
  'CAPABILITIES.md',
].sort();
const sums = readFileSync(join(docs, 'business', 'CHECKSUMS.sha256'), 'utf8')
  .split('\n')
  .filter(Boolean);
const expected = new Map(sums.map((l) => [l.slice(66), l.slice(0, 64)]));
const problems = [];
for (const f of actual) {
  const h = createHash('sha256')
    .update(readFileSync(join(docs, f)))
    .digest('hex');
  if (!expected.has(f)) problems.push(`extra: ${f}`);
  else if (expected.get(f) !== h) problems.push(`changed: ${f}`);
}
for (const f of expected.keys()) if (!actual.includes(f)) problems.push(`missing: ${f}`);
if (problems.length > 0) {
  console.error(
    `DRIFT: business docs differ from CHECKSUMS.sha256 (edit only in ShahyarPharma.Backend, then sync):\n  ${problems.join('\n  ')}`,
  );
  process.exit(1);
}
console.log(`OK: business docs match CHECKSUMS.sha256 (${String(actual.length)} files)`);
