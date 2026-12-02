# شهیار فارما — برنامهٔ اجرایی فاز ۰ (زیرساخت)

**تاریخ:** 2026-12-02 (تهران) · **وضعیت:** برنامه؛ هنوز کدی نوشته نشده · **قدم بعدی:** تأیید C0 ← B0 · **نسخه:** پس از بازبینی ۱ و چفت‌وبست معماری

## تغییرات پس از بازبینی ۱ (2026-12-02)
رد شد: هر تست خودکار تا فاز ۳ (D-45/D-61). پذیرفته شد (D-50 تا D-64):
1. **Cookie Auth** ساده (sliding ۲۰ دقیقه، ابطال سمت سرور)، بدون JWT/Refresh؛ CSRF = Strict + antiforgery + Origin، بدون CORS.
2. **IIS:** یک سایت + `/api` Application جدا + App Pool جدا، بدون ARR، `inheritInChildApplications="false"`؛ **S1 (استقرار دودی) بعد از B2**؛ شاهد لینوکس نهایی نیست.
3. **تراکنش مشترک** (یک اتصال و تراکنش برای DbContextها و Dapper) در B3؛ BannedApiAnalyzers؛ استثنای `aud`؛ FK بین schemaها آزاد، JOIN منطقی ممنوع.
4. **Audit با Ledger append-only**، تعریف دقیق هش امضا، قاعدهٔ تغییر پس از امضا، PIN ≥۶ رقم با pepper، بکاپ زودتر و رویه‌ها.
5. **Platform به ۳ ماژول** (IdentityAccess، Reference، Compliance)؛ **سری شماره‌گذاری قدم جدا (B10)**؛ **موتور وضعیت به ابتدای فاز ۱**؛ **برش عمودی E1** بعد از B4؛ قدم‌ها دوباره شماره‌گذاری شد.
6. **ابزار:** DbUp، oasdiff، `api:check`، ClosedXML برای Excel، ارزیابی daypicker (F5)، چاپ HTML، آینه و مخزن آفلاین، Collation/tempdb، نرمال‌سازی ارقام.
7. **قواعد Cursor:** ۲ alwaysApply.
8. **یکدستی:** `ShahyarPharma.*`، ۵ محصول، حذف `SP.Gmp`، انحراف حداقلی، معنای MVP، سند URS↔FS (P1).
9. **برآورد:** فاز ۰ حدود ۴ تا ۶ هفته؛ MVP حدود ۴ تا ۶ ماه.
10. **چفت‌وبست معماری (D-62) و شیوهٔ کار PM/بازبین بیرونی (D-63، D-64):** قدم **B6 برش مرجع** اضافه و B0 سنگین‌تر شد؛ دروازه‌های ★؛ ستون‌های بازبینی در چک‌لیست؛ GitHub عقب افتاد (بخش ۹).
11. **تعداد قدم‌ها:** بک‌اند B0–B13 (۱۴)، فرانت F0–F9 (۱۰)، S1 و S2، P1–P5.

## زمینه برای خوانندهٔ بیرونی (این سند بدون فایل دیگری قابل فهم است)

- **شهیار فارما چیست:** نرم‌افزار برنامه‌ریزی و اجرای تولید برای یک کارخانهٔ داروسازی سافت‌ژل در ایران، تحت **GMP**. این یک ERP داخلی است و SEO ندارد. مالک و توسعه‌دهنده یک نفر است: Farzad. کد را با کمک ایجنت Cursor می‌نویسد و یک دستیار هوش مصنوعی نقش PM و طراح را دارد.
- **جریان اصلی** (فلوچارت v4، ۹۹ مرحلهٔ شماره‌دار): پیش‌بینی فروش ← MPS (برنامهٔ اصلی تولید) ← MRP (نیاز مواد) ← خرید ← رسید و قرنطینه ← QC و آزادسازی Lot ← انبار با FEFO و صدور و توزین ← تولید و بسته‌بندی ← آزادسازی QA ← انبار محصول و خروج ← ردیابی.
- **محدودیت‌های فنی ثابت:** بک‌اند C#/.NET 10، فرانت React 19 + Vite + TypeScript (اپ تک‌صفحه‌ای، Next.js نه)، SQL Server (Farzad با T-SQL و SSMS کار می‌کند)، استقرار روی **IIS در Windows Server** به صورت On-Premise. توسعه روی ویندوز انجام می‌شود و Farzad با لینوکس کار نمی‌کند. رابط فارسی و RTL است، تاریخ جلالی دارد و آمادهٔ انگلیسی است.
- **نیازهای GMP:** Audit Trail با مقدار قبل و بعد، زمان سرور و دلیل؛ امضای الکترونیک (21 CFR Part 11)؛ دسترسی مجوزمحور؛ عدم حذف فیزیکی رکوردها؛ محرمانگی فرمول (BOM)؛ **«هیچ چیز هاردکد نیست»** (همهٔ لیست‌ها، وضعیت‌ها و واحدها قابل‌تعریف‌اند)؛ **منشأ داده** (برای هر عدد مشخص است که تعریف پایه است، ورود دستی با کدام نقش و منو، محاسبهٔ سیستم با کدام فرمول، یا یکپارچگی).
- **تصمیم‌های Farzad (D-38 تا D-64، 2026-12-02):**
  - D-38: Modular Monolith روی .NET 10 و SQL Server؛ هر ماژول یک پروژهٔ داخلی و یک پروژهٔ Contracts دارد (به‌روز D-62: پروژهٔ `Domain` جدا هم اضافه می‌شود، Q-R)؛ schema جدا برای هر ماژول.
  - D-39: shadcn/ui + Tailwind 4 (RTL) + AG Grid Community + TanStack Router.
  - D-40: **بک‌اند و فرانت دو ریپو، دو Solution و دو استقرار کاملاً جدا** هستند. فقط از راه HTTP API به هم وصل‌اند و کد یا پوشهٔ مشترک ندارند. تایپ‌های فرانت با Orval از OpenAPI بک‌اند تولید می‌شوند.
  - D-41: امضای الکترونیک با **وارد کردن دوبارهٔ رمز + PIN جداگانه**.
  - D-42: حسابداری به فاز ۲ می‌رود.
  - D-43: MVP هر ۵ محصول واقعی را پوشش می‌دهد.
  - D-44: ارائه اول روی سرور شهیارکو و بعد روی سرور کارخانه.
  - D-45: **تا فاز ۳ هیچ تست خودکاری نوشته یا اجرا نمی‌شود.** معماری باید test-friendly بماند.
  - D-46 تا D-49: نام ریپوها `ShahyarPharma.Backend` و `ShahyarPharma.Frontend` (خصوصی، زیر حساب GitHub خود Farzad) و پیشوند یکسان `ShahyarPharma.*` برای همهٔ پروژه‌ها؛ فاز ۰ را همین‌جا کد می‌زنیم و هر قدم به `main` می‌رود؛ مقصد استقرار یک VPS ویندوز با SQL Server 2022 و **یک زیردامنه که `/api` هم زیر همان است**؛ روی box لینوکسی ما SQL فقط در زمان بررسی در کانتینر جدا بالا می‌آید.
  - **D-50 (احراز هویت):** فقط **Cookie Authentication سادهٔ ASP.NET Core** با sliding expiration (۲۰ دقیقه بی‌کاری، قابل‌تنظیم) و **ابطال نشست سمت سرور**. JWT و Refresh چرخشی حذف شد. **CSRF:** `SameSite=Strict` + توکن antiforgery در هدر برای متدهای تغییردهنده + بررسی `Origin` + بدون CORS باز.
  - **D-51 (IIS):** **یک سایت**؛ فرانت استاتیک در ریشه؛ `/api` یک **IIS Application جدا با App Pool خودش** (بدون ARR)؛ fallback اپ تک‌صفحه‌ای در `web.config` والد با `inheritInChildApplications="false"` محصور می‌شود. **یک استقرار دودی IIS درست بعد از قدم B2** انجام می‌شود. شواهد روی box لینوکسی نهایی نیست؛ **تأیید نهایی فقط روی ویندوز/IIS است.**
  - **D-52 (تراکنش مشترک):** برای هر درخواست **یک `DbConnection` و یک تراکنش** که همهٔ DbContextهای ماژول‌ها و Dapper شریک‌اند (طراحی صریح در B3). `ExecuteUpdate/ExecuteDelete` و نوشتن با Dapper روی موجودیت‌های GMP با BannedApiAnalyzers ممنوع است. تنها استثنا: نوشتن Audit در `aud` توسط Interceptor. FK بین schemaها مجاز است؛ JOIN منطقی بین ماژول‌ها در کد ممنوع است.
  - **D-53 (Audit):** SQL Server 2022 قطعی است ← **Ledger Table از نوع append-only** برای `aud` و امضاها (روی همهٔ ادیشن‌ها در دسترس است). Temporal Table برای تاریخچهٔ ردیف‌های حیاتی GMP می‌ماند.
  - **D-54 (امضا و PIN):** هش امضا روی **سریال‌سازی استاندارد (canonical) از نسخهٔ تغییرناپذیر رکورد** محاسبه می‌شود؛ تغییر رکورد پس از امضا یا امضا را باطل می‌کند یا نسخهٔ جدید و امضای دوباره می‌خواهد. PIN حداقل ۶ رقم، هش با pepper بیرون از دیتابیس، دارای ریست، انقضا، اعلان تلاش ناموفق و قفل (§11.300).
  - **D-55 (رویه‌ها):** مرور دوره‌ای Audit، همگام‌سازی ساعت سرور، **بکاپ خودکار پیش از هر داده‌ٔ واقعی**، کنترل تغییر نرم‌افزار در نقشه‌راه آمدند.
  - **D-56 (قدم‌های فاز ۰):** Platform به ۳ ماژول شکست: **IdentityAccess، Reference، Compliance**؛ سری شماره‌گذاری قدم جدا شد؛ **موتور وضعیت به ابتدای فاز ۱ رفت** (اولین مصرف‌کننده: تأیید BOM)؛ **برش عمودی زودهنگام** (ورود + یک صفحه تا UI) بعد از B4 اضافه شد.
  - **D-57 (ابزار):** DbUp با journal برای اسکریپت‌های SQL مرتب؛ `oasdiff` برای تغییر شکستنی OpenAPI؛ اسکریپت هم‌خوانی snapshot در فرانت؛ خروجی Excel سمت سرور با ClosedXML؛ ارزیابی بلوغ `@daypicker/persian`؛ QuestPDF فعلاً نه و چاپ HTML؛ آینه (mirror) ریپوها و مخزن آفلاین پکیج، بدون CDN در زمان اجرا؛ قرارداد Collation و tempdb؛ نرمال‌سازی ارقام فارسی و عربی سمت سرور.
  - **D-58 (قواعد Cursor):** فقط ۲ تا ۳ قاعدهٔ `alwaysApply`؛ بقیه با `globs`.
  - **D-59 (یکدستی):** پیشوند `ShahyarPharma.*`؛ MVP هر ۵ محصول؛ `SP.Gmp` حذف شد؛ فاز ۰ فقط سه ماژول پلتفرم، MasterData در فاز ۱؛ رکورد حداقلی انحراف در MVP؛ **MVP یعنی پایلوت با دادهٔ واقعی و جایگزین eBMR کاغذی و اعتبارسنجی نیست**؛ سند ردیابی URS↔FS از همین حالا شروع می‌شود.
  - **D-60:** برآورد فاز ۰ حدود ۴ تا ۶ هفته و MVP حدود ۴ تا ۶ ماه.
  - **D-61:** تأیید دوبارهٔ D-45: **تا فاز ۳ هیچ تست خودکاری** (از جمله NetArchTest و تست موتورها) نیست. CI فقط build و lint و typecheck و `oasdiff` و بررسی snapshot است که تست حساب نمی‌شوند.
  - **D-62 (چفت‌وبست معماری):** قواعد معماری باید **ساختاری** اجرا شوند، نه فقط با مستند، و بدون تست: گراف ارجاع پروژه‌ها (Host کنترلر دارد ولی `DbContext` و Domain را نمی‌بیند)، BannedApiAnalyzers، تحلیلگر کوچک Roslyn، `Directory.Build.targets`، lint سخت فرانت، برش مرجع به‌عنوان الگوی کپی‌کردنی و چک‌لیست بازبینی ارشد هر قدم. جزئیات: بخش ۳-۵ و سند `ARCHITECTURE-GUARDRAILS-FA.md`. (پیشنهاد اجرایی: هر ماژول ۳ پروژه با `Domain` جدا؛ Q-R.)
  - **D-63 (شیوهٔ کار):** تا پایان MVP دستیار PM همهٔ کد را می‌نویسد و بعد از هر قدم بستهٔ بازبینی خودکفا برای code review ایجنت بیرونی آماده می‌کند؛ بعد از MVP PM پرامپت دقیق هر قدم را می‌نویسد، ایجنت‌های کدنویس اجرا می‌کنند و PM بازبینی می‌کند.
  - **D-64 (تعریف انجام‌شده):** هیچ قدمی بدون گذر از چک‌لیست بازبینی ارشد و ثبت در `docs/PLAN.md` «انجام‌شده» نیست؛ هر قدم یک commit و یک `docs/review/STEP-XX.md` دارد.
  - پیش‌فرض‌های دیگر: کلید `bigint`، Collation `Persian_100_CI_AI`، Audit با EF Interceptor که در جدول append-only از نوع Ledger می‌نویسد (+ Temporal Table برای ردیف‌های حیاتی)، حساب‌های محلی (اتصال AD بعداً)، توزین ساده در MVP.
- **الگوی کد:** اسکلت از پروژهٔ دیگر Farzad با نام «Mezon» گرفته شده است: .NET 10، `Directory.Packages.props`، `TreatWarningsAsErrors`، Dispatcher دست‌ساز بدون MediatR، نوشتن با EF Core و خواندن با Dapper، کوکی احراز هویت HttpOnly (بدون JWT، D-50). از پروژهٔ «Planote» هم دسترسی مجوزمحور داینامیک و Audit برداشته شده است.

> **شناسه‌ها برای بازبین:** `D-xx` تصمیم ثبت‌شدهٔ Farzad است، `Q-xx` پرسش باز با کارفرما، `[FC] #n` شمارهٔ مرحله در فلوچارت ۹۹ مرحله‌ای، و `URS` گزارش شناخت نیازمندی‌ها. «دمو» نمونهٔ اولیهٔ استاتیک React است که با localStorage کار می‌کند و هر صفحهٔ فرایند را نمایشی نشان می‌دهد. یکی از اجزای دمو «رجیستری منشأ داده» است: فهرستی که برای هر ستون و هر عدد نوع منشأ، نقش واردکننده، منو و فرمولش را می‌گوید. نام فایل‌هایی که در متن آمده‌اند (مثل `PHASE0-PLAN-FA.md`) فقط برای تیم داخلی است و برای فهم این سند لازم نیست.

---

## ۱. اصول اجرای فاز ۰

1. **هر قدم یک واحد کوچک است:** یک موضوع، حدود نیم تا دو روز، با گزارش کوتاه + شاهد + تیک در چک‌لیست (بخش ۶).
2. **قدم بعدی بدون تأیید قدم قبلی شروع نمی‌شود** (جز قدم‌های علامت‌خورده «موازی»).
3. **قرارداد API اول است (C0).** بعد از آن فرانت فقط از روی فایل OpenAPI بک‌اند کار می‌کند.
4. **«انجام‌شده» بدون تست خودکار (D-45/D-61)** یعنی همهٔ این‌ها:
   - (الف) build با **صفر هشدار**: بک‌اند `TreatWarningsAsErrors` + تحلیلگرها؛ فرانت `typecheck`، `lint` و `build`
   - (ب) اجرا بدون خطا در لاگ
   - (ج) چک‌لیست دستی همان قدم
   - (د) شاهد: اسکرین‌شات یا خروجی `curl`/Scalar
   - (هـ) **چک‌لیست بازبینی ارشد** (`ARCHITECTURE-GUARDRAILS-FA.md` بخش ۷، ۲۰ بند) پاس شده و در `docs/PLAN.md` ثبت شده
   - (و) `docs/review/STEP-XX.md` (بستهٔ بازبینی) ساخته شده
5. **در فاز ۰ فقط سه ماژول پلتفرم** ساخته می‌شود: **IdentityAccess، Reference، Compliance**. MasterData و بقیه در فاز ۱. موتور وضعیت (Workflow) هم ابتدای فاز ۱ است.
6. بدون اجازهٔ Farzad: پکیج تازه، migration روی دیتابیس واقعی، تغییر شکستنی API و ساختار پوشهٔ جدید ممنوع است.
7. **شواهد لینوکس نهایی نیست** (D-51): هر چه روی box ما (Linux) بررسی شود فقط شاهد مقدماتی است؛ **تأیید استقرار فقط با اجرا روی Windows/IIS** است.

### شیوهٔ کار و بازبینی (D-63، D-64)
- **تا پایان MVP:** دستیار PM همهٔ کد را خودش می‌نویسد. بعد از هر قدم یک **بستهٔ بازبینی خودکفا** `docs/review/STEP-XX.md` (قالب: `ARCHITECTURE-GUARDRAILS-FA.md` بخش ۸) آماده می‌کند: خلاصهٔ diff، فایل‌ها، چک‌لیست چفت‌وبست، راه اجرا و پرسش‌های مشخص. Farzad آن را به یک ایجنت قوی بیرونی برای code review می‌دهد. یافته‌ها به PM برمی‌گردد؛ PM آن‌ها را triage و اصلاح می‌کند و در همان فایل ثبت می‌کند. قدم‌های دروازه‌ای (**B0، B6، B8، S1**) بازبینی بیرونی را الزامی دارند؛ بقیه به تشخیص Farzad.
- **بعد از MVP:** PM پرامپت دقیق و خودکفای هر قدم را می‌نویسد (`docs/prompts/STEP-XX-PROMPT.md`)، Farzad به ایجنت‌های مختلف می‌دهد، PM خروجی را code review می‌کند، ایرادها را فهرست می‌دهد، حلقهٔ اصلاح تکرار می‌شود و بعد قدم بعدی.
- **git:** هر قدم یک commit (یا چند commit کوچک) روی `main`. **push به GitHub فعلاً عقب افتاده** (بخش ۹)؛ git محلی در `/workspace/shahyar-repos-staging/` است.

---

## ۲. قدم‌ها

### ۲-۰ قدم مشترک
| قدم | کار | معیار انجام |
|---|---|---|
| **C0** | قرارداد API (`C0-API-CONTRACT-FA.md` نسخهٔ ۰٫۲) | Farzad تأیید و تصمیم‌های بند ۱۴ را می‌دهد؛ بعد به `docs/API-CONTRACT.md` هر دو ریپو commit می‌شود. |

### ۲-۱ مسیر بک‌اند (ریپوی `ShahyarPharma.Backend`)
| قدم | کار | وابسته به | معیار انجام (شاهد) |
|---|---|---|---|
| **B0** | **اسکلت و چفت‌وبست:** `slnx`، `global.json`، `Directory.Build.props/targets`، `Directory.Packages.props`، `.editorconfig` (شدت error)؛ پروژه‌های BuildingBlocks (خالی) و سه ماژول (هر کدام `Contracts` + `Domain` + ماژول، خالی) و Host؛ **`SpValidateProjectReferences`**، `BannedSymbols` دسته‌ای، **تحلیلگر `ShahyarPharma.Analyzers`** (حداقل SP1001، SP1003، SP1005، SP1006)؛ `AGENTS.md`، قواعد Cursor، `docs/PLAN.md`، `docs/review/TEMPLATE.md`، `docs/templates/NEW-SLICE.md`؛ **آزمایش قناری دستی** برای هر قاعده | C0 | build صفر هشدار؛ متن خطای هر قناری در `PLAN.md`؛ **بازبینی بیرونی الزامی** |
| **B1** | **SharedKernel و Messaging:** Entity، AggregateRoot، ValueObject، Guard، `Result`/`Error` (نگاشت C0 بند ۶)، `ICommand/IQuery`، Dispatcher + Decoratorها (Validation، Logging، Performance، AuditContext، Transaction)، `IDomainEvent` | B0 | build؛ پوشهٔ راهنما `docs/messaging.md` |
| **B2** | **Web و OpenAPI:** ProblemDetails، `BaseApiController.ToActionResult`، صفحه‌بندی، Scalar (Dev)، تولید `contracts/openapi.v1.json` با `info.version = 1.0.0+<commit>`، اسکریپت `oasdiff`، `/api/health` و `/api/health/ready`، Serilog، هدرهای امنیتی، Rate limit، `X-Correlation-Id`، `UsePathBase("/api")` در Dev | B1 | `curl /api/health`؛ فایل OpenAPI؛ اسکرین‌شات Scalar |
| **S1** | **استقرار دودی IIS** (ویندوز Farzad یا VPS): یک سایت + `/api` Application جدا با App Pool جدا؛ `web.config` والد با fallback داخل `inheritInChildApplications="false"`؛ صفحهٔ استاتیک ساده؛ بررسی PathBase، کوکی آزمایشی (`Secure; SameSite=Strict`)، مسیر عمیق `/x/y` به `index.html` برود ولی `/api/health` نه، Recycle | B2 | چک‌لیست `docs/deploy-iis.md` تیک‌خورده + اسکرین‌شات؛ **بازبینی بیرونی الزامی** |
| **B3** | **پایگاه داده و تراکنش:** `DbMigrator` (DbUp + journal `dbo.SchemaVersions`)، اسکریپت ساخت DB (Collation `Persian_100_CI_AI`، `READ_COMMITTED_SNAPSHOT`)، `RequestDbSession` (یک اتصال و یک تراکنش)، `ModuleDbContext` پایه (`UseTransaction`)، Decorator `Transaction`، Interceptorهای Timestamps و ی/ک و **نرمال‌سازی ارقام**، Dapper reader، تصمیم Collation/tempdb، اسناد `docs/database.md` و `docs/transactions.md` | B1 | اجرای DbMigrator دو بار (دومی بی‌اثر) روی SQL کانتینری؛ **اثبات دستی موقت** که دو DbContext + Dapper در یک تراکنش rollback می‌شوند (کد اثبات commit نمی‌شود) |
| **B4** | **IdentityAccess (نشست):** کاربر، Cookie Auth، `ITicketStore` در `sec.Sessions`، `login/logout/me/csrf`، سیاست رمز، Lockout، antiforgery و Origin، سقف مطلق نشست، seed ادمین با رمز موقت | B3 | `curl` با بررسی پرچم‌های کوکی؛ ابطال نشست دستی |
| **E1** | **برش عمودی زودهنگام** (با F3 و F4): صفحهٔ ورود ← صفحهٔ «من» (نام و مجوزها) ← خروج و انقضا | B4، F4 | اسکرین‌شات + ویدیوی کوتاه یا چک‌لیست دستی؛ پیش از هر کار سنگین Grid |
| **B5** | **Access:** مجوزها (ثابت‌های `Module.Action`)، نقش، `[RequirePermission]` + `x-permission` در OpenAPI، seed ۱۰ نقش دمو، مدیریت حداقلی کاربر/نقش، `me/permissions` | B4 | ورود با کاربر محدود و دیدن 403 |
| **B6** | **برش مرجع (Reference/Units)** — الگوی کپی‌کردنی: Aggregate، Repository، Command/Query، Validator، Handler، Controller، اسکریپت SQL، `Provenance/` (بدون Audit/امضا؛ بعداً اضافه می‌شود) | B5 | فهرست فایل‌ها = جدول بخش ۵ سند چفت‌وبست؛ **بازبینی بیرونی الزامی؛ دروازهٔ ادامهٔ کار** |
| **B7** | **Compliance—Audit:** جدول **append-only Ledger** `aud.AuditEntries` (اسکریپت دستی)، Interceptor (ADO.NET در همان تراکنش)، `changeReason` (400 در نبودش)، Temporal برای جدول‌های علامت‌دار، `DENY`، `GET compliance/audit/{type}/{id}`، Job روزانهٔ Digest + رویهٔ Verify (`docs/ledger-digest.md`) | B6 | تغییر یک واحد و دیدن قبل/بعد؛ `UPDATE aud…` شکست می‌خورد؛ Digest تولید و Verify موفق |
| **B8** | **Compliance—امضا و PIN:** `sig.ESignatures` (Ledger append-only)، Snapshot قانونی + **canonical JSON (RFC 8785)** + SHA-256، نسخهٔ تغییرناپذیر و قاعدهٔ `Superseded`/قفل، `ISignatureService`، `set-pin` (≥۶ رقم، pepper بیرون DB، انقضا، ریست، اعلان تلاش ناموفق در `sec.SecurityNotifications`، قفل)، خطاهای C0 بند ۸ | B7 | سناریوی امضای «غیرفعال‌سازی واحد سیستمی»؛ `record_changed`، PIN غلط، قفل؛ **بازبینی بیرونی الزامی** |
| **B9** | **Reference—Lookup و واحد:** `LookupType/Item` (۲۷ لیست seed از دمو)، واحد و تبدیل، `GET reference/lookups/{typeCode}`، کش | B8 | تغییر برچسب با دلیل و تاریخچه؛ seed کامل |
| **B10** | **سری شماره‌گذاری (قدم جدا):** تعریف سری و الگو، بازنشانی سالانه/ماهانه، تخصیص داخل همان تراکنش با `UPDLOCK, HOLDLOCK` (**بدون شکاف**: فقط با commit مصرف می‌شود)، رفتار ابطال، سند `docs/numbering.md` | B9 | **اثبات دستی همزمانی** (دو درخواست موازی با `curl`) شمارهٔ تکراری یا شکاف نمی‌دهد |
| **B11** | **Compliance—رجیستری منشأ:** `cmp.FieldProvenance`، ثبت `Provenance/*.cs` هر ماژول و همگام‌سازی startup، `GET compliance/provenance/{entity}`، seed از `provenance.js` دمو | B9 | endpoint خروجی؛ هر فیلد Units منشأ دارد |
| **B12** | **بکاپ و بازیابی** (**پیش از هر دادهٔ واقعی**): اسکریپت Full روزانه + Log ساعتی (PowerShell + Task Scheduler)، `RESTORE VERIFYONLY`، کپی خارج از سرور، **یک تمرین بازیابی ثبت‌شده**، زمان‌بندی Job Digest، چک NTP | B7 | گزارش تمرین بازیابی در `docs/backup-restore.md` |
| **B13** | **آمادگی استقرار:** `deploy.ps1` نهایی، `docs/deploy-iis.md`، الگوی `appsettings`، رازها (رشتهٔ اتصال، pepper) خارج از git، لاگ، اجرای DbMigrator در deploy | B12، S1 | **S2:** استقرار کامل روی IIS Test |

### ۲-۲ مسیر فرانت (ریپوی `ShahyarPharma.Frontend`)
| قدم | کار | وابسته به | معیار انجام |
|---|---|---|---|
| **F0** | **اسکلت و چفت‌وبست:** Vite، TS سخت (`noUncheckedIndexedAccess` و …)، ESLint flat با همهٔ قواعد بخش ۴ سند چفت‌وبست، Prettier، husky، اسکریپت‌های `check`، `api:sync`، `api:gen`، `api:check`، `AGENTS.md`، قواعد Cursor، `docs/PLAN.md`، قالب بازبینی | C0 | `npm run check` سبز؛ قناری دستی lint (import ممنوع، `fetch`) |
| **F1** | **ظاهر و RTL:** Tailwind 4، shadcn RTL، توکن‌های روشن/تیره، Vazirmatn **داخل بسته**، بدون CDN | F0 | اسکرین‌شات روشن/تیره/موبایل |
| **F2** | **مسیریابی و شِل:** TanStack Router فایل‌محور، AppShell، سایدبار (فعلاً ثابت)، صفحهٔ خطا، i18next (fa) | F1 | ناوبری و refresh صفحه |
| **F3** | **کلاینت API:** `api:sync` از `contracts/openapi.v1.json`، Orval، mutator `http.ts` (credentials، `X-CSRF-Token`، `X-Correlation-Id`، ProblemDetails)، نگاشت `code` به متن i18n | B2 | hook تولیدشده؛ typecheck سبز؛ `api:check` |
| **F4** | **ورود و نشست (E1):** صفحهٔ ورود، `/me`، مدیریت 401 (بدون Refresh)، توکن CSRF، اعلان انقضا، سایدبار از مجوزها | F3، B4 | E1 |
| **F5** | **فیلدهای فرم و تاریخ:** `JalaliDateField`، `LookupSelect`، `QuantityWithUnit` (رشتهٔ decimal)، `ReasonField`، ارقام. **ارزیابی `@daypicker/persian`** (تایپ دستی، ناوبری، RTL، کبیسه، تبدیل رفت‌وبرگشت) و ثبت تصمیم (استفاده یا انتخابگر نازک روی `date-fns-jalali`) | F2 | سند تصمیم + صفحهٔ دستی نمونه |
| **F6** | **`<DataGrid>`:** AG Grid Community در wrapper، RTL، ارقام فارسی، نگاشت صفحه‌بندی/مرتب‌سازی/فیلتر C0، دکمهٔ **خروجی Excel (سمت سرور)** | F3، B6 | جدول واحدها |
| **F7** | **مؤلفه‌های GMP:** `<SignatureDialog>` (رمز + PIN، خطاها، قفل، `record_changed`)، `<AuditHistoryDrawer>`، `<ProvenanceHint>` + کلید نمایش منشأ، `<StatusBadge>`، `<Can>` | F5، B8 | هر مؤلفه با دادهٔ واقعی B7/B8 |
| **F8** | **برش مرجع (Units)** — الگوی کپی‌کردنی فرانت: جدول + فرم + تاریخچه + امضا | F6، F7، B9 | سناریوی X1 |
| **F9** | **آمادگی استقرار:** `vite build`، `web.config` فرانت (داخل `location … inheritInChildApplications="false"`)، `deploy.ps1` | F8، S1 | S2 |

### ۲-۳ رویه‌ها و موارد غیرکدی (موازی، D-55)
| مورد | کار | زمان |
|---|---|---|
| **P1** | سند ردیابی URS↔FS (فقط سند؛ کلید: شمارهٔ مراحل فلوچارت v4) | شروع کنار B0 |
| **P2** | آینهٔ ریپوها (Gitea یا remote پشتیبان) و **مخزن آفلاین** NuGet/npm + نصب‌کننده‌های SDK/Hosting Bundle/Node | تا پایان B3 |
| **P3** | رویهٔ سبک کنترل تغییر نرم‌افزار (نسخه+commit، یادداشت، تأیید، بکاپ پیش از استقرار) | تا B13 |
| **P4** | همگام‌سازی ساعت سرور (NTP/Windows Time) و بررسی ماهیانه | همراه B12 |
| **P5** | پیش‌نویس رویهٔ مرور دوره‌ای Audit و Verify دفتر | فاز ۱ |

### ۲-۴ ترتیب و موازی‌سازی
```
C0 ─┬─ B0 → B1 → B2 → [S1 IIS دودی] → B3 → B4 ─────┬─ E1 ─ B5 → B6★ → B7 → B8★ → B9 → B10 → B11 → B12 → B13 ─ S2
    └─ F0 → F1 → F2 → F3 (بعد از B2) → F4 (بعد از B4) → F5 → F6 (بعد از B6) → F7 (بعد از B8) → F8 → F9 ──────────────┘
★ = دروازهٔ بازبینی بیرونی          P1..P5 موازی
```
- **برش عمودی E1 پیش از کار سنگین Grid (F6)** انجام می‌شود تا مشکل کوکی/CSRF/PathBase زود دیده شود.
- موتور وضعیت (Workflow) و MasterData **در فاز ۰ نیستند**.

---

## ۳. درخت ریپوها

### ۳-۱ بک‌اند: `ShahyarPharma.Backend`
```
ShahyarPharma.Backend/
├─ AGENTS.md · README.md · ShahyarPharma.slnx · global.json
├─ Directory.Build.props · Directory.Build.targets · Directory.Packages.props · .editorconfig
├─ build/banned/              ← BannedSymbols.*.txt (دسته‌ای: all، host، domain، module، engine)
├─ contracts/openapi.v1.json  ← قرارداد منتشرشده
├─ db/<module>/NNNN_*.sql     ← اسکریپت‌های SQL مرتب (DbUp)
├─ docs/  API-CONTRACT.md · ARCHITECTURE-GUARDRAILS.md · PLAN.md · deploy-iis.md · database.md · transactions.md
│        ledger-digest.md · numbering.md · backup-restore.md · review/ · prompts/ · templates/ · adr/
├─ .cursor/rules/*.mdc
├─ src/
│  ├─ 0.BuildingBlocks/  SharedKernel · Messaging · Persistence · Web
│  ├─ 1.Modules/         IdentityAccess(.Contracts/.Domain) · Reference(…) · Compliance(…)
│  ├─ 2.Host/            ShahyarPharma.Api   (Controllers/<Module>/)
│  └─ 3.Tools/           ShahyarPharma.DbMigrator · ShahyarPharma.Analyzers
└─ tests/                ← خالی تا فاز ۳ (D-45)
```
### ۳-۲ فرانت: `ShahyarPharma.Frontend`
```
ShahyarPharma.Frontend/
├─ AGENTS.md · README.md · package.json · vite.config.ts · tsconfig.json · eslint.config.js
├─ api/openapi.snapshot.json  ← کپی قرارداد بک‌اند
├─ docs/  API-CONTRACT.md · ARCHITECTURE-GUARDRAILS.md · PLAN.md · deploy-iis.md · review/ · prompts/ · templates/ · adr/
├─ .cursor/rules/*.mdc
└─ src/  app/ · routes/ · modules/{identity-access,reference,compliance}/ · shared/{api,ui,data-grid,form-fields,gmp,lib,hooks}/ · styles/
```
ساختار داخلی ماژول‌ها و قواعد مرزی: `MVP-ARCHITECTURE-PLAN-FA.md` بخش ۳-۲ و ۴-۲ و `ARCHITECTURE-GUARDRAILS-FA.md`.

---

## ۴. فایل‌های قواعد Cursor
فهرست کامل در MVP بخش ۷. اصل: فقط **۲ قاعدهٔ `alwaysApply`** (`00-workflow`، `01-core-guardrails`)؛ بقیه با `globs` (مرز ماژول‌ها، Slice، Persistence و تراکنش، همزمانی و Idempotency، decimal و تاریخ، **چفت‌وبست معماری**، GMP/Audit/امضا، بدون هاردکد، منشأ، گاوصندوق فرمول، امنیت نشست). `60-pharma-domain` فقط بر اساس توضیح فراخوانی می‌شود. در B0 و F0 ساخته می‌شوند.

---

## ۵. روش بررسی

### ۵-۱ روی box ما (Linux) — **شاهد مقدماتی، نه نهایی**
| ابزار | وضعیت (بررسی 2026-12-02) |
|---|---|
| .NET SDK | ✅ 10.0.404 (و 8.0.428) |
| Node.js | ✅ v24.22.1 با npm |
| Docker | ✅ با `sudo`. کانتینر SQL Server 2022 پروژهٔ دیگر (`nest-sql`) هست و **به آن دست نمی‌زنیم**. |
| SQL برای شهیار | کانتینر جدا `shahyar-sql` (`mssql/server:2022-latest`، `127.0.0.1:14334`) که **فقط هنگام بررسی بالا می‌آید** (D-49). ⚠️ حافظهٔ آزاد box حدود ۲٫۴ گیگابایت است. |
| مرورگر | Playwright برای اسکرین‌شات (ابزار عکس‌برداری است، تست نیست) |
| IIS | ❌ لینوکس ندارد. فقط `publish` و `web.config` بررسی می‌شود؛ **تأیید با اجرا روی ویندوز است.** |

### ۵-۲ روی ویندوز Farzad و IIS (**تأیید نهایی**)
- **Dev:** Visual Studio/Rider + .NET SDK 10 + Node 24 + SQL Server Developer + SSMS. بک‌اند: `git pull` ← DbMigrator ← `dotnet run`. فرانت: `npm ci && npm run dev` (Vite `/api` را به Kestrel پروکسی می‌کند).
- **سرور (شهیارکو، بعد کارخانه):** ASP.NET Core Hosting Bundle 10 و IIS URL Rewrite (**بدون ARR**). **یک سایت**، فرانت استاتیک در ریشه، `/api` یک Application جدا با App Pool خودش. انتشار با `deploy.ps1`.
- **استقرارهای دودی:** **S1 بعد از B2** (API خالی) و **S2 بعد از B13** (کامل).

### ۵-۳ سناریوی دستی پایان فاز ۰ (X1)
1. ورود با ادمین (تغییر اجباری رمز)
2. ساخت نقش «انباردار» و کاربر آن
3. ورود با آن کاربر و دیدن منوی محدود و 403 برای کار غیرمجاز
4. افزودن واحد «لیتر» و تبدیل آن
5. ویرایش برچسب یک Lookup با دلیل و دیدن تاریخچه (قبل و بعد)
6. غیرفعال کردن یک واحد سیستمی: بدون امضا رد می‌شود؛ با رمز + PIN انجام می‌شود
7. تلاش با PIN غلط تا قفل و دیدن اعلان به مدیر
8. روشن کردن «نمایش منشأ» و دیدن منشأ هر ستون
9. دو درخواست موازی برای شمارهٔ سند: بدون تکرار و بدون شکاف
10. خروج، انقضای نشست بعد از بی‌کاری و ابطال نشست توسط مدیر
11. اجرای Verify دفتر Ledger با Digest و موفق بودن آن
12. بکاپ و تمرین بازیابی ثبت‌شده

---

## ۶. چک‌لیست پیشرفت

> وضعیت اولیه است؛ **پیشرفت زنده در `docs/PLAN.md` هر ریپو** نگهداری می‌شود.

ستون‌ها: **بازبینی ارشد** (چک‌لیست ۲۰ بندی، PM) · **بستهٔ بازبینی** (`docs/review/STEP-XX.md`) · **بازبینی بیرونی** (فقط ★) · **تأیید Farzad**.

| قدم | شرح | کد | بازبینی ارشد | بستهٔ بازبینی | بیرونی | Farzad |
|---|---|---|---|---|---|---|
| C0 | قرارداد API ۰٫۲ | ✅ نوشته شد | — | — | — | ⏳ |
| B0★ | اسکلت و چفت‌وبست | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ |
| B1 | SharedKernel و Messaging | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B2 | Web و OpenAPI | ⏳ | ⏳ | ⏳ | — | ⏳ |
| S1★ | استقرار دودی IIS | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ |
| B3 | DB، DbUp و تراکنش | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B4 | IdentityAccess | ⏳ | ⏳ | ⏳ | — | ⏳ |
| E1 | برش عمودی ورود | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B5 | Access و مجوزها | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B6★ | برش مرجع Units | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ |
| B7 | Audit (Ledger) | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B8★ | امضا و PIN | ⏳ | ⏳ | ⏳ | ⏳ | ⏳ |
| B9 | Lookup و واحد | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B10 | سری شماره‌گذاری | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B11 | رجیستری منشأ | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B12 | بکاپ و بازیابی | ⏳ | ⏳ | ⏳ | — | ⏳ |
| B13 | آمادگی استقرار | ⏳ | ⏳ | ⏳ | — | ⏳ |
| F0 – F9 | هر کدام یک ردیف مثل بالا | ⏳ | ⏳ | ⏳ | — | ⏳ |
| S2 | استقرار کامل IIS Test | ⏳ | ⏳ | ⏳ | — | ⏳ |
| P1 – P5 | رویه‌ها | ⏳ | — | — | — | ⏳ |

---

## ۷. پاسخ‌های Farzad و وضعیت (2026-12-02)

| موضوع | تصمیم | ثبت |
|---|---|---|
| نام ریپوها | `ShahyarPharma.Backend` و `ShahyarPharma.Frontend`، **خصوصی**، حساب `farysoly` | D-46 |
| پیشوند کد | `ShahyarPharma.*` (بدون `SP.*`) | D-46، D-59 |
| کدنویسی | فاز ۰ را همین‌جا می‌نویسیم؛ بعداً شیوهٔ کار D-63 | D-47، D-63 |
| git | هر قدم یک commit روی `main` (محلی) | D-47 |
| سرور ارائه | VPS ویندوز، IIS، SQL Server **2022**، یک زیردامنه با `/api` | D-48، D-51 |
| SQL روی box | کانتینر جدا فقط هنگام بررسی | D-49 |
| احراز هویت | Cookie ساده، sliding ۲۰ دقیقه، ابطال سمت سرور؛ CSRF Strict+antiforgery+Origin | D-50 |
| IIS | یک سایت، `/api` Application جدا، بدون ARR، `inheritInChildApplications="false"`، S1 بعد از B2 | D-51 |
| تراکنش | یک اتصال و تراکنش در هر درخواست؛ BannedApiAnalyzers | D-52 |
| Audit | Ledger append-only | D-53 |
| امضا و PIN | canonical hash از نسخهٔ تغییرناپذیر؛ PIN ≥۶ رقم با pepper | D-54 |
| رویه‌ها | بکاپ زودتر، NTP، مرور Audit، کنترل تغییر | D-55 |
| قدم‌ها | ۳ ماژول، سری شماره قدم جدا، موتور وضعیت به فاز ۱، برش E1 | D-56 |
| ابزار | DbUp، oasdiff، snapshot check، ClosedXML، daypicker، چاپ HTML، آینه و آفلاین، Collation | D-57 |
| قواعد Cursor | ۲ alwaysApply | D-58 |
| یکدستی | ۵ محصول، MasterData فاز ۱، انحراف حداقلی، معنای MVP | D-59 |
| برآورد | فاز ۰ حدود ۴ تا ۶ هفته | D-60 |
| تست | هیچ تستی تا فاز ۳ | D-45، D-61 |
| چفت‌وبست و شیوهٔ کار | بخش ۱ و سند چفت‌وبست | D-62 تا D-64 |

**تصمیم‌های باز:** Q-R (۳ پروژه برای هر ماژول، ★ پیشنهاد)، و Q-N تا Q-Q در MVP بخش ۱۴ و بندهای ۱ تا ۴ در C0 بند ۱۴.

## ۸. وضعیت C0
`C0-API-CONTRACT-FA.md` نسخهٔ ۰٫۲ (پس از بازبینی ۱) نوشته شد و منتظر تأیید Farzad است. تا تأیید، B0 و F0 شروع نمی‌شود.

## ۹. ریپوها و GitHub
- **تصمیم Farzad (2026-12-02):** GitHub فعلاً مهم نیست. **push به GitHub عقب افتاده است.** `gh` روی box وارد نشده و ساخت ریپوی دور انجام نشد.
- دو ریپوی **git محلی** با commit اولیه (README فارسی، `.gitignore`، `AGENTS.md`، `docs/`) در `/workspace/shahyar-repos-staging/ShahyarPharma.Backend` و `…/ShahyarPharma.Frontend` ساخته شده‌اند. هر قدم در همین ریپوها commit می‌شود.
- هر زمان Farzad خواست: ساخت دو ریپوی خصوصی `farysoly/ShahyarPharma.Backend` و `…Frontend` و `git remote add origin … && git push -u origin main`.
- طبق ریسک تحریم، یک **mirror** دوم (Gitea یا remote پشتیبان) هم باید داشته باشیم (P2).

---

## ۱۰. سؤال‌های مشخص برای بازبین (به‌روز پس از بازبینی ۱)

> ثابت (نقد نشود): هیچ تست خودکاری تا فاز ۳؛ دو ریپو؛ حسابداری فاز ۲؛ Cookie Auth؛ IIS با Application جدا.

1. **ترتیب قدم‌ها** (B0–B13، F0–F9، S1 بعد از B2، E1 بعد از B4، برش مرجع B6 پیش از Audit/امضا): وابستگی پنهان یا قدم ناقص می‌بینید؟ آیا بازگرداندن Audit به Units پس از B7 دردسر می‌سازد؟
2. **B0 (چفت‌وبست):** گراف ارجاع + BannedSymbols + تحلیلگر SP1xxx + `SpValidateProjectReferences` + قناری دستی کافی است؟ بدون تست، چه راهی برای خراب‌شدن بی‌صدای این قواعد هست؟
3. **تراکنش مشترک (B3):** `UseTransaction` برای چند DbContext، `EnableRetryOnFailure` خاموش، Commit فقط در Decorator، `READ_COMMITTED_SNAPSHOT`: کدام دام‌ها؟
4. **Ledger append-only + DDL دستی + Digest بیرونی (B7):** رویه کافی است؟
5. **امضا (B8):** canonical JSON/RFC 8785 روی Snapshot نسخهٔ تغییرناپذیر، `Superseded`، PIN با pepper، قفل و اعلان: فاصله با §11.50/§11.70/§11.200/§11.300؟
6. **IIS (S1/B13):** ترکیب «سایت واحد + Application `/api` + `inheritInChildApplications="false"` + PathBase»: دام‌های ارث‌بری و کوکی؟
7. **شیوهٔ کار D-63:** نویسندهٔ واحد (PM) + بازبین بیرونی با «بستهٔ بازبینی» و دروازه‌های ★: فرایند کم یا زیاد دارد؟
8. **سری شماره‌گذاری بدون شکاف (B10):** `UPDLOCK/HOLDLOCK` در تراکنش درخواست و پیامد پایین‌آمدن throughput: قابل‌قبول است؟
9. **برآورد ۴ تا ۶ هفته** برای ۱۴ قدم بک + ۱۰ قدم فرانت + ۲ استقرار IIS + رویه‌ها و بازبینی‌های بیرونی: واقع‌بینانه است؟
10. **تحریم و آفلاین (P2):** آینه، مخزن آفلاین NuGet/npm و بدون CDN: چه چیز دیگری کم است؟
