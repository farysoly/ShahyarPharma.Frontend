// ShahyarPharma.Frontend — lint guardrails = @shahyar/eslint-config, app mode (docs/ARCHITECTURE-GUARDRAILS.md §4, D-62, D-168).
// PROTECTED FILE (scripts/guardrails.files). Changes are reported with a reason in the review package (checklist #21).
import { shahyarConfig } from '@shahyar/eslint-config';

export default shahyarConfig({
  mode: 'app',
  tsconfigRootDir: import.meta.dirname,
  appTsconfig: './tsconfig.app.json',
  ignores: ['src/shared/api/generated'],
});
