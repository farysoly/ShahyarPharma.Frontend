# شهیار فارما — چفت‌وبست معماری (Architecture Guardrails)

**تاریخ:** 2026-12-02 · **وضعیت:** تصمیم Farzad (D-62 تا D-64)؛ جزئیات اجرایی (پروژهٔ Domain جدا) در Q-R منتظر تأیید نهایی است · **ریپو:** این سند در هر دو ریپو در `docs/ARCHITECTURE-GUARDRAILS.md` هم هست.

## زمینهٔ کوتاه (سند بدون فایل دیگری قابل فهم است)
شهیار فارما یک ERP برنامه‌ریزی و تولید داروسازی (GMP، 21 CFR Part 11) است: بک‌اند .NET 10 Modular Monolith روی SQL Server 2022 و IIS، فرانت React 19 + Vite + TypeScript. دو ریپوی جدا: `ShahyarPharma.Backend` و `ShahyarPharma.Frontend`. توسعه با ایجنت‌های هوش مصنوعی انجام می‌شود.

**دردی که این سند حل می‌کند (تجربهٔ Farzad):** ایجنت‌ها `DbContext` را داخل کنترلر تزریق کردند، منطق اشتباه را در Aggregate گذاشتند و قواعد CQRS/DDD را شکستند. **راه‌حل فقط «نوشتن در مستند» نیست.** قانون باید طوری ساخته شود که **تخطی کامپایل نشود** (خطای build یا lint)، بدون هیچ تست خودکار (D-45/D-61: تا فاز ۳ تست نداریم؛ بررسی build و lint و تحلیلگر کد تست نیستند).

**سه لایهٔ دفاع (هر لایه جدا از بقیه کار می‌کند):**
1. **گراف ارجاع پروژه‌ها** (کامپایلر): آنچه نباید دیده شود، اصلاً در دسترس نیست.
2. **ابزارهای زمان build:** BannedApiAnalyzers، تحلیلگر کوچک اختصاصی Roslyn، `Directory.Build.targets`، `TreatWarningsAsErrors`، `.editorconfig`.
3. **بازبینی سخت هر قدم** با چک‌لیست ثابت (بخش ۷) و «برش مرجع» به عنوان الگوی کپی‌کردنی (بخش ۵). قدم تا گذر از چک‌لیست «انجام‌شده» نیست.

---

## ۱. گراف ارجاع پروژه‌ها (بک‌اند)

هر ماژول `X` سه پروژه دارد (پیشنهاد اجرایی؛ Q-R):
- `ShahyarPharma.X.Contracts` — **رابط عمومی** ماژول. دو namespace: `…Contracts.Messages` (Commandها، Queryها و DTOهای پاسخ که فقط **لایهٔ HTTP (Host)** مصرف می‌کند) و `…Contracts.Integration` (اینترفیس‌های خواندنی و رویدادهایی که **ماژول‌های دیگر** مصرف می‌کنند).
- `ShahyarPharma.X.Domain` — Aggregate، Entity، ValueObject، Domain Service، رویداد دامنه، اینترفیس Repository. **بدون هیچ وابستگی** به EF، Dapper، ASP.NET یا شبکه.
- `ShahyarPharma.X` — Handlerها (Features)، Validatorها، پیاده‌سازی Repository، `DbContext`، پیکربندی EF، Queryهای Dapper. **همه‌چیز `internal`** به جز کلاس ثبت `XModule`.

| پروژه | فقط می‌تواند ارجاع دهد به | نتیجهٔ ساختاری |
|---|---|---|
| `SharedKernel` | هیچ‌چیز | خالص و بدون وابستگی |
| `Messaging` | SharedKernel | |
| `Persistence` | SharedKernel، Messaging | تنها جایی که EF/SqlClient/Dapper پکیج دارد (به جز ماژول‌ها) |
| `Web` | SharedKernel، Messaging | EF و Persistence را نمی‌شناسد |
| `X.Contracts` | SharedKernel، Messaging (فقط نشانگرهای `ICommand/IQuery`) | هیچ Entity و EF آنجا نیست |
| `X.Domain` | SharedKernel | **I/O در دامنه ممکن نیست** (پکیج و پروژه‌ای برای آن ندارد) |
| `X` | SharedKernel، Messaging، Persistence، `X.Contracts`، `X.Domain`، و `Y.Contracts` (فقط namespace `Integration`) ماژول‌های دیگر | هرگز به `Y` یا `Y.Domain` |
| **`ShahyarPharma.Api` (Host)** | Web، Messaging، SharedKernel، هر `X` (فقط برای `XModule.Add…`) و هر `X.Contracts` | **`X.Domain`، `Persistence` و EF/Dapper را نمی‌بیند** |
| `DbMigrator` | DbUp و فایل‌های SQL | به هیچ ماژولی ارجاع ندارد |

**چه چیزی کنترلر را از `DbContext` جدا می‌کند:** کنترلرها در Host هستند. Host فقط `X.Contracts` (پیام‌ها) و `Messaging` (`IDispatcher`) را می‌شناسد. `DbContext` در `X` و `internal` است و Host فقط `XModule` را می‌بیند؛ حتی اگر ایجنت بخواهد، نوعی برای تزریق ندارد.
- در `ShahyarPharma.Api.csproj`: `<DisableTransitiveProjectReferences>true</DisableTransitiveProjectReferences>` تا ارجاع غیرمستقیم (مثلاً Persistence از راه ماژول) برای کامپایل باز نشود.
- `InternalsVisibleTo`: **در فاز ۰ تا ۲ هیچ**. در فاز ۳ که تست می‌آید، فقط به پروژهٔ تست همان ماژول.
- `X` فقط یک نوع `public` دارد: `XModule` (با `AddXModule(IServiceCollection)` و `MapXModule`). Handlerها با assembly scan داخل همین کلاس ثبت می‌شوند.
- پکیج‌های NuGet خطرناک (EF، Dapper، SqlClient) فقط در `Persistence` و `X` در `.csproj` هستند. چون پکیج‌ها transitively جریان می‌یابند، لایهٔ ۲ (BannedSymbols با `N:`) دروازهٔ دوم است.

### بررسی ارجاع‌ها در build (`Directory.Build.targets`)
یک Target به نام `SpValidateProjectReferences` پیش از compile اجرا می‌شود و برای هر پروژه ارجاع‌های `ProjectReference` را با جدول بالا می‌سنجد و با `<Error>` می‌شکند. شکل ساده:
```xml
<Target Name="SpValidateProjectReferences" BeforeTargets="BeforeBuild">
  <ItemGroup>
    <_Ref Include="@(ProjectReference->'%(Filename)')" />
    <!-- Host نباید Domain یا Persistence داشته باشد -->
    <_Bad Include="@(_Ref)" Condition="'$(MSBuildProjectName)' == 'ShahyarPharma.Api' And ($([System.String]::Copy('%(Identity)').EndsWith('.Domain')) Or '%(Identity)' == 'ShahyarPharma.Persistence')" />
    <!-- ماژول X به ماژول دیگر (غیر Contracts) نباید ارجاع دهد (قاعدهٔ کامل در فایل واقعی) -->
  </ItemGroup>
  <Error Condition="'@(_Bad)' != ''" Text="SP-REF: ارجاع ممنوع در $(MSBuildProjectName): @(_Bad)" />
</Target>
```
قواعد کامل (اسکریپت MSBuild بخش B0): ماژول→ماژول فقط `.Contracts`؛ `.Domain`→فقط SharedKernel؛ `.Contracts`→فقط SharedKernel/Messaging؛ BuildingBlocks→هیچ ماژولی؛ Host→بدون Domain و Persistence.

---

## ۲. اجبار در زمان build (نه تست)

### ۲-۱ تنظیمات سراسری
- `Directory.Build.props`: `TreatWarningsAsErrors=true`، `Nullable=enable`، `AnalysisLevel=latest-all`، `EnforceCodeStyleInBuild=true`، `ImplicitUsings` کنترل‌شده.
- `.editorconfig`: قواعد کلیدی با شدت `error` (نه warning): `CA1812`، `CA2007` (برای کتابخانه‌ها)، `IDE0005`، `CS8602`، نام‌گذاری، و قواعد بخش ۲-۳.
- `Microsoft.CodeAnalysis.BannedApiAnalyzers` برای همهٔ پروژه‌ها، با `BannedSymbols.txt` جدا برای هر دسته پروژه (فایل‌ها در `build/banned/` و لینک‌شده؛ نه کپی).

### ۲-۲ فهرست ممنوعات (`BannedSymbols.txt`، سینتکس `T:`، `M:`، `N:`)
| دسته | ممنوع | به‌جای آن |
|---|---|---|
| **همهٔ پروژه‌ها** | `M:System.DateTime.get_Now`، `get_UtcNow`، `get_Today`؛ `T:System.DateTimeOffset` (`get_Now`) | `TimeProvider` |
| | `M:System.Net.Http.HttpClient.#ctor`، `M:System.Net.WebClient.#ctor` | `IHttpClientFactory` (فقط در ماژول یکپارچگی) |
| | `T:System.Single` | `decimal` (مقدار/مبلغ) |
| | `M:System.Guid.NewGuid` برای شناسهٔ کسب‌وکار | شناسهٔ `bigint` از DB |
| | `M:System.Threading.Thread.Sleep`، `T:System.Console` | `Task.Delay`، `ILogger` |
| | `N:Newtonsoft.Json`، `N:System.Data.SqlClient` | `System.Text.Json`، `Microsoft.Data.SqlClient` |
| | `M:System.Environment.GetEnvironmentVariable` (خارج از Host) | `IOptions<T>` |
| **همه به جز `*.Engine`** | `T:System.Double` | `decimal` (موتورهای آماری فقط اگر لازم) |
| **Host، Contracts، Domain، Web** | `N:Microsoft.EntityFrameworkCore`، `N:Dapper`، `N:Microsoft.Data.SqlClient`، `T:System.Data.Common.DbConnection` | فقط `IDispatcher` |
| **Domain** | `N:System.Net.Http`، `N:System.IO`، `N:Microsoft.AspNetCore`، `N:Microsoft.Extensions.Logging`، `T:System.TimeProvider`، `T:ShahyarPharma.Messaging.IDispatcher` | زمان و داده را Handler به‌عنوان پارامتر می‌دهد |
| **ماژول `X`** | `M:Microsoft.EntityFrameworkCore.RelationalQueryableExtensions.ExecuteUpdate*`، `ExecuteDelete*`؛ `M:…DatabaseFacade.ExecuteSql*`؛ `FromSqlRaw` برای نوشتن؛ متدهای نوشتنی Dapper (`Execute`، `ExecuteAsync`، `ExecuteScalar*`)؛ `M:Microsoft.Data.SqlClient.SqlConnection.#ctor` | Repository + `SaveChanges` توسط UnitOfWork |
| **ماژول `X`** | `N:ShahyarPharma.Y.Contracts.Messages` برای هر ماژول `Y≠X`؛ `N:ShahyarPharma.Y.Domain` | فقط `Y.Contracts.Integration` |
| **Host** | `N:ShahyarPharma.X.Contracts.Integration`، `T:…ICommandHandler`، `T:…IRepository` | |
| **ClosedXML/QRCoder** | فقط در ماژول‌هایی که لازم دارند (Reporting، Import) | |

استثنا فقط با `#pragma warning disable RS0030 // دلیل: …` و ثبت در PR و در گزارش قدم (بخش ۷)، فقط در `Persistence` و `DbMigrator`.

### ۲-۳ تحلیلگر کوچک اختصاصی `ShahyarPharma.Analyzers` (قدم B0، حدود ۳۰۰ خط)
برای قواعدی که با ممنوع‌سازی نماد قابل بیان نیست (چون به **محل کد** بستگی دارد). همه `error` هستند:

| کد | قاعده | چه چیزی را می‌گیرد |
|---|---|---|
| **SP1001** | سازندهٔ هر کلاس مشتق از `ControllerBase` فقط `IDispatcher` و `ILogger<>` می‌گیرد | تزریق `DbContext`، Repository، سرویس دامنه یا `ICurrentUser` به کنترلر |
| **SP1002** | بدنهٔ Action کنترلر **منطق ندارد**: فقط یک فراخوانی `Send/Query` و `ToActionResult`؛ بدون `if/switch/for/foreach/while/try` | منطق تجاری یا نگاشت پیچیده در کنترلر |
| **SP1003** | **Command Handler** فقط از Repository (اینترفیس Domain)، `IUnitOfWork`، Domain و Contracts استفاده می‌کند؛ `DbContext`، `SqlConnection`، Dapper و نوع‌های `*.Infrastructure.*` ممنوع. **Query Handler** فقط Dapper خواندنی و DTO؛ نوع‌های `*.Domain.*` (Aggregate) ممنوع | شکستن CQRS: Handler فرمان با SQL خام، Query که Aggregate لود می‌کند |
| **SP1004** | داخل `*.Domain`: خصوصیت‌های Entity/Aggregate فقط `private set` یا `init` نیستند؛ کلکسیون‌ها به صورت `IReadOnlyCollection` بیرون می‌آیند؛ Aggregate سازندهٔ عمومی ندارد، فقط متد `Create(...)` | «Anemic model» و تغییر مستقیم وضعیت از بیرون |
| **SP1005** | `SaveChanges*`، `BeginTransaction`، `Commit`، `Rollback` فقط در `Persistence` | commit از دل Handler |
| **SP1006** | در پروژهٔ `X` هر نوع `public` به جز `XModule` ← خطا | نشت انواع داخلی |
| **SP1007** | Aggregate نباید به Aggregate دیگر **شیء** ارجاع دهد (فقط `Id`) | گراف بزرگ و لود تنبل |
اگر نوشتن تحلیلگر در B0 سنگین شد، اولویت: SP1001، SP1003، SP1005 و SP1006 (کم‌ترین کد، بیشترین اثر)؛ بقیه با چک‌لیست بازبینی تا اضافه شدن.

### ۲-۴ «آزمایش قناری» دستی (نه تست خودکار)
در B0 پس از ساخت هر قاعده، **یک بار دستی** تخطی عمدی ساخته می‌شود (مثلاً `DbContext` در سازندهٔ یک کنترلر)، `dotnet build` باید با پیام SP-/RS0030 بشکند، و بعد تخطی برگردانده می‌شود. نتیجه (متن خطا) در `docs/PLAN.md` ثبت می‌شود. هیچ فایل تستی در ریپو نمی‌ماند.

---

## ۳. «چه چیزی کجا» (جدول قطعی)

| لایه (محل) | **وظیفه** (فقط همین) | **ممنوع** | نمونهٔ درست | نمونهٔ ممنوع |
|---|---|---|---|---|
| **Endpoint/Controller** (`Api/Controllers/<Module>/`) | نگاشت مسیر و بدنه به یک Command/Query و تحویل به Dispatcher؛ نگاشت `Result` به HTTP | منطق، `if`، DbContext، Repository، Validator دستی، `try/catch` | `=> ToActionResult(await _d.Send(cmd with { Id = id }, ct));` | `var u = await _db.Units.FindAsync(id); if (u.IsActive) …` |
| **Command/Query + DTO** (`X.Contracts/Messages`) | `record`های فقط‌داده | منطق، Entity، ارجاع به Domain | `public sealed record CreateUnitCommand(string Code, string NameFa) : ICommand<UnitDto>;` | کلاس با متد و منطق |
| **Validator** (`X/Features/…/…Validator.cs`) | اعتبار **ورودی** (طول، الگو، اجباری، فرمت) با FluentValidation؛ بدون I/O | قاعدهٔ کسب‌وکار، دسترسی به DB | `RuleFor(x=>x.Code).NotEmpty().MaximumLength(20)` | `Must(code => !_db.Units.Any(...))` (یکتایی را Handler/DB می‌سنجد) |
| **Command Handler** (`X/Features/…Handler.cs`) | **هماهنگی**: لود Aggregate از Repository، صدا زدن متد Aggregate، افزودن به Repository، برگرداندن `Result` | قاعدهٔ کسب‌وکار (باید در Aggregate باشد)، SQL، `SaveChanges`، `DbContext` | `var u = await _repo.Get(id); var r = u.Deactivate(reason, now); await _uow.Track(u); return r;` | `if (u.Status == 3 && …) u.Status = 4;` یا `_db.Database.ExecuteSql(...)` |
| **Query Handler** (`X/Features/…QueryHandler.cs`) | خواندن با Dapper و برگرداندن DTO | لود Aggregate، تغییر داده | `conn.QueryAsync<UnitRowDto>(Sql.List, p)` | `_repo.Get(id)` |
| **Aggregate/Entity** (`X.Domain`) | **ناوردایی‌های (Invariant) همین Aggregate**: اعتبار حالت، گذار مجاز، محاسبهٔ داخلی؛ همه‌چیز با متد، خطاها با `Result` | I/O، زمان سیستم، Logging، دسترسی به Aggregate دیگر، setter عمومی، ارجاع به ماژول دیگر | `public Result Deactivate(string reason, DateTime nowUtc) { if (!IsActive) return Error…; IsActive=false; … }` | `public bool IsActive { get; set; }` و تغییر از Handler |
| **Value Object** (`X.Domain`) | مقدار تغییرناپذیر با اعتبار خودش (`Quantity`، `Code`) | شناسه، I/O | `Quantity.Create("12.5", unit)` | `decimal` خام برای مقدار با واحد |
| **Domain Service** (`X.Domain`) | منطق دامنه‌ای که مال یک Aggregate نیست ولی خالص است (بین چند Aggregate **همین ماژول**) | I/O، DB | `FefoAllocator.Allocate(lots, qty)` | سرویس با `DbContext` |
| **Domain Event** | واقعهٔ رخ‌داده (`UnitDeactivated`) | منطق | `record UnitDeactivated(long UnitId)` | |
| **Event Handler** (`X/Features/…`) | واکنش درون‌ماژولی یا ماژول دیگر (از Contracts.Integration) در همان تراکنش | commit | | |
| **Engine** (`*.Engine`، پروژهٔ خالص) | محاسبهٔ خالص: ورودی `record` ← خروجی `record` (پیش‌بینی، MPS، MRP، FEFO) | I/O، زمان سیستم، EF، رندوم | `MpsEngine.Calculate(input)` | خواندن DB داخل موتور |
| **Repository (اینترفیس)** (`X.Domain`) | قرارداد لود/ذخیرهٔ Aggregate | کوئری‌های گزارشی | `Task<Unit?> Get(long id)` | `IQueryable<Unit> Query()` |
| **Repository (پیاده‌سازی) و DbContext** (`X/Infrastructure`) | نگاشت EF و ذخیره؛ **فقط اینجا** `DbContext` دیده می‌شود | قاعدهٔ کسب‌وکار | `internal sealed class UnitRepository : IUnitRepository` | `public` بودن DbContext |
| **ارتباط بین ماژول‌ها** | فقط از `Y.Contracts.Integration` (اینترفیس خواندنی یا رویداد) | `Y.Domain`، `Y.Contracts.Messages`، JOIN منطقی به جدول Y، خواندن مستقیم `DbContext` Y | `IInventoryQueries.GetReleasedStock(itemId)` | `FROM inv.Lots` در کد ماژول Planning |
| **مجوز** | `[RequirePermission("Bom.ViewFormula")]` روی Action (بررسی در Pipeline) | `if (user.Role == "QA")` | | نام نقش در کد |
| **زمان** | `TimeProvider` تزریق‌شده در Handler و پاس‌دادن `nowUtc` به Aggregate | `DateTime.Now/UtcNow` | | |
| **Audit** | خودکار (Interceptor)؛ دلیل از `AuditContext` | نوشتن دستی در `aud` | | `INSERT INTO aud…` |

**قاعدهٔ «منطق کجا؟» در یک خط:** اگر یک قانون کسب‌وکار است ← در Aggregate (یا Domain Service/Engine) و هیچ‌جای دیگر. Handler فقط می‌پرسد «آیا می‌شود؟» و ذخیره می‌کند. کنترلر فقط جاده است.

### نمونهٔ درست و ممنوع (خلاصه)
```csharp
// ✅ Controller
[HttpPost("{id}/deactivate"), RequirePermission("Reference.Units.Manage")]
public async Task<IActionResult> Deactivate(long id, DeactivateUnitCommand c, CancellationToken ct)
    => ToActionResult(await _dispatcher.Send(c with { Id = id }, ct));

// ❌ Controller (SP1001 + SP1002 می‌شکند)
public UnitsController(ReferenceDbContext db) { … }

// ✅ Handler: هماهنگی
var unit = await _units.Get(c.Id, ct);
if (unit is null) return Error.NotFound("reference.unit.not_found");
var r = unit.Deactivate(c.Reason, _time.GetUtcNow().UtcDateTime);   // قاعده در Aggregate
return r.IsFailure ? r : Result.Ok(unit.ToDto());

// ❌ Handler (SP1003): _db.Units.Where(...).ExecuteUpdate(...)  /  if (unit.UsedInBoms) …
```

---

## ۴. فرانت: خطای lint، نه توصیه

در ریپوی فرانت `eslint.config.js` (flat) با همه قواعد `error` و اجرای اجباری در `npm run check` (typecheck + lint + `api:check` + build) و hook پیش از commit (husky):

| قاعده | ابزار | چه چیزی را می‌گیرد |
|---|---|---|
| **مرز ماژول‌ها** | `eslint-plugin-boundaries` (انواع عنصر: `app`، `routes`، `module`، `shared`، `generated`) | `shared` ← `modules` ممنوع؛ ماژول فقط از `index.ts` ماژول دیگر import می‌کند؛ ماژول ← ماژول دیگر فقط از طریق `index`؛ `routes` منطق ندارد |
| **ایزوله‌سازی feature** | `boundaries/entry-point` + `no-restricted-imports` با الگوی `@/modules/*/*` | import از عمق فایل ماژول دیگر |
| **fetch خام ممنوع** | `no-restricted-globals` (`fetch`، `XMLHttpRequest`، `WebSocket` بدون اجازه) و `no-restricted-imports` (`axios`, `ky`, `got`, `superagent`) | درخواست دستی؛ استثنا فقط فایل mutator Orval: `src/shared/api/http.ts` (بخش overrides) |
| **خروجی Orval** | `no-restricted-imports` | `@/shared/api/generated/*` را فقط `src/shared/api/*` و `src/modules/*/api/*` می‌توانند import کنند؛ ویرایش دستی `generated/` با `.eslintignore` و hook: تغییر در `generated/` بدون تغییر snapshot ← شکست در `api:check` |
| **توکن/ذخیره** | `no-restricted-globals` (`localStorage`, `sessionStorage`) | ذخیرهٔ توکن یا داده GMP در مرورگر |
| **اعداد** | `no-restricted-syntax` | `parseFloat`، `Number(...)` روی مقدار decimal در `modules/**`؛ استفاده فقط از کتابخانهٔ اعشاری در `shared/lib/decimal` |
| **RTL** | `no-restricted-syntax` روی literal‌های className | `ml-`، `mr-`، `pl-`، `pr-`، `left-`، `right-`، `text-left`، `text-right` ← `ms-`، `me-`، `ps-`، `pe-`، `start-`، `end-` |
| **تاریخ** | `no-restricted-syntax` | `new Date(string)` و `toLocaleDateString` در `modules/**` ← فقط `shared/lib/date` |
| **کیفیت** | `@typescript-eslint` (`no-explicit-any`، `no-non-null-assertion`)، `import/no-cycle`، `max-lines` (250)، `react-hooks/exhaustive-deps` | |
| **TypeScript** | `tsconfig` | `strict`، `noUncheckedIndexedAccess`، `exactOptionalPropertyTypes`، `verbatimModuleSyntax` |
| **هیچ چیز هاردکد** | `no-restricted-syntax` روی آرایهٔ literal از نام وضعیت‌ها (الگوی ساده) + بازبینی | لیست ثابت وضعیت/واحد در کامپوننت |

**«برش مرجع» فرانت** (F8): صفحهٔ واحدها (grid + فرم + AuditHistoryDrawer + امضا) الگوی کپی‌کردنی است.

---

## ۵. برش مرجع (Reference Slice) = الگوی کپی‌کردنی

**بک‌اند (قدم B6):** `Reference/Units` کامل از DB تا HTTP، **پیش از هر ماژول دیگر**. هر برش بعدی با کپی از آن ساخته می‌شود (نه از حافظه). مجموعهٔ فایل‌ها:
```
ShahyarPharma.Reference.Contracts/Messages/Units/ CreateUnitCommand, UpdateUnitCommand, DeactivateUnitCommand, GetUnitQuery, ListUnitsQuery, UnitDto
ShahyarPharma.Reference.Domain/Units/             Unit (Aggregate)، UnitCode (VO)، IUnitRepository، UnitDeactivated
ShahyarPharma.Reference/Features/Units/
    CreateUnit/ (Handler، Validator)   DeactivateUnit/ (Handler، Validator)   ListUnits/ (QueryHandler، Sql)
ShahyarPharma.Reference/Infrastructure/            ReferenceDbContext، UnitConfiguration، UnitRepository
ShahyarPharma.Reference/ReferenceModule.cs         ← تنها نوع public
ShahyarPharma.Api/Controllers/Reference/UnitsController.cs
db/reference/0001_units.sql                        ← اسکریپت (idempotent، schema cfg)
```
**فرانت (قدم F8):** `src/modules/reference/{api,components,forms,pages}`.

**راهنمای کپی:** `docs/templates/NEW-SLICE.md` (در هر ریپو) شامل چک‌لیست «ساخت برش جدید»: ۱) پوشه‌ها را کپی و نام‌ها را عوض کن ۲) Command/Query در Contracts ۳) Aggregate و قاعده‌ها در Domain ۴) Repository و EF Configuration ۵) Handler و Validator ۶) Controller (یک خط) ۷) اسکریپت SQL ۸) منشأ فیلدها در `Provenance/` ۹) OpenAPI و `api:gen` فرانت ۱۰) گزارش قدم. **ایجنت مجاز نیست ساختار جدیدی اختراع کند؛ اگر نیاز دید، می‌پرسد.**

---

## ۶. شیوهٔ کار (Workflow) — چه کسی کد می‌نویسد؟

**الف) تا پایان MVP:** دستیار PM (ایجنت اصلی) **همهٔ کد را خودش می‌نویسد**، هر قدم را جدا و کوچک. بعد از هر قدم **بستهٔ بازبینی خودکفا** (`docs/review/STEP-XX.md`، قالب بخش ۸) آماده می‌کند: خلاصهٔ diff، فایل‌های لمس‌شده، چک‌لیست چفت‌وبست، راه اجرا. Farzad این بسته را به **یک ایجنت قوی بیرونی** برای code review می‌دهد. یافته‌ها به PM برمی‌گردد؛ PM آن‌ها را **triage** می‌کند (پذیرش / رد با دلیل / به تعویق) و اصلاح می‌کند. قدم تا گذر از چک‌لیست و تأیید Farzad «انجام‌شده» نیست.

**ب) بعد از MVP:** PM برای هر قدم **پرامپت دقیق و خودکفا** می‌نویسد (`docs/prompts/STEP-XX-PROMPT.md`: هدف، زمینه، فایل‌هایی که باید ساخته یا تغییر کنند، قواعد چفت‌وبست، معیار پذیرش، ممنوعات، قالب گزارش). Farzad آن را به ایجنت‌های کدنویس مختلف می‌دهد. PM خروجی را code review می‌کند، فهرست ایراد می‌دهد، حلقهٔ «اصلاح ← بازبینی» تکرار می‌شود و بعد قدم بعدی.

در هر دو حالت: قواعد این سند و چک‌لیست بخش ۷ یکسان است.

---

## ۷. چک‌لیست بازبینی ارشد هر قدم (PM پیش از هر commit)

نتیجهٔ هر بند ✅/❌ در جدول `docs/PLAN.md` (ستون «بازبینی ارشد») و در بستهٔ بازبینی ثبت می‌شود. **یک ❌ یعنی قدم «انجام‌شده» نیست.**

**الف) عمومی**
1. کمترین تغییر ممکن: فقط فایل‌های همین قدم؛ بدون refactor ناخواسته؛ `git diff --stat` با شرح قدم می‌خواند.
2. هیچ پکیج، پروژه، migration یا تنظیم جدید بدون اجازه نیامده است.
3. هیچ فایل تست و هیچ پکیج تست نیست (D-45/D-61).
4. هیچ مقدار هاردکد برای لیست/وضعیت/واحد (D-25)؛ «معنای سیستمی» فقط ثابت مجاز است.
5. `docs/PLAN.md` و `docs/review/STEP-XX.md` به‌روز شد؛ تصمیم‌های جدید با شناسهٔ D در `spec/10-decisions-log.md` ثبت شد.

**ب) بک‌اند**
6. `dotnet build -warnaserror` بدون هشدار؛ گراف ارجاع و BannedSymbols و تحلیلگر SP1xxx همه پاس.
7. **کنترلر:** فقط `IDispatcher`+`ILogger`، یک خط، بدون `if`؛ مجوز با `[RequirePermission]`.
8. **Handler:** orchestration فقط؛ هیچ قاعدهٔ کسب‌وکار؛ Command از Repository، Query از Dapper؛ commit فقط توسط Decorator.
9. **Aggregate:** ناوردایی همان Aggregate، بدون setter عمومی، بدون I/O و زمان سیستم، خطا با `Result`.
10. **داده:** `rowversion` و `If-Match`، `Idempotency-Key` برای POST اثردار، `decimal` به‌صورت رشته در JSON، زمان UTC فقط از `TimeProvider`.
11. **GMP:** نوشتن داده GMP با `changeReason`، Audit خودکار، حذف فیزیکی نیست، منشأ فیلدها ثبت شد، فرمول با مجوز و ماسک.
12. **SQL:** اسکریپت `db/<ماژول>/NNNN_…sql` idempotent، قابل‌اجرا در SSMS، Collation/tempdb رعایت شد، FK بین schema مجاز ولی JOIN منطقی در کد نیست.
13. **OpenAPI:** `contracts/openapi.v1.json` به‌روز؛ `oasdiff breaking` سبز یا تغییر شکستنی تأییدشده؛ `info.version` شامل commit.
14. **مرز ماژول:** ارجاع فقط `Y.Contracts.Integration`؛ هیچ نوع `public` اضافه نیست (SP1006).

**پ) فرانت**
15. `npm run check` سبز (typecheck، lint با صفر هشدار، `api:check`، build).
16. فقط hookهای تولیدشدهٔ Orval؛ بدون fetch؛ `generated/` دست‌نخورده.
17. مرز ماژول و feature رعایت شد؛ فایل ≤ ۲۵۰ خط؛ کلاس‌های logical؛ تاریخ/اعداد فقط از `shared/lib`.
18. UI: RTL درست، حالت‌های loading/خطا/خالی، `<Can>`، متن فقط از کلید ترجمه.

**ت) شواهد**
19. خروجی build/lint، اسکرین‌شات یا `curl` طبق چک‌لیست همان قدم در بستهٔ بازبینی است؛ در صورت لزوم «شاهد لینوکس نهایی نیست؛ ویندوز/IIS» (D-51) ذکر شده است.
20. هر **استثنای ممنوعات** (`#pragma`) و هر انحراف از الگو در بخش «انحراف‌ها» با دلیل ثبت شد.

---

## ۸. قالب «بستهٔ بازبینی» — `docs/review/STEP-XX.md`

```markdown
# بستهٔ بازبینی — قدم <XX>: <عنوان>
تاریخ (تهران): … · شاخه/commit: … · ریپو: Backend|Frontend

## ۱. زمینه برای بازبین (خودکفا، بدون فایل دیگر)
شهیار فارما: ERP تولید داروسازی (GMP, 21 CFR Part 11)، .NET 10 Modular Monolith + SQL Server 2022 + IIS؛ React 19 + Vite + TS.
قواعد سخت: (۱) کنترلر فقط Dispatcher؛ (۲) منطق فقط در Aggregate؛ (۳) CQRS: نوشتن EF+Repository، خواندن Dapper؛ (۴) بدون تست خودکار تا فاز ۳؛ (۵) هیچ چیز هاردکد نیست؛ (۶) ماژول‌ها فقط از Contracts.Integration؛ (۷) decimal/UTC/rowversion/idempotency طبق C0.
## ۲. هدف قدم و معیار پذیرش
## ۳. خلاصهٔ تغییر (۵ تا ۱۰ خط)
## ۴. فایل‌های لمس‌شده (گروه‌بندی‌شده، هر کدام یک خط هدف)
## ۵. تصمیم‌ها (D-xx / ADR) و انحراف‌ها از الگو (با دلیل)
## ۶. چک‌لیست چفت‌وبست (بند ۱ تا ۲۰ با ✅/❌ و شاهد)
## ۷. اسکریپت‌های SQL و تغییر API (نام فایل‌ها، خروجی oasdiff)
## ۸. نحوهٔ اجرا و راستی‌آزمایی (دستورها، خروجی مورد انتظار، اسکرین‌شات)
## ۹. پرسش‌های مشخص از بازبین بیرونی
## ۱۰. یافته‌های بازبین (پر می‌شود)
| # | شدت | فایل:خط | مشکل | triage PM (پذیرش/رد/تعویق + دلیل) | commit اصلاح |
## ۱۱. نتیجهٔ نهایی: پاس ✅ / نیازمند اصلاح ❌ — تأیید Farzad: …
```
**قالب پرامپت بعد از MVP (`docs/prompts/STEP-XX-PROMPT.md`):** عنوان و هدف · زمینهٔ خودکفا · فایل‌های دقیق برای ساخت/تغییر (از روی برش مرجع) · قواعد چفت‌وبست مرتبط (بخش ۲ تا ۴) · معیار پذیرش · ممنوعات (پکیج جدید، تست، تغییر قرارداد، پوشهٔ جدید) · نحوهٔ گزارش (قالب بستهٔ بازبینی).

---

## ۹. سؤال‌های مشخص برای بازبین
1. گراف ارجاع (Host بدون Domain/Persistence + `DisableTransitiveProjectReferences` + `internal` + یک نوع public) واقعاً از تزریق `DbContext` در کنترلر جلوگیری می‌کند؟ کدام راه‌های دور زدن می‌ماند (reflection، `dynamic`، `IServiceProvider.GetService`)؟
2. تحلیلگر SP1001–SP1007 کافی و عملی است یا بهتر است پروژهٔ چهارم (`X.Infrastructure`) باشد؟
3. جدول «چه چیزی کجا»: منطق Domain Service بین Aggregateهای یک ماژول و نقش Handler در Event Handlerها درست جدا شده؟
4. تقسیم Contracts به `Messages` و `Integration` + `N:` ban آیا از «Contracts خدای همه» جلوگیری می‌کند؟
5. قواعد lint فرانت (boundaries، ban fetch، ban توکن در storage) کجا ضعیف است؟
6. شیوهٔ کار دو مرحله‌ای (PM می‌نویسد + بازبین بیرونی؛ بعد از MVP پرامپت و بازبینی) و قالب بستهٔ بازبینی: چه چیزی کم است؟
