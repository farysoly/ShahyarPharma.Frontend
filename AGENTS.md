# AGENTS.md — ShahyarPharma.Frontend

> برای هر ایجنت کدنویسی (Cursor و غیره) که این ریپو را باز می‌کند. **فارسی** با product owner صحبت کنید؛ اصطلاح فنی انگلیسی بماند.

## ۰) پروژه در ۵ خط
شهیار فارما = ERP برنامه‌ریزی و اجرای تولید برای کارخانهٔ داروسازی سافت‌ژل (GMP، 21 CFR Part 11). جریان: پیش‌بینی فروش ← MPS ← MRP ← خرید ← رسید و قرنطینه ← QC ← انبار FEFO ← تولید و بسته‌بندی ← آزادسازی QA ← انبار محصول و خروج ← ردیابی (فلوچارت v4، ۹۹ مرحله). مالک و توسعه‌دهنده: product owner Soltani. MVP = پایلوت با دادهٔ واقعی برای هر ۵ محصول، نه جایگزین eBMR کاغذی.
**این ریپو:** `ShahyarPharma.Frontend` — React 19 + Vite + TypeScript (SPA)، TanStack Router/Query، React Hook Form + Zod، shadcn/ui + Tailwind CSS 4 (RTL)، AG Grid Community، Orval. ریپوی `ShahyarPharma.Backend` کاملاً جداست و فقط از راه HTTP API و `api/openapi.snapshot.json` وصل می‌شود.
**اسناد کسب‌وکار این ریپو کپی فقط‌خواندنی‌اند** (منبع حقیقت: ریپوی بک‌اند). `docs/business/**`، `docs/API-CONTRACT.md` و `docs/ARCHITECTURE-GUARDRAILS.md` را **اینجا ویرایش نکنید**؛ تغییر در بک‌اند و sync. بررسی drift: `npm run docs:check` (= `scripts/sync-business-docs.* --check`).

## ۲) نقشهٔ پروژه (جای هر چیز)
| چه چیزی | کجا |
|---|---|
| ماژول‌های کسب‌وکار | ماژول‌های فاز ۰ در پکیج‌ها: `@shahyar/identity-access`، `@shahyar/reference`، `@shahyar/compliance`، `@shahyar/gmp` (D-168/D-171)؛ ماژول خود ShahyarPharma: `src/modules/<name>/{api,components,pages}` + `index.ts` (تنها خروجی عمومی؛ صفحه‌ها فقط با loader lazy) |
| ورود و providerها | `src/app/` (`main.tsx`، `App.tsx` + ساخت router، `route-states.tsx` = NotFound/RouteError/Pending) |
| مسیرها | `src/routes/` (فقط تعریف مسیر، `lazyRouteComponent` و `staticData.permission`؛ بدون مؤلفه و منطق، D-167) |
| مشترک | پکیج‌های `@shahyar/{lib,hooks,api,ui,form-fields,data-grid}` (ریپوی `C:\Projects\Shahyar.Platform.Frontend`، فید `C:\Projects\Packages\npm`)؛ کد تکراری آن‌ها در `src/` ممنوع |
| کلاینت API | پلتفرم: `@shahyar/api` (`http()`) و `@shahyar/api/generated`؛ محصول: `npm run api:gen` ← `src/shared/api/generated/` فقط برای تگ‌های خود ShahyarPharma (**دست نزنید**؛ هنوز ساخته نشده) |
| رجیستری قابلیت‌ها | `docs/CAPABILITIES.md` (کپی همگام از بک‌اند؛ ویرایش فقط در بک‌اند) — پیش از نوشتن client/hook بگردید (D-125) |
| قرارداد | `api/openapi.snapshot.json` (کپی از `contracts/openapi.v1.json` بک‌اند؛ `npm run api:sync`) |
| قواعد Cursor | `.cursor/rules/*.mdc` |
| نام فایل (D-166) | مؤلفه‌ها PascalCase هم‌نام مؤلفه؛ hook با `use*`؛ `index.ts`؛ فایل‌های UI پایهٔ shadcn در `@shahyar/ui` |

> نقطهٔ ورود `src/app/main.tsx`، لایه‌ها app → routes → modules → پکیج‌های `@shahyar/*`. چفت‌وبست از پکیج‌ها: `eslint.config.js` = `shahyarConfig({ mode: 'app' })` از `@shahyar/eslint-config`؛ `npm run guard` = `shahyar-guard verify` (فهرست `scripts/guardrails.files` + `scripts/guardrails.sha256`) و `shahyar-api-registry` (SP-API-*، D-125/D-170)؛ تغییر آگاهانه `npm run guard:update` + گزارش با دلیل. پکیج‌ها: `npm ci --offline --cache .\npm-offline\cache` (`file:` نسبی به `../../Packages/npm`).

## ۱) مطالعهٔ اجباری پیش از هر کار
**پیش از هر کاری، حتی کوچک،** این‌ها را بخوانید:
1. `docs/business/README.md` ← فهرست و ترتیب خواندن همهٔ اسناد کسب‌وکار (فلوچارت v4، spec، decisions log، دمو، واژه‌نامه، برنامه‌ها).
2. `docs/business/START-HERE-FA.md` ← وضعیت، قدم بعدی، ترجیح‌های product owner.
3. `docs/business/spec/10-decisions-log.md` ← تصمیم‌ها (بر هر چیز مقدم).
4. `docs/ARCHITECTURE-GUARDRAILS.md` ← چفت‌وبست معماری.
5. `docs/API-CONTRACT.md` ← قرارداد API.
6. بخش فلوچارت و spec مربوط به کار شما (مراحل `#N` در `docs/business/README.md` §۳ به ماژول نگاشت شده‌اند).
اگر این‌ها را نخوانده‌اید، کد ننویسید.

## قواعد سخت (خلاصه؛ جزئیات در `docs/ARCHITECTURE-GUARDRAILS.md`)
1. **تست خودکار نه** (نه Unit، نه NetArchTest، نه E2E) **تا فاز ۳** (D-45/D-61). CI فقط build، lint، typecheck، `oasdiff`، snapshot check.
2. **هیچ چیز هاردکد نیست** (D-25): لیست، وضعیت، واحد قابل‌تعریف؛ فقط «معنای سیستمی» وضعیت‌ها ثابت است.
3. بدون اجازهٔ product owner: پکیج جدید، پروژه یا پوشهٔ ساختاری جدید، migration روی دیتابیس واقعی، تغییر شکستنی API، push یا ساخت ریپوی دور.
4. **هر تصمیم** یک شناسهٔ `D-xx` در `docs/business/spec/10-decisions-log.md` (فقط در ریپوی بک‌اند ویرایش و sync شود).
5. **فارسی** با product owner؛ تصمیم‌ها چندگزینه‌ای با ★؛ پیش از کار بزرگ تأیید بگیرید؛ مبهم است؟ بپرسید.
6. فرمول BOM محرمانه است: مقدار واقعی در کد، لاگ، سند و نمونه نیاید.
7. شواهد لینوکس نهایی نیست؛ **استقرار فقط روی Windows/IIS تأیید می‌شود** (D-51).
8. **روی ویندوز product owner هیچ چیز اجرا نکنید** (D-109): نه build/run، نه DbMigrator/ساخت دیتابیس، نه قناری، نه IIS. فقط به‌روزرسانی کد کلون‌ها با bundle، `git push backup` و حذف bundle. اجرا و تأیید روی ویندوز با خود product owner است (`START-HERE-FA.md` §۴)؛ استقرار IIS را product owner در زمان MVP انجام می‌دهد (D-108).
9. **بدون کار تکراری در هیچ سطحی** (D-125): پیش از نوشتن هر تابع API client یا hook، `docs/CAPABILITIES.md` (کپی همگام از بک‌اند)، `node_modules/@shahyar/*/shahyar.api-registry.json`، `api/openapi.snapshot.json` و برچسب‌های موجود `@api-client`/`@api-hook` را جست‌وجو کنید (`rg "@api-client <operationId>"`) و **همان را استفاده یا گسترش دهید**. هر operationId حداکثر یک `@api-client` و یک `@api-hook` دارد؛ `npm run guard` تکرار، تابع بی‌برچسب در `api/`، operationId ناموجود و `http()` بیرون از `api/` را می‌شکند (SP-API-*). قابلیتی که در بک‌اند نیست را در فرانت شبیه‌سازی نکنید؛ درخواستش را به product owner بدهید.
10. **نمایش عدد:** همهٔ عددهای نمایشی (مقدار، درصد، تاریخ، تعداد، تلفن) با `formatInteger` / `formatDecimal` / `formatJalaliDate*` (رقم فارسی)؛ کدهای سند/شناسه‌ها (ITM-0001، MPS-2026-0001) لاتین می‌مانند.

## شیوهٔ کار (D-63، D-64)
- **تا پایان MVP:** PM کد می‌نویسد و بعد از هر قدم `docs/review/STEP-XX.md` (از `docs/review/TEMPLATE.md`) برای code review ایجنت بیرونی می‌سازد؛ یافته‌ها triage و اصلاح می‌شوند.
- **بعد از MVP:** پرامپت دقیق قدم در `docs/prompts/STEP-XX-PROMPT.md` ← ایجنت کدنویس ← بازبینی PM ← حلقهٔ اصلاح ← قدم بعدی.
- **«انجام‌شده»** = build/lint سبز + چک‌لیست بازبینی ارشد ۲۲ بندی پاس (`docs/ARCHITECTURE-GUARDRAILS.md` §۷) + ثبت در `docs/PLAN.md` + بستهٔ بازبینی + commit (یک commit برای هر قدم، Conventional Commits).

## راستی‌آزمایی هر قدم (بدون تست خودکار)
`npm run check` (typecheck + lint صفر هشدار + `api:check` + `docs:check` + build) · اسکرین‌شات روشن/تیره/موبایل.

**hook (D-83):** پس از هر clone یک‌بار `git config core.hooksPath .githooks` (pre-commit = `npm run check`).

## وضعیت
نگاه کنید به `docs/PLAN.md` (پیشرفت زنده) و «قدم بعدی دقیق» در `docs/business/START-HERE-FA.md` §۴. GitHub: ریپوی دور ساخته نشده؛ فقط git محلی.
