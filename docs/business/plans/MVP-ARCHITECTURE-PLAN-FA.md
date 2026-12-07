# شهیار فارما — برنامهٔ MVP، فازبندی و معماری زیرساخت (پیشنهاد)

**وضعیت:** پیشنهاد اولیه: 2026-12-02. تصمیم‌های product owner در D-38 تا D-64 ثبت شد (بخش ۱۴-الف). **به‌روزرسانی 2026-12-02 (D-40):** بک‌اند و فرانت **دو ریپو، دو Solution و دو استقرار کاملاً جدا** هستند و فقط از راه HTTP API به هم وصل می‌شوند. هر جای این سند که «monorepo» یا «یک ریپو» آمده، با این بند جایگزین شده است. ساختار دقیق و گام‌ها در `PHASE0-PLAN-FA.md` است.

> **به‌روزرسانی بازبینی ۲ (2026-12-02، D-66 تا D-76):** هر ماژول **۴ پروژه** (Contracts، Domain بدون I/O، Application فقط Domain+Contracts، Infrastructure تنها جای DbContext/Dapper؛ کنترلر در Host)؛ رویدادهای امنیتی در تراکنش کوتاه مستقل (استثنای دوم D-52)؛ Data Protection پایدار؛ ترتیب فاز ۰: B6 Audit ← B7 امضا ← B8 برش مرجع Units؛ بهداشت IIS/Windows؛ چک‌لیست ۲۲ بندی؛ C0 ۰٫۳ (قالب ثابت decimal در هش امضا)؛ **برآورد فاز ۰: ۶ تا ۸ هفته**؛ Q-G/K/M/N/O/P/Q/R بسته شد؛ SQL محلی ویندوز product owner پایگاه بررسی دستی.

> **به‌روزرسانی بازبینی ۳ (2026-12-02، D-77 تا D-86):** ساختار بک‌اند به **Onion کلاسیک مثل Planote** تغییر کرد (D-77، جایگزین D-65/D-66): ۶ پروژه برای کل سیستم: `src/1.Core/ShahyarPharma.Core.{Domain, Contracts, ApplicationService}`، `src/2.Infra/Data/ShahyarPharma.Infra.Data.Sql.{Commands (EF، تنها DbContext), Queries (Dapper)}`، `src/3.Endpoints/ShahyarPharma.Endpoints.API`؛ ماژول‌ها/ناحیه‌ها (IdentityAccess، Reference، Compliance، …) = **پوشه و namespace** داخل هر پروژه با قاعدهٔ SP1009/SP1010 (D-78)؛ هستهٔ مشترک = پوشه‌های `Common/` (نه پروژهٔ جدا)؛ تحلیلگر در `tools/`؛ پوشهٔ `tests/` نداریم. همچنین: بستن راه‌های دور زدن بی‌صدا (D-82)، Guid و float/double (D-80/D-81)، hook pre-commit (D-83)، هش با نرمال‌سازی CRLF (D-84)، بکاپ روی دیسک دیگر (D-85)، لنگرهای SP1000 (D-86). هر جای این سند که «۴ پروژه برای هر ماژول»، Host، SharedKernel، Messaging، Persistence یا Web آمده، با ساختار Onion بخش ۳-۲ جایگزین شده است.

## تغییرات پس از بازبینی ۱ (2026-12-02)

بازبین بیرونی نسخهٔ قدیمی این سند را (پیش از C0) خواند و product owner این تغییرات را پذیرفت. **رد شد:** هر نوع تست خودکار تا فاز ۳ (حتی NetArchTest و تست موتورها؛ D-45 و D-61). شناسه‌ها D-50 تا D-61.
1. **احراز هویت:** Cookie Authentication ساده با sliding ۲۰ دقیقه و ابطال سمت سرور؛ JWT و Refresh حذف؛ CSRF با SameSite=Strict + antiforgery + Origin، بدون CORS (بخش ۵-۳).
2. **IIS:** یک سایت، فرانت در ریشه، `/api` Application جدا با App Pool جدا، بدون ARR، `inheritInChildApplications="false"`، استقرار دودی زودهنگام بعد از B2؛ **شاهد لینوکس نهایی نیست، تأیید با ویندوز/IIS است** (بخش ۸).
3. **تراکنش مشترک** برای همهٔ DbContextها و Dapper، BannedApiAnalyzers برای `ExecuteUpdate/ExecuteDelete` و Dapper write، استثنای `aud`، قاعدهٔ یکدست schema (بخش ۳-۲ و ۳-۳).
4. **Audit با Ledger append-only** (D-53)، تعریف دقیق هش امضا، قاعدهٔ تغییر پس از امضا، سیاست PIN، رویه‌ها و بکاپ زودتر (بخش ۵-۱، ۵-۲، ۶، ۱۰-۱).
5. **Platform به ۳ ماژول** شکست (IdentityAccess، Reference، Compliance)؛ سری شماره‌گذاری قدم جدا؛ موتور وضعیت به ابتدای فاز ۱؛ برش عمودی زودهنگام بعد از B4 (بخش ۳-۲، ۱۰، ۱۱).
6. **ابزار:** DbUp، oasdiff، اسکریپت snapshot، Excel سمت سرور، ارزیابی daypicker، چاپ HTML، آینه و مخزن آفلاین، Collation/tempdb، نرمال‌سازی ارقام (بخش ۴ تا ۸).
7. **قواعد Cursor:** ۲ قاعدهٔ alwaysApply و بقیه با glob (بخش ۷).
8. **یکدستی:** پیشوند `ShahyarPharma.*` (بدون `SP.*`)، MVP برای هر ۵ محصول، `SP.Gmp` حذف، MasterData در فاز ۱، رکورد حداقلی انحراف، معنای MVP، سند URS↔FS (بخش ۹).
9. **برآورد:** فاز ۰ حدود ۴ تا ۶ هفته، MVP حدود ۴ تا ۶ ماه (بخش ۱۰).
10. **چفت‌وبست معماری (D-62 تا D-64):** گراف ارجاع، ممنوعات build، تحلیلگر SP1xxx، جدول «چه چیزی کجا»، برش مرجع، lint فرانت، چک‌لیست بازبینی ارشد و شیوهٔ کار PM/بازبین بیرونی (بخش ۳-۵).
11. **پیوست تحویل:** این سند همراه `START-HERE-FA.md` است که ترتیب خواندن و وضعیت فعلی را می‌گوید (برای هر ایجنتی که کار را ادامه می‌دهد).

**دامنهٔ این سند:** این سند فقط بررسی و برنامه است و کد ندارد. سه چیز را مشخص می‌کند: (۱) MVP، (۲) فازهای بعد از MVP و (۳) معماری تمیز بک‌اند، فرانت و زیرساخت.


## زمینه برای خوانندهٔ بیرونی (این سند بدون فایل دیگری قابل فهم است)

- **شهیار فارما چیست:** نرم‌افزار برنامه‌ریزی و اجرای تولید برای یک کارخانهٔ داروسازی سافت‌ژل در ایران، تحت **GMP**. این یک ERP داخلی است و SEO ندارد. مالک و توسعه‌دهنده یک نفر است: product owner. کد را با کمک ایجنت Cursor می‌نویسد و یک دستیار هوش مصنوعی نقش PM و طراح را دارد.
- **جریان اصلی** (فلوچارت v4، ۹۹ مرحلهٔ شماره‌دار): پیش‌بینی فروش ← MPS (برنامهٔ اصلی تولید) ← MRP (نیاز مواد) ← خرید ← رسید و قرنطینه ← QC و آزادسازی Lot ← انبار با FEFO و صدور و توزین ← تولید و بسته‌بندی ← آزادسازی QA ← انبار محصول و خروج ← ردیابی.
- **محدودیت‌های فنی ثابت:** بک‌اند C#/.NET 10، فرانت React 19 + Vite + TypeScript (اپ تک‌صفحه‌ای، Next.js نه)، SQL Server (product owner با T-SQL و SSMS کار می‌کند)، استقرار روی **IIS در Windows Server** به صورت On-Premise. توسعه روی ویندوز انجام می‌شود و product owner با لینوکس کار نمی‌کند. رابط فارسی و RTL است، تاریخ جلالی دارد و آمادهٔ انگلیسی است.
- **نیازهای GMP:** Audit Trail با مقدار قبل و بعد، زمان سرور و دلیل؛ امضای الکترونیک (21 CFR Part 11)؛ دسترسی مجوزمحور؛ عدم حذف فیزیکی رکوردها؛ محرمانگی فرمول (BOM)؛ **«هیچ چیز هاردکد نیست»** (همهٔ لیست‌ها، وضعیت‌ها و واحدها قابل‌تعریف‌اند)؛ **منشأ داده** (برای هر عدد مشخص است که تعریف پایه است، ورود دستی با کدام نقش و منو، محاسبهٔ سیستم با کدام فرمول، یا یکپارچگی).
- **تصمیم‌های product owner (D-38 تا D-64، 2026-12-02):**
  - D-38: Modular Monolith روی .NET 10 و SQL Server؛ هر ماژول یک پروژهٔ داخلی و یک پروژهٔ Contracts دارد (به‌روز D-66: ۴ پروژه؛ **جایگزین با D-77: Onion، ۶ پروژه، ناحیه = پوشه**)؛ schema جدا برای هر ماژول.
  - D-39: shadcn/ui + Tailwind 4 (RTL) + AG Grid Community + TanStack Router.
  - D-40: **بک‌اند و فرانت دو ریپو، دو Solution و دو استقرار کاملاً جدا** هستند. فقط از راه HTTP API به هم وصل‌اند و کد یا پوشهٔ مشترک ندارند. تایپ‌های فرانت با Orval از OpenAPI بک‌اند تولید می‌شوند.
  - D-41: امضای الکترونیک با **وارد کردن دوبارهٔ رمز + PIN جداگانه**.
  - D-42: حسابداری به فاز ۲ می‌رود.
  - D-43: MVP هر ۵ محصول واقعی را پوشش می‌دهد.
  - D-44: ارائه اول روی سرور شهیارکو و بعد روی سرور کارخانه.
  - D-45: **تا فاز ۳ هیچ تست خودکاری نوشته یا اجرا نمی‌شود.** معماری باید test-friendly بماند.
  - D-46 تا D-49: نام ریپوها `ShahyarPharma.Backend` و `ShahyarPharma.Frontend` (خصوصی، زیر حساب GitHub خود product owner) و پیشوند یکسان `ShahyarPharma.*` برای همهٔ پروژه‌ها؛ فاز ۰ را همین‌جا کد می‌زنیم و هر قدم به `main` می‌رود؛ مقصد استقرار یک VPS ویندوز با SQL Server 2022 و **یک زیردامنه که `/api` هم زیر همان است**؛ روی box لینوکسی ما SQL فقط در زمان بررسی در کانتینر جدا بالا می‌آید.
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
  - **D-60 (به‌روز D-74):** برآورد فاز ۰ حدود **۶ تا ۸ هفته** و MVP حدود ۴ تا ۶ ماه.
  - **D-61:** تأیید دوبارهٔ D-45: **تا فاز ۳ هیچ تست خودکاری** (از جمله NetArchTest و تست موتورها) نیست. CI فقط build و lint و typecheck و `oasdiff` و بررسی snapshot است که تست حساب نمی‌شوند.
  - **D-62 (چفت‌وبست معماری):** قواعد معماری باید **ساختاری** اجرا شوند، نه فقط با مستند، و بدون تست: گراف ارجاع پروژه‌ها (Host کنترلر دارد ولی `DbContext` و Domain را نمی‌بیند)، BannedApiAnalyzers، تحلیلگر کوچک Roslyn، `Directory.Build.targets`، lint سخت فرانت، برش مرجع به‌عنوان الگوی کپی‌کردنی و چک‌لیست بازبینی ارشد هر قدم. جزئیات: بخش ۳-۵ و سند `ARCHITECTURE-GUARDRAILS-FA.md`. (ساختار نهایی D-66: هر ماژول ۴ پروژه.)
  - **D-63 (شیوهٔ کار):** تا پایان MVP دستیار PM همهٔ کد را می‌نویسد و بعد از هر قدم بستهٔ بازبینی خودکفا برای code review ایجنت بیرونی آماده می‌کند؛ بعد از MVP PM پرامپت دقیق هر قدم را می‌نویسد، ایجنت‌های کدنویس اجرا می‌کنند و PM بازبینی می‌کند.
  - **D-64 (تعریف انجام‌شده):** هیچ قدمی بدون گذر از چک‌لیست بازبینی ارشد و ثبت در `docs/PLAN.md` «انجام‌شده» نیست؛ هر قدم یک commit و یک `docs/review/STEP-XX.md` دارد.
  - پیش‌فرض‌های دیگر: کلید `bigint`، Collation `Persian_100_CI_AI`، Audit با EF Interceptor که در جدول append-only از نوع Ledger می‌نویسد (+ Temporal Table برای ردیف‌های حیاتی)، حساب‌های محلی (اتصال AD بعداً)، توزین ساده در MVP.
- **الگوی کد:** اسکلت از پروژهٔ دیگر product owner با نام «Mezon» گرفته شده است: .NET 10، `Directory.Packages.props`، `TreatWarningsAsErrors`، Dispatcher دست‌ساز بدون MediatR، نوشتن با EF Core و خواندن با Dapper، کوکی احراز هویت HttpOnly (بدون JWT، D-50). از پروژهٔ «Planote» هم دسترسی مجوزمحور داینامیک و Audit برداشته شده است.

> **شناسه‌ها برای بازبین:** `D-xx` تصمیم ثبت‌شدهٔ product owner است، `Q-xx` پرسش باز با کارفرما، `[FC] #n` شمارهٔ مرحله در فلوچارت ۹۹ مرحله‌ای، و `URS` گزارش شناخت نیازمندی‌ها. «دمو» نمونهٔ اولیهٔ استاتیک React است که با localStorage کار می‌کند و هر صفحهٔ فرایند را نمایشی نشان می‌دهد. یکی از اجزای دمو «رجیستری منشأ داده» است: فهرستی که برای هر ستون و هر عدد نوع منشأ، نقش واردکننده، منو و فرمولش را می‌گوید. نام فایل‌هایی که در متن آمده‌اند (مثل `PHASE0-PLAN-FA.md`) فقط برای تیم داخلی است و برای فهم این سند لازم نیست.

---

## ۰. خلاصهٔ یک‌صفحه‌ای

| موضوع | پیشنهاد |
|---|---|
| الگوی پایه | **Mezon (پرین جامه)** برای زیرساخت و قراردادها. از Planote این‌ها برداشته می‌شود: کنترل دسترسی داینامیک، Audit، نرمال‌سازی ی/ک، سیاست تاریخ و فایل قواعد دامنه‌ای. قواعد گردش کار ایجنت از Pethamoon می‌آید و ایدهٔ «پروژهٔ موتور محاسبهٔ خالص» از Nesting. |
| سبک بک‌اند | **Modular Monolith** روی .NET 10 (LTS). داخل هر ماژول برش‌های عمودی (Vertical Slice) و لایه‌ها به شکل پوشه هستند. یک API و یک دیتابیس SQL Server داریم و هر ماژول schema خودش را دارد. |
| داده | نوشتن با EF Core 10 و خواندن با Dapper روی یک دیتابیس SQL Server 2022. **یک اتصال و یک تراکنش برای هر درخواست** برای همهٔ DbContextها و Dapper. تغییرات دیتابیس **اسکریپت SQL دست‌نویس و مرتب** است که با **DbUp** و journal اجرا می‌شود (و در SSMS هم قابل‌اجراست). |
| Mediator | MediatR نه (تجاری شده). همان **Dispatcher دست‌ساز Mezon** را با Decoratorهایش نگه می‌داریم. جایگزین آماده: `Mediator` (martinothamar، MIT). |
| فرانت | React 19 + Vite + TypeScript به صورت **SPA خالص** (بدون SSR)، همراه با TanStack Router، TanStack Query، React Hook Form + Zod، shadcn/ui + Tailwind v4 (RTL)، AG Grid Community برای جدول‌های سنگین، و کلاینت تایپ‌دار تولیدشده از OpenAPI با Orval. |
| GMP | Audit Trail با مقدار قبل و بعد (Interceptor ← جدول **append-only Ledger**) + Temporal Table روی ردیف‌های حیاتی، امضای الکترونیک Part 11 (رمز + PIN + معنی + هش canonical از نسخهٔ تغییرناپذیر)، دسترسی مجوزمحور، Lookupهای قابل‌تعریف، موتور وضعیت (از ابتدای فاز ۱)، رجیستری منشأ داده و گاوصندوق فرمول. |
| استقرار | IIS روی Windows Server: **یک سایت**، فرانت استاتیک در ریشه، `/api` یک **IIS Application جدا با App Pool خودش** (بدون ARR). استقرار دودی زودهنگام بعد از B2؛ **تأیید نهایی فقط روی ویندوز**. Docker لازم نیست. |
| تست | **تا فاز ۳ هیچ تست خودکاری نیست** (D-45 و D-61؛ حتی NetArchTest). CI فقط build، lint، typecheck، `oasdiff` و بررسی snapshot. معماری test-friendly می‌ماند. |
| MVP | **پایلوت با دادهٔ واقعی** (نه جایگزین eBMR کاغذی و نه اعتبارسنجی‌شده): برش کامل از **پیش‌بینی فروش ← MPS ← MRP ← خرید ← رسید و QC ← انبار/FEFO و صدور ← تولید و بسته‌بندی ← آزادسازی QA (+ انحراف حداقلی) ← انبار محصول و خروج ← ردیابی**، برای **هر ۵ محصول واقعی**، روی پلتفرم کامل. |

---

## ۱. منابعی که واقعاً خوانده شد

| منبع | دسترسی | چه چیزی خوانده شد |
|---|---|---|
| کامپیوتر ویندوزی product owner (`DESKTOP-QKUAFUE`) با `C:\Projects` | ✅ فقط خواندنی | فهرست پروژه‌ها: Cavani، Hediato، Mezon، Nesting، Pethamoon، Planote، ShahyarWeb. فایل‌های قواعد: `.cursor/rules/*.mdc`، `AGENTS.md`، `Directory.Build.props`، `Directory.Packages.props`، `.slnx`، `.editorconfig`، `package.json`. اسناد Mezon: `architecture.md`، `coding-standards.md`، `adding-new-feature.md`. `PLAN.md` در Pethamoon. ساختار پوشه‌های src. |
| کپی سورس Planote روی box (`/workspace/src`، snapshot ۲۰۲۶-۱۱-۲۶) | ✅ | ساختار Planote.Service و Planote_Front، پکیج‌ها، `ARCHITECTURE_GUARDRAILS.md`، `API_CONTRACT_POLICY.md`، `DATE_TIME_POLICY.md`، `access-control-migration.md`، `FRONTEND_APP_STRUCTURE_MVP.md`، کلاینت API و شمارش فایل و خط |
| GitHub (connector) | ⚠️ | فقط یک ریپوی قدیمی خصوصی دیده شد (`farysoly/Pelanot_Back`، آخرین push سال 2023). پروژه‌های فعلی روی GitHub در دسترس نبودند. |
| Cursor Origin | ❌ | هیچ namespace یا ریپویی نداشت |
| ماشین `f5065…` | — | این ماشین گوشی Android است، نه ویندوز. از آن استفاده نشد. |
| اسناد پروژه | ✅ | `MASTER-SPEC-FA.md`، `spec/02`، `spec/08-modules`، `spec/10-decisions-log`، `spec/11`، سرصفحهٔ `A5`، منوها، Lookupها و نقش‌های دموی v2 |
| وب (2026) | ✅ | لایسنس MediatR و AutoMapper، Mapperly، Mediator، Wolverine، الگوهای Modular Monolith در .NET 10، RTL در MUI/Mantine/shadcn، تقویم جلالی (MUI X، DayPicker Persian)، لایسنس MUI X و AG Grid، Orval و hey-api، TanStack Router و React Router 8، Audit (Interceptor و Temporal)، Hangfire/Quartz/TickerQ |

> Hediato فقط در حد ساختار و فهرست پکیج‌ها دیده شد. ShahyarWeb یک سایت Vite استاتیک است و ربطی به این پروژه ندارد. Cavani فقط یک PDF دارد.

---

## ۲. یافته‌ها از پروژه‌های product owner

### ۲-۱ جدول مقایسه

| معیار | **Mezon** (پرین جامه) | **Planote** | **Pethamoon** | **Nesting** (شهیار) | **Hediato** |
|---|---|---|---|---|---|
| .NET | 10، `.slnx` | 10 | 10، `.slnx` | 10، `.slnx` | **8** |
| مدیریت متمرکز پکیج (CPM) | ✅ `Directory.Packages.props` | ❌ نسخه‌ها داخل هر csproj | ❌ | ❌ | ❌ |
| `TreatWarningsAsErrors`، Nullable و Analyzer | ✅ کامل | ❌ (Directory.Build.props ندارد) | ❌ | ✅ بخشی | ❌ |
| فریم‌ورک | بدون فریم‌ورک (SharedKernel دست‌ساز) | **Zamin** (چند پکیج beta و RabbitMQ و Outbox) | Zamin-style | — | Zamin 8 beta |
| Mediator | Dispatcher دست‌ساز + ۳ Decorator | Zamin | Zamin-style | — | Zamin |
| Mapper | Mapster | **AutoMapper** (حالا تجاری و با CVE روی نسخهٔ رایگان) | — | — | AutoMapper |
| خواندن و نوشتن | EF برای نوشتن و Dapper برای خواندن | دو DbContext EF (Command و Query) + Dapper | EF | EF | EF + Dapper |
| احراز هویت | Cookie Authentication ساده (`HttpOnly`، `Secure`، `SameSite=Strict`) با sliding ۲۰ دقیقه و ابطال سمت سرور؛ CSRF با antiforgery و Origin؛ بدون JWT و CORS. |
| مجوزها | ساده | ✅ **مجوزمحور داینامیک** (`Users.Manage` و منو از مجوز) | — | — | Zamin |
| Audit | فقط CreatedAt/ModifiedAt | Interceptor Audit + ی/ک فارسی | — | — | — |
| فرانت | React Router 8 با **SSR** + TanStack Query + RHF + Zod + shadcn + Tailwind 4 + husky/commitlint | Vite + React 19 + React Router 7، **بدون** Query، فرم یا UI kit | React Router 8 با SSR + Query | Vite SPA | **Next.js** + axios |
| قواعد ایجنت | `AGENTS.md` (بک و فرانت)، `api-governance`، `ddd-layering` | `ddd-layering`، قواعد گردش کار تولید (globs)، `tests-must-pass` | ✅ **`workflow.mdc` (R1–R8)**، `api-reuse`، `frontend-structure` | — | `CLAUDE.md` قالب |
| اسناد | architecture، coding-standards، adding-new-feature، api-catalog، deployment-iis | Guardrails، API policy، Date policy، دسترسی | PLAN فازبندی‌شده، security، deploy-iis، api-catalog | STRUCTURE | README |

### ۲-۲ Planote (بیشترین دامنه و بیشترین بدهی فنی)

**این‌ها را نگه می‌داریم:**
- سند `ARCHITECTURE_GUARDRAILS` (تعریف مسئولیت هر لایه)، `DATE_TIME_POLICY` (API به صورت ISO میلادی و UTC، تبدیل جلالی در فرانت) و `API_CONTRACT_POLICY` (صفحه‌بندی `{page,pageSize,total,items}` و ProblemDetails)
- **کنترل دسترسی مجوزمحور داینامیک.** مجوز در کد تعریف می‌شود و نقش و مجوز در دیتابیس. نمایش منو از روی مجوز است و نقش هاردکد ندارد.
- Interceptor برای Audit و برای یکسان‌سازی ی/ک فارسی
- فایل قواعد دامنه‌ای با `globs` (مثل `production-part-workflow.mdc`) که فقط روی فایل‌های همان بخش فعال می‌شود
- `BannedApiAnalyzers` و ایدهٔ Architecture Test با «ratchet» (برای فاز تست)

**ایرادها (در شهیار فارما تکرار نشود):**
1. **فایل‌های غول‌پیکر:** `ProductionOrderQueryRepository.cs` با ۱۸۳۸ خط، `paths.ts` با ۱۵۲۴، `RepPaymentsPage.tsx` با ۱۴۲۷، `routes/index.tsx` با ۱۲۰۶ و `HostingExtensions.cs` با ۷۲۴ خط.
2. **لایه‌بندی سراسری به جای ماژولی:** یک فیچر در ۵ پروژه پخش است. پروژهٔ Contracts به تنهایی ۸۸۸ فایل دارد و ApplicationService حدود ۴۹ هزار خط. برای سیستمی که قرار است خیلی بزرگ شود، مرز ماژول‌ها وجود ندارد.
3. **وابستگی به Zamin:** چند پکیج beta در پروژهٔ .NET 10 (مثلاً `OpenTelemetryRegistration 8.0.0-beta.2` و `PollingPublisher 9.0.0-beta.1`). RabbitMQ و Outbox و PollingPublisher برای یک اپ تک‌پردازه‌ای پیچیدگی بی‌دلیل‌اند. AutoMapper هم هست. Newtonsoft و System.Text.Json با هم استفاده شده‌اند. Swashbuckle به جای OpenAPI داخلی .NET استفاده شده و پروژهٔ وصله‌ای `HumanizerCoreShim` هم وجود دارد.
4. مدیریت متمرکز پکیج، `TreatWarningsAsErrors` و `.editorconfig` سراسری ندارد.
5. enumها در API عددی‌اند و endpoint متادیتا ندارند. نام‌گذاری مسیرها ناهماهنگ است (`Create`، `GetById` و kebab).
6. **فرانت:** کتابخانهٔ server-state ندارد (fetch و state دستی). توکن در localStorage است. تایپ‌های API دستی‌اند و ممکن است با بک‌اند ناهمخوان شوند. ساختار `pages/` و `features/` و `widgets/` قاطی است. UI kit و کتابخانهٔ فرم ندارد. ESLint مرز فیچرها را اجبار نمی‌کند.
7. **زباله در ریپو:** `tsc-errors.txt`، `build-output.txt`، `.rar`، `temp_build_output`، `ConsoleApp1`، `temp_snap_*.json` و `Program.cs` در ریشه.
8. قاعدهٔ `tests-must-pass` با سیاست جدید «در MVP تست نداریم» تعارض دارد و نباید کپی شود.

### ۲-۳ Mezon (تمیزترین پایه و پیشنهاد الگو)

**این‌ها را نگه می‌داریم:** `.slnx`، `Directory.Build.props` (net10، Nullable، `TreatWarningsAsErrors`، `AnalysisLevel latest`، `EnforceCodeStyleInBuild`، CPM، Deterministic)، `.editorconfig` با قواعد نام‌گذاری، `global.json` (SDK 10.0.400 با `latestFeature`) و جهت وابستگی فقط به سمت مرکز. از SharedKernel این‌ها: `Entity`، `AggregateRoot`، `ValueObject`، `Guard`، `Result`، `BusinessException` و **Dispatcher دست‌ساز** با Decoratorهای Validation، Logging و Performance. هر لایه یک Bootstrapper دارد و `Program.cs` منطق ندارد. همچنین: ProblemDetails از طریق ExceptionHandler، کوکی HttpOnly + Refresh چرخشی، Rate limiting، Scalar، HealthCheck، Serilog، **قاعدهٔ API تکراری ممنوع + `api-catalog.md`**، و ESLint برای مرز فیچرها در فرانت. سند `AGENTS.md` فارسی و جدول «جای هر چیز» هم الگوی خوبی است.

**ایرادها و چیزهایی که برای شهیار فارما باید عوض شود:**
1. یک فروشگاه است و برای SEO از **SSR** (Express + HttpPlatformHandler) استفاده می‌کند. برای اپ داخلی لازم نیست و فقط پیچیدگی استقرار روی IIS را بالا می‌برد. نتیجه: SPA خالص.
2. هنوز **لایه‌بندی سراسری** است و ماژول ندارد. در ApplicationServices هم پوشهٔ `Features/` هست و هم پوشه‌های مستقیم فیچر (`Catalog/`، `Orders/`)، یعنی ناهماهنگ است.
3. Domain Event را کاملاً ممنوع کرده است. برای ERP چندماژولی حداقل رویداد درون‌پردازه‌ای لازم است (مثلاً «Lot آزاد شد» برای انبار).
4. Audit فقط CreatedAt/ModifiedAt دارد که برای GMP کافی نیست.

### ۲-۴ Pethamoon

مهم‌ترین چیزی که از اینجا برمی‌داریم **`workflow.mdc` (R1–R8)** است:
- بدون اجازه پکیج، پروژه، تغییر قرارداد API، git یا اعمال migration نداریم.
- قانون ایمنی دیتابیس (بکاپ تازه + تأیید صریح).
- هر بار یک فاز و گزارش در پایان.
- تعریف «انجام‌شده» (Definition of Done) شامل build، lint و چک‌لیست دستی است.

`PLAN.md` با وضعیت ✅/🟡/⏳/💤 و معیار پذیرش برای هر فاز هم الگوی خوبی برای فایل پیشرفت است.

**ایرادها:** میراث `UseCases.cs` و `Ports.cs` (فایل‌های تجمیعی بزرگ)، باقی‌ماندهٔ Next.js و SSR غیرضروری.

### ۲-۵ Nesting و Hediato

- **Nesting:** یک پروژهٔ «موتور» مستقل دارد (`Shahyar.Nesting.Engine`) که محاسبهٔ خالص و بدون دیتابیس است. همین الگو برای **موتورهای MPS، MRP، FEFO و Yield** عالی است: قطعی‌اند و بعداً راحت تست می‌شوند.
- **Hediato:** .NET 8، Zamin beta، AutoMapper و Next.js روی IIS با `node.exe`. نسل قدیمی‌تر است و **الگو نیست**.

### ۲-۶ نتیجه: کدام پروژه الگو باشد؟

**Mezon به عنوان اسکلت و قراردادها.** این‌ها هم روی آن اضافه می‌شود:
- از Planote: مجوزمحوری، Audit و ی/ک، سیاست تاریخ و قواعد دامنه‌ای globs
- از Pethamoon: workflow R1–R8 و PLAN
- از Nesting: پروژهٔ Engine

یک تغییر ساختاری بزرگ هم داریم: **تقسیم بر اساس ماژول (Bounded Context) به جای لایهٔ سراسری.**

---

## ۳. معماری بک‌اند پیشنهادی

### ۳-۱ چرا Modular Monolith

| گزینه | مزیت | عیب برای شهیار فارما | نتیجه |
|---|---|---|---|
| Clean/Onion با لایهٔ سراسری (Planote و Mezon) | آشنا | با ۱۸+ ماژول، هر فیچر در ۵ پروژه پخش می‌شود. مرز ماژول نیست و تعریف D-26 («ماژول ورودی و خروجی مختص خود دارد») رعایت نمی‌شود. | رد |
| Vertical Slice خالص (یک پروژه) | ساده | با این حجم بی‌نظم می‌شود و مرزها با کامپایلر اجبار نمی‌شوند. | رد |
| Microservices | استقلال استقرار | برای On-Premise و IIS، یک توسعه‌دهنده و تراکنش‌های GMP به‌شدت پرهزینه است. | رد (شاید سال‌ها بعد برای یک ماژول خاص) |
| **Modular Monolith + Vertical Slice داخل ماژول** | یک استقرار و یک دیتابیس، مرز ماژول با پروژه و `internal`، امکان جدا کردن ماژول در آینده | انضباط می‌خواهد (قواعد Cursor + بعداً Architecture Test) | **پیشنهاد** |

### ۳-۲ ساختار Solution

```
ShahyarPharma.Backend/   ← ریپوی جدای بک‌اند (D-40). AGENTS.md، .cursor/rules و docs/ مخصوص خودش را دارد. ریپوی فرانت `ShahyarPharma.Frontend` کاملاً جداست.
├─ ShahyarPharma.slnx · global.json · Directory.Build.props/targets · Directory.Packages.props · .editorconfig
├─ build/  scripts/  .githooks/        ← چفت‌وبست (ReferenceMap، BannedSymbols، Areas، Anchors، SuppressionAllowList، manifest)
├─ contracts/openapi.v1.json          ← خروجی OpenAPI که commit می‌شود (ورودی oasdiff و فرانت)
├─ db/                                ← اسکریپت‌های SQL مرتب، هر ناحیه یک پوشه (db/identity-access/0001_…sql)
├─ src/                               ← Onion (D-77): ناحیه‌ها پوشه/namespace داخل هر پروژه‌اند
│  ├─ 1.Core/
│  │  ├─ ShahyarPharma.Core.Domain               ← Common/ (`Entity<TId>`، `AggregateRoot<TId>`، `BaseValueObject<T>`، `IDomainEvent`، `ICommandRepository<,>`، `DomainStateException`، `Guard`؛ نام‌های سبک Zamin، D-92) + <Area>/ (Aggregate، VO، اینترفیس Repository، Domain Service، Engine)؛ بدون هیچ ارجاع و I/O
│  │  ├─ ShahyarPharma.Core.Contracts            ← Common/ (`ICommand`، `IQuery<T>`، `IQueryRepository`، `CommandResult`/`QueryResult`، `ApplicationServiceError`/`ErrorType`؛ صفحه‌بندی در B2) + <Area>/{Commands, Queries, Integration}؛ فقط داده و پورت؛ بدون ارجاع
│  │  └─ ShahyarPharma.Core.ApplicationService   ← Common/ (`ICommandDispatcher`/`IQueryDispatcher`، `CommandHandler`/`QueryHandler`، Decoratorها، FluentValidation، `IClock`، `IIdGenerator`؛ `ICurrentUser` بعداً) + <Area>/<Feature>/ (Handler، Validator)
│  ├─ 2.Infra/Data/
│  │  ├─ ShahyarPharma.Infra.Data.Sql.Commands   ← Common/ (تنها DbContext، UnitOfWork، Interceptorهای Audit و ی/ک، تراکنش درخواست) + <Area>/ (Repository، Configs، Provenance)
│  │  └─ ShahyarPharma.Infra.Data.Sql.Queries    ← Common/ (Dapper connection factory) + <Area>/ (Query Repositoryها، فقط خواندن)
│  └─ 3.Endpoints/
│     └─ ShahyarPharma.Endpoints.API             ← Composition Root (Program.cs)، Common/ + <Area>/، کوکی نشست، antiforgery، ProblemDetails، `[RequirePermission]`
└─ tools/
   ├─ ShahyarPharma.Analyzers                    ← تحلیلگر Roslyn اختصاصی SP1000–SP1011 (B0)
   └─ ShahyarPharma.DbMigrator                   ← برنامهٔ کنسول DbUp (B3)
   (پوشهٔ tests/ نداریم تا فاز ۳؛ D-45/D-61)
Areas: فاز ۰ = IdentityAccess (sec) · Reference (cfg) · Compliance (aud، sig، cmp)؛ فاز ۱ به بعد: Workflow، MasterData، Planning، Procurement، Quality، Inventory، Production، QaRelease، Deviation (حداقلی)، Reporting.
```
(`SP.Gmp` حذف شد: قراردادهای Audit و امضا و منشأ در `Core.Contracts/Compliance/Integration` هستند؛ موتور وضعیت در فاز ۱ ناحیهٔ `Workflow` می‌شود؛ `[RequirePermission]` در `Endpoints.API` است.)

**قواعد مرزی (نسخهٔ یکدست‌شده پس از بازبینی ۱):**
- **ساختار Onion (D-77):** ۶ پروژهٔ ثابت؛ گراف ارجاع: Domain ← هیچ؛ Contracts ← هیچ؛ ApplicationService ← Domain، Contracts؛ Sql.Commands ← Domain، Contracts، ApplicationService؛ Sql.Queries ← Contracts، ApplicationService؛ API ← ApplicationService، Contracts، Sql.Commands، Sql.Queries. نقشهٔ مرکزی `build/ReferenceMap.txt` (SP-REF)؛ جزئیات در بخش ۳-۵ و `docs/ARCHITECTURE-GUARDRAILS.md`.
- **ناحیهٔ A فقط Contracts.B.Integration را می‌بیند (D-78):** کد ناحیهٔ A فقط namespaceهای خودش، `Common` و `ShahyarPharma.Core.Contracts.<B>.Integration` را استفاده می‌کند (تحلیلگر SP1009؛ جای namespace با SP1010). انواع داخلی `internal` هستند.
- **Contracts «خدای همه» نمی‌شود:** برای هر ناحیه `Contracts/<Area>/{Commands, Queries}` (فقط API و ApplicationService) و `Contracts/<Area>/Integration` (اینترفیس خواندنی و رویداد که ناحیه‌های دیگر مصرف می‌کنند). Entity در Contracts نمی‌آید. افزودن به `Integration` فقط با نام‌بردن مصرف‌کننده در بستهٔ بازبینی.
- **مالکیت schema:** هر schema دقیقاً یک ماژول مالک دارد و **فقط مالک در آن می‌نویسد.** تنها استثنا: Interceptor سراسری Audit که با ADO.NET در همان تراکنش به `aud` درج می‌کند (D-52). ماژول Compliance مالک `aud` است و نوشتن را فقط از این مسیر می‌پذیرد.
- **FK بین schemaها مجاز است** (یکپارچگی ارجاعی را دیتابیس نگه می‌دارد، مثل `inv.Lots.ItemId` به `mdm.Items`). **JOIN منطقی بین ماژول‌ها در کد ممنوع است**؛ داده از راه اینترفیس خواندنی `Contracts` گرفته می‌شود. تنها `Reporting` اجازهٔ خواندن ترکیبی دارد، آن هم فقط‌خواندنی از روی viewهای schema `rpt` که خودش نگه می‌دارد.
- schemaها: `sec` (IdentityAccess)، `cfg` (Reference)، `aud` و `sig` و `cmp` (Compliance)؛ در فاز ۱ به بعد `wfl`، `mdm`، `pln`، `pur`، `qc`، `inv`، `prd`، `qa`، `dev`، `rpt`.
- **یک `DbContext`** در `Sql.Commands/Common` (D-77)؛ پیکربندی EF هر ناحیه در `Sql.Commands/<Area>/Configs` و فقط به schema همان ناحیه نگاشت می‌شود. (پیامد: تراکنش مشترک D-52 ساده‌تر می‌شود.)
- هیچ ناحیه‌ای «ابر-ناحیه» نمی‌شود. اگر ناحیه‌ای بیش از حدود ۸۰ فایل Feature پیدا کرد، شکستن آن بررسی می‌شود.

**یک ناحیه در لایه‌های Onion (مثال Planning، D-77):**
```
src/1.Core/ShahyarPharma.Core.Contracts/Planning/            Commands/Forecasts/ CalculateForecastCommand.cs · Queries/Forecasts/ ForecastGridQuery.cs, ForecastDto.cs, IForecastReadStore.cs (پورت خواندنی) · Integration/ IPlanningQueries.cs, MpsApproved.cs
src/1.Core/ShahyarPharma.Core.Domain/Planning/               Entities/ Forecast.cs (Aggregate)، MpsPlan.cs · Repositories/ IForecastRepository.cs · Engines/ · Events/   (بدون EF/HTTP/زمان سیستم)
src/1.Core/ShahyarPharma.Core.ApplicationService/Planning/   Forecasts/CalculateForecast/ (Handler، Validator) · Forecasts/GetForecastGrid/ (QueryHandler)   (همه internal)
src/2.Infra/Data/ShahyarPharma.Infra.Data.Sql.Commands/Planning/   ForecastRepository.cs، Configs/ForecastConfig.cs، Provenance/PlanningProvenance.cs   (internal)
src/2.Infra/Data/ShahyarPharma.Infra.Data.Sql.Queries/Planning/    ForecastQueryRepository.cs (Dapper، internal)
src/3.Endpoints/ShahyarPharma.Endpoints.API/Controllers/Planning/ForecastsController.cs   ← فقط Dispatcher
```
- اسکریپت‌های SQL ناحیه در `db/<ناحیه>/` ریپوست، نه داخل پروژه‌ها (بخش ۶).
- **کنترلر در Endpoints.API است** (`<Area>/`، مشتق از `BaseApiController`)، نازک، یک کنترلر برای هر Aggregate؛ فقط `ICommandDispatcher`/`IQueryDispatcher` تزریق می‌کند و `DbContext` را نمی‌بیند (بخش ۳-۵).
- **سقف اندازه:** فایل حداکثر حدود ۳۰۰ خط و Handler حداکثر حدود ۱۵۰ خط. اگر بیشتر شد، منطق به Domain یا Engine برود.

### ۳-۳ الگوهای کلیدی

| الگو | تصمیم |
|---|---|
| CQRS | فقط در سطح کد. نوشتن با EF Core + Repository. خواندن با Dapper و `I*Queries`. دیتابیس یکی است. |
| Mediator | Dispatcher دست‌ساز Mezon (بدون وابستگی). Decoratorها: Validation، Logging، Performance، **AuditContext** (کاربر، دلیل، CorrelationId) و **Transaction** (فقط Commandها). |
| **تراکنش و اتصال مشترک (D-52)** | طراحی صریح در قدم B3 (بخش پایین‌تر). |
| ارتباط بین ماژول‌ها | (۱) **همگام:** فراخوانی از روی `*.Contracts`. (۲) **رویداد درون‌پردازه‌ای در همان تراکنش**؛ شکست Handler کل تراکنش را برمی‌گرداند. |
| خطا | `Result<T>` برای شکست بیزینسی. FluentValidation به ProblemDetails با `code` پایدار تبدیل می‌شود. ترجمهٔ فارسی در فرانت انجام می‌شود. |
| شناسه | `bigint` identity برای کلید داخلی + **شمارهٔ سند از سری شماره‌گذاری قابل‌تعریف** (قدم جدا، بدون شکاف). |
| همزمانی و تکرار | `rowversion` روی هر Aggregate با `If-Match`؛ `Idempotency-Key` برای POSTهای دارای اثر جانبی (C0 بخش ۱۰). |
| زمان | `TimeProvider`، UTC در سرور؛ «زمان سرور» برای امضا و Audit. رویهٔ همگام‌سازی ساعت سرور (NTP) بخشی از نقشه‌راه است (بخش ۱۰). |
| اعداد | `decimal` در همه‌جا. مقدار `decimal(18,6)`، مبلغ `decimal(19,4)`. float ممنوع. در JSON رشته است (C0). |
| حذف | رکورد GMP **هرگز Hard Delete نمی‌شود**؛ ابطال یا غیرفعال‌سازی همیشه با دلیل و Audit. |
| Mapping | دستی یا **Mapperly**. AutoMapper ممنوع. |
| موتورهای محاسبه | `ShahyarPharma.Planning.Engine` و بعداً `Inventory.Engine` (FEFO): توابع خالص با ورودی و خروجی record. هر اجرا با ورودی‌ها و نسخهٔ پارامترها ذخیره می‌شود (`MpsRun`، `MrpRun`). |
| متن و ارقام | سرور در ورودی همهٔ رشته‌ها یکسان‌سازی ی/ک و **تبدیل ارقام فارسی و عربی به لاتین** (و برای PIN) را انجام می‌دهد؛ نمایش فارسی فقط در فرانت. |
| نسخه‌دار بودن | موجودیت‌های دارای تأیید و امضا (BOM، طرح MPS، دستور تولید) **نسخهٔ تغییرناپذیر** دارند: ویرایش نسخهٔ تأییدشده ممنوع است و نسخهٔ جدید می‌سازد (بخش ۵-۲). |

**طراحی تراکنش مشترک (قدم B3، D-52):**
1. سرویس `RequestDbSession` (scoped) برای هر درخواست **یک `SqlConnection`** باز می‌کند و برای Commandها **یک تراکنش** (`READ COMMITTED` روی دیتابیس با `READ_COMMITTED_SNAPSHOT ON`). Queryها همان اتصال را بدون تراکنش می‌گیرند.
2. هر `DbContext` ماژول با همان اتصال ساخته می‌شود و با `Database.UseTransaction(tx)` در همان تراکنش قرار می‌گیرد؛ Dapper هم همان اتصال و تراکنش را می‌گیرد. `SaveChanges` هرگز تراکنش را commit نمی‌کند.
3. **Commit فقط** در Decorator `Transaction` بعد از موفقیت Handler و انتشار رویدادهای درون‌پردازه‌ای انجام می‌شود. هر خطا یا `Result` شکست‌خورده = Rollback کامل (Audit و امضا و تغییر وضعیت یا همه یا هیچ).
4. `EnableRetryOnFailure` (Execution Strategy) خاموش است، چون با تراکنش دستی سازگار نیست.
5. Interceptor Audit با همان اتصال و تراکنش به `aud` درج می‌کند؛ امضا هم به همین شکل (از راه سرویس Compliance).
6. تضاد همزمانی (`rowversion`) به 412 و قفل‌های صریح (`UPDLOCK, HOLDLOCK` برای سری شماره و تخصیص FEFO) درون همین تراکنش اعمال می‌شوند.

**API‌های ممنوع (BannedApiAnalyzers، `build/banned/BannedSymbols.<نقش>.txt`):**
- `ExecuteUpdate*` و `ExecuteDelete*` (دور زدن Interceptor و Audit)
- `Database.ExecuteSql*`، `SqlQuery*`، `FromSqlRaw/FromSql*`، `SqlCommand`، `SqlBulkCopy`، `ExecuteNonQuery`، `TransactionScope`
- متدهای نوشتنی Dapper (`Execute`، `ExecuteAsync` و …) روی هر جدولی که موجودیت GMP است. Dapper فقط برای **خواندن** است.
- `new SqlConnection(...)` خارج از `Sql.Commands/Common`، `Sql.Queries/Common` و `DbMigrator`
- `DateTime.Now/UtcNow` (فقط `TimeProvider`)، `float/double` (D-81، SP1011)، `Thread.Sleep`، `Guid.NewGuid` (D-80: `IIdGenerator`)
- استثنا فقط در `build/SuppressionAllowList.txt` (`Sql.Commands/Common/**`، `DbMigrator`، `Program.cs`)؛ هر `#pragma`/`SuppressMessage` دیگر خطای SP1008 است (D-82).

### ۳-۵ چفت‌وبست معماری (D-62 تا D-64) — خلاصهٔ اجرایی
**درد:** ایجنت‌ها قبلاً `DbContext` را در کنترلر تزریق کردند، منطق اشتباه در Aggregate گذاشتند و قواعد CQRS/DDD را شکستند. **نتیجه:** قانون باید ساخته شود، نه فقط نوشته شود، و بدون تست (D-45/D-61).
1. **گراف ارجاع Onion (D-77):** API فقط ApplicationService، Contracts، Sql.Commands و Sql.Queries را مستقیم ارجاع می‌دهد و چون فقط ارجاع مستقیم کامپایل می‌شود Domain را نمی‌بیند؛ `DbContext` فقط در `Sql.Commands/Common` و `internal` است و BannedSymbols نقش Api آن را هم ممنوع می‌کند؛ ApplicationService فقط Domain + Contracts را می‌بیند و پکیج EF/Dapper ندارد؛ Domain و Contracts هیچ ارجاعی ندارند، پس I/O در دامنه ممکن نیست. ناحیه‌ها فقط از `Contracts.<Area>.Integration` یکدیگر را می‌بینند (SP1009). هر ارجاع باید در `build/ReferenceMap.txt` باشد (SP-REF).
2. **اجبار در build:** `Directory.Build.targets` (SP-ROLE، SP-REF، SP-PROJ، SP-SETTINGS، SP-LAYOUT، SP-GUARD)، BannedApiAnalyzers (`DbContext/EF/Dapper` در API و هسته، Minimal API و `GetService` در API، `ExecuteUpdate/Delete`، SQL خام، Dapper write، `DateTime.Now`، `new HttpClient`، `float/double`، `Guid.NewGuid`، `TransactionScope` و …)، تحلیلگر `tools/ShahyarPharma.Analyzers` با قواعد SP1000 تا SP1011 (لنگرها، کنترلر فقط Dispatcher و بدون `if`، CQRS در Handler، Aggregate بدون setter/سازندهٔ عمومی، `SaveChanges` فقط در `Sql.Commands/Common`، نشت public، suppress، مرز ناحیه، float/double)، manifest چک‌سام (SP-GUARD با نرمال‌سازی CRLF)، hook pre-commit، `TreatWarningsAsErrors`. در B0 هر قاعده با **آزمایش قناری دستی** نشان داده می‌شود؛ هیچ فایل تستی نمی‌ماند.
3. **جدول «چه چیزی کجا»:** کنترلر = نگاشت مسیر و Dispatch؛ Validator = اعتبار ورودی؛ Handler = هماهنگی؛ Aggregate = ناوردایی‌های همان Aggregate بدون I/O؛ Engine = محاسبهٔ خالص؛ Repository/DbContext = فقط `Sql.Commands`؛ Read Store = فقط `Sql.Queries`؛ بین ناحیه‌ها فقط `Contracts.<Area>.Integration`. (نمونهٔ درست و ممنوع در سند چفت‌وبست.)
4. **برش مرجع:** `Reference/Units` (B8، پس از Audit و امضا؛ D-69) کامل‌ترین الگو و کپی‌کردنی است. ایجنت ساختار جدید اختراع نمی‌کند. فرانت: صفحهٔ واحدها (F8).
5. **فرانت (lint error):** `eslint-plugin-boundaries`، `no-restricted-imports/globals` (fetch، axios، localStorage)، خروجی Orval فقط از لایهٔ `api` (عنصر boundaries جدا)، کلاس‌های logical، اعداد/تاریخ فقط از `shared/lib`، `max-lines`، `tsconfig` سخت (`import/no-cycle` به F2 رفت: پکیج جدید).
6. **چک‌لیست بازبینی ارشد هر قدم** (۲۲ بند؛ D-71) توسط PM پیش از commit، با ثبت در `docs/PLAN.md`؛ قدم تا گذر از آن «انجام‌شده» نیست.
7. **شیوهٔ کار:** تا پایان MVP، PM کد می‌نویسد و بستهٔ بازبینی `docs/review/STEP-XX.md` برای ایجنت بیرونی آماده می‌کند؛ بعد از MVP، PM پرامپت دقیق می‌نویسد و خروجی ایجنت‌ها را بازبینی می‌کند.

### ۳-۴ کتابخانه‌ها (نسخهٔ دقیق در فاز ۰ از NuGet همان روز pin می‌شود)

| نیاز | انتخاب | لایسنس | چرا / نسخهٔ دیده‌شده در پروژه‌های product owner |
|---|---|---|---|
| Runtime | **.NET 10 (LTS)**، SDK 10.0.4xx | MIT | Mezon و Planote روی همین هستند. پشتیبانی تا ۲۰۲۸. |
| ORM نوشتن | **EF Core 10** (SqlServer) | MIT | Mezon 10.0.13. Temporal Table داخلی دارد. |
| خواندن | **Dapper 2.1.x** | Apache-2.0 | Mezon 2.1.66 |
| اعتبارسنجی | **FluentValidation 12** | Apache-2.0 | Mezon 12.0.0 |
| Mapping | **Riok.Mapperly 4.x** یا دستی | Apache-2.0 | جایگزین AutoMapper |
| Mediator | **دست‌ساز (Mezon)**. جایگزین: `Mediator` 3.x | — / MIT | MediatR از نسخهٔ 13 تجاری یا RPL است. |
| احراز هویت | **ASP.NET Core Cookie Authentication** + `ITicketStore` در DB (ابطال سمت سرور)؛ ASP.NET Core Identity فقط برای کاربر، هش رمز، Lockout و سیاست رمز؛ antiforgery برای CSRF | MIT | D-50. JWT و Refresh چرخشی حذف شد (پیچیدگی بی‌دلیل برای اپ هم‌مبدأ). |
| OpenAPI | `Microsoft.AspNetCore.OpenApi` + **Scalar** | MIT | به جای Swashbuckle. ورودی Orval است. |
| لاگ | **Serilog** (File + MSSqlServer sink) | Apache-2.0 | Mezon. در فاز ۲ OpenTelemetry. |
| Health / Rate limit | داخلی ASP.NET + `AspNetCore.HealthChecks.SqlServer` | MIT | Mezon |
| Cache | `HybridCache` / `IMemoryCache` (داخلی) | MIT | برای Lookupها |
| Excel | **ClosedXML** | MIT | ورود BOM و موجودی افتتاحیه، و **خروجی Excel سمت سرور** برای جدول‌ها (AG Grid Community خروجی Excel ندارد). فرمول BOM خروجی ندارد. |
| Migration | **DbUp** (+ `DbUp-SqlServer` 7.x) | MIT | D-57. اسکریپت `.sql` ترتیبی با journal. |
| قواعد معماری | `Microsoft.CodeAnalysis.BannedApiAnalyzers` | MIT | D-52. ممنوع‌سازی API‌ها در زمان build (تست نیست). |
| تغییر شکستنی API | `oasdiff` (ابزار CLI در CI) | Apache-2.0 | D-57. مقایسهٔ `contracts/openapi.v1.json` با نسخهٔ قبل. |
| لیبل و چاپ | **HTML چاپی** از فرانت (`@media print`)؛ **QRCoder** برای QR | MIT | D-57: لایسنس QuestPDF برای ایران نامشخص است ← فعلاً نه؛ فقط پس از بررسی لایسنس (Q-O). |
| Job پس‌زمینه | **Hangfire** با SQL Server storage (فاز ۲) | LGPL-3 (هسته) | داشبورد دارد. روی IIS باید `AlwaysRunning` + preload باشد. جایگزین: Quartz.NET (Apache-2.0). |
| تست (فاز ۳ و نه پیش‌تر) | xUnit v3، Shouldly، NetArchTest/ArchUnitNET، Testcontainers یا SQL LocalDB، Playwright | MIT/Apache | **تا فاز ۳ هیچ‌کدام نصب یا استفاده نمی‌شود (D-61).** |

**رد شده:** MediatR و AutoMapper (تجاری)، Zamin (beta، سنگین، RabbitMQ بی‌دلیل)، Swashbuckle، Newtonsoft (System.Text.Json کافی است)، Wolverine (برای MVP زیادی بزرگ است، در آینده اگر Outbox لازم شد گزینه است)، TickerQ (لایسنس Community با گواهی)، و Microservices.

---

## ۴. معماری فرانت پیشنهادی

### ۴-۱ پشته

| نیاز | انتخاب | لایسنس | دلیل / جایگزین رد‌شده |
|---|---|---|---|
| پایه | **React 19 + Vite 8 + TypeScript (strict)**، SPA خالص | MIT | D-21. استقرار استاتیک روی IIS. SSR لازم نیست. |
| مسیریابی | **TanStack Router** (file-based) | MIT | پارامترهای جست‌وجو با Zod تایپ‌دار می‌شوند، که برای صفحه‌های پرفیلتر MPS، MRP و Lot حیاتی است. جایگزین آشنا: React Router 7/8 (data mode). سؤال Q-B. |
| server state | **TanStack Query 5** | MIT | Mezon. cache، invalidation و optimistic. |
| کلاینت API | **Orval** (تولید hookهای Query + schemaهای Zod از OpenAPI بک‌اند) | MIT | تایپ دستی ندارد و API و فرانت همیشه هم‌خوان‌اند. جایگزین: hey-api. |
| فرم | **React Hook Form 7 + Zod 4** | MIT | Mezon |
| UI kit | **shadcn/ui** (Radix/Base UI) + **Tailwind CSS 4** | MIT | product owner در Mezon همین را دارد. CLI از ۲۰۲۶ RTL را رسماً پشتیبانی می‌کند (تبدیل به logical class). کد مال خودمان است. |
| جدول سنگین | **AG Grid Community** (پوشیده در `<DataGrid>` مشترک) | MIT | RTL، pin ستون، resize، فیلتر و virtualization رایگان. **خروجی Excel در Community نیست** ← خروجی از سرور با ClosedXML؛ wrapper تعویض را آسان می‌کند. MUI X Data Grid برای pin ستون Pro می‌خواهد. |
| تاریخ جلالی | **date-fns-jalali** + `@daypicker/persian` (v10) در Calendar shadcn | MIT | **پیش از قفل شدن در F5 ارزیابی می‌شود** (پکیج جوان است). جایگزین: انتخابگر نازک روی `date-fns-jalali` یا MUI X با `AdapterDateFnsJalali`. |
| state محلی | **Zustand** (فقط UI مثل سایدبار و تم) | MIT | Mezon |
| i18n | **i18next + react-i18next**، پیش‌فرض fa و آمادهٔ en | MIT | D-02 |
| نمودار | Recharts (نمودارهای shadcn) | MIT | |
| گراف فرایند | `@xyflow/react` (React Flow) | MIT | نقشهٔ فرایند دمو |
| تور | driver.js | MIT | D-35 (مثل دمو) |
| کیفیت کد | ESLint 9/10 flat + `typescript-eslint` + **`eslint-plugin-boundaries`** + Prettier + husky + lint-staged + commitlint | MIT | مرزها با ابزار اجبار می‌شوند. |
| فونت | Vazirmatn (fontsource، **داخل بسته؛ بدون CDN**) | OFL | D-57 |

### ۴-۲ ساختار پوشه‌ها

```
ShahyarPharma.Frontend/src/        ← ریپوی جدای فرانت (D-40)
├─ app/           main.tsx, providers (Query, Direction RTL, Theme, i18n, Auth), router.ts, AppShell (سایدبار از مجوزها)
├─ routes/        فقط تعریف مسیر و loader (فایل‌محور TanStack) — بدون منطق
├─ modules/       ← یک پوشه برای هر ماژول کسب‌وکار (متناظر با ماژول بک‌اند، فقط از طریق API) (identity-access, reference, compliance در فاز ۰؛ سپس master-data, planning, mrp, procurement, quality, inventory, production, qa-release, deviation, reporting)
│  └─ planning/
│     ├─ api/          re-export از hookهای تولیدشده + queryKeyهای این ماژول
│     ├─ components/   ForecastGrid.tsx, MpsTable.tsx …
│     ├─ forms/        schema و فرم‌ها
│     ├─ pages/        ForecastPage.tsx, MpsPage.tsx
│     └─ index.ts      ← تنها خروجی عمومی ماژول
├─ shared/
│  ├─ api/generated/   ← خروجی Orval از فایل OpenAPI بک‌اند (URL یا فایل `openapi.json` منتشرشده)، دستی ویرایش نمی‌شود
│  ├─ ui/              primitives shadcn
│  ├─ data-grid/       <DataGrid> روی AG Grid با RTL و ارقام فارسی
│  ├─ form-fields/     JalaliDateField, LookupSelect, QuantityWithUnit, ReasonField
│  ├─ gmp/             <SignatureDialog>, <AuditHistoryDrawer>, <ProvenanceHint>, <StatusBadge>, <Can permission=…>
│  ├─ lib/             http (credentials: include + هدر CSRF؛ بدون refresh), format (ارقام فارسی، جلالی، اعداد), i18n
│  └─ hooks/
└─ styles/            توکن‌های تم (روشن/تیره)، RTL
```
**قواعد:**
- ماژول فقط از `@/modules/x` (یعنی `index.ts`) import می‌کند و از عمق فایل‌های ماژول دیگر import نمی‌کند.
- `shared` هرگز از `modules` import نمی‌کند.
- هر endpoint دقیقاً یک hook دارد (قانون API تکراری ممنوع).
- کامپوننت حداکثر حدود ۲۵۰ خط است.

---

## ۵. دغدغه‌های GMP و مشترک (Cross-cutting)

### ۵-۱ Audit Trail (21 CFR 11.10(e)، ALCOA+)

دو لایه، و لایهٔ اصلی روی **Ledger Table** است (D-53):
1. **Interceptor در SaveChanges** (در همان تراکنش مشترک) در `aud.AuditEntries` درج می‌کند: Entity، Key، Field، **OldValue**، **NewValue**، Action، UserId، نام کاربر، **زمان سرور UTC**، **Reason** (برای تغییر داده‌های GMP اجباری)، CorrelationId، ماژول و منو. این تنها جایی است که خارج از مالک schema در آن نوشته می‌شود (استثنای مستند D-52).
2. **تاریخچهٔ ردیف**: روی جدول‌های حیاتی GMP (فرمول، Lot، نتیجهٔ QC، Batch، MPS) از Temporal Table استفاده می‌شود تا حتی تغییر خارج از اپ هم تاریخچه داشته باشد.

**چرا Ledger (و نه فقط `DENY UPDATE/DELETE`):** SQL Server 2022 قطعی است و Ledger روی همهٔ ادیشن‌ها (از Express تا Enterprise) هست. جدول **append-only Ledger** (`WITH (LEDGER = ON (APPEND_ONLY = ON))`) حتی برای DBA هم UPDATE و DELETE نمی‌پذیرد، هر درج در بلاک‌چین داخلی هش می‌شود و با `sp_verify_database_ledger` می‌شود دستکاری را ثابت یا رد کرد. `DENY` را DBA می‌تواند بردارد؛ Ledger را نمی‌شود برگرداند. جایگزین (hash chain دستی روی ستون‌ها) پیچیده‌تر و کم‌اعتبارتر است و فقط اگر Ledger مشکل جدی بدهد پشتیبان است.
- **محدودیت‌های شناخته‌شده:** EF Core دستور `LEDGER = ON` را در migration تولید نمی‌کند ← جدول‌ها با اسکریپت SQL دستی (DbUp) ساخته می‌شوند و EF فقط نگاشت دارد؛ جدول Ledger را نمی‌شود به غیر-Ledger برگرداند (ساخت اولیه باید درست باشد)؛ تراکنش حداکثر ۲۰۰ جدول Ledger را تغییر می‌دهد (کافی است).
- **Digest:** ذخیرهٔ خودکار Digest فقط روی Azure است. برای ما: Job زمان‌بندی‌شده `sp_generate_database_ledger_digest` را هر روز اجرا و خروجی را **خارج از سرور دیتابیس** نگه می‌دارد (پوشهٔ دیگر یا ماشین دیگر) و ماهیانه `sp_verify_database_ledger` با آن اجرا می‌شود. بدون Digest بیرونی، Ledger فقط نیمی از ارزش را دارد.
- فرانت: `<AuditHistoryDrawer entity id>` روی هر رکورد، با «چه کسی، کی، قبل، بعد و چرا».

### ۵-۲ امضای الکترونیک (Part 11 §11.50، §11.70، §11.100، §11.200، §11.300)

**چه چیزی امضا می‌شود (D-54):** امضا به یک **نسخهٔ تغییرناپذیر** از رکورد وصل است، نه به «ردیف زندهٔ جدول».
- هر موجودیت قابل‌امضا یک `Snapshot` قانونی دارد: فهرست صریح فیلدهای کسب‌وکاری (کدها، مقدارها، نسخه) و **نه** فیلدهای فرّار (RowVersion، زمان‌های Audit).
- هش = `SHA-256` روی **سریال‌سازی استاندارد (canonical JSON، RFC 8785)** از `{entityType، entityId، versionNumber، snapshot}`. اعشار رشتهٔ نرمال‌شده، تاریخ ISO، کلیدها مرتب. همین هش در `integrity.hash` هر DTO قابل‌امضا می‌آید تا کاربر دقیقاً همان چیزی را امضا کند که دیده.
- **اگر رکورد بعد از امضا تغییر کند:** (الف) برای موجودیت‌های دارای وضعیت تأیید (BOM، MPS، دستور تولید) ویرایش نسخهٔ امضاشده **ممنوع** است و فقط می‌شود نسخهٔ جدید ساخت که امضای دوباره می‌خواهد؛ (ب) برای بقیه، امضای قبلی با دلیل `Superseded` علامت می‌خورد و در نمایش «امضا برای نسخهٔ N» دیده می‌شود، نه «امضای نسخهٔ فعلی». امضا هرگز بی‌صدا معتبر نمی‌ماند. امضای نسخه با هش دیگر 409 `signature.record_changed` می‌دهد.
- جدول `sig.ESignatures` (**append-only Ledger**): UserId، نام چاپی، SignedAtUtc (زمان سرور)، **MeaningCode** (Lookup `signatureMeanings`)، Reason، EntityType/Id/VersionNumber، **RecordHash**، AuthMethod.
- نمایش امضا روی رکورد و چاپ: نام، تاریخ و ساعت، معنی (§11.50).

**احراز امضا (D-41):** وارد کردن دوبارهٔ **رمز** + **PIN** جداگانه. PIN (§11.200 و §11.300):
- حداقل ۶ رقم (ارقام فارسی به لاتین نرمال می‌شود)، رد کردن الگوهای بدیهی (`123456`، `111111` و …).
- **هش با pepper:** `HMAC-SHA256(pepper, pin)` و سپس هش کند (PBKDF2/Argon2)؛ **pepper بیرون از دیتابیس** (فایل با ACL یا متغیر محیطی سرور، با DPAPI محافظت‌شده؛ در git نیست). نشت دیتابیس به‌تنهایی PIN را لو نمی‌دهد.
- **انقضا** (پیش‌فرض ۹۰ روز، قابل‌تنظیم) و **ریست**: PIN اولیه/ریست‌شده فقط موقت است و در اولین استفاده تغییر اجباری دارد؛ ریست توسط مدیر با Audit.
- **تلاش ناموفق:** شمارندهٔ جدا از رمز؛ بعد از N بار (پیش‌فرض ۳) قفل موقت، **اعلان فوری به خود کاربر و مدیر امنیت**، و ثبت در Audit (§11.300(d): تشخیص و گزارش فوری تلاش غیرمجاز).
- **از دست رفتن/ابطال** (§11.300(c)): غیرفعال‌سازی فوری PIN و کاربر و ابطال نشست‌ها.
- **کدام گذار وضعیت امضا لازم دارد** در موتور وضعیت (فاز ۱) قابل‌تعریف است.

### ۵-۳ هویت، نشست و دسترسی (D-50)
- حساب فردی و یکتا. حساب مشترک نداریم و کاربر حذف نمی‌شود، فقط غیرفعال.
- **نشست:** ASP.NET Core **Cookie Authentication** ساده. کوکی `HttpOnly + Secure + SameSite=Strict`. **Sliding expiration ۲۰ دقیقه** بی‌کاری (قابل‌تنظیم) و سقف مطلق عمر نشست (پیش‌فرض ۱۲ ساعت). بلیت نشست در **ITicketStore سمت سرور** (`sec.Sessions`) نگه داشته می‌شود تا **ابطال سمت سرور** ممکن باشد (خروج، تغییر رمز، قفل، غیرفعال‌سازی یا ابطال مدیر). JWT و Refresh چرخشی نداریم؛ 401 یعنی «دوباره وارد شو».
- **CSRF:** `SameSite=Strict` + توکن antiforgery در هدر برای همهٔ متدهای تغییردهنده + بررسی `Origin`/`Referer` + **بدون CORS**، چون فرانت و API هم‌مبدأ هستند.
- سیاست رمز (حداقل ۱۰ نویسه)، Lockout، انقضای رمز و Audit ورود و خروج. ASP.NET Core Identity برای هش و Lockout و سیاست رمز استفاده می‌شود؛ احراز با Cookie است.
- **مجوزمحور** (الگوی Planote):
  - مجوزها در کد به صورت ثابت‌های `Module.Action` تعریف می‌شوند (مثلاً `Mps.Approve`، `Qc.ReleaseLot`، `Bom.ViewFormula`).
  - نقش‌ها و ارتباط نقش با مجوز و کاربر قابل‌تعریف است و seed اولیه از ۱۰ نقش دمو می‌آید.
  - منو از روی مجوز ساخته می‌شود. روی API با `[RequirePermission]` و در فرانت با `<Can>`.
- **گاوصندوق فرمول (D-03):** مقدار مواد BOM فقط با `Bom.ViewFormula` دیده می‌شود. هر مشاهده در Audit ثبت می‌شود. خروجی فایل از فرمول وجود ندارد. توزین فقط مقدار همان Batch را می‌بیند و MRP فقط نیاز تجمیعی را.
- آینده: اتصال به Active Directory یا Windows Auth (Q-K).

### ۵-۴ «هیچ چیز هاردکد نیست» (D-25) و موتور وضعیت
- **Lookup عمومی:** جدول‌های `cfg.LookupType` و `cfg.LookupItem` با فیلدهای Code پایدار، برچسب fa و en، ترتیب، فعال بودن، بازهٔ اعتبار و `IsSystem`. ۲۷ لیست دمو به همین شکل seed می‌شوند. هر Lookup **یک endpoint و یک hook** دارد.
- **دادهٔ پایهٔ رفتاری** جدول تایپ‌دار خودش را دارد: واحد و تبدیل، سری شماره‌گذاری، خط تولید، اندازهٔ مجاز Batch و پارامترهای برنامه‌ریزی.
- **موتور وضعیت (STE، ماژول `Workflow`، از ابتدای فاز ۱ با «تأیید BOM» به عنوان اولین مصرف‌کننده):** وضعیت‌ها، گذارها، نقش مجاز، الزام امضا یا دلیل همه قابل‌تعریف‌اند.
  - نکتهٔ طراحی: کد به برچسب‌ها کاری ندارد. هر وضعیت یک **«معنای سیستمی»** ثابت دارد (مثلاً `Released`، `Quarantine` و `Rejected`) که منطق FEFO و MRP به آن تکیه می‌کند.
  - برچسب، رنگ، وضعیت‌های میانی و گذارها قابل‌تعریف‌اند.
  - این تنها راه آشتی دادن «هیچ چیز هاردکد نیست» با منطق قطعی GMP است.

### ۵-۵ تاریخ، زبان، ارقام و RTL
- API: تاریخ میلادی ISO و زمان UTC. نمایش و ورود جلالی در فرانت. چاپ‌های رسمی با `PersianCalendar` یا قالب HTML.
- **ارقام:** سرور هر ورودی متنی را قبل از ذخیره **به ارقام لاتین نرمال می‌کند** (`۰-۹` و `٠-٩` ← `0-9`) و Interceptor یکسان‌سازی ی/ک (از Planote) فعال است. فرانت ارقام فارسی را فقط برای نمایش می‌سازد. جستجو و کدها هم نرمال می‌شوند.
- **Collation دیتابیس:** `Persian_100_CI_AI`. **خطر:** `tempdb` Collation سرور را دارد و جدول‌های موقت، متغیر جدولی و TVP با ستون متنی در مقایسه با ستون‌های دیتابیس خطای Collation conflict می‌دهند. قرارداد: (الف) هر ستون متنی جدول موقت یا TVP صریحاً `COLLATE DATABASE_DEFAULT` می‌گیرد؛ (ب) در B3 گزینهٔ **Partially Contained Database** که tempdb را با Collation دیتابیس می‌سازد ارزیابی می‌شود و تصمیم ثبت می‌گردد؛ (پ) Collation سرور و دیتابیس سرور کارخانه پیش از نصب باید چک شود (Q-J).
- RTL اول است و انگلیسی آماده (i18next). کلیدهای ترجمه، نه متن ثابت در کامپوننت.
- **ابزار تاریخ جلالی:** `@daypicker/persian` (نسخهٔ ۱۰.۰.۲، MIT، روی `date-fns-jalali`، اولین انتشار فروردین ۱۴۰۵ و حدود ۸ هزار دانلود هفتگی) هنوز جوان است. **پیش از قفل شدن**، در قدم F5 یک ارزیابی کوتاه (تایپ دستی، ناوبری ماه و سال، RTL، تاریخ کبیسه، تبدیل رفت‌وبرگشت) انجام می‌شود و جایگزین (یک انتخابگر نازک روی `date-fns-jalali`) آماده است.

### ۵-۶ منشأ داده (D-37 و A5) در محصول

این بخش در دو سطح مدل می‌شود.

**۱. سطح فیلد (متادیتا):**
- هر ماژول در فایل `Provenance/*.cs` برای هر فیلد ثبت می‌کند که منشأش کدام است: `BaseDefinition`، `ManualEntry` (با نقش و منو)، `SystemCalculation` (با فرمول یا نام موتور) یا `Integration` (با منبع).
- این ثبت در startup با `cmp.FieldProvenance` همگام می‌شود و از `GET /api/v1/compliance/provenance/{entity}` در دسترس است.
- فرانت با `<ProvenanceHint>` و کلید «نمایش منشأ» در سربرگ (مثل دمو) آن را نشان می‌دهد.
- **رجیستری منشأ دمو (حدود ۱۰۰ کیلوبایت جدول فیلد ← منشأ ← نقش ← منو ← فرمول) مستقیماً seed اولیه است.**

**۲. سطح ردیف:**
- فیلدهایی که چند منشأ ممکن دارند (مثل مقدار پیش‌بینی) ستون‌های `SourceKind` و `SourceRef` دارند. `SourceRef` می‌تواند شناسهٔ `MpsRun`، شناسهٔ دستهٔ Import یا کاربر باشد.
- همراه با Audit، پاسخ کامل «این عدد را چه کسی یا چه چیزی، کی و با چه فرمولی ساخته» به دست می‌آید.

**قاعدهٔ Cursor:** هیچ فیلد جدیدی بدون ثبت منشأ merge نمی‌شود.

### ۵-۷ ورود و خروج داده
- ورود Excel برای کالا، BOM، موجودی افتتاحیه و سابقهٔ فروش، با ClosedXML و پیش‌نمایش و اعتبارسنجی پیش از ثبت.
- هر ورود یک `ImportBatch` دارد که منشأ «یکپارچگی/ورود» آن رکوردهاست.

---

## ۶. قراردادهای دیتابیس (SQL Server 2022)

| موضوع | قرارداد |
|---|---|
| دیتابیس | یک دیتابیس `ShahyarPharma`. **schema برای هر ماژول**، و هر schema یک مالک (بخش ۳-۲). `READ_COMMITTED_SNAPSHOT ON`. |
| نام‌گذاری | جدول PascalCase جمع (`pln.MpsLines`)، ستون PascalCase، PK `Id bigint`، FK `<Entity>Id`، ایندکس `IX_<Table>_<Cols>`، یکتا `UX_…` |
| ستون‌های استاندارد | `CreatedAtUtc`، `CreatedBy`، `ModifiedAtUtc`، `ModifiedBy`، `RowVersion rowversion`، `IsActive` (برای دادهٔ پایه). حذف فیزیکی ممنوع است. |
| انواع | زمان: `datetime2(3)` UTC. تاریخ کسب‌وکار: `date`. مقدار: `decimal(18,6)`. مبلغ: `decimal(19,4)`. متن: `nvarchar(n)` همیشه با طول. |
| Collation | `Persian_100_CI_AI` برای دیتابیس؛ ستون‌های متنی جدول موقت و TVP با `COLLATE DATABASE_DEFAULT` (بخش ۵-۵). |
| Lookup | FK به `cfg.LookupItems` + نگهداری `Code` در DTO |
| **Migration (D-57)** | **اسکریپت‌های SQL دست‌نویس و مرتب** در `db/<ماژول>/NNNN_شرح.sql`، چون Ledger و Temporal و DENY و Collation را EF Core تولید نمی‌کند. اجرا با برنامهٔ کنسول `ShahyarPharma.DbMigrator` که از **DbUp** (MIT) استفاده می‌کند: اسکریپت‌ها به ترتیب ثابت ماژول‌ها و نام فایل اجرا و در جدول journal (`dbo.SchemaVersions`) ثبت می‌شوند. اسکریپت‌ها خوانا و **قابل اجرای دستی در SSMS** می‌مانند. روی Test/Production: بکاپ تازه ← اجرا روی کپی ← اجرای DbMigrator (R5b). EF فقط نگاشت است (`dotnet ef migrations` استفاده نمی‌شود). |
| Ledger | `aud.AuditEntries` و `sig.ESignatures` با `LEDGER = ON (APPEND_ONLY = ON)`؛ Digest روزانه بیرون از سرور (بخش ۵-۱). |
| دسترسی | لاگین اپ کمترین دسترسی را دارد (خواندن/نوشتن روی schemaها، فقط INSERT روی `aud` و `sig`). DDL فقط با لاگین ادمین و DbMigrator. |
| **پشتیبان (D-55)** | **Full روزانه + Log ساعتی خودکار، از اولین روزی که دادهٔ واقعی روی Test می‌آید** (نه فاز ۲). اسکریپت PowerShell + Task Scheduler (Express فاقد SQL Agent است)، `RESTORE VERIFYONLY` و **تمرین بازیابی** ثبت‌شده. بکاپ روی دیسک یا ماشین دیگر کپی می‌شود. |

---

## ۷. فایل‌های قواعد Cursor که در فاز ۰ ساخته می‌شوند

> هر ریپو مجموعهٔ قواعد خودش را دارد (D-40). **اصل (D-58):** تکرار کم، فقط **۲ قاعدهٔ `alwaysApply`** (گردش کار و نگهبان‌های اصلی) و بقیه با `globs` تا ایجنت فقط قواعد مرتبط با فایل در دست را بخواند. نقشهٔ پروژه در `AGENTS.md` است، نه در قاعدهٔ همیشه‌روشن.

**بک‌اند:**

| فایل | نوع | محتوا |
|---|---|---|
| `AGENTS.md` (ریشه) | — | نقشهٔ پروژه، جدول «جای هر چیز»، لینک قواعد |
| `00-workflow.mdc` | alwaysApply | قواعد گردش کار از Pethamoon: بدون پکیج یا پروژه یا migration یا git بدون اجازه، هر بار یک گام، گزارش، ایمنی دیتابیس، Definition of Done = build + lint + چک‌لیست دستی |
| `01-core-guardrails.mdc` | alwaysApply | کوتاه و فقط ممنوعیت‌های سراسری: **تست ننویس و اجرا نکن (D-45/D-61)**، پیشوند `ShahyarPharma.*`، ممنوعیت حذف فیزیکی، `TimeProvider`، `decimal`، بدون کد هاردکد لیست |
| `10-modular-boundaries.mdc` | globs: `src/**` | مرز ماژول‌ها، Contracts کوچک، مالکیت schema، `internal` |
| `11-backend-slice.mdc` | globs: `**/Features/**` | اسکلت برش، نام‌گذاری Command و Query، کنترلر نازک، سقف اندازه، Result و ProblemDetails |
| `12-persistence-transactions.mdc` | globs: `src/2.Infra/**`, `db/**` | تراکنش مشترک، **ممنوعیت `ExecuteUpdate/ExecuteDelete` و Dapper write روی GMP**، قرارداد SQL و DbUp، Collation و tempdb، استثنای `aud` |
| `13-concurrency-idempotency.mdc` | globs: `**/*Controller.cs`, `**/Features/**` | `rowversion`/`If-Match` (412/428)، `Idempotency-Key`، ممنوعیت Delete واقعی |
| `14-decimal-date-text.mdc` | globs: `**/Domain/**`, `**/*Dto*.cs`, `**/*Qr.cs` | `decimal` رشتهٔ JSON، تاریخ و زمان UTC، نرمال‌سازی ارقام و ی/ک |
| `15-architecture-guardrails.mdc` | globs: `**/*.cs`, `**/*.csproj`, `build/**` | جدول «چه چیزی کجا»، گراف ارجاع، ممنوعات، «برش مرجع را کپی کن و ساختار نساز» |
| `20-gmp-audit-esign.mdc` | globs: `src/**/Compliance/**`, `src/1.Core/ShahyarPharma.Core.ApplicationService/**` | Audit و دلیل، امضا (نسخهٔ تغییرناپذیر و هش)، حذف ممنوع |
| `21-no-hardcode-lookups.mdc` | globs: `**/Domain/**`, `**/Features/**` | فهرست ثابت ممنوع؛ «معنای سیستمی» تنها ثابت مجاز |
| `22-provenance.mdc` | globs: `**/Provenance/**`, `**/Domain/**` | ثبت منشأ برای هر فیلد جدید |
| `23-formula-vault.mdc` | globs: `**/MasterData/**`, `**/*Bom*` | محرمانگی فرمول: مجوز، Audit مشاهده، بدون خروجی فایل |
| `24-session-security.mdc` | globs: `src/**/IdentityAccess/**`, `src/3.Endpoints/**` | کوکی، antiforgery، Origin، بدون CORS، بدون JWT |
| `60-pharma-domain.mdc` | description (درخواست‌شدنی، نه alwaysApply) | واژه‌نامه (FEFO، Assay، Yield، Quarantine…)، شمارهٔ مراحل فلوچارت v4 به عنوان کلید اتصال (D-20)، قواعد وضعیت هر ماژول |

**فرانت** (در ریپوی فرانت): `AGENTS.md`؛ alwaysApply: `00-workflow` و `01-core-guardrails`؛ با globs: `10-structure-boundaries` (`src/**`)، `11-api-client` (`src/shared/api/**` و `src/modules/**/api/**`؛ ویرایش دستی خروجی Orval ممنوع)، `12-routing` (`src/routes/**`)، `20-ui-rtl` (`**/*.tsx`؛ فقط کلاس‌های logical)، `21-forms-dates-decimals` (فرم‌ها و فیلدها؛ `decimal` رشته‌ای و تاریخ جلالی)، `22-data-grid-export` (`src/shared/data-grid/**`؛ خروجی Excel فقط سمت سرور)، `23-gmp-ui` (امضا، Audit، منشأ، `<Can>`)، `60-glossary` (درخواست‌شدنی).

**سند پیشرفت:** `docs/PLAN.md` در هر ریپو (✅/🟡/⏳ و معیار پذیرش، الگوی Pethamoon). قاعدهٔ `50-testing-policy` جدا نمی‌شود؛ در `01-core-guardrails` یک خط است: «تست ننویس تا دستور product owner».

---

## ۸. استقرار روی IIS (Windows Server)

> **اصل اعتبارسنجی (D-51):** هر چیزی که روی box لینوکسی ما بررسی شود (build، `dotnet publish`، اجرای Kestrel، SQL در کانتینر، خروجی `vite build`) فقط **شاهد مقدماتی** است. **درستی استقرار فقط با اجرا روی Windows/IIS اثبات می‌شود** و تا آن زمان هیچ قدمی «تأییدشده برای استقرار» نیست.

| جزء | روش |
|---|---|
| توپولوژی | **یک سایت IIS** روی یک نام میزبان. فرانت (فایل‌های استاتیک `vite build`) در **ریشهٔ** سایت. **`/api` یک IIS Application جدا** با مسیر فیزیکی جدا و **App Pool مخصوص خودش** (No Managed Code). **ARR و proxy نداریم.** مرورگر فقط یک مبدأ می‌بیند ← کوکی و CSRF ساده می‌شوند. |
| API | ASP.NET Core Hosting Bundle 10، مدل **in-process**، `dotnet publish` با Publish Profile، تنظیمات محرمانه (رشتهٔ اتصال، pepper PIN) در متغیر محیطی یا فایل خارج از مسیر وب با ACL. |
| فرانت | `web.config` سایت (والد) شامل قاعدهٔ URL Rewrite برای fallback اپ تک‌صفحه‌ای به `index.html`، هدرهای امنیتی و cache. **این بخش‌ها داخل `<location path="." inheritInChildApplications="false">` قرار می‌گیرند** تا Application زیرمجموعهٔ `/api` آن‌ها (قاعدهٔ rewrite و ماژول‌ها) را به ارث نبرد و درخواست‌های API به `index.html` نیفتند. |
| HTTPS | گواهی داخلی یا معتبر، HSTS. کوکی `Secure` است. |
| **استقرار دودی زودهنگام** | درست **بعد از B2** (API خالی با `/api/health` و صفحهٔ استاتیک ساده) روی ویندوز product owner یا VPS: سایت + Application + App Pool جدا، fallback والد، `/api/health`، کوکی آزمایشی. هدف کشف زود مشکلات `web.config`، ارث‌بری و دسترسی‌هاست، نه فقط در B12 و F9. |
| محیط‌ها | Dev (ویندوز product owner + SQL Server محلی؛ **پایگاه اصلی بررسی دستی**، D-76)، **Test/UAT** (VPS شهیارکو، D-44)، **Production** (سرور کارخانه). روی box لینوکسی فقط build و SQL کانتینری در زمان بررسی. |
| انتشار | `deploy.ps1`: build، توقف App Pool، کپی، اجرای DbMigrator، شروع و بررسی `/api/health`. CI (در صورت وجود) فقط build و lint و typecheck و oasdiff. |
| **تحریم و در دسترس بودن** | (۱) ریپوها یک **mirror** دارند (مثلاً Gitea روی VPS یا remote پشتیبان) و `git bundle` دوره‌ای. (۲) **مخزن آفلاین پکیج**: پوشهٔ NuGet محلی و کش/مخزن npm (مثلاً Verdaccio یا tarball قفل‌شده) به همراه نصب‌کننده‌های SDK، Hosting Bundle، Node؛ restore/build در کارخانه بدون اینترنت ممکن باشد. (۳) **هیچ CDN در زمان اجرا**: فونت Vazirmatn، آیکن‌ها و همهٔ دارایی‌ها داخل بسته. |

---

## ۹. تعریف MVP

**اصل:** «MVP کامل، نه ناقص» (D-31) و ستون فقرات فلوچارت v4 از پیش‌بینی فروش (D-36). یعنی **یک مسیر کامل از سر تا ته**، برای **هر ۵ محصول واقعی** (D-43)، که بشود جلوی کارفرما با دادهٔ واقعی اجرایش کرد. هر ماژول در MVP **ساده‌ترین مسیر درست** را دارد و عمیق‌سازی در فازهای بعد است.

### ۹-۱ داخل MVP

| # | ماژول و صفحه | حداقل رفتار در MVP | مراحل [FC] |
|---|---|---|---|
| P | **پلتفرم:** ورود، کاربران، نقش‌ها، مجوزها، Audit Trail، امضای الکترونیک، Lookupها (۲۷ لیست)، واحد و تبدیل، سری شماره (بدون شکاف)، موتور وضعیت (از گام ۱.۰ فاز ۱)، منشأ داده، داشبورد ساده، کارتابل ساده (فهرست «کارهای منتظر من» از روی وضعیت‌ها) | کامل در حد پایه. تور راهنما برای صفحه‌های اصلی. | — |
| 1 | **اطلاعات پایه (MDM):** کالا (مواد و بسته‌بندی)، محصول، **BOM و فرمول نسخه‌دار با تأیید QA و امضا**، اندازهٔ مجاز Batch، Yield برنامه‌ریزی، تأمین‌کننده و ASL، Spec آزمون ساده، **گاوصندوق فرمول**، ورود Excel | BOM تک‌سطحی + یک سطح نیمه‌ساخته (در صورت تأیید Q-10) | #3، #11 |
| 2 | **پیش‌بینی فروش:** سابقهٔ فروش (ورود Excel یا دستی) و روش‌های MA3، TREND، SEASON و MANUAL، پیش‌بینی نهایی قابل اصلاح با دلیل، دقت (۱۰۰ منهای MAPE) | همان منطق دمو، این بار واقعی | #1 |
| 3 | **MPS:** بچ پیشنهادی = (پیش‌بینی + Safety − موجودی Released) ÷ (اندازهٔ بچ × Yield)، زنجیره‌ای ماه به ماه؛ **تصویب با امضا** و قطعی کردن Batch | | #2 |
| 4 | **MRP:** نیاز خالص از BOM، موجودی Released و قرنطینه، سفارش باز، Lead time؛ کسری؛ پیشنهاد خرید | تک‌اجرا با ذخیرهٔ `MrpRun` | #4–#7 |
| 5 | **خرید:** PR از پیشنهاد MRP ← PO (فقط تأمین‌کنندهٔ تأییدشده) ← تأیید و پیگیری وضعیت | بدون مناقصه و ارزیابی | #7–#11 |
| 6 | **رسید و بازرسی ورودی:** GRN، Lot داخلی، **Quarantine**، چاپ لیبل ساده | | #12–#14، #25 |
| 7 | **QC مواد:** نمونه‌برداری، نتیجه در برابر Spec، Assay، **آزادسازی یا رد Lot با امضا** | OOS فقط ثبت (گردش کامل در فاز ۲) | #26–#31 |
| 8 | **انبار مواد:** موجودی تراکنشی برای هر Lot و محل، **FEFO**، درخواست و صدور مواد برای Batch، **توزین ساده با تأیید نفر دوم** | | #32–#51 |
| 9 | **اجرای تولید:** دستور تولید از Batch قطعی، مصرف مواد، ثبت چند پارامتر و IPC کلیدی، Hold، خروجی بسته‌بندی، **Yield** | eBMR کامل در فاز ۲ | #52–#81 (ساده) |
| 10 | **آزادسازی QA:** چک‌لیست پیش‌شرط‌ها (QC نهایی، نبودن انحراف باز از روی رکورد حداقلی انحراف (ردیف ۱۳))، **Release/Reject/Hold با امضا** | | #82–#89 |
| 11 | **انبار محصول و خروج:** ورود محصول با Quarantine و تبدیل به Released، خروج با FEFO، حوالهٔ خروج با شمارهٔ بچ | فروش و قیمت نداریم | #89، #92–#96 |
| 12 | **ردیابی:** جلو و عقب از Lot مادهٔ اولیه تا حوالهٔ خروج | گزارش فقط‌خواندنی | همه |
| 13 | **انحراف (حداقلی):** ثبت انحراف با شماره، توضیح، ارجاع به Batch یا Lot، درجه (از Lookup)، وضعیت باز/بسته با دلیل و امضا؛ فقط برای اینکه پیش‌شرط «انحراف باز نداریم» در آزادسازی QA واقعی باشد. تحقیق، CAPA و گردش کامل فاز ۲ است. | بدون گردش تحقیق | #78، #83 |

### ۹-۲ عمداً بیرون از MVP

اتصال حسابداری (فاز ۲، D-42)، QMS کامل (گردش کامل و تحقیق انحراف، CAPA، OOS فاز ۲، کنترل تغییر، شکایت، فراخوان)، IPQC کامل در سه نقطه (#15، #56، #72؛ در MVP فقط Hold و ثبت تصمیم ساده)، تجهیزات و کالیبراسیون، Line Clearance، تطبیق اقلام چاپی، زمان‌بندی ظرفیت خطوط، OEE، BOM چندسطحی عمیق، چند اندازهٔ Batch، اعلان ایمیلی، PDF رسمی BMR/BPR و CoA، اتصال ترازو و بارکدخوان، انگلیسی کامل، و **تست خودکار**.

### ۹-۳ معیار پذیرش MVP
1. سناریوی کامل برای **هر ۵ محصول** (یا نمایندهٔ هر گروه فرمولی)، از ورود سابقهٔ فروش تا حوالهٔ خروج، بدون دخالت دیتابیس اجرا شود.
2. هر عدد روی صفحه منشأ داشته باشد و هر تغییر GMP در Audit با مقدار قبل و بعد و دلیل ثبت شده باشد.
3. همهٔ گذارهای حیاتی امضا (رمز + PIN) داشته باشند و امضا به نسخهٔ تغییرناپذیر وصل باشد.
4. هیچ لیستی هاردکد نباشد.
5. روی IIS **ویندوز** سرور Test مستقر باشد، با بکاپ خودکار و یک تمرین بازیابی ثبت‌شده.
6. Ledger Verify با Digest بیرونی سبز باشد و سند ردیابی URS↔FS برای گام‌های MVP پر شده باشد.

### ۹-۴ معنای دقیق «MVP» (D-59)
- MVP یعنی **پایلوت با دادهٔ واقعی برای نمایش به کارفرما و آزمایش عملی**، نه محصول نهایی.
- **جایگزین eBMR/BMR کاغذی و سوابق رسمی GMP نیست.** تا پایان **اعتبارسنجی (CSV، فاز ۳)** سند رسمی همچنان روال کاغذی/موجود است و MVP موازی با آن کار می‌کند.
- ادعای انطباق Part 11 یا Annex 11 فقط پس از اعتبارسنجی مجاز است.

---

## ۱۰. فازبندی

| فاز | محتوا | خروجی و معیار |
|---|---|---|
| **فاز ۰ — زیرساخت** (حدود ۶ تا ۸ هفته، D-74) | بخش ۱۱ و `PHASE0-PLAN-FA.md`: C0، ۱۴ قدم بک‌اند (B0–B13)، ۱۰ قدم فرانت (F0–F9)، دو استقرار دودی IIS، و رویه‌های اولیه | سه ماژول پلتفرم (IdentityAccess، Reference، Compliance) + برش مرجع از DB تا UI، بکاپ خودکار، **مستقر روی IIS Test (ویندوز)** |
| **فاز ۱ — MVP پایلوت** (حدود ۴ تا ۶ ماه پس از فاز ۰، D-60؛ ۸ گام و در پایان هر گام یک دمو برای product owner) | **۱.۰ موتور وضعیت (Workflow) با «تأیید BOM» به عنوان اولین مصرف‌کننده** ← ۱الف اطلاعات پایه، BOM نسخه‌دار و گاوصندوق فرمول ← ۱ب پیش‌بینی و MPS ← ۱ج MRP و خرید ← ۱د رسید و QC ← ۱ه انبار، FEFO، صدور و توزین ← ۱و تولید و بسته‌بندی و Yield ← ۱ز آزادسازی QA (+ انحراف حداقلی)، انبار محصول، خروج و ردیابی | بخش ۹-۳؛ **برای هر ۵ محصول واقعی؛ پایلوت با دادهٔ واقعی، موازی با روال کاغذی** (بخش ۹-۴) |
| **فاز ۲ — عمق کیفیت و عملیات** | QMS (گردش کامل انحراف، CAPA، OOS فاز ۱ و ۲، کنترل تغییر)، IPQC در سه نقطه، تجهیزات و کالیبراسیون، Line Clearance، تطبیق بسته‌بندی، **کارتابل و اعلان کامل** (Hangfire)، چاپ رسمی (لیبل، BMR/BPR، CoA به صورت HTML چاپی)، **اتصال حسابداری** (D-42) | |
| **فاز ۳ — پایدارسازی، تست و اعتبارسنجی** | **ورود تست** (بخش ۱۲)، CI، بازبینی کارایی و ایندکس‌ها، سخت‌سازی امنیت، **مستندات CSV/GAMP 5** (URS ↔ FS ↔ آزمون، ماتریس ردیابی، IQ/OQ/PQ) و **کنترل تغییر رسمی نرم‌افزار**؛ انطباق Part 11 فقط بعد از این فاز قابل‌ادعاست | |
| **فاز ۴ — برنامه‌ریزی پیشرفته و گزارش** | زمان‌بندی ظرفیت خطوط (finite)، BOM چندسطحی کامل، چند اندازهٔ Batch، OEE، داشبوردهای KPI و BI، شبیه‌سازی سناریوی MPS | |
| **فاز ۵ — GMP گسترده** | آموزش و صلاحیت کارکنان، کنترل مستندات و SOP، پایداری (Stability)، پایش محیطی (EM)، نگهداری پیشگیرانه (CMMS)، ممیزی تأمین‌کننده، LIMS، eBMR کامل | |
| **فاز ۶ — یکپارچگی و مقیاس** | نرم‌افزار فروش، ERP و حسابداری دوطرفه، ترازو، بارکد و PWA انبار، SSO با AD، رابط انگلیسی، چندسایتی، replica گزارش | |

**برآورد (D-60، به‌روز D-74):** فاز ۰ حدود **۶ تا ۸ هفته** و فاز ۱ حدود **۴ تا ۶ ماه**، برای یک توسعه‌دهنده با ایجنت Cursor. برآورد قبلی (۲ تا ۳ هفته و ۸ تا ۱۲ هفته) خوش‌بینانه ارزیابی شد، چون گاوصندوق فرمول، امضا با PIN، Ledger، ۵ محصول و استقرار روی IIS در آن کم‌شمار بودند.

### ۱۰-۱ رویه‌ها و موارد غیرکدی در نقشه‌راه (D-55)

| مورد | چه زمانی | توضیح |
|---|---|---|
| **بکاپ خودکار و تمرین بازیابی** | فاز ۰ (B12)، **پیش از هر دادهٔ واقعی روی Test** | Full روزانه + Log ساعتی + کپی خارج از سرور + یک بار Restore آزمایشی ثبت‌شده |
| **همگام‌سازی ساعت سرور** | فاز ۰ (پایان) و ماهیانه | زمان سرور مبنای Audit و امضاست؛ منبع NTP مشخص (Windows Time) و بررسی انحراف؛ ثبت در چک‌لیست |
| **مرور دوره‌ای Audit** | پیش‌نویس رویه در فاز ۱؛ اجرا از اولین دادهٔ واقعی | مرور ماهیانهٔ رویدادهای حساس (ورود ناموفق، ریست PIN، تغییر مجوز، مشاهدهٔ فرمول) + اجرای `sp_verify_database_ledger` با Digest بیرونی |
| **کنترل تغییر نرم‌افزار** | رویهٔ سبک در پایان فاز ۰؛ رسمی در فاز ۳ | هر انتشار: شمارهٔ نسخه و commit (در `info.version`)، یادداشت تغییر، تأیید product owner، بکاپ پیش از استقرار، ثبت در لاگ انتشار |
| **سند ردیابی URS ↔ FS** | شروع در فاز ۰ (فقط سند) | جدول با کلید شمارهٔ مراحل فلوچارت v4؛ هر گام فاز ۱ ستون FS خود را پر می‌کند؛ آزمون‌ها در فاز ۳ اضافه می‌شوند |
| **آینه و مخزن آفلاین** | فاز ۰ | بخش ۸ |

---

## ۱۱. فهرست کارهای فاز ۰ (خلاصه؛ جزئیات و ترتیب در `PHASE0-PLAN-FA.md`)

- **C0:** قرارداد API (سند جدا).
- **بک‌اند:** B0 اسکلت، چفت‌وبست و قواعد ← B1 هستهٔ مشترک (پوشه‌های `Common/`: Entity/AggregateRoot، Result، Dispatcher و Decoratorها) ← B2 وب و OpenAPI ← **استقرار دودی IIS (S1)** ← B3 پایگاه داده، DbUp و تراکنش مشترک ← B4 IdentityAccess (کوکی و نشست) ← **برش عمودی E1** ← B5 مجوزها ← B6 Audit (Ledger) ← B7 امضا و PIN ← **B8 برش مرجع Units با Audit و امضا (الگوی کپی‌کردنی، D-69)** ← B9 Lookup و تبدیل واحد (کپی از الگو، D-73) ← B10 سری شماره‌گذاری ← B11 رجیستری منشأ ← B12 بکاپ و بازیابی ← B13 آمادگی استقرار.
- **فرانت:** F0 اسکلت ← F1 ظاهر و RTL ← F2 مسیریابی و شِل ← F3 کلاینت API (Orval) ← F4 ورود و نشست (برش E1) ← F5 فیلدهای فرم و تاریخ جلالی (ارزیابی daypicker) ← F6 `<DataGrid>` ← F7 مؤلفه‌های GMP ← F8 برش مرجع Reference (Units، الگوی کپی‌کردنی) ← F9 آمادگی استقرار.
- **مشترک:** S1 (بعد از B2) و S2 (پایان فاز ۰) استقرار IIS؛ رویه‌ها (بخش ۱۰-۱).
- **موتور وضعیت** دیگر در فاز ۰ نیست و ابتدای فاز ۱ است.
- **Definition of Done فاز ۰:** build بدون هشدار، lint و typecheck سبز، چک‌لیست دستی، استقرار موفق روی IIS **ویندوز**، و تأیید product owner. (بدون تست خودکار.)

---

## ۱۲. تست کی و چطور وارد می‌شود (D-45 و D-61)

- **تا پایان فاز ۲ هیچ تست خودکاری از هیچ نوع نوشته و اجرا نمی‌شود:** نه Unit، نه Integration، نه E2E، **نه NetArchTest/ArchUnit**، **نه تست موتورها**. تصمیم قطعی product owner است و در نظر بازبین ملاک نیست که «ایمن‌تر می‌شد».
- **CI فقط شامل چیزهایی است که تست نیستند:** `dotnet build` با `TreatWarningsAsErrors`، ESLint، `tsc` (typecheck)، build فرانت، **`oasdiff breaking`** روی `contracts/openapi.v1.json` و اسکریپت هم‌خوانی snapshot فرانت.
- **ایمنی بدون تست از این راه‌ها می‌آید:**
  - TypeScript strict و `TreatWarningsAsErrors` و تحلیلگرهای Roslyn و BannedApiAnalyzers
  - کلاینت و schemaهای Zod تولیدشده از OpenAPI
  - مرزهای ماژول با ارجاع پروژه و `internal` (نه تست معماری)
  - چک‌لیست دستی هر گام و سناریوی طلایی دستی با دادهٔ نمونه
  - موتورهای خالص و اینترفیس‌ها و `TimeProvider` تا بعداً تست‌پذیر باشند (فقط طراحی، بدون نوشتن تست)
- **شروع تست:** فاز ۳، وقتی MVP تحویل شده و حدود ۲ تا ۴ هفته تغییر ساختاری نداشته (با دستور product owner). ترتیب: ۱) Unit موتورها ۲) تست معماری ۳) Integration روی SQL واقعی ۴) E2E ۵) CI کامل.

---

## ۱۳. ریسک‌ها

| ریسک | اثر | کاهش |
|---|---|---|
| انطباق Part 11 و GMP بدون اعتبارسنجی (CSV) ادعاپذیر نیست | کارفرما در ممیزی نمی‌تواند تکیه کند | طراحی Part 11-ready از روز اول؛ CSV در فاز ۳؛ **MVP جایگزین eBMR کاغذی نیست** (۹-۴) |
| «هیچ چیز هاردکد نیست» در برابر منطق قطعی | کد شکننده یا سیستم بی‌قاعده | «معنای سیستمی» وضعیت‌ها + Lookup فقط برای برچسب |
| Scope creep | MVP دیر می‌شود | بک‌لاگ D-12 و تأیید هر گام |
| انحراف ایجنت Cursor از معماری | بدهی فنی شبیه Planote | ۲ قاعدهٔ alwaysApply + قواعد glob، برش مرجع، BannedApiAnalyzers، سقف اندازه، ESLint boundaries، بازبینی PM |
| **نبود تست تا فاز ۳** | رگرسیون بی‌صدا، به‌خصوص در موتورهای محاسبه | سناریوی طلایی دستی، نوع‌دهی قوی، موتورهای خالص، دامنهٔ کوچک گام‌ها؛ **ریسک پذیرفته‌شدهٔ product owner** |
| فرضیات IIS روی لینوکس تأیید شده و روی ویندوز نه | کشف دیرهنگام مشکل استقرار | استقرار دودی بعد از B2 و در F9/B13؛ «شاهد لینوکس نهایی نیست» |
| تراکنش مشترک و DbContextهای چندگانه | رفتار غیرمنتظرهٔ commit/retry | طراحی صریح B3، `EnableRetryOnFailure` خاموش، فقط Decorator commit می‌کند |
| Ledger و EF (DDL دستی)، مدیریت Digest | جدول اشتباه ساخته‌شده برگشت‌پذیر نیست؛ Digest فراموش می‌شود | اسکریپت بازبینی‌شده، تمرین روی دیتابیس کپی، Job روزانهٔ Digest، مرور ماهیانه |
| تحریم و قطع دسترسی به GitHub، NuGet، npm، CDN | توقف توسعه یا استقرار | mirror ریپو، مخزن آفلاین پکیج، بدون CDN در زمان اجرا |
| QuestPDF لایسنس نامشخص برای ایران | ریسک حقوقی | فعلاً HTML چاپی؛ PDF سمت سرور فقط پس از بررسی لایسنس |
| AG Grid Community بدون خروجی Excel | کمبود قابلیت | خروجی Excel سمت سرور با ClosedXML (فقط دادهٔ غیرفرمول)، wrapper `<DataGrid>` برای تعویض احتمالی |
| `@daypicker/persian` جوان است | باگ تاریخ جلالی | ارزیابی در F5 و جایگزین آماده |
| Collation `Persian_100_CI_AI` و tempdb | خطای conflict | `COLLATE DATABASE_DEFAULT` و/یا Contained DB (B3) |
| Q-rowهای باز (واحد PVC و فویل، تعداد در بسته، اندازهٔ بچ، Shelf life، Primix، ترتیب لیبل و Assay، جای Yield) | فیلدهای MDM ناقص | پیش از ۱الف از کارفرما پرسیده شود |
| محرمانگی فرمول | نشت داده | گاوصندوق از ۱الف + Audit مشاهده + بدون خروجی فایل |
| Job روی IIS با Recycle متوقف می‌شود | یادآورها از دست می‌روند | `AlwaysRunning` و preload یا Windows Service جدا (فاز ۲) |
| لایسنس‌ها (AG Grid Enterprise، MUI Pro) | هزینه یا ریسک حقوقی | فقط Community/MIT؛ افزودن پکیج فقط با اجازه |
| ورود موجودی افتتاحیه و دادهٔ واقعی | شروع ناممکن | Import Excel با پیش‌نمایش در MVP |

---

## ۱۴-الف. تصمیم‌های گرفته‌شده (۱۴۰۵/۰۹/۱۱ = 2026-12-02)

Q-A: Modular Monolith (D-38) · Q-B: TanStack Router · Q-C: shadcn + AG Grid (D-39) · Q-D: دو ریپو (D-40) · Q-E: رمز دوباره + PIN (D-41) · Q-F: حسابداری فاز ۲ (D-42) · Q-H: هر ۵ محصول (D-43) · Q-I: **Ledger append-only** (D-53) · Q-J: SQL Server 2022 قطعی (D-48) · Q-L: اول شهیارکو بعد کارخانه (D-44) · تست: از فاز ۳ (D-45، D-61) · احراز هویت: Cookie (D-50) · IIS: یک سایت + `/api` Application جدا (D-51) · تراکنش مشترک (D-52) · امضا و PIN (D-54) · رویه‌ها (D-55) · ماژول‌های فاز ۰ و ترتیب قدم‌ها (D-56) · ابزار (D-57) · قواعد Cursor (D-58) · یکدستی و معنای MVP (D-59) · برآورد (D-60) · چفت‌وبست و شیوهٔ کار (D-62 تا D-64).

## ۱۴. تصمیم‌های باز برای product owner (چندگزینه‌ای؛ گزینهٔ پیشنهادی ★)

- **Q-G توزین در MVP:** ★الف) ساده با تأیید نفر دوم · ب) کاملاً بیرون از MVP — **✅ بسته شد: گزینهٔ ★الف (D-75)**
- **Q-K ورود کاربران:** ★الف) حساب محلی (Identity)، با AD در فاز ۶ · ب) از اول Windows/AD — **✅ بسته شد: گزینهٔ ★الف (D-75)**
- **Q-M کلید داخلی:** ★الف) `bigint` identity · ب) GUID v7 — **✅ بسته شد: گزینهٔ ★الف (D-75)**
- **Q-N محل نگهداری Digest دفتر Ledger:** ★الف) پوشهٔ روی ماشین دیگر (VPS دوم یا فایل‌سرور) · ب) فقط دیسک دیگر همان سرور (ضعیف‌تر) · ج) خارج از سازمان (مشروط به تحریم) — **✅ بسته شد: گزینهٔ ★الف (D-75)**
- **Q-O چاپ (لیبل و BMR):** ★الف) HTML چاپی از فرانت · ب) PDF سمت سرور (QuestPDF) پس از بررسی لایسنس — **✅ بسته شد: گزینهٔ ★الف (D-75)**
- **Q-P سقف مطلق نشست:** ★الف) ۱۲ ساعت (یک شیفت) · ب) ۸ ساعت · ج) بدون سقف (فقط بی‌کاری ۲۰ دقیقه) — **✅ بسته شد: گزینهٔ ★الف (D-75)**
- **Q-R ساختار پروژه‌ها:** ✅ بسته شد با D-66 و سپس **D-77: Onion مثل Planote** (۶ پروژه، ناحیه = پوشه/namespace).
- **Q-Q Collation و tempdb:** ★الف) `COLLATE DATABASE_DEFAULT` صریح + ارزیابی Contained DB در B3 · ب) فقط Contained DB — **✅ بسته شد: گزینهٔ ★الف (D-75)**

---

## ۱۵. قدم بعدی
1. product owner تغییرات بازبینی ۱ را در این سند و `PHASE0-PLAN-FA.md` و `C0-API-CONTRACT-FA.md` تأیید می‌کند و Q-Gها را جواب می‌دهد.
2. C0 تأیید و commit می‌شود؛ سپس B0 و F0.
3. ریپوهای GitHub فعلاً **عقب افتاده‌اند** (فقط git محلی، تصمیم product owner)؛ push بعداً.

---

## ۱۶. سؤال‌های مشخص برای بازبین (به‌روز پس از بازبینی ۱)

> تصمیم‌های ثابت که نیازی به نقد ندارد: **هیچ تست خودکاری تا فاز ۳** (D-45/D-61)، دو ریپوی جدا (D-40)، حسابداری در فاز ۲ (D-42). لطفاً **روی بقیه** نقد کنید. هر چه در بازبین‌های قبلی پذیرفته شد (Cookie Auth، IIS با Application جدا، تراکنش مشترک، Ledger، شکستن Platform و …) در «تغییرات پس از بازبینی ۱» بالای سند آمده است.

1. **تراکنش مشترک** (یک `SqlConnection` + تراکنش برای همهٔ DbContextها و Dapper، Commit فقط در Decorator، `EnableRetryOnFailure` خاموش): کدام دام‌های EF Core 10 و SQL Server را نادیده گرفته‌ایم؟ `UseTransaction` با چند DbContext و SaveChanges چندباره چه مشکلی دارد؟
2. **Ledger append-only برای `aud` و `sig`** با DDL دستی و Digest بیرونی روی SQL Server 2022: رویهٔ Digest و Verify کافی است؟ تأثیر عملکرد و ظرفیت (حجم Audit مقدار قبل/بعد) و محدودیت‌ها چیست؟
3. **امضا:** هش روی canonical JSON (RFC 8785) از «نسخهٔ تغییرناپذیر» و قاعدهٔ «ویرایش نسخهٔ امضاشده ممنوع/نسخهٔ جدید» برای موجودیت‌های دارای تأیید، و `Superseded` برای بقیه: با §11.50/§11.70 سازگار است؟ PIN با pepper بیرون از DB و قفل و انقضا: فاصله‌ای مانده؟
4. **Cookie Auth + `ITicketStore` در DB + antiforgery در هدر + SameSite=Strict + بدون CORS** روی یک مبدأ: ضعف امنیتی یا عملیاتی (مثلاً لینک‌های ورودی از ایمیل با Strict) می‌بینید؟
5. **IIS:** سایت واحد، `/api` به صورت Application و App Pool جدا، `inheritInChildApplications="false"` برای `web.config` والد، بدون ARR: دام‌های ارث‌بری تنظیمات، مسیر کوکی، in-process و ماژول‌ها چیست؟
6. **DbUp + اسکریپت‌های دست‌نویس** به‌جای EF migrations (به خاطر Ledger/Temporal/Collation)، با EF فقط برای نگاشت: خطر drift بین مدل و دیتابیس بدون تست چگونه مدیریت شود؟
7. **قاعدهٔ مالکیت schema:** FK بین schemaها آزاد، JOIN منطقی ممنوع، Reporting فقط از viewهای `rpt`: عملی است؟ استثنای نوشتن Audit با Interceptor قابل‌قبول است؟
8. **بدون تست تا فاز ۳** با چه حداقل تدابیر غیرتستی؟ آیا ترتیب «Unit موتورها ← تست معماری ← Integration ← E2E» بعداً درست است؟
9. **ترتیب و بودجهٔ فاز ۰:** B0–B13 / F0–F9، بردن موتور وضعیت به فاز ۱، برش عمودی E1 بعد از B4، استقرار دودی بعد از B2 و برآورد ۶ تا ۸ هفته و MVP ۴ تا ۶ ماه واقع‌بینانه است؟
10. **MVP برای هر ۵ محصول** با رکورد حداقلی انحراف و تعریف «پایلوت موازی با کاغذ»: دامنه زیادی بزرگ نیست؟ بزرگ‌ترین ریسکی که دیده نشده چیست؟
11. **چفت‌وبست معماری (بخش ۳-۵):** گراف ارجاع ۴ پروژه‌ای با Host بدون Domain/Application/Persistence و نقشهٔ مرکزی ارجاع، `DisableTransitiveProjectReferences`، `internal` + یک نوع public، تحلیلگر SP1001–SP1007 و BannedSymbols با `N:`: از تزریق `DbContext` در کنترلر و منطق در Handler/Aggregate اشتباه جلوگیری می‌کند؟ چه راه دور زدنی می‌ماند؟ چهار پروژه برای هر ماژول (D-66) هزینهٔ اضافهٔ ارزشمندی است؟
12. **شیوهٔ کار:** PM کد می‌نویسد + بستهٔ بازبینی برای ایجنت بیرونی (تا MVP) و سپس پرامپت‌نویسی + بازبینی (بعد از MVP): ضعفی دارد؟
13. **تحریم و آفلاین:** mirror، مخزن آفلاین NuGet/npm و بدون CDN: چه چیز دیگری باید پیش‌بینی شود؟
