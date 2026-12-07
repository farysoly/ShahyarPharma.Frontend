# PLAN — پیشرفت زندهٔ ShahyarPharma.Frontend

> این فایل منبع حقیقت **پیشرفت** است (جدول §۶ در `docs/business/plans/PHASE0-PLAN-FA.md` فقط وضعیت اولیه است). پس از هر قدم به‌روز شود. به‌روزرسانی: 2026-12-02 (تهران).

**قدم بعدی دقیق:** F0 انجام شد و یافته‌های بازبینی ۳ اعمال شد (بستهٔ بازبینی `docs/review/STEP-F0.md`) ← بازبینی و تأیید product owner ← سپس F1. **F1 شروع نشده است.**

**T-9 پکیج‌سازی (D-168..D-171، کد روی box، بدون commit):** کد `src/shared` و `src/modules` به ۱۳ پکیج `@shahyar/*` نسخهٔ 0.1.0 (ریپوی `Shahyar.Platform.Frontend`) رفت و از اینجا حذف شد؛ `scripts/guardrails.mjs` و `api-registry-check.mjs` جای خود را به `shahyar-guard`/`shahyar-api-registry` دادند؛ `npm run check` سبز با نصب آفلاین؛ CSS خروجی بایت‌به‌بایت همان قبل (`index-C-nUNCX7.css`). بستهٔ بازبینی: `docs/review/STEP-PKG.md` بک‌اند.

**چفت‌وبست «بدون کار تکراری» (D-125، خواستهٔ product owner، همراه B5 بک‌اند 2026-12-02):** `scripts/api-registry-check.mjs` در `npm run guard` (SP-API-UNTAGGED/UNKNOWN/DUP/CALL)؛ هر تابع صادرشدهٔ `api/` برچسب `@api-client <operationId>` و هر hook برچسب `@api-hook <operationId>` یا `@ui-hook` می‌خواهد؛ یک client و یک hook برای هر operationId؛ رجیستری مشترک `docs/CAPABILITIES.md` (همگام از بک‌اند) و `api/openapi.snapshot.json`؛ قاعدهٔ ۹ در `AGENTS.md`. قناری‌ها: بک‌اند `docs/review/STEP-B5.md` §۱۰ (فرانت 10/10).

**B6 بک‌اند (2026-12-02، D-127..D-134):** ردپای ممیزی `GET /api/v1/compliance/audit/{entityType}/{entityId}` (`compliance_getAuditTrail`، مجوز `Compliance.Audit.View`) برای `<AuditHistoryDrawer>` در F7؛ بلوک `audit` در `UserView`/`RoleView`؛ تغییر موجودیت موجود `changeReason` می‌خواهد (فرم‌های ویرایش/فعال/غیرفعال/بازنشانی باید فیلد دلیل داشته باشند؛ 400 `audit.reason_required` با `params.minLength/maxLength`). در فرانت فعلاً فقط همگام‌سازی اسناد.

**B7 بک‌اند (2026-12-02، D-137..D-140 ✅ D-141):** `POST me/set-pin` `{currentPassword, currentPin?, newPin}`، `POST users/{id}/reset-pin` `{temporaryPin, changeReason}` + If-Match؛ `GET me` حالا `pinSet/pinMustChange/pinExpiresAtUtc/pinLockoutEndUtc` دارد. دیالوگ امضا (F-امضا) بلوک `signature` = `{password, pin, meaningCode, reason?, recordVersion, recordHash}` را درون خود درخواست عمل می‌فرستد؛ خطاها: 403 `signature.invalid_credentials`، 423 `signature.pin_locked`، 409 `signature.record_changed`. فعلاً فقط همگام‌سازی اسناد.

**B8 بک‌اند (2026-12-02، D-142..D-146 ⏳):** برش مرجع `v1/reference/units` (list/get/create/PUT/activate/deactivate؛ مجوز `Reference.Units.View/Manage`). `GET units/{id}` بلوک‌های C0 §8 را دارد: `integrity {version, hash, algorithm}`، `signatures[]` (Valid/Superseded)، `allowedTransitions[{code, requiresSignature, signatureMeaning}]`. `deactivate` برای واحد سیستمی بدنهٔ `signature` می‌خواهد (OpenAPI: `x-requires-signature`، `x-signature-condition: isSystem`) و 200 `{id, isActive, versionNumber, signature}` برمی‌گرداند. مبنای F7/F8 (هنوز شروع نشده).

**B9..B13 بک‌اند (2026-12-02، بدون commit — D-152؛ D-148..D-156 ⏳):** `GET v1/reference/lookups/{typeCode}` برای همهٔ برچسب‌ها (شامل `units`، `unitDimensions`؛ ETag ضعیف/304 ← کش `queryKey` مشترک)، مدیریت اقلام `lookup-items/{id}`؛ `unit-conversions`؛ **decimal همیشه رشته** با `x-decimal-kind` (رقم اضافه ← 400 `validation.decimal_scale`)؛ `number-series` (فقط تنظیمات)؛ `GET v1/compliance/provenance/{entityType}` برای «نمایش منشأ» (فیلد `*` = کل جدول؛ `Demo.*` برای صفحه‌های بدون ماژول). `contracts/openapi.v1.json` هنوز به‌روز نشده (بدون build) — `api:gen` پس از اعتبارسنجی پایان فاز ۰. هیچ قدم F شروع نشد.
**GitHub:** ریپوی دور ساخته نشده؛ push عقب افتاده (تصمیم product owner). فقط git محلی + بکاپ bare روی `D:\Backups\ShahyarPharma` ویندوز (remote `backup`، D-85).

## وضعیت قدم‌ها (⏳ شروع‌نشده · 🟡 در جریان · ✅ انجام و بازبینی‌شده · ❌ ایراد)
| قدم | شرح | کد | بازبینی ارشد (۲۲ بند) | بستهٔ بازبینی | بیرونی (★) | تأیید product owner | commit |
|---|---|---|---|---|---|---|---|
| C0 | قرارداد API ۰٫۳ (`API-CONTRACT.md`) | ✅ | — | — | — | ✅ | |
| F0 | اسکلت، lint سخت و چفت‌وبست فرانت (+ بازبینی ۳) | ✅ | ✅ ۲۲/۲۲ | ✅ `STEP-F0.md` | — | ⏳ | `feat(f0)` + `fix(f0)` |
| F1 | ظاهر و RTL (Tailwind 4، shadcn، Vazirmatn داخل بسته) | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F2 | مسیریابی و شِل | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F3 | کلاینت API (snapshot، Orval، mutator) — بعد از B2 (نیازمند `contracts/openapi.v1.json` که در B2 منتظر تأیید پکیج OpenAPI است، D-97) | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F4 | ورود و نشست (E1) — بعد از B4 | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F5 | فیلدهای فرم و تاریخ جلالی (+ارزیابی daypicker) | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F6 | `<DataGrid>` — بعد از B8 | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F7 | مؤلفه‌های GMP (امضا، Audit، منشأ، Can) — بعد از B7 | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F8 | برش مرجع Units (الگوی کپی‌کردنی فرانت) | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| F9 | آمادگی استقرار (S1/استقرار IIS را product owner در زمان MVP خودش انجام می‌دهد، D-108؛ دستیار روی ویندوز product owner چیزی اجرا نمی‌کند، D-109) | ✅ کد (D-158/D-164) | ✅ `npm run check` سبز | 🟡 `STEP-F1-F9.md` | — | ⏳ | بدون commit (D-158) |
| S2 | استقرار کامل IIS Test (با بک‌اند) | ⏳ | ⏳ | ⏳ | — | ⏳ | |

## پس از فاز ۰ (D-113، تصمیم product owner 2026-12-02)

پس از پایان **B8** و قدم‌های فاز ۰ فرانت‌اند، به این ترتیب (فعلاً فقط ثبت؛ هیچ کاری برای آن انجام نمی‌شود):

| # | کار | مسئول |
|---|---|---|
| 1 | product owner کل زیرساخت (هر دو ریپو، اسناد، guardrailها) را برای **بازبینی بیرونی** به مدل دیگری می‌دهد | product owner |
| 2 | رفع یافته‌های آن بازبینی (هر یافته با D-id و قدم مستقل) | PM |
| 3 | استخراج **قالب عمومی قابل‌استفادهٔ مجدد**: تغییر نام `ShahyarPharma` با یک فرمان؛ بخش‌های ویژهٔ دارویی (اسناد GMP، امضای الکترونیک، Ledger) جدا و اختیاری؛ پایهٔ همهٔ پروژه‌های آیندهٔ product owner | PM، با تأیید product owner |

## ثبت بازبینی ارشد (هر قدم یک ردیف؛ قدم تا ✅ همهٔ بندها «انجام‌شده» نیست)
| قدم | تاریخ (تهران) | نتیجهٔ ۲۲ بند | بندهای ❌ و اصلاح | شاهد (build/lint/curl/اسکرین‌شات) | پیوند بستهٔ بازبینی |
|---|---|---|---|---|---|
| F0 | 2026-12-02 | ۲۲ بند: ✅ (بندهای بک‌اند N/A؛ ۱۶ و ۱۸ در F0 بدون صفحه/hook) | — | `npm run check`: guard OK، docs:check OK (35 فایل)، tsc صفر خطا، eslint صفر هشدار، prettier OK، vite build OK + ۱۱/۱۱ قناری | `docs/review/STEP-F0.md` |

## آزمایش‌های قناری دستی F0 (2026-12-02، تهران؛ پس از بازبینی ۳) — 22 از 22 پاس
> هر تخطی جداگانه اعمال، lint/guard اجرا و خطای همان قاعده دیده شد، سپس برگردانده شد. «(مثبت)» = باید سبز بماند. اسکریپت بیرون از ریپو (D-61).

| # | قاعده | تخطی عمدی | خطای دیده‌شده | نتیجه |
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

## شواهد ویندوز (رایانهٔ product owner، `C:\Projects\ShahyarPharma\ShahyarPharma.Frontend`)
**2026-12-02، تهران — رایانهٔ ویندوزی product owner (Node 24، Git for Windows):** clone با git bundle به‌روز شد؛ `git config core.hooksPath .githooks` تنظیم شد.
- `npm ci` ← 190 پکیج · `npm run check` ← `OK: guardrail files match scripts/guardrails.sha256` · `OK: business docs match CHECKSUMS.sha256 (35 files)` · tsc/eslint/prettier سبز · `✓ built`.
- hook: `bash .githooks/pre-commit` ← `[pre-commit] OK`.
- قناری‌های کلیدی ویندوز — **۶ از ۶ پاس**: ۱۲ `parseFloat` (no-restricted-syntax) ✅ · ۱۴ `new Date('…')` ✅ · ۱۷ import خروجی Orval از فایل غیر api (boundaries/dependencies) ✅ · ۱۹ (مثبت) از `modules/reference/api` ✅ · ۲۱ (مثبت) `eslint.config.js` با CRLF ← `OK` ✅ · ۱۰ شل‌کردن `max-lines` بدون manifest ← `SP-GUARD` ✅.
- **بکاپ (D-85):** `D:\Backups\ShahyarPharma\ShahyarPharma.Frontend.git`؛ remote `backup`.

## انحراف‌ها و استثناهای ثبت‌شده
| تاریخ | قدم | چه چیزی | دلیل | تأییدکننده |
|---|---|---|---|---|
| 2026-12-02 | F0 | `husky` نصب نشد؛ به‌جای آن `.githooks/pre-commit` (`npm run check`) با `git config core.hooksPath .githooks` (بازبینی ۳) | بدون پکیج جدید؛ روی box و ویندوز تنظیم شد | product owner (D-83) |
| 2026-12-02 | F0 | `import/no-cycle` اضافه نشد | پکیج جدید (`eslint-plugin-import-x` + `eslint-import-resolver-typescript`) لازم دارد؛ در F2 همراه resolver alias با تأیید product owner | product owner (D-87) |
| 2026-12-02 | F0 | محدودیت قاعدهٔ RTL: فقط className در JSX | `cva()`/`cn()` بیرون JSX و `space-x-*` دیده نمی‌شوند؛ در F1 با کد shadcn بررسی می‌شود | product owner (D-87) |
| 2026-12-02 | F0 | قناری مثبت import بین ماژول‌ها از `index.ts` | ماژول‌ها هنوز export واقعی ندارند؛ در F2 با اولین ماژول واقعی تکرار می‌شود | product owner (D-87) |
| 2026-12-02 | F0 | نقطهٔ ورود `src/app/main.tsx` (نه `src/main.tsx`) | eslint-plugin-boundaries v7 فقط پوشه را عنصر می‌شناسد؛ فایل تک در ریشهٔ `src` «ناشناخته» و خطا می‌شد | منتظر product owner |
| 2026-12-02 | F0 | alias `@/` موقتاً ممنوع؛ import نسبی | بدون resolver تایپ‌اسکریپت، boundaries مسیر alias را نمی‌شناسد و مرزها کور می‌شوند؛ در F2 با resolver باز شود (پکیج جدید = اجازه) | منتظر product owner |
| 2026-12-02 | F0 | TypeScript 5.9.3 (نه 6.x) | typescript-eslint 8.74 فقط `<6.1` را پشتیبانی می‌کند | — |
| 2026-12-02 | B5 (D-125) | چفت‌وبست تکرار API client/hook پیش از F1 (`api-registry-check.mjs`، `docs-check.mjs` با `CAPABILITIES.md`، `package.json` guard، manifest) | خواستهٔ product owner: بدون کار تکراری در هیچ سطح؛ خروجی Orval مستثنا چون نامش از operationId یکتاست | ⏳ D-125 |

## F1..F9 دسته‌ای (2026-12-02، D-158)
کد همهٔ قدم‌ها نوشته شد (بستهٔ بازبینی `docs/review/STEP-F1-F9.md`)؛ پکیج‌ها نصب نشده‌اند (`docs/review/STEP-F-PACKAGES.md` ⏳ product owner).
`npm run guard`، `docs:check` و `prettier` سبز؛ `tsc`/`eslint`/`vite build` پس از نصب پکیج‌ها و `npm run api:gen`. تصمیم‌های باز: D-159..D-163.

**D-164 (2026-12-02):** پکیج‌ها نصب شد، `api:gen` اجرا شد، `npm run check` کامل سبز (جزئیات و ۴ اصلاح: `docs/review/STEP-F1-F9.md`). مخزن آفلاین: `npm-offline/`. باقی: E1 دستی و اسکرین‌شات‌ها، X1، commit توسط product owner.

**بازبینی ساختار (2026-12-02، D-165..D-167):** proxy ← 7791، صفحه‌های lazy (main از ۱٫۸MB به ۴۸۵kB)، دسترسی سطح مسیر، نام PascalCase، `useDebouncedValue`؛ جزئیات `docs/review/STEP-F-REVIEW1.md`.
