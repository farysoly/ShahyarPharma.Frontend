# بخش ۱۲ — فهرست اسناد منبع (Sources index)

مسیرها روی box (`/workspace/...`) هستند. «نسخه/تاریخ» از خود سند یا metadata فایل (PDF CreationDate) یا زمان‌مهر فایل؛ زمان‌ها به وقت تهران.
**هنگام افزودن منبع جدید:** یک ردیف اضافه کنید و در بخش ۱۰ در صورت نیاز تصمیم ثبت شود.

## ۱۲-۱ منابع اصلی (مرجع)

| منبع | مسیر | نسخه / تاریخ / اندازه | یادداشت |
|---|---|---|---|
| **گزارش شناخت (URS)** — HTML | `/workspace/shahyar-pharma-requirements/requirements.html` (منبع: `src/*.py`، `assemble.py`) | **v0.9.1، پیش‌نویس برای تأیید**؛ ۲۳۳ نیازمندی/قاعدهٔ یکتا (FR/SEC/NFR = ۲۱۰، BR = ۲۳)، ۱۵۶ قدم؛ فازها (بخش ۱۳-۲): فاز ۱ = ۱۶۰، فاز ۲ = ۴۴، فاز ۳ = ۳، آینده = ۳ | **مرجع** (اصل ۲-۲). از آن تولیدشده: A1، A3 |
| **گزارش شناخت (URS)** — PDF | `/workspace/shahyar-pharma-requirements-report.pdf` | ۸۸ صفحه؛ ساخت ۲۰۲۶-۱۱-۱۱ | همان محتوا |
| **فلوچارت v4** | `/workspace/shahyar-flowchart/shahyar-flowchart-v4.drawio` و `.pdf`؛ کد: `/workspace/shahyar-flowchart/v4/{numbering.py, graph.py, content.py, build_v4.py, verify.py}` | **۹۹ مرحله**؛ ۲۰۲۶-۱۱-۲۸ ≈ ۱۸:۵۳ تا ۱۸:۵۸ | با اصلاحات تحلیلگر؛ `verify.py` ← «rewiring assertions OK»؛ **هسته برای بخش ۴** |
| **گزارش شناخت فلوچارت v4** | `/workspace/shahyar-flowchart/shahyar-flowchart-discovery-report-v4.pdf`؛ ساخت: `/workspace/shahyar-flowchart/report/build_report_v4.py` | ۶۳ صفحه؛ ۲۰۲۶-۱۱-۲۸ ۱۸:۵۸ | شرح هر مرحله بر اساس شمارهٔ v4 |
| فلوچارت v3 (قبلی) | `/workspace/shahyar-flowchart/shahyar-flowchart-v3.drawio`، `.pdf`، کد در `v3/` | ۹۶ مرحله؛ PDF ۲۰۲۶-۱۱-۱۱ ۱۷:۴۰ | نگاشت v3↔v4: A4 |
| گزارش شناخت فلوچارت v3 | `/workspace/shahyar-flowchart/shahyar-flowchart-discovery-report.pdf` | ۵۶ صفحه؛ ۲۰۲۶-۱۱-۱۱ ۱۷:۴۸ | |
| فلوچارت final (تک‌صفحه) | `/workspace/shahyar-flowchart/shahyar-flowchart-final.pdf` | ۱ صفحه؛ ۲۰۲۶-۱۱-۱۱ ۱۵:۵۴ | |
| فلوچارت master/قدیمی | `/workspace/shahyar-flowchart/shahyar-master-flowchart*.pdf/.drawio`، `answers-FA.md`، `coverage-FA.md` | ۱۵۶ مرحله (نظام شمارهٔ سوم، C-10) | تاریخی؛ مرجع نیست |
| **بک‌لاگ** | `/workspace/shahyar-notes/BACKLOG-FA.md` | ۸ مورد (۱۹ آبان ۱۴۰۵ = ۲۰۲۶-۱۱-۱۰) + یادداشت BOM (۲۰۲۶-۱۱-۲۸) | بخش ۱۱-۴ |

## ۱۲-۲ ورودی‌های تحلیلگر (۲۰۲۶-۱۱-۲۸ ≈ ۱۸:۴۶)

| منبع | مسیر | یادداشت |
|---|---|---|
| **سند اصلاحات فلوچارت** (docx) | `/home/box/sand-data/agents/c2834f79-6b2c-4bdf-9f6a-7496aecbe282/attachments/4d866f1c3b648b9b5c73eece7d6ffeb5cfd2fb7e318f80a5ec8545a3b9062841.docx` (۱۳ KB) | ۳ اصلاح بر شمارهٔ **v3**؛ اجرا شد در v4 (بخش ۴-۳) |
| **BOM نمونه** (xlsx) | `/home/box/sand-data/agents/c2834f79-6b2c-4bdf-9f6a-7496aecbe282/attachments/9a15b0b0e65b77fdfcdc4e6e9756ddbf4bb317bdbe6635550d3d888a26f04486.xlsx` (۱۳٫۷ KB) | ۵ محصول؛ **محرمانه؛ در این پوشه کپی نشده**؛ فقط ساختار در بخش ۶-۲ |
| دو تصویر jpg تحلیلگر | در همان پوشهٔ attachments | **خصوصی — خوانده نشد** (G-06) |

## ۱۲-۳ منابع کمکی

| منبع | مسیر | یادداشت |
|---|---|---|
| راهنمای فرایند (PDF) | `/workspace/shahyar-pharma-process-guide.pdf` | ۴۰ صفحه؛ ۲۰۲۶-۱۱-۰۹ ۲۲:۵۴ |
| داستان کارخانه (PDF) | `/workspace/shahyar-pharma-factory-story.pdf` | ۳۱ صفحه؛ ۲۰۲۶-۱۱-۱۰ ۱۱:۱۴ |
| منابع PDFها | `/workspace/shahyar-pharma-pdf-assets/` (`guide.html`، …)، `/workspace/shahyar-pharma-factory-story/` | |
| **دمو** (فرانت‌اند فقط نمایشی) | `/workspace/shahyar-demo/` — `docs/README-FA.md`، `docs/PRESENTATION_SCRIPT_FA.md`، `src/app/routes.tsx` (۵۵ مسیر) | آدرس زنده: shahyarco.com/demo/ (C-09)؛ **مرجع نیست** |
| پرامپت دمو | `/workspace/shahyarco-frontend-demo-prompt.txt` (۱۲۰ KB) | |
| متن فرایند عمومی کارخانه | `/workspace/sample-req.txt` | ۲۰ فصل فرایند کارخانهٔ عمومی؛ **منشأ نامشخص** [?]؛ مرجع نیست |
| پالت رنگ | `/workspace/shahyarco-color-palette.txt` | هویت بصری |

## ۱۲-۴ فایل‌های تولیدی همین مجموعه (این پوشه)

| فایل | چیست |
|---|---|
| `spec/04b-process-flow-table.md`، `A2-flow-step-detail.md`، `A4-flow-v3-v4-map.md` | تولید خودکار از کد v4 |
| `spec/A1-requirements-catalogue.md`، `A3-urs-step-index.md` | تولید خودکار از URS (از طریق `work/frs_u.json` و `work/ursteps.json`) |
| `tools/gen_appendices.py` | بازتولید پیوست‌ها: `cd /workspace/shahyar-notes/tools && python3 gen_appendices.py [نسخهٔ فلوچارت]` |
| `work/` | فایل‌های میانی (`req.txt` متن URS، `frs_u.json`، `ursteps.json`، `v4steps.txt`، `entities.md`، `br.md`). **نگه‌دار** تا بازتولید ممکن باشد |

## ۱۲-۵ نکات صحت

- شمارهٔ مراحل فلوچارت v4 با v3 فرق دارد (۳ مرحله اضافه، شمارهٔ بقیه جابه‌جا) — A4.
- «۲۳۳ نیازمندی» پس از حذف ردیف‌های تکراری ماتریس ردیابی URS (سطرهای «مرحلهٔ …») شمرده شد.
- منبع «تصمیم‌های product owner» حافظه و مکالمهٔ والد بود، نه خود پیام‌ها؛ تاریخ‌های استنباطی در بخش ۱۰ مشخص‌اند.
