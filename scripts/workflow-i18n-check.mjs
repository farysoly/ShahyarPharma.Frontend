/**
 * Ensures workflow module error/message keys exist in src/app/messages.fa.ts
 */
import { readFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const workflowDir = join(root, 'src', 'modules', 'workflow');
const messagesPath = join(root, 'src', 'app', 'messages.fa.ts');
const messagesSrc = readFileSync(messagesPath, 'utf8');
const messageKeys = new Set([...messagesSrc.matchAll(/'([^']+)':/g)].map((m) => m[1]));

const PLATFORM_KEYS = new Set([
  'error:validation.required',
  'error:validation.length',
  'error:validation.invalid_format',
  'app.close',
  'app.cancel',
  'app.save',
]);

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      walk(path, files);
    } else if (/\.(ts|tsx)$/.test(name)) {
      files.push(path);
    }
  }
  return files;
}

const required = new Set();
for (const file of walk(workflowDir)) {
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/'((?:error|workflow):[^']+)'/g)) {
    required.add(m[1]);
  }
}

const missing = [...required].filter((k) => !messageKeys.has(k) && !PLATFORM_KEYS.has(k));
if (missing.length > 0) {
  console.error('workflow i18n: missing keys in messages.fa.ts:');
  for (const k of missing.sort()) {
    console.error(`  - ${k}`);
  }
  process.exit(1);
}

console.log(`OK: workflow i18n (${required.size} keys checked)`);
