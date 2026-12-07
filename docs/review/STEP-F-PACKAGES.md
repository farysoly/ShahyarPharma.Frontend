# پکیج‌های فرانت F1..F9 — ✅ تأیید product owner (D-164) و نصب‌شده

تاریخ (تهران): 2026-12-02 · هیچ پکیجی نصب نشده و `package.json` دست نخورده است. نسخه‌ها = آخرین نسخهٔ npm در همین روز (pin دقیق، بدون `^`).
تا نصب این‌ها `npm run check` در مرحلهٔ `tsc` می‌شکند (ماژول پیدا نمی‌شود). پس از تأیید: `npm install` ← `npm run api:gen` ← `npm run check`.

| پکیج | نسخه | نوع | قدم | چرا |
|---|---|---|---|---|
| tailwindcss | 4.3.5 | dev | F1 | Tailwind 4 (D-39) |
| @tailwindcss/vite | 4.3.5 | dev | F1 | پلاگین Vite (در `vite.config.ts`) |
| vazirmatn | 33.0.3 | dep | F1 | فونت داخل بسته، بدون CDN (D-57) |
| class-variance-authority | 0.7.1 | dep | F1 | واریانت‌های shadcn |
| clsx | 2.1.1 | dep | F1 | `cn()` shadcn |
| tailwind-merge | 3.7.3 | dep | F1 | `cn()` shadcn |
| radix-ui | 1.8.1 | dep | F1/F7 | Dialog/Sheet/Slot زیر shadcn (یک پکیج یکپارچه به‌جای چند `@radix-ui/*`) |
| @tanstack/react-router | 1.170.46 | dep | F2 | مسیریابی (D-39؛ کدمحور D-159) |
| i18next | 27.2.10 | dep | F2/F3 | متن فارسی و نگاشت `code` خطا |
| react-i18next | 18.0.3 | dep | F2/F3 | اتصال React |
| @tanstack/react-query | 5.108.4 | dep | F3 | hookهای داده |
| orval | 8.51.0 | dev | F3 | تولید `src/shared/api/generated` از snapshot |
| react-hook-form | 7.92.0 | dep | F4/F5 | فرم‌ها |
| zod | 4.6.7 | dep | F4/F5 | اعتبارسنجی فرم |
| @hookform/resolvers | 7.0.10 | dep | F4/F5 | zod ↔ react-hook-form |
| ag-grid-community | 36.3.0 | dep | F6 | جدول (D-39) |
| ag-grid-react | 36.3.0 | dep | F6 | جدول React |

**عمداً لازم نیست:** `@daypicker/persian`، `date-fns-jalali` (D-161)، `lucide-react`، `sonner`، `tw-animate-css`.
**به تعویق (D-87، فقط lint):** `eslint-plugin-import-x` 4.18.1 + `eslint-import-resolver-typescript` 4.4.5 برای `import/no-cycle` و alias — جدا تأیید شود؛ بدون آن‌ها کد کار می‌کند.

## تغییر پیشنهادی `package.json` (پس از تأیید؛ سپس `npm run guard:update` چون فایل محافظت‌شده است)
```jsonc
"scripts": {
  "api:sync": "node scripts/api-sync.mjs",            // کپی contracts/openapi.v1.json بک‌اند ← api/openapi.snapshot.json
  "api:gen": "orval --config orval.config.mjs"        // ← src/shared/api/generated (دست نزنید)
},
"dependencies": {
  "@hookform/resolvers": "7.0.10", "@tanstack/react-query": "5.108.4", "@tanstack/react-router": "1.170.46",
  "ag-grid-community": "36.3.0", "ag-grid-react": "36.3.0", "class-variance-authority": "0.7.1", "clsx": "2.1.1",
  "i18next": "27.2.10", "radix-ui": "1.8.1", "react-hook-form": "7.92.0", "react-i18next": "18.0.3",
  "tailwind-merge": "3.7.3", "vazirmatn": "33.0.3", "zod": "4.6.7"
},
"devDependencies": { "@tailwindcss/vite": "4.3.5", "orval": "8.51.0", "tailwindcss": "4.3.5" }
```
`src/shared/api/generated/` پس از اولین `npm run api:gen` مثل بقیهٔ کد commit می‌شود (ARCHITECTURE-GUARDRAILS §۴)؛ اسکریپت `api:check` (snapshot ↔ generated) هنوز نوشته نشده و پس از نصب Orval اضافه می‌شود.

**انحراف آگاهانه (D-160):** بند ۱۶ چک‌لیست «فقط hookهای تولیدشدهٔ Orval» ← hookها دست‌نوشتهٔ ماژول روی تابع‌های تولیدشده‌اند (تا رجیستری D-125 هر hook را با برچسب ببیند و کلید کش/invalidate در یک جا باشد).

**وضعیت (D-164):** هر ۱۹ پکیج (۱۷ بالا + دو پکیج lint) با نسخهٔ دقیق در `package.json` و `package-lock.json`؛ `import-x/no-cycle` با resolver تایپ‌اسکریپت در `eslint.config.js` روشن شد (D-87 بسته شد). مخزن آفلاین: `npm-offline/` (`README-FA.md`).
