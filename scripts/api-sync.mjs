// npm run api:sync — copy the backend contract into this repo (F3). Usage: node scripts/api-sync.mjs [backendRepoPath]
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const backend = resolve(process.argv[2] ?? join(root, '..', 'ShahyarPharma.Backend'));
const source = join(backend, 'contracts', 'openapi.v1.json');
if (!existsSync(source)) {
  console.error(`Not found: ${source} (pass the backend repo path)`);
  process.exit(1);
}
copyFileSync(source, join(root, 'api', 'openapi.snapshot.json'));
console.log(`api/openapi.snapshot.json ← ${source}`);
