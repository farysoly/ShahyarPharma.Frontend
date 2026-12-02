// ShahyarPharma.Frontend — lint guardrails (docs/ARCHITECTURE-GUARDRAILS.md §4, D-62).
// PROTECTED FILE (scripts/guardrails.sha256). Changes are reported with a reason in the review package (checklist #21).
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const RAW_HTTP_MSG = 'Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12).';
const STORAGE_MSG = 'No tokens/state in web storage: the session is an HttpOnly cookie (D-50).';
// Physical (LTR-only) Tailwind classes break RTL; use logical ones: ms-/me-/ps-/pe-/start-/end-/text-start/text-end.
const PHYSICAL_CLASS = String.raw`/(^|\s)(-?(ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br)-\S+|text-left|text-right|float-left|float-right)(\s|$)/`;
const RTL_MSG = 'Use logical (RTL-safe) classes: ms-/me-/ps-/pe-/start-/end-/text-start/text-end.';
// Known limit (F1 checks it with real shadcn code): only className literals/templates in JSX are seen, not cva()/cn() arguments
// outside JSX, and not every physical utility (e.g. space-x-*). Review checklist #18 covers the rest.
const RTL_SELECTORS = [
  { selector: `JSXAttribute[name.name='className'] Literal[value=${PHYSICAL_CLASS}]`, message: RTL_MSG },
  {
    selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=${PHYSICAL_CLASS}]`,
    message: RTL_MSG,
  },
];
// review-3: numbers/dates in feature code go through src/shared/lib (decimal = string on the wire, C0 §3; dates = UTC + Jalali display).
const DECIMAL_MSG =
  'No parseFloat/Number() in feature code: API decimals are strings (C0 §3); use the decimal helpers in src/shared/lib (F5).';
const DATE_MSG =
  'No new Date(value)/toLocale*String in feature code: use the date helpers in src/shared/lib (UTC in, Jalali out; F5).';
const FEATURE_SELECTORS = [
  { selector: "CallExpression[callee.name='parseFloat']", message: DECIMAL_MSG },
  { selector: "CallExpression[callee.name='Number']", message: DECIMAL_MSG },
  {
    selector: "CallExpression[callee.object.name='Number'][callee.property.name=/^parse(Float|Int)$/]",
    message: DECIMAL_MSG,
  },
  { selector: "NewExpression[callee.name='Date'][arguments.length>0]", message: DATE_MSG },
  { selector: 'CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/]', message: DATE_MSG },
  {
    // D-25 "nothing hardcoded": a literal list named like statuses/units in a component is a smell (simple pattern + review).
    selector: 'VariableDeclarator[id.name=/(statuses|states|units|statusList|unitList)$/i] ArrayExpression',
    message:
      'No hard-coded status/unit lists (D-25): they come from the API (lookups) — see docs/business/spec/02-principles.md.',
  },
];

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'docs', 'src/shared/api/generated', 'api'] },

  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      ecmaVersion: 2023,
      globals: { ...globals.browser },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },

  // ---------- application source ----------
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks, boundaries },
    settings: {
      'import/resolver': { node: { extensions: ['.ts', '.tsx', '.js'] } },
      'boundaries/elements': [
        // 'generated' (Orval output) is its own element and must come BEFORE 'shared' (first match wins).
        { type: 'generated', pattern: 'src/shared/api/generated' },
        { type: 'app', pattern: 'src/app' },
        { type: 'routes', pattern: 'src/routes' },
        { type: 'module', pattern: 'src/modules/*', capture: ['name'] },
        { type: 'shared', pattern: 'src/shared/*', capture: ['area'] },
        { type: 'styles', pattern: 'src/styles' },
      ],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,

      // --- architecture: who may import whom (modules isolated; cross-module only via index.ts) ---
      'boundaries/dependencies': [
        2,
        {
          default: 'disallow',
          checkUnknownLocals: true,
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: { to: { element: { types: ['routes', 'module', 'shared', 'styles'] } } },
            },
            {
              from: { element: { type: 'routes' } },
              allow: { to: { element: { types: ['module', 'shared'] } } },
            },
            { from: { element: { type: 'module' } }, allow: { to: { element: { type: 'shared' } } } },
            { from: { element: { type: 'module' } }, allow: { to: { element: { type: 'module' } } } },
            { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
            // Orval output is consumed ONLY by src/shared/api and by a module's own api/ folder (F3); it may import the mutator.
            {
              from: { element: { type: 'shared', captured: { area: 'api' } } },
              allow: { to: { element: { type: 'generated' } } },
            },
            {
              from: { element: { type: 'module', fileInternalPath: 'api/**' } },
              allow: { to: { element: { type: 'generated' } } },
            },
            {
              from: { element: { type: 'generated' } },
              allow: { to: { element: { types: ['generated', 'shared'] } } },
            },
            // public API only: other modules/shared areas are reachable only through their index.ts
            {
              to: { element: { types: ['module', 'shared'], fileInternalPath: '!index.ts' } },
              disallow: { to: { element: { types: ['module', 'shared'] } } },
              message:
                'Import {{ to.element.types.[0] }} "{{ to.element.captured.name }}{{ to.element.captured.area }}" only through its index.ts (public API).',
            },
          ],
        },
      ],
      'boundaries/no-unknown-dependencies': 2,
      'boundaries/no-unknown-files': 2,

      // --- raw HTTP and web storage ---
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: RAW_HTTP_MSG },
        { name: 'XMLHttpRequest', message: RAW_HTTP_MSG },
        { name: 'localStorage', message: STORAGE_MSG },
        { name: 'sessionStorage', message: STORAGE_MSG },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'window', property: 'fetch', message: RAW_HTTP_MSG },
        { object: 'globalThis', property: 'fetch', message: RAW_HTTP_MSG },
        { object: 'self', property: 'fetch', message: RAW_HTTP_MSG },
        { object: 'window', property: 'localStorage', message: STORAGE_MSG },
        { object: 'window', property: 'sessionStorage', message: STORAGE_MSG },
      ],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'axios', message: RAW_HTTP_MSG },
            { name: 'ky', message: RAW_HTTP_MSG },
            { name: 'node-fetch', message: RAW_HTTP_MSG },
          ],
          patterns: [
            {
              group: ['@/*', 'src/*', '~/*'],
              message:
                'Path aliases are not enabled yet (F2 adds a TS resolver); use relative imports so boundaries can check them.',
            },
          ],
        },
      ],

      // --- RTL: logical classes only ---
      'no-restricted-syntax': ['error', ...RTL_SELECTORS],

      // --- hygiene ---
      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },

  // Feature code (modules, routes): RTL + numbers/dates only through src/shared/lib.
  // (no-restricted-syntax options are replaced per block, so RTL selectors are repeated here.)
  {
    files: ['src/modules/**/*.{ts,tsx}', 'src/routes/**/*.{ts,tsx}'],
    rules: { 'no-restricted-syntax': ['error', ...RTL_SELECTORS, ...FEATURE_SELECTORS] },
  },

  // The single HTTP gateway (Orval mutator) may call fetch.
  {
    files: ['src/shared/api/http.ts'],
    rules: { 'no-restricted-globals': 'off' },
  },

  // Node-side config/scripts (plain JS: no type-aware rules)
  {
    files: ['*.{js,ts}', 'scripts/**/*.mjs'],
    languageOptions: { globals: { ...globals.node } },
  },
  { files: ['**/*.{js,mjs}'], ...tseslint.configs.disableTypeChecked },

  prettier,
);
