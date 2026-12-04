/**
 * Locks HISTORY_VIEW_BY_ENTITY_TYPE to WorkflowHistoryEntityPermissions in product backend.
 */
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const backendCs = join(
  root,
  '..',
  'ShahyarPharma.Backend',
  'src',
  '1.Core',
  'ShahyarPharma.Core.Contracts',
  'Workflow',
  'WorkflowHistoryEntityPermissions.cs',
);
const frontendTs = join(root, 'src', 'modules', 'workflow', 'permissions.ts');

const cs = readFileSync(backendCs, 'utf8');
const ts = readFileSync(frontendTs, 'utf8');

const csMaps = new Map([...cs.matchAll(/\["([^"]+)"\]\s*=\s*"([^"]+)"/g)].map((m) => [m[1], m[2]]));
const historyBlock = ts.match(/HISTORY_VIEW_BY_ENTITY_TYPE[\s\S]*?};/);
if (historyBlock === null) {
  console.error('workflow permissions contract: HISTORY_VIEW_BY_ENTITY_TYPE missing in permissions.ts');
  process.exit(1);
}
const tsMaps = new Map([...historyBlock[0].matchAll(/'([^']+)':\s*'([^']+)'/g)].map((m) => [m[1], m[2]]));

if (csMaps.size === 0) {
  console.error('workflow permissions contract: no entity mappings in WorkflowHistoryEntityPermissions.cs');
  process.exit(1);
}

let failed = false;
for (const [entity, permission] of csMaps) {
  if (tsMaps.get(entity) !== permission) {
    console.error(
      `workflow permissions contract: frontend missing ${entity} → ${permission} (got ${tsMaps.get(entity) ?? 'none'})`,
    );
    failed = true;
  }
}
for (const [entity, permission] of tsMaps) {
  if (csMaps.get(entity) !== permission) {
    console.error(
      `workflow permissions contract: backend missing ${entity} → ${permission} (got ${csMaps.get(entity) ?? 'none'})`,
    );
    failed = true;
  }
}
if (failed) {
  process.exit(1);
}

console.log(`OK: workflow history permission mapping contract (${csMaps.size} entities)`);
