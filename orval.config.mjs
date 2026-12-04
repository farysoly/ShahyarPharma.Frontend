// Orval (F3, D-168): api/openapi.snapshot.json → src/shared/api/generated, ShahyarPharma's OWN endpoints only: the platform
// tags (identity_access, reference, compliance) already have their client in @shahyar/api/generated and their hooks in the
// @shahyar module packages. Hooks are written by each module in its api/ folder with @api-hook tags (D-125 registry).
// Run: npm run api:gen (after api:sync) once ShahyarPharma has its first area. Do not edit the output.
import { defineConfig } from 'orval';

export default defineConfig({
  shahyar: {
    input: {
      target: './api/openapi.snapshot.json',
      filters: { mode: 'exclude', tags: ['identity_access', 'reference', 'compliance'] },
    },
    output: {
      mode: 'single',
      target: './src/shared/api/generated/endpoints.ts',
      schemas: './src/shared/api/generated/model',
      client: 'fetch',
      clean: true,
      prettier: true,
      override: {
        mutator: { path: './node_modules/@shahyar/api/dist/http.js', name: 'http' },
        fetch: { includeHttpResponseReturnType: false },
      },
    },
  },
});
