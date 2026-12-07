# بازبینی ساختار بیرونی فرانت/بک‌اند — اصلاحات (D-165..D-167)

**تاریخ:** 2026-12-02 · **تأیید:** product owner (موارد معتبر) · بدون commit؛ چیزی روی ویندوز اجرا نشد (D-109).

| # | یافته | اقدام |
|---|---|---|
| 1 | proxy روی 5080، API روی 7791 | `vite.config.ts` ← `http://localhost:7791` (D-165)؛ START-HERE، STEP-B4 §6، `npm-offline/README-FA.md` |
| 2 | `<summary>` جابه‌جا در `BaseApiController.cs` | توضیح ورود B4 به `ToSignInResult` منتقل شد |
| 3 | جست‌وجوی واحدها بدون debounce | `shared/hooks/useDebouncedValue.ts` (۳۰۰ms، `@ui-hook`) در `UnitsPage`؛ ثبت در `docs/CAPABILITIES.md` |
| 4 | مؤلفه داخل `router.tsx` | `NotFound`/`RouteError`/`Pending` ← `src/app/route-states.tsx`؛ ساخت router ← `App.tsx`؛ `LoginPage` خودش `?reason=` را می‌خواند؛ `router.tsx` فقط `routeTree` |
| 5 | نام فایل ناهمگون | D-166: `form-fields/{FormField,TextFields,JalaliDateField}.tsx`، `gmp/{Permissions,StatusBadge,SignatureDialog}.tsx`؛ `ui/` kebab ماند |
| 6 | AG Grid در bundle اصلی | صفحه‌ها lazy (`lazyRouteComponent` + `load*Page` در index ماژول) |
| 7 | دسترسی سطح مسیر نبود | `staticData.permission` (`src/routes/route-meta.ts`) + بررسی در `AuthenticatedLayout` ← `Forbidden` (`shared/gmp`)؛ سرور مرجع است |
| 8 | `forms/` در AGENTS.md | اصلاح AGENTS.md و ARCHITECTURE-GUARDRAILS (فرم‌ها در `components/`) |
| 10 | «build کامل بک‌اند انجام نشده» | **کهنه:** build کامل پس از B13 صفر خطا/صفر هشدار بود؛ پس از این اصلاحات هم 0/0 |

**حجم chunkها (vite build):**

| | قبل | بعد |
|---|---|---|
| main (`index-*.js`) | 1,827.6 kB (gzip 532.9) | 485.4 kB (gzip 155.0) |
| `LoginPage` | در main | 2.2 kB (gzip 1.0) |
| `MePage` | در main | 1.3 kB (gzip 0.7) |
| `UnitsPage` (+AG Grid) | در main | 1,219.3 kB (gzip 341.3) |
| `schemas` (zod، مشترک) | در main | 121.6 kB (gzip 37.0) |

هشدار ۵۰۰kB حالا فقط برای chunk `UnitsPage` است (AG Grid `AllCommunityModule`)؛ ثبت ماژول‌های لازم AG Grid بعداً.

**فایل‌های محافظت‌شده (چک‌لیست #21) — `npm run guard:update`:** `vite.config.ts` (پورت proxy، D-165)؛ `scripts/api-registry-check.mjs` (الزام `@ui-hook` برای `src/shared/hooks`، D-167).

**راستی‌آزمایی:** `npm run check` سبز (guard، docs:check، tsc، eslint صفر هشدار، prettier، build)؛ `dotnet build ShahyarPharma.slnx --no-incremental` صفر خطا/صفر هشدار.
