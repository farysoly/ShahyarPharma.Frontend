// "No duplicate work" for API clients and hooks (D-125). Usage: node scripts/api-registry-check.mjs
// PROTECTED FILE (scripts/guardrails.sha256). Runs in `npm run guard` (build, lint, check, pre-commit).
//
// Rules (strict defaults, docs/ARCHITECTURE-GUARDRAILS.md):
//  SP-API-UNTAGGED : every exported function/const in a module or shared `api/` folder (except src/shared/api/http.ts,
//                    index.ts re-exports and the Orval output src/shared/api/generated/) carries `@api-client <operationId>`
//                    in its JSDoc; every exported `use*` hook in a module `api/` or `hooks/` folder carries
//                    `@api-hook <operationId>` or `@ui-hook` (no server call).
//  SP-API-DUP      : at most ONE @api-client and ONE @api-hook per operationId in the whole frontend. Before writing one,
//                    search for the operationId (and the backend docs/CAPABILITIES.md) and reuse it.
//  SP-API-UNKNOWN  : the operationId exists in api/openapi.snapshot.json (copy of the backend contract); tags without the
//                    contract file also fail.
//  SP-API-CALL     : http() is called only from files inside an `api/` folder.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const contractPath = join(root, 'api', 'openapi.snapshot.json');
const excluded = ['src/shared/api/http.ts', 'src/shared/api/generated/'];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
const rel = (f) => relative(root, f).split(sep).join('/');
const files = walk(join(root, 'src')).map((f) => ({ path: rel(f), text: readFileSync(f, 'utf8') }));
const isExcluded = (p) => excluded.some((e) => p === e || p.startsWith(e));
const inApiFolder = (p) => /(^|\/)api\//.test(p);
const inHooksFolder = (p) => /^src\/modules\/[^/]+\/(api|hooks)\//.test(p);

const errors = [];
const clients = new Map();
const hooks = new Map();
const lineOf = (text, index) => text.slice(0, index).split('\n').length;
const docBefore = (text, index) => {
  const before = text.slice(0, index).trimEnd();
  return before.endsWith('*/') ? before.slice(before.lastIndexOf('/**')) : '';
};

for (const { path, text } of files) {
  if (isExcluded(path)) continue;
  const exportRe =
    /^export\s+(?:async\s+)?(?:function\s+([A-Za-z0-9_]+)|const\s+([A-Za-z0-9_]+)\s*(?::[^=]+)?=)/gm;
  for (const m of text.matchAll(exportRe)) {
    const name = m[1] ?? m[2];
    const doc = docBefore(text, m.index);
    const where = `${path}:${String(lineOf(text, m.index))} ${name}`;
    const client = /@api-client\s+([A-Za-z0-9_]+)/.exec(doc)?.[1];
    const hook = /@api-hook\s+([A-Za-z0-9_]+)/.exec(doc)?.[1];
    if (client) (clients.get(client) ?? clients.set(client, []).get(client)).push(where);
    if (hook) (hooks.get(hook) ?? hooks.set(hook, []).get(hook)).push(where);
    const fileName = path.split('/').pop();
    if (inApiFolder(path) && fileName !== 'index.ts' && !/^use[A-Z]/.test(name) && !client) {
      errors.push(
        `SP-API-UNTAGGED: ${where} — an API client function needs /** @api-client <operationId> */ (D-125)`,
      );
    }
    if (inHooksFolder(path) && /^use[A-Z]/.test(name) && !hook && !/@ui-hook\b/.test(doc)) {
      errors.push(
        `SP-API-UNTAGGED: ${where} — a hook needs /** @api-hook <operationId> */ or /** @ui-hook */ (D-125)`,
      );
    }
  }
  if (!inApiFolder(path) && /\bhttp\s*(<[^>]*>)?\s*\(/.test(text) && !/^export \{ http \}/m.test(text)) {
    errors.push(`SP-API-CALL: ${path} calls http() outside an api/ folder (D-125)`);
  }
}

for (const [kind, map] of [
  ['@api-client', clients],
  ['@api-hook', hooks],
]) {
  for (const [id, where] of map) {
    if (where.length > 1) {
      errors.push(
        `SP-API-DUP: ${kind} ${id} is defined ${String(where.length)} times: ${where.join(', ')} — reuse the existing one (D-125)`,
      );
    }
  }
}

const tagged = [...clients.keys(), ...hooks.keys()];
if (tagged.length > 0) {
  if (!existsSync(contractPath)) {
    errors.push(
      'SP-API-UNKNOWN: api/openapi.snapshot.json is missing; copy contracts/openapi.v1.json from the backend (D-125)',
    );
  } else {
    const contract = JSON.parse(readFileSync(contractPath, 'utf8'));
    const known = new Set(
      Object.values(contract.paths ?? {}).flatMap((ops) => Object.values(ops).map((o) => o.operationId)),
    );
    for (const id of new Set(tagged)) {
      if (!known.has(id))
        errors.push(`SP-API-UNKNOWN: operationId ${id} is not in api/openapi.snapshot.json (D-125)`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  console.error(
    'Search docs/CAPABILITIES.md (backend) and existing @api-client/@api-hook tags before adding API code.',
  );
  process.exit(1);
}
console.log(
  `OK: API clients/hooks unique per operationId (${String(clients.size)} clients, ${String(hooks.size)} hooks)`,
);
