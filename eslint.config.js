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
            {
              group: ['**/generated/*', '**/generated'],
              message:
                'Generated Orval code is consumed only through src/shared/api or a module api/ layer (F3).',
            },
          ],
        },
      ],

      // --- RTL: logical classes only ---
      'no-restricted-syntax': [
        'error',
        {
          selector: `JSXAttribute[name.name='className'] Literal[value=${PHYSICAL_CLASS}]`,
          message: 'Use logical (RTL-safe) classes: ms-/me-/ps-/pe-/start-/end-/text-start/text-end.',
        },
        {
          selector: `JSXAttribute[name.name='className'] TemplateElement[value.raw=${PHYSICAL_CLASS}]`,
          message: 'Use logical (RTL-safe) classes: ms-/me-/ps-/pe-/start-/end-/text-start/text-end.',
        },
      ],

      // --- hygiene ---
      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      'no-console': 'error',
      eqeqeq: ['error', 'always'],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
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
