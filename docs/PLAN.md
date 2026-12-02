# PLAN — پیشرفت زندهٔ ShahyarPharma.Frontend

> این فایل منبع حقیقت **پیشرفت** است (جدول §۶ در `docs/business/plans/PHASE0-PLAN-FA.md` فقط وضعیت اولیه است). پس از هر قدم به‌روز شود. به‌روزرسانی: 2026-12-02 (تهران).

**قدم بعدی دقیق:** F0 انجام شد (بستهٔ بازبینی `docs/review/STEP-F0.md`) ← بازبینی و تأیید Farzad ← سپس F1. **F1 شروع نشده است.**
**GitHub:** ریپوی دور ساخته نشده؛ push عقب افتاده (تصمیم Farzad). فقط git محلی.

## وضعیت قدم‌ها (⏳ شروع‌نشده · 🟡 در جریان · ✅ انجام و بازبینی‌شده · ❌ ایراد)
| قدم | شرح | کد | بازبینی ارشد (۲۲ بند) | بستهٔ بازبینی | بیرونی (★) | تأیید Farzad | commit |
|---|---|---|---|---|---|---|---|
| C0 | قرارداد API ۰٫۳ (`API-CONTRACT.md`) | ✅ | — | — | — | ✅ | |
| F0 | اسکلت، lint سخت و چفت‌وبست فرانت | ✅ | ✅ ۲۲/۲۲ | ✅ `STEP-F0.md` | — | ⏳ | `feat(f0)` |
| F1 | ظاهر و RTL (Tailwind 4، shadcn، Vazirmatn داخل بسته) | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F2 | مسیریابی و شِل | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F3 | کلاینت API (snapshot، Orval، mutator) — بعد از B2 | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F4 | ورود و نشست (E1) — بعد از B4 | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F5 | فیلدهای فرم و تاریخ جلالی (+ارزیابی daypicker) | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F6 | `<DataGrid>` — بعد از B8 | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F7 | مؤلفه‌های GMP (امضا، Audit، منشأ، Can) — بعد از B7 | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F8 | برش مرجع Units (الگوی کپی‌کردنی فرانت) | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| F9 | آمادگی استقرار | ⏳ | ⏳ | ⏳ | — | ⏳ | |
| S2 | استقرار کامل IIS Test (با بک‌اند) | ⏳ | ⏳ | ⏳ | — | ⏳ | |

## ثبت بازبینی ارشد (هر قدم یک ردیف؛ قدم تا ✅ همهٔ بندها «انجام‌شده» نیست)
| قدم | تاریخ (تهران) | نتیجهٔ ۲۲ بند | بندهای ❌ و اصلاح | شاهد (build/lint/curl/اسکرین‌شات) | پیوند بستهٔ بازبینی |
|---|---|---|---|---|---|
| F0 | 2026-12-02 | ۲۲ بند: ✅ (بندهای بک‌اند N/A؛ ۱۶ و ۱۸ در F0 بدون صفحه/hook) | — | `npm run check`: guard OK، docs:check OK (35 فایل)، tsc صفر خطا، eslint صفر هشدار، prettier OK، vite build OK + ۱۱/۱۱ قناری | `docs/review/STEP-F0.md` |

## آزمایش‌های قناری دستی F0 (2026-12-02، تهران) — ۱۱ از ۱۱ پاس
> هر تخطی جداگانه اعمال، lint/guard اجرا و خطای همان قاعده دیده شد، سپس برگردانده شد. مثبت: import از `../reference` (index.ts) در ماژول compliance مجاز است (lint سبز).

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

## انحراف‌ها و استثناهای ثبت‌شده
| تاریخ | قدم | چه چیزی | دلیل | تأییدکننده |
|---|---|---|---|---|
| 2026-12-02 | F0 | `husky`/git hook نصب نشد؛ همان بررسی‌ها در `npm run build`/`lint` (guard اول اجرا می‌شود) و `npm run check` | نصب hook در git ویندوز Farzad را دست‌کاری می‌کند و پکیج جدید است؛ به تصمیم Farzad | منتظر Farzad |
| 2026-12-02 | F0 | نقطهٔ ورود `src/app/main.tsx` (نه `src/main.tsx`) | eslint-plugin-boundaries v7 فقط پوشه را عنصر می‌شناسد؛ فایل تک در ریشهٔ `src` «ناشناخته» و خطا می‌شد | منتظر Farzad |
| 2026-12-02 | F0 | alias `@/` موقتاً ممنوع؛ import نسبی | بدون resolver تایپ‌اسکریپت، boundaries مسیر alias را نمی‌شناسد و مرزها کور می‌شوند؛ در F2 با resolver باز شود (پکیج جدید = اجازه) | منتظر Farzad |
| 2026-12-02 | F0 | TypeScript 5.9.3 (نه 6.x) | typescript-eslint 8.74 فقط `<6.1` را پشتیبانی می‌کند | — |
