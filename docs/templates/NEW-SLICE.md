# ساخت برش (Slice) جدید در فرانت — راهنمای کپی

> **اصل:** از «برش مرجع» (`src/modules/reference`، صفحهٔ Units، قدم F8) **کپی کنید**.

1. بعد از تغییر OpenAPI بک‌اند: `npm run api:sync && npm run api:gen && npm run api:check`.
2. `src/modules/<name>/{api,components,pages}` + `index.ts` (تنها خروجی عمومی ماژول؛ صفحه فقط با loader lazy). فرم‌ها در `components/` (پوشهٔ `forms/` فقط برای فرم بزرگ، D-166)؛ فایل مؤلفه PascalCase.
3. `api/`: فقط re-export hookهای تولیدشده و `queryKey`ها. **fetch و axios ممنوع.**
4. صفحه از `<DataGrid>`، `JalaliDateField`، `LookupSelect`، `QuantityWithUnit`، `<SignatureDialog>`، `<AuditHistoryDrawer>`، `<Can>` مشترک استفاده می‌کند.
5. مقدار decimal رشته می‌ماند؛ تاریخ فقط از `shared/lib/date`؛ کلاس‌های logical؛ متن از کلید i18n.
6. مسیر در `src/routes/` (فقط تعریف و loader، بدون منطق).
7. `npm run check` سبز (typecheck، lint صفر هشدار، api:check، docs:check، build).
8. چک‌لیست ۲۲ بندی + `docs/review/STEP-XX.md` + ردیف در `docs/PLAN.md`.
