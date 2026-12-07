# docs/business — اسناد کسب‌وکار و فرایند شهیار فارما

> **مطالعهٔ اجباری پیش از هر کار** (مرتبط با AGENTS.md). این پوشه همهٔ آنچه یک ایجنت برای فهمیدن «سیستم چه می‌کند و چرا» لازم دارد را دارد. **هیچ فایلی را در ریپوی فرانت ویرایش نکنید**؛ منبع حقیقت ریپوی **بک‌اند** است (بخش ۴).

## ۱. ترتیب خواندن
| # | فایل | چیست؟ | چه موقع بخوانید |
|---|---|---|---|
| 1 | `START-HERE-FA.md` | نقشه، وضعیت فعلی، قدم بعدی، قواعد کار با product owner | همیشه اول |
| 2 | `spec/10-decisions-log.md` | **تصمیم‌های product owner** (D-01…D-76)؛ بر هر چیز دیگر مقدم است | همیشه |
| 3 | `spec/02-principles.md` | اصول (هیچ چیز هاردکد نیست، منشأ داده، …) | همیشه |
| 4 | `flowchart/shahyar-flowchart-v4.png` (+ `.pdf`، `.drawio`) | **فلوچارت v4 (۹۹ مرحله)** = ستون فقرات فرایند | پیش از هر کار دامنه‌ای |
| 5 | `spec/04-process-flow.md` و `spec/04b-process-flow-table.md` | شرح و جدول کامل مراحل (#۱…#۹۹): نوع، واحد مسئول، خروجی | مرحلهٔ مربوط |
| 6 | `spec/A2-flow-step-detail.md` | جزئیات هر مرحله | هنگام پیاده‌سازی آن مرحله |
| 7 | `spec/A1-requirements-catalogue.md`، `spec/A3-urs-step-index.md`، `spec/A4-flow-v3-v4-map.md` | فهرست نیازمندی‌ها (URS)، نمایهٔ URS به مراحل، نگاشت v3 به v4 | ردیابی نیازمندی |
| 8 | `spec/A5-data-provenance.md` | **رجیستری منشأ داده** (هر فیلد: منشأ، نقش، منو، فرمول) | هر فیلد جدید |
| 9 | `spec/05-roles-units.md`، `06-data-model.md`، `07-statuses-rules.md`، `08-modules.md`، `09-reports-kpis.md` | نقش‌ها و واحدها، مدل داده، وضعیت‌ها و قواعد، ماژول‌ها، گزارش‌ها | ماژول مربوط |
| 10 | `spec/01-identity.md`، `03-scope-layers.md`، `11-open-questions.md`، `12-sources-index.md`، `MASTER-SPEC-FA.md` | هویت پروژه، دامنه و لایه‌ها، پرسش‌های باز، فهرست منابع، سند اصلی | زمینه |
| 11 | `GLOSSARY-FA.md` | واژه‌نامهٔ دامنه و فنی | هر وقت واژه‌ای مبهم بود |
| 12 | `plans/MVP-ARCHITECTURE-PLAN-FA.md` | معماری، تعریف MVP، فازبندی، ریسک | پیش از کار معماری/فاز |
| 13 | `plans/PHASE0-PLAN-FA.md` | قدم‌های فاز ۰ و چک‌لیست پیشرفت | پیش از هر قدم فاز ۰ |
| 14 | `../ARCHITECTURE-GUARDRAILS.md` | **چفت‌وبست معماری** (گراف ارجاع، ممنوعات، «چه چیزی کجا»، چک‌لیست بازبینی) | پیش از نوشتن هر کد |
| 15 | `../API-CONTRACT.md` | قرارداد API (C0) | هر endpoint/فراخوانی API |
| 16 | `DEMO-REFERENCE-FA.md`، `DEMO-FIXES-FA.md` | مرجع دموی v2 (نمایشی؛ مرجع نیست) | الهام ظاهر و جریان |
| 17 | `BACKLOG-FA.md` | ایده‌های ثبت‌شده؛ **بدون تأیید product owner اجرا نمی‌شود** | فقط مطالعه |

**ترتیب اعتبار هنگام اختلاف:** تصمیم‌های `spec/10-decisions-log.md` و اصول ← گزارش شناخت (URS) ← فلوچارت v4 ← دمو (فقط نمایشی).

## ۲. فلوچارت v4 و تحلیل آن
- `flowchart/shahyar-flowchart-v4.png` / `.pdf` / `.drawio`: خود فلوچارت (۱۱ گروه، ۹۹ مرحله، ۱۲۱ یال). منبع قابل‌ویرایش: `.drawio`.
- `flowchart/shahyar-flowchart-discovery-report-v4.pdf`: گزارش شناخت v4 (تحلیل فلوچارت و نیازمندی‌ها).
- تحلیل متنی: `spec/04-process-flow.md` (نمای ۱۱ گروه، اصلاحات تحلیلگر، مراحل کلیدی)، `spec/04b-process-flow-table.md` (جدول خودکار)، `spec/A2-flow-step-detail.md`، `spec/A3-urs-step-index.md`، `spec/A4-flow-v3-v4-map.md`.
- شمارهٔ مرحله `#N` کلید اتصال همه‌چیز است: نام Command/Feature در کد باید شمارهٔ مرحله را در کامنت XML یا ADR داشته باشد، و سند ردیابی URS↔FS با همین کلید است.

## ۳. نگاشت گروه‌های فلوچارت به ماژول‌ها و فاز
| گروه | مراحل | موضوع | ماژول(ها) | فاز |
|---|---|---|---|---|
| — | — | پلتفرم: ورود، نقش، مجوز، Lookup، واحد، سری شماره، Audit، امضا، منشأ | `IdentityAccess`، `Reference`، `Compliance` | **فاز ۰** |
| — | — | موتور وضعیت (اولین مصرف‌کننده: تأیید BOM) | `Workflow` | فاز ۱ (گام ۱.۰) |
| 1 | #1 تا #5 | پیش‌بینی فروش، MPS، BOM و نیاز مواد (MRP) | `MasterData` (BOM)، `Planning` + `Planning.Engine` | فاز ۱ (۱الف، ۱ب، ۱ج) |
| 2 | #6 تا #12 | خرید و تأمین (PR، PO، ASL) | `Procurement` (+ ASL در `MasterData`) | ۱ج |
| 3 | #13 تا #24 | بازرسی ورودی، GRN و IPQC برای ماده ردشده | `Inventory` (GRN)، `Quality` | ۱د (IPQC کامل: فاز ۲) |
| 4 | #25 تا #32 | قرنطینه، نمونه‌برداری، آزمون QC مواد، آزادسازی Lot | `Quality` | ۱د |
| 5 | #33 تا #51 | انبار مواد، FEFO، درخواست و صدور، توزین | `Inventory` | ۱ه |
| 6 | #52 تا #66 | ساخت، IPC و IPQC حین تولید | `Production` | ۱و (IPQC کامل: فاز ۲) |
| 7 | #67 تا #77 | QC بالک و OOS | `Quality` | ۱و/۱ز (فقط ثبت OOS؛ گردش کامل فاز ۲) |
| 8 | #78 تا #81 | بسته‌بندی و تکمیل سوابق بچ | `Production` | ۱و (eBMR کامل: فاز ۲) |
| 9 | #82 تا #91 | قرنطینهٔ محصول، QC نهایی، آزادسازی QA، Yield | `QaRelease`، `Quality`، `Production`، `Deviation` (حداقلی) | ۱ز |
| 10 | #92 تا #97 | خروج از انبار محصول، توزیع | `Inventory` (FG) | ۱ز (بدون فروش و قیمت) |
| 11 | #98 تا #99 | گزارش مدیریتی و بازخورد به پیش‌بینی | `Reporting`، `Planning` | ۱ز (داشبورد ساده؛ BI فاز ۴) |
جزئیات بیشتر: `plans/MVP-ARCHITECTURE-PLAN-FA.md` بخش ۹-۱ (جدول MVP با شمارهٔ مراحل) و `spec/08-modules.md` §۸-۵.

## ۴. منبع حقیقت و همگام‌سازی (بدون drift)
- **منبع حقیقت = ریپوی بک‌اند** (`ShahyarPharma.Backend/docs/business` + `docs/API-CONTRACT.md` + `docs/ARCHITECTURE-GUARDRAILS.md`). ریپوی فرانت **کپی فقط‌خواندنی** است.
- ویرایش: فقط در بک‌اند (تصمیم جدید ← `spec/10-decisions-log.md` با شناسهٔ D-xx). سپس در ریشهٔ بک‌اند:
  - Windows: `pwsh scripts/sync-business-docs.ps1 -Target ..\ShahyarPharma.Frontend`
  - Linux/macOS: `scripts/sync-business-docs.sh ../ShahyarPharma.Frontend`
- اسکریپت: (۱) `CHECKSUMS.sha256` (SHA-256 همهٔ فایل‌های مشترک) و `VERSION` را در بک‌اند می‌سازد، (۲) فایل‌ها را به فرانت کپی می‌کند (و فایل‌های حذف‌شده را پاک می‌کند)، (۳) در فرانت دوباره بررسی می‌کند.
- **بررسی drift** (هر دو ریپو؛ بخشی از `check`/پیش از commit): `scripts/sync-business-docs.* --check` چک‌سام‌ها را با فایل‌های واقعی می‌سنجد؛ ناهمخوانی = خطا. در فرانت `npm run docs:check` همین را اجرا می‌کند.
- مجموعهٔ همگام‌شده: `docs/business/**` (به‌جز `CHECKSUMS.sha256`)، `docs/API-CONTRACT.md`، `docs/ARCHITECTURE-GUARDRAILS.md`. هر چیز دیگر `docs/` (PLAN، review، prompts، templates، deploy) مخصوص همان ریپوست.
- تولید پیوست‌های خودکار (04b، A2، A3، A4) از روی فلوچارت: `tools/gen_appendices.py` (در `docs/business/tools/`). دست‌ساز ویرایش نشود.
- این پوشه **داده‌ٔ محرمانهٔ کارخانه (مقدار مواد فرمول)** ندارد و نباید داشته باشد.
