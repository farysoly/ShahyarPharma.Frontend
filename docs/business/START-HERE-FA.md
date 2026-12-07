# START HERE — شهیار فارما (فایل تحویل کار به هر ایجنت)

**آخرین به‌روزرسانی:** 2026-12-02 (تهران) · **مالک:** product owner Soltani · **زبان کار با product owner:** فارسی · **این فایل بدون تاریخچهٔ گفتگو قابل فهم است.**

> اگر ایجنت جدیدی هستید و دستیار قبلی (PM) در دسترس نیست: این فایل را کامل بخوانید، سپس «قدم بعدی دقیق» (بخش ۴) را انجام دهید. **بدون تأیید product owner کار بزرگ شروع نکنید** (بخش ۶).

---

## ۱. پروژه چیست؟
**شهیار فارما** = ERP داخلی برنامه‌ریزی و اجرای تولید برای یک **کارخانهٔ داروسازی سافت‌ژل در ایران** تحت **GMP** و **21 CFR Part 11**. مالک و تنها توسعه‌دهندهٔ انسانی product owner است؛ کد با کمک ایجنت‌های هوش مصنوعی نوشته می‌شود.

- **جریان اصلی** (فلوچارت v4، ۹۹ مرحله): پیش‌بینی فروش ← MPS ← MRP ← خرید ← رسید و قرنطینه ← QC و آزادسازی Lot ← انبار FEFO و صدور و توزین ← تولید و بسته‌بندی ← آزادسازی QA ← انبار محصول و خروج ← ردیابی.
- **پشته (ثابت):** بک‌اند C#/.NET 10 با **ساختار Onion مثل Planote** (D-77) + EF Core (نوشتن) + Dapper (خواندن) روی **SQL Server 2022**؛ فرانت **React 19 + Vite + TypeScript** (SPA)، TanStack Router/Query، shadcn + Tailwind 4 (RTL)، AG Grid Community؛ استقرار **IIS روی Windows Server** (On-Premise). توسعه روی ویندوز؛ product owner با لینوکس کار نمی‌کند.
- **دو ریپوی کاملاً جدا:** `ShahyarPharma.Backend` و `ShahyarPharma.Frontend`؛ فقط از راه HTTP API و فایل OpenAPI به هم وصل‌اند (کد مشترک ندارند).
- **نیازهای GMP:** Audit Trail (قبل/بعد/زمان سرور/دلیل)، امضای الکترونیک (رمز + PIN)، دسترسی مجوزمحور، حذف فیزیکی ممنوع، محرمانگی فرمول، «هیچ چیز هاردکد نیست»، منشأ داده برای هر عدد.
- **MVP یعنی:** پایلوت با دادهٔ واقعی برای هر ۵ محصول، موازی با روال کاغذی؛ جایگزین eBMR/اعتبارسنجی نیست.

## ۲. ترتیب خواندن اسناد (همه در `/workspace/shahyar-notes/`)
| # | فایل | چرا / چه موقع |
|---|---|---|
| 1 | **این فایل** (`START-HERE-FA.md`) | نقشه و وضعیت |
| 2 | `spec/10-decisions-log.md` | **تصمیم‌های product owner** (D-01…D-86). هر تصمیم را بخوانید؛ با آن‌ها نمی‌جنگید. |
| 3 | `MASTER-SPEC-FA.md` + `spec/01…12` | مشخصات محصول: هویت، اصول، دامنه، فرایند، نقش‌ها، مدل داده، وضعیت‌ها، ماژول‌ها، گزارش‌ها، پرسش‌های باز، `A5-data-provenance.md`. حداقل: `02-principles`, `04-process-flow`, `06-data-model`, `07-statuses-rules`, `08-modules`. |
| 4 | `MVP-ARCHITECTURE-PLAN-FA.md` | **معماری، تعریف MVP، فازبندی، ریسک‌ها** (با بخش «تغییرات پس از بازبینی ۱» در بالا). |
| 5 | `ARCHITECTURE-GUARDRAILS-FA.md` | **چفت‌وبست معماری**: گراف ارجاع، ممنوعات build، «چه چیزی کجا»، برش مرجع، lint فرانت، چک‌لیست بازبینی ارشد، قالب بستهٔ بازبینی. **پیش از نوشتن هر خط کد.** |
| 6 | `PHASE0-PLAN-FA.md` | **قدم‌های فاز ۰ (B0–B13، F0–F9، S1/S2، P1–P5)** با معیار انجام و چک‌لیست پیشرفت. |
| 7 | `C0-API-CONTRACT-FA.md` | قرارداد API (مسیرها، JSON، خطا، نشست/CSRF، امضا، Audit، concurrency، OpenAPI/Orval). |
| 8 | `DEMO-REFERENCE-FA.md` + `DEMO-FIXES-FA.md` | مرجع دموی v2 (نمایشی؛ مرجع نیست). منبع: `/workspace/shahyar-demo-v2/src` (React، `localStorage`). رمز امضای دمو 1405 فقط برای دمو است. |
| 9 | `BACKLOG-FA.md` | ایده‌های ثبت‌شده؛ **بدون تأیید product owner اجرا نمی‌شود** (D-12). |

نکتهٔ منابع: برچسب‌های `[F]` (گفتهٔ product owner)، `[U]` (URS)، `[FC]` (فلوچارت)، `[GMP]`، `[DEMO]`، `[PROP]`، `[?]`. ترتیب اعتبار: تصمیم‌ها و اصول ← URS ← فلوچارت v4 ← دمو.

## ۳. وضعیت فعلی (2026-12-02)
| مورد | وضعیت |
|---|---|
| بررسی و معماری (MVP plan) | ✅ سه دور بازبینی بیرونی اعمال شد (D-50…D-86) |
| برنامهٔ فاز ۰ | ✅ نسخهٔ پس از بازبینی ۲ (ترتیب B6 Audit ← B7 امضا ← B8 برش مرجع؛ برآورد ۶ تا ۸ هفته) |
| C0 قرارداد API | ✅ **نسخهٔ ۰٫۳** (قالب ثابت decimal در هش امضا، D-72)؛ تأیید شروع B0 |
| ساختار بک‌اند | ✅ **Onion مثل Planote** (D-77، جایگزین D-65/D-66): ۶ پروژه؛ ناحیه‌ها (IdentityAccess، Reference، Compliance) = پوشه/namespace (D-78) |
| چفت‌وبست معماری | ✅ سند + **پیاده‌سازی در B0** (نقشهٔ مرکزی ارجاع، BannedSymbols نقش‌محور، تحلیلگر SP1000–SP1011، SP-PROJ/SETTINGS/LAYOUT، manifest چک‌سام با نرمال‌سازی CRLF، hook pre-commit، ESLint سخت فرانت) |
| ریپوهای git | ✅ دو ریپوی **محلی** در `/workspace/shahyar-repos-staging/` + **کپی روی ویندوز product owner** در `C:\Projects\ShahyarPharma\` + **بکاپ bare** در `D:\Backups\ShahyarPharma\*.git` (remote `backup`، D-85)؛ GitHub عقب افتاده |
| B0 (بک‌اند + اسکلت فرانت F0) | ✅ بازسازی Onion + یافته‌های بازبینی ۳ اعمال شد؛ قناری‌ها (بک‌اند ۶۱، فرانت ۲۲) و بستهٔ بازبینی `docs/review/STEP-B0.md`/`STEP-F0.md`؛ ⏳ **بازبینی بیرونی دور ۴ ★** و تأیید product owner |
| پلتفرم پکیج‌شده (T-9) | ✅ کد روی box، بدون commit (D-168..D-171): ریپوهای `Shahyar.Platform.Backend`/`.Frontend`، ۸ پکیج NuGet `Shahyar.*` + ۱۳ پکیج npm `@shahyar/*` نسخهٔ 0.1.0 در `C:\Projects\Packages`؛ ShahyarPharma فقط مصرف‌کننده است (`docs/review/STEP-PKG.md`) |
| تست خودکار | ❌ **تا فاز ۳ هیچ** (D-45/D-61) |

### نقشهٔ سادهٔ لایه‌های بک‌اند (Onion، D-77)
```
  بیرون ◄─────────────────────────────────────────────► درون
  Endpoints.API  →  Infra.Data.Sql.Commands / Sql.Queries  →  Core.ApplicationService  →  Core.Domain + Core.Contracts
  (کنترلرها)        (EF نوشتن / Dapper خواندن)                 (Handlerها)                 (قواعد کسب‌وکار / داده)
  هر لایه فقط لایه‌های درونی‌تر را می‌بیند؛ ناحیه‌ها (IdentityAccess، Reference، Compliance) پوشه‌های داخل هر لایه‌اند.
```

## ۴. قدم بعدی دقیق
1. product owner بستهٔ `docs/review/STEP-B0.md` (هر دو ریپو) را به بازبین بیرونی می‌دهد؛ یافته‌ها triage و اصلاح می‌شوند (B0 قدم دروازه‌ای ★ است).
2. **B1، B2 و B3 انجام شد:** B1 هستهٔ مشترک (D-92، D-94..D-96)؛ B2 Web + OpenAPI/Scalar/Serilog (D-98..D-103، اصلاح 406 با D-107؛ `docs/review/STEP-B2.md`)؛ B3 پایگاه داده و تراکنش (DbMigrator، یک اتصال/تراکنش برای هر درخواست، `ISecurityEventWriter`، `/api/health/ready` با SQL؛ D-105/D-106/D-110؛ `docs/review/STEP-B3.md`). **B4 انجام شد** (احراز هویت کوکی، نشست `sec.Sessions`، CSRF/Origin، قفل حساب، تغییر گذرواژه، مدیر اولیه با `--create-admin`؛ D-114..D-118؛ `docs/review/STEP-B4.md`). تأیید product owner: D-119. **B5 انجام شد** (نقش و مجوز در DB، `[RequirePermission]` + `x-permission`، مدیریت کاربر و نقش، If-Match/rowversion، نگهبان آخرین مدیر؛ **رجیستری قابلیت‌ها `docs/CAPABILITIES.md`: پیش از ساختن endpoint/Command/Query/api-client آن را بگردید، build تکرار را رد می‌کند** (SP1015، D-125)؛ D-120..D-125؛ `docs/review/STEP-B5.md`). **قدم بعد:** product owner اجرای محلی §۸-۳ `STEP-B5.md` را خودش انجام می‌دهد و به §۹ پاسخ می‌دهد ← B6 (شروع نشده).
3. به ترتیب: B1 → B2 → S1 (آماده؛ **اجرا با product owner روی سرور در زمان MVP**، D-108) → B3 → B4 → **B5** (پیش از E1، D-119) → E1 → B6 Audit → B7★ امضا → B8★ برش مرجع Units → … (نمودار `PHASE0 §۲-۴`).
4. بررسی دستی پایگاه داده: **از گام‌های MVP روی دیتابیس آزمون سرور SQL Server 2022** (مثلاً `ShahyarPharma_Test`، D-175)؛ ساخت دیتابیس روی سرور فقط با product owner؛ رشتهٔ اتصال فقط در user-secrets یا متغیر محیطی، هرگز در git یا چت. هیچ ایجنتی دیتابیس محلی نمی‌سازد. (B3..B13 روی SQL محلی ویندوز بررسی شدند، D-76.)

### اجرای محلی روی ویندوز (توسط خود product owner، D-109)
در PowerShell عادی (بدون ادمین)، ریشهٔ `C:\Projects\ShahyarPharma\ShahyarPharma.Backend`؛ SQL Server محلی `MSSQLSERVER` با Windows Authentication (بدون رمز):
```powershell
git log --oneline -1                                   # همان commit گزارش‌شده
dotnet build ShahyarPharma.slnx                        # باید: 0 Warning(s), 0 Error(s) (restore از nuget.org یا packages-offline)
powershell -ExecutionPolicy Bypass -File scripts\guardrails.ps1 verify   # OK ×3
$env:DOTNET_ENVIRONMENT = 'Development'
# D-175: دیتابیس آزمون روی سرور (مثلاً ShahyarPharma_Test) را product owner می‌سازد؛ رشتهٔ اتصال فقط اینجا (نه git/چت):
#   dotnet user-secrets set ConnectionStrings:ShahyarPharma "<…>" --project tools\ShahyarPharma.DbMigrator   (و همین برای API)
#   یا: $env:ConnectionStrings__ShahyarPharma = '<…>'
$env:DbMigrator__CreateDatabase = 'false'
dotnet tools\ShahyarPharma.DbMigrator\bin\Debug\net10.0\ShahyarPharma.DbMigrator.dll   # بار اول: ارتقای دیتابیس آزمون سرور
dotnet tools\ShahyarPharma.DbMigrator\bin\Debug\net10.0\ShahyarPharma.DbMigrator.dll   # بار دوم: «0 new script(s) executed»
$env:ASPNETCORE_ENVIRONMENT = 'Development'
dotnet run --project src\3.Endpoints\ShahyarPharma.Endpoints.API --no-build --urls http://localhost:5199
# در پنجرهٔ دیگر:
curl.exe -s http://localhost:5199/api/health          # {"status":"Healthy"}
curl.exe -s -i http://localhost:5199/api/health/ready    # 200 {"status":"Healthy"}؛ اگر SQL خاموش باشد 503 Unhealthy (حداکثر ~5 ثانیه)
```
**پلتفرم و پکیج‌ها (D-168):** `dotnet build` بک‌اند پکیج‌های `Shahyar.*` را از `C:\Projects\Packages\nuget` می‌خواند (`nuget.config`)؛ فرانت `@shahyar/*` را از `C:\Projects\Packages\npm` (`file:` نسبی در `package.json`):
```powershell
cd C:\Projects\ShahyarPharma\ShahyarPharma.Frontend
npm ci --offline --cache .\npm-offline\cache    # فقط بار اول یا پس از تغییر package-lock
npm run check
```
تغییر کد پلتفرم فقط در `C:\Projects\Shahyar.Platform.Backend` / `…Frontend` و انتشار با نسخهٔ جدید (`bash scripts/pack-all.sh` / `npm run pack:all`؛ جزئیات `C:\Projects\Packages\RELEASES.md`).

**ورود (B4):** یک بار مدیر اولیه را بسازید؛ گذرواژهٔ موقت فقط در متغیر محیطی همان پنجره (روی صفحه دیده نمی‌شود) و پس از اجرا پاک می‌شود:
```powershell
$p = Read-Host 'Temporary admin password' -AsSecureString
$env:DbMigrator__Seed__AdminTemporaryPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($p))
dotnet tools\ShahyarPharma.DbMigrator\bin\Debug\net10.0\ShahyarPharma.DbMigrator.dll --create-admin   # «Administrator admin: created with the administrator role …» (B5: مدیر B4 بی‌نقش ← «already exists … administrator role given only if it had no role»)
Remove-Item Env:DbMigrator__Seed__AdminTemporaryPassword
```
آزمون ورود/تغییر گذرواژه/خروج با `Invoke-RestMethod`: `docs/review/STEP-B4.md` §۸-۳؛ نقش/کاربر/403/If-Match: `docs/review/STEP-B5.md` §۸-۳؛ ردپای ممیزی، `changeReason`، Ledger و Digest/Verify: `docs/review/STEP-B6.md` §۸-۳ و `docs/ledger-digest.md` (پروفایل `http` روی پورت 7791 — Vite proxy فرانت `/api` هم به همین پورت می‌رود، D-165؛ هدرهای `X-CSRF-Token` و `Origin: http://localhost:5173` لازم است).

بررسی دیتابیس در SSMS یا `sqlcmd -S localhost -E -C -d ShahyarPharma_Dev -Q "SELECT ScriptName FROM dbo.SchemaVersions"` ← سه اسکریپت؛ schemaهای `sec`، `cfg`، `aud`، `sig`، `cmp`؛ Collation `Persian_100_CI_AI`. جزئیات و خروجی مورد انتظار: `docs/review/STEP-B3.md` §۸. DbMigrator فقط دیتابیس `Database=` رشتهٔ اتصال (`ShahyarPharma_Dev`) را می‌سازد/ارتقا می‌دهد و به دیتابیس دیگری دست نمی‌زند.

**در پایان هر قدم:** `docs/PLAN.md` ریپو، چک‌لیست بازبینی ارشد **۲۲ بندی**، بستهٔ بازبینی `docs/review/STEP-XX.md`، یک commit.

## ۵. شیوهٔ کار (D-63، D-64)
- **تا پایان MVP:** PM (دستیار) همهٔ کد را می‌نویسد. بعد از هر قدم **بستهٔ بازبینی** `docs/review/STEP-XX.md` (قالب: `docs/review/TEMPLATE.md`) می‌سازد؛ product owner آن را به یک ایجنت قوی بیرونی می‌دهد؛ یافته‌ها به PM برمی‌گردد و PM تصمیم می‌گیرد (پذیرش/رد با دلیل/تعویق) و اصلاح می‌کند.
- **بعد از MVP:** PM برای هر قدم **پرامپت دقیق** می‌نویسد (`docs/prompts/STEP-XX-PROMPT.md`)؛ product owner به ایجنت‌های مختلف می‌دهد؛ PM خروجی را بازبینی می‌کند، ایرادها را فهرست می‌دهد، تا رفع شدن تکرار می‌شود، بعد قدم بعدی.
- قدم تا گذر از **چک‌لیست بازبینی ارشد (۲۲ بند، `ARCHITECTURE-GUARDRAILS-FA.md` §۷)** «انجام‌شده» نیست.

## ۶. قواعد کار با product owner (ترجیح‌های او)
1. **فارسی** (اصطلاح فنی انگلیسی بماند). پاسخ کوتاه، دقیق، بدون پرگویی.
2. **پیش از کار بزرگ تأیید بگیرید.** تصمیم‌ها را **چندگزینه‌ای** بپرسید با گزینهٔ پیشنهادی ★ و دلیل کوتاه.
3. **هر تصمیم** یک شناسهٔ `D-xx` بگیرد (تاریخ میلادی به وقت تهران + `[کاربر]`) در `spec/10-decisions-log.md`؛ هر پرسش باز `Q-xx`.
4. **تست خودکار ننویسید و اجرا نکنید تا فاز ۳** (D-45/D-61). CI فقط build، lint، typecheck، `oasdiff`، snapshot check.
5. **هیچ چیز هاردکد نیست** (D-25): لیست‌ها، وضعیت‌ها، واحدها قابل‌تعریف؛ فقط «معنای سیستمی» وضعیت‌ها ثابت است.
6. **قدم‌های کوچک، یک commit برای هر قدم**، پیام commit واضح (Conventional Commits).
7. بدون اجازه: پکیج جدید، migration روی دیتابیس واقعی، تغییر شکستنی API، ساختار پوشهٔ جدید، push یا ساخت ریپوی دور، ارسال پیام یا ایمیل به نام product owner.
8. **شواهد لینوکس نهایی نیست؛ تأیید استقرار فقط روی Windows/IIS** (D-51).
9. فرمول BOM محرمانه است: در اسناد و لاگ و نمونه‌ها مقدار واقعی ننویسید (فقط ساختار).
10. اگر چیزی مبهم است، **بپرسید**، حدس نزنید. اگر اسناد با هم تناقض داشتند، ترتیب اعتبار بند ۲ را بدانید و تناقض را به product owner گزارش کنید.

## ۷. مسیرها و محیط
| چیز | مسیر / وضعیت |
|---|---|
| اسناد و مشخصات | `/workspace/shahyar-notes/` (این فایل، `spec/`، برنامه‌ها، C0) |
| ریپوی بک‌اند (git محلی) | `/workspace/shahyar-repos-staging/ShahyarPharma.Backend` |
| ریپوی فرانت (git محلی) | `/workspace/shahyar-repos-staging/ShahyarPharma.Frontend` |
| دمو (مرجع نمایشی) | `/workspace/shahyar-demo-v2/` (و `shahyar-pharma-demo-source.zip`) |
| پروژه‌های الگوی product owner (فقط‌خواندنی، الگو) | `/workspace/mezon` (الگوی اصلی بک‌اند)، `/workspace/planote`, `/workspace/planote-src`, `/workspace/peth` (Pethamoon)، `/workspace/nest-current`/`nesting109`، `/workspace/hediato-*` |
| رایانهٔ ویندوزی product owner (D-76) | machineId `87c67380-3144-490b-a428-22387323bcab`؛ .NET SDK 10.0.401، Node 24.19، git 2.46، SQL Server محلی `MSSQLSERVER` (فقط B3..B13؛ از MVP دیتابیس آزمون سرور، D-175)؛ الگو `C:\Projects\Mezon` (فقط‌خواندنی)؛ ریپوها: `C:\Projects\ShahyarPharma\ShahyarPharma.Backend` و `…\ShahyarPharma.Frontend` |
| ابزار box (Linux) | .NET SDK 10.0.404، Node v24، Docker با `sudo`. SQL برای شهیار (اختیاری): کانتینر جدا `shahyar-sql` (`mssql/server:2022-latest`, `127.0.0.1:14334`) **فقط هنگام بررسی**؛ به `nest-sql` دست نزنید. حافظهٔ آزاد کم (~۲٫۴GB). |
| آینهٔ آفلاین پکیج‌ها (D-99) | `packages-offline` کنار ریپوها: ویندوز `C:\Projects\ShahyarPharma\packages-offline`، box `/workspace/shahyar-repos-staging/packages-offline` (`*.nupkg` + `tools/oasdiff/<os>/`). **پر کردن:** روی ماشین دارای اینترنت `bash scripts/offline-packages.sh` (restore در پوشهٔ خالی و کپی همهٔ پکیج‌ها با وابستگی‌ها) و سپس کپی کل پوشه به ویندوز. `nuget.config` ریشهٔ بک‌اند آن را با نام `shahyar-offline` کنار nuget.org دارد؛ اگر پوشه نباشد restore خطا می‌دهد. پکیج تازه = تأیید product owner + نسخه در `Directory.Packages.props` + خط `build/PackageMap.txt` + اجرای دوبارهٔ اسکریپت. هرگز commit نمی‌شود. |
| ریپوهای پلتفرم (D-168) | box: `/workspace/Shahyar.Platform.Backend` و `/workspace/Shahyar.Platform.Frontend`؛ ویندوز: `C:\Projects\Shahyar.Platform.Backend` و `C:\Projects\Shahyar.Platform.Frontend` (git محلی، بدون commit تا تأیید product owner) |
| فید پکیج پلتفرم | box `/workspace/Packages/{nuget,npm}`؛ ویندوز `C:\Projects\Packages\{nuget,npm}` + `SHA256SUMS` + `RELEASES.md`؛ نسخهٔ واحد هم‌گام (اکنون 0.1.0)؛ نسخهٔ منتشرشده بازنویسی نمی‌شود |
| IIS | روی لینوکس نیست؛ اجرا روی ویندوز product owner یا VPS (شهیارکو) |
| DbMigrator (B3؛ از MVP: D-175) | **از MVP: دیتابیس آزمون روی SQL Server 2022 سرور** (مثلاً `ShahyarPharma_Test`) که product owner می‌سازد؛ رشتهٔ اتصال در user-secrets/متغیر محیطی؛ `CreateDatabase=false`؛ ایجنت هرگز دیتابیس محلی نمی‌سازد. قبلاً (B3..B13): `ShahyarPharma_Dev` روی `MSSQLSERVER` ویندوز با Windows Authentication (بدون رمز)؛ دستورها در «اجرای محلی روی ویندوز» (§۴) و `docs/database.md` §۴؛ اجرا با خود product owner (D-109)؛ SQL محلی 2019 است و هدف نیست؛ هدف SQL Server 2022 سرور MVP است (D-111) |
| استقرار IIS (S1) | آماده (`deploy/iis/`، `docs/deploy-iis.md`)؛ **product owner خودش در زمان MVP روی سرور مستقر می‌کند (D-108)**؛ پیش‌نیازهای نصب‌نشده روی ویندوز فعلی: `docs/review/STEP-S1.md` §۴ |
| اجرا روی ویندوز product owner (D-109) | دستیار **هیچ چیز** روی ویندوز product owner اجرا نمی‌کند (build، DbMigrator، API، قناری، IIS). مجاز فقط: به‌روزرسانی کلون‌ها با bundle (`git fetch <bundle> main:refs/remotes/bundle/main` ← `git reset --hard refs/remotes/bundle/main` ← حذف ref و bundle) و `git push backup main`. راستی‌آزمایی دستیار روی box است. |
| GitHub | `gh` وارد نشده؛ ریپوی دور ساخته نشده؛ push عقب افتاده. اگر product owner خواست: دو ریپوی **خصوصی** `farysoly/ShahyarPharma.Backend` و `…Frontend` + `git remote add origin … && git push -u origin main`. |
| ریپو و docs | هر ریپو `AGENTS.md`، `docs/PLAN.md`، `docs/ARCHITECTURE-GUARDRAILS.md`، `docs/API-CONTRACT.md`، `docs/review/`، `docs/templates/` دارد |

### منبع حقیقت اسناد و ریپوها (مهم)
- از 2026-12-02 همهٔ اسناد کسب‌وکار و برنامه به‌صورت کامل در **`docs/business/`** هر دو ریپو هستند (فلوچارت v4، `spec/` کامل با A1–A5، decisions log، دمو، واژه‌نامه، برنامه‌های MVP و فاز ۰، `START-HERE`). **منبع حقیقت = ریپوی بک‌اند**؛ فرانت کپی فقط‌خواندنی است و با `scripts/sync-business-docs.(ps1|sh)` و فایل `CHECKSUMS.sha256` همگام و از drift محافظت می‌شود (شرح: `docs/business/README.md` بند ۴).
- `/workspace/shahyar-notes/` از این پس **آرشیو و محل ابزارهای تولید پیوست‌ها** است؛ ویرایش تازه در `ShahyarPharma.Backend/docs/business/` انجام و سپس sync شود. پیشرفت زندهٔ قدم‌ها در `docs/PLAN.md` هر ریپو است (جدول §۶ فاز ۰ فقط وضعیت اولیه است).
- هر ریپو `AGENTS.md` دارد که **خواندن `docs/business/README.md` را پیش از هر کار اجباری** می‌کند.

## ۸. چطور هر قدم را راستی‌آزمایی کنیم (بدون تست خودکار)
1. **بک‌اند:** `dotnet build` (صفر هشدار، `TreatWarningsAsErrors`؛ شامل نقشهٔ ارجاع SP-REF، نقش SP-ROLE، BannedSymbols RS0030، تحلیلگر SP1001–SP1007 و manifest چک‌سام SP-GUARD).
2. **فرانت:** `npm run check` (guardrails چک‌سام + `docs:check` + typecheck + lint صفر هشدار + build؛ `api:check` از F3).
3. **اجرا:** `curl` (پرچم‌های کوکی، کدهای وضعیت)، Scalar، اسکرین‌شات (Playwright فقط برای عکس).
4. **SQL:** روی SQL Server محلی ویندوز product owner (D-76): DbMigrator دو بار؛ دومی بی‌اثر؛ اسکریپت در SSMS قابل‌اجرا.
5. **چک‌لیست دستی همان قدم** + سناریوی X1 در پایان فاز ۰ (`PHASE0 §۵-۳`).
6. **چک‌لیست بازبینی ارشد ۲۲ بندی** و بستهٔ بازبینی.
7. استقرار: فقط روی ویندوز/IIS (S1، S2) تأیید می‌شود.

## ۹. تصمیم‌های کلیدی (یک‌خطی؛ جزئیات در decisions log)
Modular Monolith (D-38) · shadcn/AG Grid/TanStack Router (D-39) · دو ریپو (D-40) · امضا رمز+PIN (D-41) · حسابداری فاز ۲ (D-42) · MVP = ۵ محصول (D-43) · ارائه اول شهیارکو (D-44) · **بدون تست تا فاز ۳** (D-45/61) · Cookie Auth (D-50) · IIS یک سایت + `/api` Application (D-51) · تراکنش مشترک (D-52) · Ledger (D-53) · امضا canonical (D-54) · رویه‌ها (D-55) · ۳ ماژول فاز ۰ (D-56) · ابزار (D-57) · قواعد Cursor (D-58) · یکدستی و معنای MVP (D-59) · برآورد ۴–۶ هفته و ۴–۶ ماه (D-60) · **چفت‌وبست ساختاری** (D-62) · شیوهٔ کار (D-63/64). · ~~۴ پروژه برای هر ماژول (D-66)~~ · رویداد امنیتی در تراکنش مستقل (D-67) · Data Protection پایدار (D-68) · برش مرجع B8 پس از Audit/امضا (D-69) · IIS/Windows (D-70) · چک‌لیست ۲۲ بندی (D-71) · C0 ۰٫۳ (D-72) · B8/B9 (D-73) · فاز ۰ = ۶ تا ۸ هفته (D-74) · پیش‌فرض‌های Q-* (D-75) · SQL محلی ویندوز (D-76) · **Onion مثل Planote، ۶ پروژه (D-77)** · namespace ناحیه‌ها SP1009/SP1010 (D-78) · NU1900/NU1801 خطا نیست (D-79) · Guid با IIdGenerator (D-80) · بدون float/double (D-81) · بستن دور زدن بی‌صدا (D-82) · hook pre-commit (D-83) · هش CRLF-نرمال (D-84) · بکاپ D:\Backups (D-85) · لنگرهای SP1000 و معیار B1 (D-86) · پکیج‌های DI و SqlClient تأیید شد (D-88) · latest-recommended تأیید شد (D-89) · launchSettings commit (D-90) · B1 متوقف تا تصمیم Zamin (D-91) · هستهٔ درون‌پروژه با نام‌های Zamin (D-92) · NU1900 آفلاین = پیام (D-93)

## ۱۰. پرسش‌های باز (برای product owner)
فقط بندهای ۱ تا ۳ C0 §۱۴ (اعشاری رشته، شناسهٔ عددی، Idempotency) که با پیش‌فرض ★ اجرا می‌شوند تا product owner خلافش را بگوید. Q-R با D-66 و Q-G/K/M/N/O/P/Q با D-75 بسته شد.
