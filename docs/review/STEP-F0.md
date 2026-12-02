# بستهٔ بازبینی — قدم F0: اسکلت، lint سخت و چفت‌وبست فرانت
> خودکفا برای بازبین. (همتای B0 در ریپوی بک‌اند: `ShahyarPharma.Backend/docs/review/STEP-B0.md`.)

تاریخ (تهران): 2026-12-02 · commit: `feat(f0): vite+react skeleton + lint guardrails` (شاخهٔ `main`، فقط git محلی) · ریپو: Frontend

## ۱. زمینه برای بازبین (خودکفا)
شهیار فارما: ERP برنامه‌ریزی و تولید داروسازی (GMP، 21 CFR Part 11). فرانت React 19 + Vite + TypeScript (SPA، RTL فارسی)، جدا از بک‌اند .NET 10 و فقط با OpenAPI وصل. **بدون تست خودکار تا فاز ۳** (D-45/D-61)؛ پس معماری با lint و typecheck و چک‌سام قفل می‌شود.
**قواعد سخت فرانت:** فقط hookهای Orval (F3)؛ بدون `fetch`/axios؛ بدون web storage (نشست = کوکی HttpOnly، D-50)؛ مرز ماژول با lint؛ کلاس‌های logical برای RTL؛ فایل ≤ ۲۵۰ خط.

## ۲. هدف قدم و معیار پذیرش
- اسکلت Vite + React 19 + TS strict، لایه‌ها `src/app` → `src/routes` → `src/modules/<name>` → `src/shared/<area>`، ۳ ماژول فاز ۰ (`identity-access`, `reference`, `compliance`) با `index.ts`.
- پذیرش: `npm run build`، `npm run lint`، `npm run check` سبز (صفر هشدار)؛ هر قاعده با قناری می‌شکند (۱۱/۱۱).

## ۳. خلاصهٔ تغییر
1. `package.json` (نسخه‌های دقیق، بدون `^`) + `package-lock.json`؛ اسکریپت‌ها: `build` = guard + `tsc -b` + `vite build`؛ `lint` = guard + `eslint --max-warnings=0`؛ `check` = guard + docs:check + typecheck + lint + prettier + build.
2. `tsconfig.app.json` سخت: strict، `noUncheckedIndexedAccess`، `exactOptionalPropertyTypes`، `noPropertyAccessFromIndexSignature`، `verbatimModuleSyntax`، `noUnused*`.
3. `eslint.config.js`: typescript-eslint `strictTypeChecked`، react-hooks، eslint-plugin-boundaries v7 (`boundaries/dependencies` با policy: shared هرگز به modules؛ ورود به ماژول/shared دیگر فقط از `index.ts`؛ `no-unknown-files`)، منع `fetch`/`XMLHttpRequest`/`localStorage`/`sessionStorage` (جز `src/shared/api/http.ts` برای fetch)، منع axios/ky/node-fetch و alias `@/`، منع کلاس فیزیکی (`ml-`, `pr-`, `text-left`…) در `className`، `max-lines` 250، `no-console`، `eqeqeq`.
4. `vite.config.ts`: proxy `/api` به Kestrel محلی، بدون CDN.
5. `scripts/guardrails.mjs` + `scripts/guardrails.sha256`: چک‌سام فایل‌های چفت‌وبست (اول هر build/lint). `scripts/docs-check.mjs`: همتای چندسکویی `sync-business-docs --check`.
6. `.prettierrc.json`، `.prettierignore`، `.editorconfig`، `.gitattributes` (LF صریح)، `index.html` (`lang="fa" dir="rtl"`)، `.cursor/rules/*.mdc`، README/AGENTS/PLAN.

## ۴. فایل‌های لمس‌شده
| گروه | فایل‌ها | هدف |
|---|---|---|
| پیکربندی | `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.gitattributes` | ابزار و چفت‌وبست |
| scripts | `scripts/guardrails.mjs`, `scripts/guardrails.sha256`, `scripts/docs-check.mjs` | چک‌سام و drift اسناد |
| src | `src/app/{main.tsx,App.tsx}`, `src/modules/{identity-access,reference,compliance}/index.ts`, `src/shared/{api/http.ts,api/index.ts,lib/index.ts,ui,data-grid,form-fields,gmp,hooks}/index.ts`, `src/routes/README.md`, `src/styles/index.css`, `index.html` | اسکلت |
| دیگر | `api/.gitkeep`, `.cursor/rules/00-workflow.mdc`, `.cursor/rules/01-core-guardrails.mdc`, `README.md`, `AGENTS.md`, `docs/PLAN.md`, `docs/review/STEP-F0.md` | راهنما و وضعیت |

پکیج‌ها (نسخهٔ دقیق): وابستگی `react`/`react-dom` 19.3.1؛ dev: `vite` 8.4.1، `@vitejs/plugin-react` 6.3.1، `typescript` 5.9.3، `eslint` 10.16.0، `@eslint/js` 10.0.1، `typescript-eslint` 8.74.0، `eslint-plugin-boundaries` 7.4.5، `eslint-plugin-react-hooks` 7.1.1، `eslint-config-prettier` 10.1.9، `prettier` 3.10.1، `globals` 17.15.0، `@types/react` 19.3.3، `@types/react-dom` 19.3.0، `@types/node` 24.19.4. هیچ پکیج تست. Tailwind/shadcn/TanStack/Orval در F1–F3.

## ۵. تصمیم‌ها و انحراف‌ها
- `husky` نصب نشد (بررسی‌ها در build/lint/check)؛ نقطهٔ ورود `src/app/main.tsx` (boundaries v7 فایل تک ریشه را عنصر نمی‌شناسد)؛ alias `@/` تا F2 ممنوع؛ TypeScript 5.9.3 به‌خاطر سازگاری typescript-eslint. جزئیات: `docs/PLAN.md` «انحراف‌ها».

## ۶. چک‌لیست چفت‌وبست (۲۲ بند)
| # | نتیجه | شاهد |
|---|---|---|
| 1 | ✅ | فقط اسکلت و پیکربندی F0 |
| 2 | ✅ | پکیج‌ها همان سند معماری §۴ / PHASE0 F0؛ فهرست بالا |
| 3 | ✅ | هیچ vitest/jest/playwright |
| 4 | ✅ | کد دامنه‌ای نیست (عنوان ماژول‌ها فقط برچسب اسکلت) |
| 5 | ✅ | `docs/PLAN.md` و همین فایل |
| 6–14 | N/A | بک‌اند |
| 15 | ✅ | `npm run check` سبز (`api:check` از F3) |
| 16 | ✅ (چفت‌وبست) | قناری fetch/window.fetch/axios؛ `generated/` هنوز نیست |
| 17 | ✅ | boundaries، max-lines، کلاس logical با قناری |
| 18 | N/A | UI واقعی از F1/F2 |
| 19 | ✅ | خروجی‌ها پایین؛ build روی ویندوز Farzad (§۸) |
| 20 | ✅ | هیچ `eslint-disable`؛ انحراف‌ها ثبت شد |
| 21 | ✅ | همهٔ فایل‌های محافظت‌شده در F0 **جدید**اند: `eslint.config.js`, `tsconfig*.json`, `vite.config.ts`, `package.json`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.gitattributes`, `scripts/guardrails.mjs`, `scripts/docs-check.mjs`؛ manifest با `npm run guard:update` ساخته شد |
| 22 | N/A | قاعدهٔ دامنه ندارد |

## ۷. SQL و API
ندارد.

## ۸. نحوهٔ اجرا (Windows)
```powershell
cd C:\Projects\ShahyarPharma\ShahyarPharma.Frontend
npm ci
npm run build    # guard OK → tsc → vite build
npm run lint     # guard OK → eslint صفر هشدار
npm run check    # + docs:check + prettier
npm run dev      # http://localhost:5173
```

**قناری‌ها (2026-12-02، تهران؛ لینوکس، Node 24) — ۱۱ از ۱۱:**

| # | قاعده | تخطی عمدی | خطای دیده‌شده (`npm run lint` / `guard` / `docs:check`) | برگردانده شد |
|---|---|---|---|---|
| 1 | no-restricted-globals | fetch خام در ماژول | 1:27 error Unexpected use of 'fetch'. Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12) no-restricted-globals | ✅ |
| 2 | no-restricted-properties | window.fetch | 1:27 error 'window.fetch' is restricted from being used. Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12) no-restricted-properties | ✅ |
| 3 | no-restricted-globals | localStorage برای توکن | 1:18 error Unexpected use of 'localStorage'. No tokens/state in web storage: the session is an HttpOnly cookie (D-50) no-restricted-globals | ✅ |
| 4 | no-restricted-imports | import axios | 1:1 error 'axios' import is restricted from being used. Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12) no-restricted-imports | ✅ |
| 5 | boundaries/dependencies | import عمیق بین ماژول‌ها | 1:19 error Import module "reference" only through its index.ts (public API) boundaries/dependencies | ✅ |
| 6 | boundaries/dependencies | shared → module | 1:33 error There is no policy allowing dependencies from elements of type "shared" and captured values: area="lib" to elements of type "module" and captured values: name="reference" boundaries/dependencies | ✅ |
| 7 | no-restricted-imports | alias @/ | 1:1 error '@/shared/lib' import is restricted from being used by a pattern. Path aliases are not enabled yet (F2 adds a TS resolver); use relative imports so boundaries can check them no-restricted-imports | ✅ |
| 8 | no-restricted-syntax | کلاس فیزیکی ml-4 (RTL) | 2:25 error Use logical (RTL-safe) classes: ms-/me-/ps-/pe-/start-/end-/text-start/text-end no-restricted-syntax | ✅ |
| 9 | max-lines | فایل بیش از ۲۵۰ خط | 251:1 error File has too many lines (260). Maximum allowed is 250 max-lines | ✅ |
| 10 | SP-GUARD | ویرایش eslint.config.js (شل‌کردن max-lines) بدون manifest | SP-GUARD: protected guardrail files differ from scripts/guardrails.sha256: eslint.config.js. | ✅ |
| 11 | DRIFT | ویرایش اسناد کسب‌وکار در ریپوی فرانت | DRIFT: business docs differ from CHECKSUMS.sha256 (edit only in ShahyarPharma.Backend, then sync): | ✅ |

مثبت: `import { referenceModule } from '../reference'` در `src/modules/compliance` مجاز است (lint سبز).

## ۹. پرسش از بازبین
1. policyهای boundaries v7 (به‌ویژه قاعدهٔ «فقط index.ts» با `fileInternalPath: '!index.ts'`) راه دوری دارند؟
2. ممنوعیت کلاس فیزیکی فقط رشتهٔ ثابت/template در `className` را می‌گیرد؛ برای `cn()`/`clsx()` در F1 قاعدهٔ اضافه لازم است؟

## ۱۰. یافته‌های بازبین (پر می‌شود)
| # | شدت | فایل:خط | مشکل | triage PM | commit اصلاح |
|---|---|---|---|---|---|

## ۱۱. نتیجهٔ نهایی: … — تأیید Farzad: …
