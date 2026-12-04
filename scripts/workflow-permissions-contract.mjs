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
const entityMatch = cs.match(/\["([^"]+)"\]\s*=\s*WorkflowPermissions\.(\w+)/);
if (entityMatch === null) {
  console.error('workflow permissions contract: no entity mapping in WorkflowHistoryEntityPermissions.cs');
  process.exit(1);
}

const entityType = entityMatch[1];
const permissionField = entityMatch[2];
const expectedSnippet = `'${entityType}': WORKFLOW_PERMISSIONS.${permissionField.charAt(0).toLowerCase()}${permissionField.slice(1)}`;
if (!ts.includes(expectedSnippet)) {
  console.error(`workflow permissions contract: expected ${expectedSnippet} in permissions.ts`);
  process.exit(1);
}

console.log('OK: workflow history permission mapping contract');
