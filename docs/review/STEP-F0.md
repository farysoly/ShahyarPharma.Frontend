# بستهٔ بازبینی — قدم F0: اسکلت، lint سخت و چفت‌وبست فرانت (به‌روز پس از بازبینی ۳)
> خودکفا برای بازبین. (همتای B0 در ریپوی بک‌اند: `ShahyarPharma.Backend/docs/review/STEP-B0.md`.)

تاریخ (تهران): 2026-12-02 · commit: `feat(f0): vite+react skeleton + lint guardrails` + `fix(f0): review-3 lint rules, generated boundary, hooks` (شاخهٔ `main`، فقط git محلی + بکاپ `backup`) · ریپو: Frontend

## ۱. زمینه برای بازبین (خودکفا)
شهیار فارما: ERP برنامه‌ریزی و تولید داروسازی (GMP، 21 CFR Part 11). فرانت React 19 + Vite + TypeScript (SPA، RTL فارسی)، جدا از بک‌اند .NET 10 و فقط با OpenAPI وصل. **بدون تست خودکار تا فاز ۳** (D-45/D-61)؛ پس معماری با lint و typecheck و چک‌سام قفل می‌شود.
**قواعد سخت فرانت:** فقط hookهای Orval (F3)؛ بدون `fetch`/axios؛ بدون web storage (نشست = کوکی HttpOnly، D-50)؛ مرز ماژول با lint؛ کلاس‌های logical برای RTL؛ فایل ≤ ۲۵۰ خط.

## ۲. هدف قدم و معیار پذیرش
- اسکلت Vite + React 19 + TS strict، لایه‌ها `src/app` → `src/routes` → `src/modules/<name>` → `src/shared/<area>`، ۳ ماژول فاز ۰ (`identity-access`, `reference`, `compliance`) با `index.ts`.
- پذیرش: `npm run build`، `npm run lint`، `npm run check` سبز (صفر هشدار)؛ هر قاعده با قناری می‌شکند و قناری‌های مثبت سبزند (22/22).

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
- `husky` نصب نشد؛ به‌جای آن `.githooks/pre-commit` با `core.hooksPath` (D-83)؛ `import/no-cycle` به F2 (پکیج جدید، D-87)؛ نقطهٔ ورود `src/app/main.tsx` (boundaries v7 فایل تک ریشه را عنصر نمی‌شناسد)؛ alias `@/` تا F2 ممنوع؛ TypeScript 5.9.3 به‌خاطر سازگاری typescript-eslint. جزئیات: `docs/PLAN.md` «انحراف‌ها».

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
| 19 | ✅ | خروجی‌ها پایین؛ build روی ویندوز product owner (§۸) |
| 20 | ✅ | هیچ `eslint-disable`؛ انحراف‌ها ثبت شد |
| 21 | ✅ | بازبینی ۳: `eslint.config.js` (قواعد اعداد/تاریخ/لیست، عنصر `generated`)، `scripts/guardrails.mjs` (CRLF، محافظت از `.githooks/pre-commit`)، `.githooks/pre-commit` (جدید)، manifest با `npm run guard:update` (۱۳ فایل). قبلاً در F0 همهٔ فایل‌های محافظت‌شده **جدید** بودند: `eslint.config.js`, `tsconfig*.json`, `vite.config.ts`, `package.json`, `.prettierrc.json`, `.prettierignore`, `.editorconfig`, `.gitattributes`, `scripts/guardrails.mjs`, `scripts/docs-check.mjs`؛ manifest با `npm run guard:update` ساخته شد |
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

**hook:** `git config core.hooksPath .githooks` (یک‌بار پس از clone)؛ `.githooks/pre-commit` → `npm run check`.

### شواهد ویندوز
**2026-12-02، تهران — رایانهٔ ویندوزی product owner (Node 24، Git for Windows):** clone با git bundle به‌روز شد؛ `git config core.hooksPath .githooks` تنظیم شد.
- `npm ci` ← 190 پکیج · `npm run check` ← `OK: guardrail files match scripts/guardrails.sha256` · `OK: business docs match CHECKSUMS.sha256 (35 files)` · tsc/eslint/prettier سبز · `✓ built`.
- hook: `bash .githooks/pre-commit` ← `[pre-commit] OK`.
- قناری‌های کلیدی ویندوز — **۶ از ۶ پاس**: ۱۲ `parseFloat` (no-restricted-syntax) ✅ · ۱۴ `new Date('…')` ✅ · ۱۷ import خروجی Orval از فایل غیر api (boundaries/dependencies) ✅ · ۱۹ (مثبت) از `modules/reference/api` ✅ · ۲۱ (مثبت) `eslint.config.js` با CRLF ← `OK` ✅ · ۱۰ شل‌کردن `max-lines` بدون manifest ← `SP-GUARD` ✅.
- **بکاپ (D-85):** `D:\Backups\ShahyarPharma\ShahyarPharma.Frontend.git`؛ remote `backup`.

**قناری‌ها (2026-12-02، تهران؛ لینوکس box، Node 24) — 22 از 22:** (۱–۱۱ قبلی؛ ۱۲ به بعد بازبینی ۳؛ «(مثبت)» باید سبز بماند)

| # | قاعده | تخطی عمدی | خطای دیده‌شده (`eslint` / `guard` / `docs:check`) | نتیجه |
|---|---|---|---|---|
| 1 | no-restricted-globals | fetch خام در ماژول | api.ts: 1:27 error Unexpected use of 'fetch'. Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12) no-restricted-globals | ✅ |
| 2 | no-restricted-properties | window.fetch | api.ts: 1:27 error 'window.fetch' is restricted from being used. Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12) no-restricted-properties | ✅ |
| 3 | no-restricted-globals | localStorage برای توکن | token.ts: 1:18 error Unexpected use of 'localStorage'. No tokens/state in web storage: the session is an HttpOnly cookie (D-50) no-restricted-globals | ✅ |
| 4 | no-restricted-imports | import axios | api.ts: 1:1 error 'axios' import is restricted from being used. Raw HTTP is forbidden. Use the generated Orval hooks via src/shared/api (C0 §12) no-restricted-imports | ✅ |
| 5 | boundaries/dependencies | import عمیق بین ماژول‌ها | use.ts: 1:19 error Import module "reference" only through its index.ts (public API) boundaries/dependencies | ✅ |
| 6 | boundaries/dependencies | shared → module | bad.ts: 1:33 error There is no policy allowing dependencies from elements of type "shared" and captured values: area="lib" to elements of type "module" and captured value… | ✅ |
| 7 | no-restricted-imports | alias @/ | alias.ts: 1:1 error '@/shared/lib' import is restricted from being used by a pattern. Path aliases are not enabled yet (F2 adds a TS resolver); use relative imports so bo… | ✅ |
| 8 | no-restricted-syntax | کلاس فیزیکی ml-4 (RTL) | Box.tsx: 2:25 error Use logical (RTL-safe) classes: ms-/me-/ps-/pe-/start-/end-/text-start/text-end no-restricted-syntax | ✅ |
| 9 | max-lines | فایل بیش از ۲۵۰ خط | long.ts: 251:1 error File has too many lines (260). Maximum allowed is 250 max-lines | ✅ |
| 10 | SP-GUARD | ویرایش eslint.config.js (شل‌کردن max-lines) بدون manifest | SP-GUARD: protected guardrail files differ from scripts/guardrails.sha256: eslint.config.js. | ✅ |
| 11 | DRIFT | ویرایش اسناد کسب‌وکار در ریپوی فرانت | DRIFT: business docs differ from CHECKSUMS.sha256 (edit only in ShahyarPharma.Backend, then sync): | ✅ |
| 12 | no-restricted-syntax | parseFloat روی مقدار decimal در ماژول | qty.ts: 1:33 error No parseFloat/Number() in feature code: API decimals are strings (C0 §3); use the decimal helpers in src/shared/lib (F5) no-restricted-syntax | ✅ |
| 13 | no-restricted-syntax | Number() روی مقدار decimal در ماژول | qty.ts: 1:33 error No parseFloat/Number() in feature code: API decimals are strings (C0 §3); use the decimal helpers in src/shared/lib (F5) no-restricted-syntax | ✅ |
| 14 | no-restricted-syntax | new Date(string) در ماژول | when.ts: 1:18 error No new Date(value)/toLocale*String in feature code: use the date helpers in src/shared/lib (UTC in, Jalali out; F5) no-restricted-syntax | ✅ |
| 15 | no-restricted-syntax | toLocaleDateString در ماژول | when.ts: 1:31 error No new Date(value)/toLocale*String in feature code: use the date helpers in src/shared/lib (UTC in, Jalali out; F5) no-restricted-syntax | ✅ |
| 16 | no-restricted-syntax | لیست ثابت وضعیت در ماژول (D-25) | statuses.ts: 1:30 error No hard-coded status/unit lists (D-25): they come from the API (lookups) — see docs/business/spec/02-principles.md no-restricted-syntax | ✅ |
| 17 | boundaries/dependencies | import خروجی Orval از فایل غیر api ماژول | page.ts: 1:27 error There is no policy allowing dependencies from elements of type "module" and captured values: name="reference" to elements of type "generated" boundari… | ✅ |
| 18 | boundaries/dependencies | import خروجی Orval از shared/lib | units.ts: 1:27 error There is no policy allowing dependencies from elements of type "shared" and captured values: area="lib" to elements of type "generated" boundaries/de… | ✅ |
| 19 | — | (مثبت) import خروجی Orval از src/modules/reference/api/ — مجاز | eslint: 0 errors, 0 warnings | ✅ |
| 20 | — | (مثبت) import فایل داخلی از همان ماژول — مجاز | eslint: 0 errors, 0 warnings | ✅ |
| 21 | — | (مثبت) eslint.config.js با CRLF (ویرایشگر ویندوز) — SP-GUARD اشتباهی نمی‌دهد | OK: guardrail files match scripts/guardrails.sha256 | ✅ |
| 22 | — | (مثبت) import خروجی Orval از src/shared/api — مجاز | eslint: 0 errors, 0 warnings | ✅ |

## ۹. پرسش از بازبین
1. policyهای boundaries v7 (به‌ویژه قاعدهٔ «فقط index.ts» با `fileInternalPath: '!index.ts'`) راه دوری دارند؟
2. ممنوعیت کلاس فیزیکی فقط رشتهٔ ثابت/template در `className` را می‌گیرد؛ برای `cn()`/`clsx()` در F1 قاعدهٔ اضافه لازم است؟

## یافته‌های بازبینی ۳ برای F0 و نحوهٔ رفع (تأیید product owner؛ D-83، D-84، D-87)
| # | یافته | رفع | شاهد |
|---|---|---|---|
| ۱ | قواعد ارزان «اعداد/تاریخ» سند §۴ در lint نبود | `no-restricted-syntax` در `modules/**` و `routes/**`: `parseFloat`، `Number()`، `Number.parseFloat/parseInt`، `new Date(value)`، `toLocaleDateString/TimeString/String` | قناری ۱۲–۱۵ |
| ۲ | «هیچ چیز هاردکد» (D-25) در lint نبود | الگوی ساده: آرایهٔ literal در متغیری با نام `*statuses/*states/*units/statusList/unitList` | قناری ۱۶ |
| ۳ | `import/no-cycle` | **انحراف ثبت‌شده:** پکیج جدید لازم دارد (`eslint-plugin-import-x` + resolver TS) ← F2 با تأیید product owner. تا آن زمان boundaries + «فقط index.ts» چرخهٔ بین ماژول‌ها را محدود می‌کند | PLAN «انحراف‌ها» |
| ۴ | خروجی Orval فقط با الگوی `no-restricted-imports` بسته بود (alias/مسیر نسبی آن را دور می‌زد) | `src/shared/api/generated` **عنصر جدای boundaries** (پیش از `shared`)؛ فقط `shared/api` و `modules/*/api/**` اجازه دارند؛ الگوی قبلی حذف شد | قناری ۱۷، ۱۸ (منفی) و ۱۹، ۲۲ (مثبت) |
| ۵ | محدودیت قاعدهٔ RTL | **ثبت برای F1:** فقط className رشته/template در JSX دیده می‌شود، نه آرگومان `cva()`/`cn()` بیرون JSX و نه همهٔ utilityهای فیزیکی (مثل `space-x-*`)؛ در F1 با کد واقعی shadcn بررسی و در صورت نیاز selector اضافه می‌شود؛ بند ۱۸ چک‌لیست | توضیح در `eslint.config.js` |
| ۶ | قناری مثبت boundaries | قناری مثبت داخل ماژول (۲۰) و Orval (۱۹، ۲۲) اضافه شد؛ **قناری مثبت import بین ماژول‌ها از `index.ts` در F2** با اولین ماژول واقعی تکرار می‌شود | قناری ۲۰ |
| ۷ | hook پیش از commit | `.githooks/pre-commit` (`npm run check`) + `git config core.hooksPath .githooks` روی box و ویندوز (D-83)؛ بدون husky | بخش ۸ |
| ۸ | CRLF ویندوز SP-GUARD اشتباه می‌دهد | `guardrails.mjs` متن را با CRLF→LF هش می‌کند؛ `.vscode/settings.json` با `files.eol: "\n"` (D-84) | قناری ۲۱ (مثبت) |
| ۹ | شاهد ویندوز | `npm ci` + `npm run check` روی ویندوز product owner | بخش ۸ |

## ۱۰. یافته‌های بازبین دور بعد (پر می‌شود)
| # | شدت | فایل:خط | مشکل | triage PM | commit اصلاح |
|---|---|---|---|---|---|

## ۱۱. نتیجهٔ نهایی: … — تأیید product owner: …
