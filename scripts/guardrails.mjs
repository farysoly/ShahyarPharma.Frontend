// Guardrail checksum manifest (D-71). Usage: node scripts/guardrails.mjs verify|update
// PROTECTED FILE. 'update' is a conscious act: list every changed file + reason in the review package (checklist #21).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = 'scripts/guardrails.sha256';
const files = [
  '.editorconfig',
  '.gitattributes',
  '.prettierignore',
  '.prettierrc.json',
  '.githooks/pre-commit',
  'eslint.config.js',
  'package.json',
  'scripts/api-registry-check.mjs',
  'scripts/docs-check.mjs',
  'scripts/guardrails.mjs',
  'tsconfig.app.json',
  'tsconfig.json',
  'tsconfig.node.json',
  'vite.config.ts',
].sort();

// SHA-256 with CRLF normalised to LF (D-84): a Windows editor/checkout must not raise a false SP-GUARD.
const sha = (f) =>
  createHash('sha256')
    .update(readFileSync(join(root, f), 'utf8').replaceAll('\r\n', '\n'))
    .digest('hex');
const lines = files.map((f) => `${sha(f)}  ${f}`);
const mode = process.argv[2] ?? 'verify';

if (mode === 'update') {
  writeFileSync(join(root, manifest), lines.join('\n') + '\n');
  console.log(
    `updated ${manifest} (${String(lines.length)} files). Report this change with a reason in the review package.`,
  );
} else if (mode === 'verify') {
  if (!existsSync(join(root, manifest))) {
    console.error(`SP-GUARD: ${manifest} is missing`);
    process.exit(1);
  }
  const expected = new Set(readFileSync(join(root, manifest), 'utf8').split('\n').filter(Boolean));
  const changed = lines.filter((l) => !expected.has(l)).map((l) => l.slice(66));
  const actual = new Set(lines);
  const stale = [...expected].filter((l) => !actual.has(l)).map((l) => l.slice(66));
  if (changed.length > 0 || stale.length > 0) {
    console.error(
      `SP-GUARD: protected guardrail files differ from ${manifest}: ${[...new Set([...changed, ...stale])].join(', ')}.\n` +
        `If intended: npm run guard:update and list every file with a reason in the review package (checklist #21).`,
    );
    process.exit(1);
  }
  console.log(`OK: guardrail files match ${manifest}`);
} else {
  console.error('usage: node scripts/guardrails.mjs verify|update');
  process.exit(2);
}
