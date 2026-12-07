# بستهٔ بازبینی — قدم‌های F1..F9 (دسته‌ای، D-158)

تاریخ (تهران): 2026-12-02 · commit: ندارد (D-158، تغییرات در working tree) · ریپو: Frontend
زمینه، قواعد و چک‌لیست: `docs/review/TEMPLATE.md` و `docs/ARCHITECTURE-GUARDRAILS.md` §۷. پکیج‌ها: `STEP-F-PACKAGES.md` (⏳).

## خلاصهٔ هر قدم
- **F1 ظاهر/RTL:** `src/styles/index.css` (Tailwind 4، توکن‌های shadcn روشن/تیره با oklch، Vazirmatn از npm)، `vite.config.ts` (+پلاگین Tailwind)، `src/shared/ui/*` (Button، Input/Textarea/NativeSelect/Label، Card، Badge/Alert/Spinner، Dialog/Sheet روی Radix)، `src/shared/lib/cn.ts`، `src/shared/hooks/useTheme.ts`. فقط کلاس logical (`ms/me/ps/pe/start/end/border-s/e`).
- **F2 مسیریابی/شِل:** `src/routes/router.tsx` (کدمحور D-159: `/login`، لایهٔ `app` ← `/`، `/reference/units`، 404 و صفحهٔ خطا)، `src/shared/ui/app-shell.tsx` (سایدبار سمت start، موبایل افقی)، `src/shared/lib/i18n.ts` + `messages.fa.ts` (کلید تخت، بدون جداکننده).
- **F3 کلاینت API:** `orval.config.mjs` (D-160)، `scripts/api-sync.mjs`، `api/openapi.snapshot.json` (کپی contract پس از build بک‌اند: شامل B9..B11)، `src/shared/api/http.ts` (mutator: پیشوند `/api`، `credentials: same-origin`، `X-CSRF-Token` در متدهای ناامن، `X-Correlation-Id`، ProblemDetails ← `ApiError`، 401 نشست ← رویداد)، `src/app/query-client.ts`.
- **F4 ورود و نشست (E1):** ماژول identity-access: `api/auth.ts` + `api/session.ts` (`useSession`/`useMyPermissions`/`useLogin`/`useLogout`)، `LoginPage` (RHF+zod، توکن CSRF بی‌نام پیش از ورود)، `MePage` (نام، آخرین ورود، PIN، مجوزها)، `AuthenticatedLayout` (بررسی me، سایدبار از مجوزها، خروج، انتقال به ورود با `reason` در 401: `auth.session_expired`/`revoked`).
- **F5 فیلدها و تاریخ:** `src/shared/lib/{digits,decimal,jalali}.ts` (نرمال‌سازی ارقام، decimal رشته‌ای با قواعد سرور، تبدیل جلالی D-161)، `src/shared/form-fields/*` (`FormField`، `DecimalField`، `IntegerField`، `ReasonField`، `SelectField`، `JalaliDateField`)، `LookupSelect` و `QuantityWithUnit` در ماژول reference (D-162).
- **F6 جدول:** `src/shared/data-grid/DataGrid.tsx` (AG Grid Community، `enableRtl`، رنگ از توکن‌ها، صفحه‌بندی/مرتب‌سازی سمت سرور ← `page/pageSize/sort`، ارقام فارسی). Excel: D-163.
- **F7 مؤلفه‌های GMP:** `src/shared/gmp/*` (`Can`/`useCan`/`PermissionsProvider`، `StatusBadge`، `SignatureDialog`: رمز + PIN، معنا، `integrity` بدون ساخت هش در کلاینت، خطاهای `signature.*`)؛ ماژول compliance: `AuditHistoryDrawer`، `ProvenanceProvider/Toggle/Hint`.
- **F8 برش Units:** ماژول reference: `api/units.ts`، `api/lookups.ts`، `UnitsPage` (جدول + جست‌وجو + فیلتر وضعیت/بُعد + جدید)، `UnitDetailsSheet` (مقادیر + منشأ + امضاها + تاریخچه + گذارهای `allowedTransitions`)، `UnitFormDialog` (ساخت/ویرایش، `changeReason`، If-Match، خطای فیلدی سرور روی همان فیلد)، `UnitTransition` (دلیل ← در صورت `requiresSignature` دیالوگ امضا).
- **F9 استقرار:** `public/web.config` و `deploy/deploy.ps1` (D-163). اجرا روی IIS با product owner (D-108/D-109).

## چفت‌وبست (بند ۲۱)
- `vite.config.ts` (محافظت‌شده): فقط `tailwindcss()` افزوده شد. `package.json` (۱۹ پکیج + `api:sync`/`api:gen`) و `eslint.config.js` (`import-x/no-cycle` + resolver TS، D-87) پس از تأیید D-164. هر سه با `npm run guard:update`.
- `eslint.config.js`، `tsconfig*`، `scripts/api-registry-check.mjs`: بدون تغییر. alias و `import/no-cycle` هنوز نه (D-87، پکیج).

## مثال عددی (بند ۲۲)
- `normalizeDecimalInput('۱٬۲۳۴٫۵')` ← `'1234.5'`؛ `decimalProblem('1.1234567','quantity')` ← `validation.decimal_scale`؛ با واحد ۳ رقم اعشار `'2.1234'` ← `decimal_scale`.
- `formatDecimal('1234.500000')` ← `۱٬۲۳۴٫۵`؛ `parseJalaliDate('۱۴۰۳/۱۲/۳۰')` ← `2025-03-20` (کبیسه)؛ `'1404/12/30'` ← null؛ `formatJalaliDate('2026-12-02')` ← `۱۴۰۵/۰۹/۱۱`.

## راستی‌آزمایی (D-135: بدون قناری/تست)
- `npm run guard` ✅ (guardrails + رجیستری API: ۱۴ client، ۱۳ hook)، `docs:check` ✅، `prettier --check` ✅.
- `tsc`/`eslint`/`vite build`: تا نصب پکیج‌ها ممکن نیست. روی box در یک کپی موقت بیرون از ریپو با تایپ‌های جایگزین (stub) و تایپ‌های تقریبی Orval از snapshot: `eslint` صفر یافتهٔ واقعی (فقط `no-unsafe-*` ناشی از stub)، `tsc` صفر خطای واقعی.

## پرسش‌ها
1. فهرست پکیج‌ها (`STEP-F-PACKAGES.md`) و D-159..D-163.
2. E1: اسکرین‌شات/چک‌لیست دستی پس از نصب پکیج‌ها و اجرای محلی product owner.

## build واقعی پس از نصب پکیج‌ها (D-164، 2026-12-02)
`npm install` ← `npm run api:gen` (Orval 8.51.0، امضای تابع‌ها مطابق فرض D-160) ← `npm run check`. خطاهای واقعی و اصلاح:
1. `dialog.tsx`: `title` در props محتوای Radix از نوع `string` است ← `Omit<..., 'title'>` (TS2430).
2. `UnitFormDialog.tsx`: zod 4 گزینهٔ `message` را منسوخ کرده ← `error` (no-deprecated).
3. `UnitsPage.tsx`: `p.value` در valueFormatter از نوع `any` ← خواندن از `p.data` (no-unsafe-argument).
4. `router.tsx`: `useSearch` بدون ثبت نوع روتر `any` برمی‌گرداند ← دریافت به‌صورت `unknown` و باریک‌سازی (no-unsafe-assignment).
نتیجه: guard ✅ (۱۴ client، ۱۳ hook)، docs:check ✅، tsc ۰ خطا، eslint ۰ هشدار (با no-cycle)، prettier ✅، vite build ✅. تنها پیام: هشدار اندازهٔ chunk (JS ۱٫۸ مگابایت، gzip ۵۳۳ کیلوبایت، عمدتاً AG Grid `AllCommunityModule`)؛ بهینه‌سازی (ثبت ماژول‌های لازم AG Grid یا code-split) به بعد موکول شد.
