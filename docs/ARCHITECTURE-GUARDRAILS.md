# شهیار فارما — چفت‌وبست معماری (Architecture Guardrails)

**تاریخ:** 2026-12-02 · **وضعیت:** تصمیم product owner (D-62 تا D-64، D-71، **D-77 ساختار Onion** که جایگزین D-65/D-66 شد، D-78 تا D-86 بازبینی ۳)؛ در B0 پیاده‌سازی و با قناری‌ها نشان داده شد (شواهد قناری در `docs/PLAN.md` ریپوی بک‌اند) · **ریپو:** این سند در هر دو ریپو در `docs/ARCHITECTURE-GUARDRAILS.md` هم هست.

> **D-168 (پکیج‌سازی):** قواعد این سند بی‌تغییر است، اما پیاده‌سازی آن‌ها حالا در پکیج `Shahyar.Build` (ریپوی `Shahyar.Platform.Backend`: `tools/Shahyar.Analyzers`، `build/Shahyar.Build/`) و برای فرانت در `@shahyar/eslint-config` و `@shahyar/guard-scripts` است. هرجا نوشته شده `tools/ShahyarPharma.Analyzers`، `build/Anchors.txt` یا `build/banned/`، منظور همان فایل در ریپوی پلتفرم است؛ نقش پروژه = پسوند نام بعد از `$(SpProduct).`. کد `Common/` و ناحیه‌های فاز ۰ در پکیج‌های `Shahyar.*` هم‌لایه است.

## زمینهٔ کوتاه (سند بدون فایل دیگری قابل فهم است)
شهیار فارما یک ERP برنامه‌ریزی و تولید داروسازی (GMP، 21 CFR Part 11) است: بک‌اند .NET 10 با ساختار Onion (Modular Monolith با ناحیه‌های کسب‌وکار به‌صورت پوشه/namespace) روی SQL Server 2022 و IIS، فرانت React 19 + Vite + TypeScript. دو ریپوی جدا: `ShahyarPharma.Backend` و `ShahyarPharma.Frontend`. توسعه با ایجنت‌های هوش مصنوعی انجام می‌شود.

**دردی که این سند حل می‌کند (تجربهٔ product owner):** ایجنت‌ها `DbContext` را داخل کنترلر تزریق کردند، منطق اشتباه را در Aggregate گذاشتند و قواعد CQRS/DDD را شکستند. **راه‌حل فقط «نوشتن در مستند» نیست.** قانون باید طوری ساخته شود که **تخطی کامپایل نشود** (خطای build یا lint)، بدون هیچ تست خودکار (D-45/D-61: تا فاز ۳ تست نداریم؛ بررسی build و lint و تحلیلگر کد تست نیستند).

**سه لایهٔ دفاع (هر لایه جدا از بقیه کار می‌کند):**
1. **گراف ارجاع پروژه‌ها** (کامپایلر): آنچه نباید دیده شود، اصلاً در دسترس نیست.
2. **ابزارهای زمان build:** BannedApiAnalyzers، تحلیلگر کوچک اختصاصی Roslyn، `Directory.Build.targets`، `TreatWarningsAsErrors`، `.editorconfig`.
3. **بازبینی سخت هر قدم** با چک‌لیست ثابت (بخش ۷) و «برش مرجع» به عنوان الگوی کپی‌کردنی (بخش ۵). قدم تا گذر از چک‌لیست «انجام‌شده» نیست.

---

## ۱. ساختار Onion و گراف ارجاع پروژه‌ها (بک‌اند) — D-77 (جایگزین D-65/D-66)

ساختار کلاسیک Onion مثل پروژهٔ Planote (کاربر): **۶ پروژه برای کل سیستم** (نه چند پروژه برای هر ماژول). «ماژول/ناحیهٔ کسب‌وکار» (Area) = **پوشه و namespace** داخل هر پروژه؛ فاز ۰: `IdentityAccess`، `Reference`، `Compliance`. هستهٔ مشترک (Shared Kernel) پروژهٔ جدا نیست؛ پوشهٔ `Common/` در هر پروژه است.

```
                ┌───────────────────────────────────────────────┐
                │  ۳. Endpoints (بیرونی‌ترین لایه)               │
                │     Endpoints.API — کنترلرها، Program.cs       │
                │  ┌─────────────────────────────────────────┐  │
                │  │  ۲. Infra (داده)                         │  │
                │  │   Sql.Commands (EF، نوشتن، تنها DbContext)│  │
                │  │   Sql.Queries  (Dapper، فقط خواندن)        │  │
                │  │  ┌───────────────────────────────────┐  │  │
                │  │  │  ۱. Core (هسته)                     │  │  │
                │  │  │   ApplicationService (Handlerها)    │  │  │
                │  │  │   ┌───────────┐  ┌──────────────┐   │  │  │
                │  │  │   │  Domain   │  │  Contracts   │   │  │  │
                │  │  │   │ (بدون I/O)│  │ (فقط داده)    │   │  │  │
                │  │  │   └───────────┘  └──────────────┘   │  │  │
                │  │  └───────────────────────────────────┘  │  │
                │  └─────────────────────────────────────────┘  │
                └───────────────────────────────────────────────┘
        وابستگی‌ها همیشه رو به داخل‌اند؛ هسته هیچ لایهٔ بیرونی را نمی‌شناسد.
```

**درخت پوشه‌ها:**
```
src/
  1.Core/
    ShahyarPharma.Core.Domain/              Common/  IdentityAccess/  Reference/  Compliance/
    ShahyarPharma.Core.Contracts/           Common/  IdentityAccess/  Reference/  Compliance/   (+ <Area>/Integration/)
    ShahyarPharma.Core.ApplicationService/  Common/  IdentityAccess/  Reference/  Compliance/
  2.Infra/Data/
    ShahyarPharma.Infra.Data.Sql.Commands/  Common/ (DbContext، UnitOfWork)  <Area>/ (Repository، Configs)   SqlCommandsModule.cs
    ShahyarPharma.Infra.Data.Sql.Queries/   Common/  <Area>/ (Read Storeهای Dapper)
  3.Endpoints/
    ShahyarPharma.Endpoints.API/            Program.cs  Common/ (BaseApiController، ProblemDetails، Middleware؛ B2)  <Area>/ (کنترلرها)
tools/
  ShahyarPharma.Analyzers/                  تحلیلگر Roslyn (SP1000–SP1016)
  ShahyarPharma.DbMigrator/                 (B3) DbUp
db/<area>/NNNN_*.sql   build/   scripts/   .githooks/   contracts/   docs/
```
پوشهٔ `tests/` نداریم (D-45/D-61؛ در فاز ۳ اضافه می‌شود).

**گراف ارجاع (`build/ReferenceMap.txt`، اجبار با SP-REF):**

| پروژه | فقط می‌تواند ارجاع دهد به | نتیجهٔ ساختاری |
|---|---|---|
| `Core.Domain` | هیچ‌چیز | **I/O در دامنه ممکن نیست** |
| `Core.Contracts` | هیچ‌چیز | فقط `record`های داده؛ Entity و EF آنجا نیست |
| `Core.ApplicationService` | Domain، Contracts | EF/Dapper/SQL را نمی‌بیند |
| `Infra.Data.Sql.Commands` | Domain، Contracts، ApplicationService | **تنها جای `DbContext`** و پکیج EF |
| `Infra.Data.Sql.Queries` | Contracts، ApplicationService | Dapper فقط خواندنی؛ Domain را نمی‌بیند |
| `Endpoints.API` | ApplicationService، Contracts، Sql.Commands، Sql.Queries | Domain را برای کامپایل نمی‌بیند (فقط ارجاع مستقیم کامپایل می‌شود) |
| `tools/ShahyarPharma.Analyzers` | هیچ‌چیز (netstandard2.0) | |
| `tools/ShahyarPharma.DbMigrator` (B3) | هیچ پروژه‌ای | فقط DbUp و فایل‌های SQL |

**هر `ProjectReference`** باید یک خط `From -> To` در `build/ReferenceMap.txt` باشد؛ هدف `SpValidateProjectReferences` در `Directory.Build.targets` با **`SP-REF`** می‌شکند. `SpCompileOnlyDirectReferences`: فقط ارجاع‌های مستقیم کامپایل می‌شوند (ارجاع گذرا مثل API ← Domain از راه ApplicationService برای کامپایل دیده نمی‌شود). **نقش پروژه** (`SpRole`) از روی نام دقیق در `Directory.Build.targets` (که بعد از csproj import می‌شود و قابل بازنویسی نیست) تعیین می‌شود: Domain، Contracts، ApplicationService، SqlCommands، SqlQueries، Api، Tool، Analyzer؛ نام خارج از این فهرست با **`SP-ROLE`** می‌شکند.

**قاعدهٔ namespace ناحیه‌ها (D-78، SP1009/SP1010، فهرست ناحیه‌ها در `build/Areas.txt`):**
- هر نوع در `ShahyarPharma.<Project>.<Area|Common>[.…]` است (SP1010)؛ namespace باید با نام assembly شروع شود؛ ریشهٔ پروژه فقط `Program` یا کلاس Module را می‌پذیرد؛ ناحیهٔ ثبت‌نشده در `Areas.txt` خطاست.
- کد ناحیهٔ X فقط از namespaceهای **خود X**، **`Common`** و **`ShahyarPharma.Core.Contracts.<Y>.Integration`** ناحیه‌های دیگر استفاده می‌کند (SP1009). مثال: `ApplicationService.Reference` ← `Domain.Compliance` = خطا؛ ← `Contracts.Compliance.Integration` = مجاز.
- ساختار Contracts هر ناحیه (الگوی Planote): `Contracts/<Area>/{Commands, Queries, ReadModels}` (فقط API و ApplicationService مصرف می‌کنند) و `Contracts/<Area>/Integration` (اینترفیس‌ها و رویدادهایی که ناحیه‌های دیگر مصرف می‌کنند).

**چه چیزی کنترلر را از `DbContext` جدا می‌کند (چهار دروازهٔ مستقل):**
1. `SpCompileOnlyDirectReferences`: API فقط ApplicationService/Contracts/Sql.* را مستقیم می‌بیند؛ Domain برای کامپایل API دیده نمی‌شود.
2. `DbContext` در `Sql.Commands/Common` و `internal` است؛ تنها نوع public در Sql.Commands کلاس `SqlCommandsModule` است (SP1006).
3. پکیج EF گذرا به API می‌رسد؛ پس BannedSymbols نقش Api نوع `DbContext`، `DbSet`، `IDbConnection` و Dapper را ممنوع می‌کند (RS0030). همچنین **Minimal API** (`Map*`، `Results`، `TypedResults`) و **service locator** (`HttpContext.RequestServices`، `GetService/GetRequiredService`، `ActivatorUtilities`) ممنوع است (بازبینی ۳ #۴)؛ فقط `Program.cs` (ریشهٔ ترکیب) در فهرست مجاز است.
4. SP1001 سازندهٔ کنترلر را به `ICommandDispatcher`، `IQueryDispatcher` و `ILogger<>` محدود می‌کند و `[FromServices]` را هم می‌گیرد.

### نام‌های لنگر (Anchor) — هستهٔ مشترک B1 با نام‌های سبک Zamin (SP1000، D-86، D-92)
هسته **درون‌پروژه** نوشته شده (بدون پکیج Zamin) ولی نام‌ها و شکلش مثل Planote است (جدول نگاشت: `docs/review/STEP-B1.md`). فهرست کامل در `build/Anchors.txt` (`enforce=true`):
- **`Core.Domain.Common`:** `Entity<TId>` · `AggregateRoot<TId>` · `BaseValueObject<T>` · `IDomainEvent` · `ICommandRepository<TAggregate,TId>` (پورت نوشتن؛ چون Contracts نمی‌تواند Domain را ببیند، برخلاف Zamin اینجاست؛ **بدون Commit**، D-52) · `DomainStateException` (+ `InvalidValueObjectStateException`، `Guard`)
- **`Core.Contracts.Common`:** `ICommand` / `ICommand<TData>` · `IQuery<TData>` · `IQueryRepository` (نشانگر پورت خواندنی؛ مثل Planote در Contracts تا Sql.Queries بدون دیدن Domain پیاده‌اش کند) · `ApplicationServiceResult` · `CommandResult` / `CommandResult<TData>` · `QueryResult<TData>` · `ApplicationServiceError` (همان `Error` در C0 §6؛ نام C# به‌خاطر CA1716) · `ErrorType` (مقدار = کد HTTP جدول C0 §6) · `FieldError` · `ErrorCodes`
- **`Core.ApplicationService.Common`:** `ICommandDispatcher` · `IQueryDispatcher` · `ICommandHandler<…>` · `IQueryHandler<…>` · `CommandHandler<…>` · `QueryHandler<…>` · `CommandDispatcherDecorator` · `QueryDispatcherDecorator` · `IClock` · `IIdGenerator`؛ ثبت DI با `ApplicationServiceModule.AddApplicationService()` (شرح خط لوله: `docs/messaging.md`)

SP1000 اگر نوعی با **همان نام ولی namespace دیگر** ساخته شود (near-miss) می‌شکند و چون `enforce=true` است، نبودِ هر لنگر هم خطاست. - **`Endpoints.API.Common`** (B2): `BaseApiController` (همهٔ کنترلرها از آن مشتق می‌شوند، SP1013؛ `ToActionResult`/`ToCreatedResult`).

قناری‌های ۶ تا ۱۱، ۴۶ تا ۴۹، ۶۲ تا ۷۱ و ۷۳ تا ۸۱ با انواع واقعی اجرا شده‌اند (`docs/review/STEP-B1.md`، `docs/review/STEP-B2.md`).

---

## ۲. اجبار در زمان build (نه تست)

### ۲-۱ تنظیمات سراسری
- `Directory.Build.props`: `TreatWarningsAsErrors`، `MSBuildTreatWarningsAsErrors`، `CodeAnalysisTreatWarningsAsErrors`، `RunAnalyzers` صریحاً روشن؛ `Nullable=enable`؛ `AnalysisLevel=latest-recommended`؛ `EnforceCodeStyleInBuild=true`. **استثنای خطا فقط `NU1900;NU1801`** (D-79: خطای دسترسی به فید NuGet در محیط آفلاین/ویندوز نباید build را بشکند؛ هشدار آسیب‌پذیری واقعی NU1901–NU1904 خطا می‌ماند). **D-93:** `NU1900` (که فقط وقتی منبع آسیب‌پذیری در دسترس نیست رخ می‌دهد) با **`NoWarn` سراسری** خاموش است تا build ویندوز صفر هشدار باشد. `MSBuildWarningsAsMessages` کافی نبود (در build `.slnx` هشدار restore در زمینهٔ راه‌حل ثبت می‌شود)؛ `NoWarn` را خود NuGet می‌خواند (CLI، VS، Rider). هزینه: کاملاً بی‌صداست و build آفلاین نشان نمی‌دهد ممیزی انجام نشد؛ پیش از هر انتشار روی شبکهٔ آزاد `dotnet list package --vulnerable --include-transitive` اجرا شود. فهرست `NoWarn` و `WarningsAsMessages` با SP-SETTINGS قفل است (فقط NU1900 افزوده شد؛ `-p:NoWarn=NU1901` خطاست، قناری ۷۲؛ قناری ۷۰) و `NuGetAudit=false` هم خطاست.
- **CA1812 (کلاس internal بدون نمونه‌سازی)** فقط در سه پروژهٔ ApplicationService، Sql.Commands و Sql.Queries خاموش است (`.editorconfig`): Handler، Validator، Repository و قدم‌های Dispatcher کلاس‌های internal هستند که فقط با قرارداد DI ساخته می‌شوند؛ CA1812 ثبت بازتابی را نمی‌بیند و public کردنشان را SP1006 ممنوع کرده است. بقیهٔ پروژه‌ها error می‌ماند.
- `.editorconfig`: قواعد کلیدی با شدت `error` (`IDE0005`، `CS8602`، نام‌گذاری، SP1000–SP1016).
- `Microsoft.CodeAnalysis.BannedApiAnalyzers` برای همهٔ پروژه‌ها، با `build/banned/BannedSymbols.All.txt` + فایل نقش (`Domain`، `Contracts`، `ApplicationService`، `SqlCommands`، `SqlQueries`، `Api`)، وصل‌شده از `Directory.Build.targets`.

### ۲-۲ فهرست ممنوعات (`build/banned/BannedSymbols.<نقش>.txt`)
| دسته | ممنوع | به‌جای آن / سیاست |
|---|---|---|
| **همه** | `DateTime.Now/UtcNow/Today`، `DateTimeOffset.Now/UtcNow` | `TimeProvider` تزریق‌شده |
| | `HttpClient` (سازنده)، `WebClient` | `IHttpClientFactory` (فقط ناحیهٔ یکپارچگی) |
| | `Thread.Sleep`، `Console` | `Task.Delay`، `ILogger<T>` |
| | `Guid.NewGuid`، `Guid.CreateVersion7` | **D-80:** کلید کسب‌وکار `bigint` از DB؛ شناسهٔ فنی (Correlation، Idempotency) از `IIdGenerator` (B1) که `Guid.CreateVersion7(time)` با زمان `TimeProvider` می‌سازد |
| | `float`/`double` (`T:System.Single`، `T:System.Double` + **SP1011** برای کلیدواژه، literal و `var`) | **D-81:** `decimal`؛ موتور آماری‌ای که واقعاً double بخواهد = پروژهٔ جدا با تأیید product owner |
| | `TransactionScope` | **D-52:** یک تراکنش برای هر درخواست، commit فقط با Decorator در `Sql.Commands/Common` |
| | `Newtonsoft.Json`، `System.Data.SqlClient` | `System.Text.Json`، `Microsoft.Data.SqlClient` |
| **Domain** | EF، Dapper، SqlClient، `DbConnection`، ASP.NET، Logging، DI، `System.Net.Http`، `System.IO`، `TimeProvider`، `Random`، `Environment` | زمان و داده را Handler به‌عنوان پارامتر می‌دهد |
| **Contracts** | EF، Dapper، SqlClient، `DbConnection`، ASP.NET، `System.IO`، `TimeProvider`، `Environment` | فقط داده |
| **ApplicationService** | EF، Dapper، SqlClient، `DbConnection`، ASP.NET، `System.IO`، `Environment` | فقط Repository و پورت خواندنی |
| **Sql.Commands** | `ExecuteUpdate/Delete*`، `ExecuteSql*`، `SqlQuery*`، `FromSqlRaw/Interpolated/FromSql`، `SqlCommand`، `SqlBulkCopy`، `DbCommand/IDbCommand.ExecuteNonQuery*`، سازندهٔ `SqlConnection`، Dapper، MVC، `Environment` | Repository + `SaveChanges` فقط با UnitOfWork (D-52)؛ استثنا فقط `Sql.Commands/Common/**` در `SuppressionAllowList.txt` |
| **Sql.Queries** | EF، Dapper `Execute*/ExecuteScalar*/ExecuteReader`، همان فهرست SQL خام، MVC، `Environment` | فقط `Query*` Dapper |
| **Api** | `DbContext`، `DbSet`، EF، Dapper، SqlClient، `DbConnection`؛ Minimal API (`EndpointRouteBuilderExtensions`، `MapExtensions`، `MapWhenExtensions`، `RunExtensions`، `Results`، `TypedResults`)؛ `HttpContext.RequestServices`، `GetService/GetRequiredService/GetServices`، keyed، `ActivatorUtilities` | کنترلر + `IDispatcher`؛ `MapControllers()` مجاز |

### ۲-۳ تحلیلگر اختصاصی `tools/ShahyarPharma.Analyzers` (همه `error`)
| کد | قاعده | چه چیزی را می‌گیرد |
|---|---|---|
| **SP1000** | نام‌های لنگر (`build/Anchors.txt`): near-miss همیشه؛ نبودِ لنگر وقتی `enforce=true`؛ نبودِ فایل‌های داده (`Areas.txt`، `Anchors.txt`، `SuppressionAllowList.txt`) | تحلیلگر «کور» به‌خاطر نام اشتباه |
| **SP1001** | سازندهٔ کنترلر فقط `ICommandDispatcher`، `IQueryDispatcher` و `ILogger<>`؛ `[FromServices]` ممنوع | تزریق `DbContext`/Repository به کنترلر |
| **SP1002** | Action کنترلر منطق ندارد (بدون `if/switch/for/try/…`، حداکثر ۲ دستور) | منطق در کنترلر |
| **SP1003** | هر Handler: بدون `DbConnection`/EF/Dapper، بدون `IServiceProvider` (service locator) و بدون `ICommandDispatcher`/`IQueryDispatcher` (Handler پیام دیگری نمی‌فرستد)؛ Command Handler بدون `IQueryRepository`؛ Query Handler بدون `ICommandRepository` و **بدون هیچ نوعی از Core.Domain** | شکستن CQRS، خط لولهٔ تودرتو |
| **SP1004** | در Domain: بدون setter عمومی/internal روی Entity، Aggregate و **Value Object**؛ **Aggregate سازندهٔ public/internal ندارد** (حتی سازندهٔ ضمنی) و فقط با `Create(...)` ساخته می‌شود؛ **کلکسیون تغییرپذیر عمومی** (`List<>`، آرایه، `ICollection<>`…) ممنوع، فقط `IReadOnlyCollection/IReadOnlyList` | Anemic model |
| **SP1005** | `SaveChanges*`، `BeginTransaction`، `Commit`، `Rollback` فقط در `Sql.Commands/Common` (DbMigrator مستثنا) | commit از دل Handler/Repository |
| **SP1006** | ApplicationService: public فقط `Common` و `ApplicationServiceModule`؛ Sql.Commands/Sql.Queries: فقط `SqlCommandsModule`/`SqlQueriesModule` public | نشت انواع داخلی |
| **SP1007** | Aggregate، Entity، Value Object و Domain Event به Aggregate (دیگر) شیء ارجاع نمی‌دهند (فقط Id) | گراف بزرگ |
| **SP1008** | `#pragma warning disable` خارج از `build/SuppressionAllowList.txt`، `#nullable disable`، `[SuppressMessage]`/`[UnconditionalSuppressMessage]`، `[GeneratedCode]`/`[CompilerGenerated]`، سربرگ `<auto-generated>` و نام‌های `*.g.cs`/`*.designer.cs` در فایل دست‌نوشته | دور زدن بی‌صدای تحلیلگرها |
| **SP1009** | مرز ناحیه‌ها (D-78) | استفاده از Domain/Commands ناحیهٔ دیگر |
| **SP1010** | جای namespace (D-78) | نوع بیرون از `<Project>.<Area|Common>` یا ناحیهٔ ثبت‌نشده |
| **SP1011** | float/double (D-81) | کلیدواژه، literal اعشاری بدون `m`، `var` استنتاجی، فراخوانی با خروجی double |
| **SP1012** | Validator (هر پیاده‌سازی `FluentValidation.IValidator`) فقط شکل ورودی را می‌سنجد: بدون DbContext/Dapper/SqlClient، بدون `IQueryRepository`/`ICommandRepository`، بدون `IServiceProvider` و بدون Dispatcher (D-94) | سنجش یکتایی/وجود در Validator |
| **SP1013** | هر کنترلر غیرانتزاعی از `Endpoints.API.Common.BaseApiController` مشتق می‌شود (B2) | دور زدن نگاشت یکسان Result به ProblemDetails |
| **SP1014** (D-124) | هر action کنترلر مجوزش را اعلام می‌کند: `[RequirePermission(<Area>Permissions.X)]`، `[AllowAnonymous]` یا `[Authorize(Policy = ...)]` (روی action یا کنترلر)؛ کد مجوز ناشناخته در `[RequirePermission]` شروع API و تولید OpenAPI در build را متوقف می‌کند (D-120) | endpoint بی‌مجوز (فقط «واردشده») |
| **SP1015** (D-125) | رجیستری قابلیت‌ها `docs/CAPABILITIES.md` = کد، دوطرفه: Command/Query/Handler/endpoint ثبت‌نشده، ردیف بی‌کد، verb+route یا operationId یا نام نوع درخواست تکراری، Handler دوم، یک درخواست در دو endpoint، ناهمخوانی operationId/درخواست/مجوز/Handler، ستون «هدف» خالی | **کار تکراری** (API دوم برای قابلیت موجود) |
| **SP1016** (B6، D-130) | هر Command که `IfMatch` دارد (تغییر موجودیت موجود) `IChangeReasonCommand` را پیاده می‌کند (`string? ChangeReason`) | تغییر داده بدون دلیل در Audit |
| **SP-AUDIT** (B6، زمان اجرا مثل SP-SCHEMA) | ساخت مدل EF: هر ویژگی با پسوند `Hash/Secret/Token/Pin/Salt` باید `.IsAuditMasked()` باشد؛ ذخیرهٔ Audit بیرون از تراکنش درخواست ← استثنا | راز خام در ردپای ممیزی؛ ردیف Audit جدا از تغییر |
| **Compliance check** (B6، DbMigrator پس از هر مهاجرت) | هر جدول `aud`/`sig` append-only Ledger؛ `DENY UPDATE, DELETE` نقش برنامه روی آن schemaها | جدول ممیزی قابل‌ویرایش |

**فهرست مجاز suppress (`build/SuppressionAllowList.txt`، قالب `glob | ids | دلیل`):** فقط `Sql.Commands/Common/**` (RS0030)، `tools/ShahyarPharma.DbMigrator/**` (RS0030) و `Endpoints.API/Program.cs` (RS0030 برای ریشهٔ ترکیب). افزودن خط = تغییر چفت‌وبست (manifest).

### ۲-۴ «آزمایش قناری» دستی (نه تست خودکار)
پس از ساخت هر قاعده، تخطی عمدی ساخته می‌شود، `dotnet build` باید با پیام SP-/RS0030 بشکند، و تخطی برگردانده می‌شود. اسکریپت قناری **بیرون از ریپو** است (فایل تستی در ریپو نمی‌ماند) و نتیجه (متن خطا) در `docs/PLAN.md` و بستهٔ بازبینی ثبت می‌شود.

### ۲-۵ manifest چک‌سام فایل‌های چفت‌وبست (D-71، D-84)
فایل‌های محافظت‌شده: `global.json`، `Directory.Build.props/targets`، `Directory.Packages.props`، `.editorconfig`، `.gitattributes`، همهٔ `build/**` (جز خود manifest)، `scripts/guardrails.*`، `.githooks/*` و پروژهٔ Analyzers. هش SHA-256 در `build/guardrails.sha256`؛ **پیش از هش، CRLF به LF تبدیل می‌شود** (D-84) تا checkout ویندوز SP-GUARD اشتباه ندهد. هدف `SpVerifyGuardrails` در هر build می‌سنجد و با **`SP-GUARD`** می‌شکند (کلید خاموش‌کردن ندارد). تغییر آگاهانه: ویرایش ← `pwsh scripts/guardrails.ps1 update` (یا `.sh`) ← گزارش با دلیل (بند ۲۱).

### ۲-۶ بستن راه‌های دور زدن بی‌صدا (D-82، بازبینی ۳ #۱)
- **SP-PROJ:** محتوای هر csproj با XPath فهرست سفید سنجیده می‌شود: فقط `ProjectReference`، `PackageReference`، `FrameworkReference` (هیچ `PropertyGroup`، `NoWarn`، `Analyzer`، `Import` یا Target).
- **SP-SETTINGS:** مقادیر **ارزیابی‌شده** (نه متن فایل) سنجیده می‌شوند: `TreatWarningsAsErrors`، `RunAnalyzers`، `EnforceCodeStyleInBuild`… روشن؛ `NoWarn` فقط از فهرست مجاز؛ `WarningsNotAsErrors` فقط `NU1900;NU1801`؛ `@(Analyzer)` باید ShahyarPharma.Analyzers و BannedApiAnalyzers را داشته باشد؛ اگر `Directory.Build.targets` import نشود (`ImportDirectoryBuildTargets=false`) هدف سمت props می‌شکند.
- **SP-PKG** (D-94): `PackageReference` هر csproj با `build/PackageMap.txt` (پروژه ← پکیج‌های مجاز) سنجیده می‌شود؛ نسخه فقط در `Directory.Packages.props`. پکیج تازه = تأیید product owner + یک خط در PackageMap (فایل محافظت‌شده).
- **SP-OPENAPI** (D-98، C0 §12): هر build `contracts/openapi.v1.json` را می‌سازد؛ `operationId` تکراری build را می‌شکند؛ hook با `scripts/openapi-check.*` فایل stage‌نشده یا تغییر شکستنی در برابر آخرین `api-release-*` (oasdiff) را رد می‌کند.
- **SP-SQL** (B3، D-70): `DbMigrator --check-scripts` (در pre-commit و پیش از هر اجرا) اسکریپت بدون BOM، رشتهٔ غیر ASCII بدون `N'...'`، پوشهٔ بیرون از `DbMigrator:ScriptGroups` و نام نادرست را رد می‌کند (`ScriptCatalog.cs`/`SqlText.cs` محافظت‌شده).
- **SP-BOM** (D-70): `guardrails.*` هر `.sql`/`.ps1` بدون UTF-8 BOM را رد می‌کند.
- **SP-SCHEMA** (B3، MVP §3-2): مدل EF هنگام ساخت بررسی می‌شود: موجودیت ناحیهٔ X فقط در schemaهای مالکیت X (`AreaSchemas.cs` محافظت‌شده).
- **SP-LAYOUT:** هر `Directory.Build.*`، `Directory.Packages.props`، `.editorconfig`، `.globalconfig`، `global.json` یا `nuget.config` **زیر ریشهٔ ریپو** (پوشهٔ تودرتو) خطاست.
- **SP-API-*** (فرانت، D-125): `scripts/api-registry-check.mjs` در `npm run guard`: تابع صادرشدهٔ بدون `@api-client <operationId>`/`@api-hook <operationId>`/`@ui-hook` (UNTAGGED)، operationId نبود در `api/openapi.snapshot.json` (UNKNOWN)، دو client یا دو hook برای یک operationId (DUP)، `http()` بیرون از پوشهٔ `api/` (CALL).
- **SP1008:** suppress درون کد (بالا).
- **pre-commit hook** (D-83): `.githooks/pre-commit` (`guardrails verify` + `sync-business-docs --check` + `dotnet build`)؛ در هر clone یک‌بار: `git config core.hooksPath .githooks`.

---


## ۳. «چه چیزی کجا» (جدول قطعی)

| لایه (محل) | **وظیفه** (فقط همین) | **ممنوع** | نمونهٔ درست | نمونهٔ ممنوع |
|---|---|---|---|---|
| **Endpoint/Controller** (`Endpoints.API/<Area>/`، مشتق از `BaseApiController`) | نگاشت مسیر و بدنه به یک Command/Query و تحویل به Dispatcher؛ نگاشت `Result` به HTTP | منطق، `if`، DbContext، Repository، Validator دستی، `try/catch` | `=> ToActionResult(await _d.Send(cmd with { Id = id }, ct));` | `var u = await _db.Units.FindAsync(id); if (u.IsActive) …` |
| **Command/Query + DTO** (`Core.Contracts/<Area>/Commands|Queries`) | `record`های فقط‌داده | منطق، Entity، ارجاع به Domain | `public sealed record CreateUnitCommand(string Code, string NameFa) : ICommand<UnitDto>;` | کلاس با متد و منطق |
| **Validator** (`Core.ApplicationService/<Area>/<Feature>/…Validator.cs`) | اعتبار **ورودی** (طول، الگو، اجباری، فرمت) با `AbstractValidator<T>` از FluentValidation (D-94)؛ بدون I/O (SP1012)؛ خروجی `FieldError`ها ← 400 | قاعدهٔ کسب‌وکار، دسترسی به DB/Repository | `RuleFor(c => c.Code).NotEmpty().MaximumLength(10);` | `Must(code => !_db.Units.Any(...))` (یکتایی را Handler/DB می‌سنجد) |
| **Command Handler** (`Core.ApplicationService/<Area>/<Feature>/…Handler.cs`) | **هماهنگی** (مشتق از `CommandHandler<…>`): لود Aggregate از `I…CommandRepository`، صدا زدن متد Aggregate با `_clock.UtcNow`، برگرداندن `CommandResult` | قاعدهٔ کسب‌وکار (باید در Aggregate باشد)، SQL، `SaveChanges`، `DbContext`، Dispatch پیام دیگر | `var u = await _units.GetAsync(c.Id, ct); if (u is null) return NotFound("reference.unit.not_found"); u.Deactivate(c.Reason, _clock.UtcNow); return Ok();` | `if (u.Status == 3 && …) u.Status = 4;` یا `_db.Database.ExecuteSql(...)` |
| **Query Handler** (`Core.ApplicationService/<Area>/<Feature>/…QueryHandler.cs`) | (مشتق از `QueryHandler<…>`) فراخوانی پورت خواندنی `I…QueryRepository : IQueryRepository` (اینترفیس در `Core.Contracts/<Area>/Queries`) و برگرداندن Read Model | لود Aggregate، هر نوع Domain، تغییر داده، SQL | `ResultOrNotFound(await _units.FindById(q.Id, ct), "reference.unit.not_found")` | `_units.GetAsync(id)` (Repository) |
| **Query Repository (پیاده‌سازی)** (`Infra.Data.Sql.Queries/<Area>/`، internal؛ ثبت خودکار با `AddSqlQueries`) | کوئری Dapper فقط خواندنی روی schema خود ناحیه | نوشتن، JOIN به schema ناحیهٔ دیگر | `conn.QueryAsync<UnitRowDto>(Sql.List, p)` | `conn.ExecuteAsync("UPDATE …")` |
| **Aggregate/Entity** (`Core.Domain/<Area>/Entities`) | **ناوردایی‌های (Invariant) همین Aggregate**: اعتبار حالت، گذار مجاز، محاسبهٔ داخلی؛ همه‌چیز با متد؛ نقض قاعده = `DomainStateException` با کد C0 (معمولاً `Guard.Against(...)`) که Dispatcher به 422 تبدیل می‌کند (D-92، الگوی Zamin؛ Domain به Contracts دسترسی ندارد) | I/O، زمان سیستم، Logging، دسترسی به Aggregate دیگر، setter عمومی، ارجاع به ماژول دیگر | `public void Deactivate(string reason, DateTimeOffset nowUtc) { Guard.Against(!IsActive, "reference.unit.already_inactive"); IsActive = false; AddEvent(new UnitDeactivated(Id, nowUtc)); }` | `public bool IsActive { get; set; }` و تغییر از Handler |
| **Value Object** (`Core.Domain/<Area>/ValueObjects`) | مقدار تغییرناپذیر با اعتبار خودش (`Quantity`، `Code`) | شناسه، I/O | `Quantity.Create("12.5", unit)` | `decimal` خام برای مقدار با واحد |
| **Domain Service** (`Core.Domain/<Area>/Services`) | منطق دامنه‌ای که مال یک Aggregate نیست ولی خالص است (بین چند Aggregate **همین ناحیه**) | I/O، DB | `FefoAllocator.Allocate(lots, qty)` | سرویس با `DbContext` |
| **Domain Event** | واقعهٔ رخ‌داده (`UnitDeactivated`) | منطق | `record UnitDeactivated(long UnitId)` | |
| **Event Handler** (`Core.ApplicationService/<Area>/…`) | واکنش درون‌ناحیه یا ناحیهٔ دیگر (از `Contracts.<Area>.Integration`) در همان تراکنش | commit | | |
| **Engine** (`Core.Domain/<Area>/Engines`؛ اگر double لازم شد پروژهٔ جدا با تأیید، D-81) | محاسبهٔ خالص: ورودی `record` ← خروجی `record` (پیش‌بینی، MPS، MRP، FEFO) | I/O، زمان سیستم، EF، رندوم | `MpsEngine.Calculate(input)` | خواندن DB داخل موتور |
| **Repository (اینترفیس)** (`Core.Domain/<Area>/Repositories`، مشتق از `ICommandRepository<Unit, long>`) | قرارداد لود/افزودن Aggregate (بدون Commit، D-52) | کوئری‌های گزارشی | `Task<Unit?> GetAsync(long id, CancellationToken ct)` | `IQueryable<Unit> Query()` |
| **Repository (پیاده‌سازی) و DbContext** (`Infra.Data.Sql.Commands/<Area>/` و `…/Common/`) | نگاشت EF و ذخیره؛ **فقط اینجا** `DbContext` دیده می‌شود | قاعدهٔ کسب‌وکار | `internal sealed class UnitRepository : IUnitRepository` | `public` بودن DbContext |
| **ارتباط بین ناحیه‌ها** | فقط از `Core.Contracts.<Y>.Integration` (اینترفیس خواندنی یا رویداد) — SP1009 | `Domain.<Y>`، `Contracts.<Y>.Commands`، JOIN منطقی به جدول Y | `IInventoryQueries.GetReleasedStock(itemId)` | `FROM inv.Lots` در کد ناحیهٔ Planning |
| **مجوز** | `[RequirePermission("Bom.ViewFormula")]` روی Action (بررسی در Pipeline) | `if (user.Role == "QA")` | | نام نقش در کد |
| **زمان** | `TimeProvider` تزریق‌شده در Handler و پاس‌دادن `nowUtc` به Aggregate | `DateTime.Now/UtcNow` | | |
| **Audit** | خودکار (Interceptor)؛ دلیل از `AuditContext` | نوشتن دستی در `aud` | | `INSERT INTO aud…` |

**قاعدهٔ «منطق کجا؟» در یک خط:** اگر یک قانون کسب‌وکار است ← در Aggregate (یا Domain Service/Engine) و هیچ‌جای دیگر. Handler فقط می‌پرسد «آیا می‌شود؟» و ذخیره می‌کند. کنترلر فقط جاده است.

### نمونهٔ درست و ممنوع (خلاصه)
```csharp
// ✅ Controller
[HttpPost("{id}/deactivate"), RequirePermission("Reference.Units.Manage")]
public async Task<IActionResult> Deactivate(long id, DeactivateUnitCommand c, CancellationToken ct)
    => ToActionResult(await _commands.Send(c with { Id = id }, ct));

// ❌ Controller (SP1001 + SP1002 می‌شکند)
public UnitsController(ShahyarDbContext db) { … }   // و RS0030: DbContext در Api ممنوع

// ✅ Handler: هماهنگی (internal sealed class DeactivateUnitCommandHandler : CommandHandler<DeactivateUnitCommand>)
var unit = await _units.GetAsync(c.Id, ct);
if (unit is null) return NotFound("reference.unit.not_found");
unit.Deactivate(c.Reason, _clock.UtcNow);   // قاعده در Aggregate؛ نقض = DomainStateException ← 422
return Ok();

// ❌ Handler (SP1003): _db.Units.Where(...).ExecuteUpdate(...)  /  if (unit.UsedInBoms) …
```

---

## ۴. فرانت: خطای lint، نه توصیه

در ریپوی فرانت `eslint.config.js` (flat) با همه قواعد `error` و اجرای اجباری در `npm run check` (typecheck + lint + `api:check` + build) و hook پیش از commit (`.githooks/pre-commit` با `core.hooksPath`، بدون husky؛ D-83):

| قاعده | ابزار | چه چیزی را می‌گیرد |
|---|---|---|
| **مرز ماژول‌ها** | `eslint-plugin-boundaries` (انواع عنصر: `app`، `routes`، `module`، `shared` و **`generated` به‌عنوان عنصر جدا** پیش از `shared`) | `shared` ← `modules` ممنوع؛ ماژول فقط از `index.ts` ماژول دیگر import می‌کند؛ ماژول ← ماژول دیگر فقط از طریق `index`؛ `routes` منطق ندارد |
| **ایزوله‌سازی feature** | `boundaries/entry-point` + `no-restricted-imports` با الگوی `@/modules/*/*` | import از عمق فایل ماژول دیگر |
| **fetch خام ممنوع** | `no-restricted-globals` (`fetch`، `XMLHttpRequest`، `WebSocket` بدون اجازه) و `no-restricted-imports` (`axios`, `ky`, `got`, `superagent`) | درخواست دستی؛ استثنا فقط فایل mutator Orval: `src/shared/api/http.ts` (بخش overrides) |
| **خروجی Orval** | `boundaries/dependencies` (عنصر `generated`) | `src/shared/api/generated` را فقط `src/shared/api/*` و `src/modules/*/api/**` می‌توانند import کنند (قناری‌های ۱۷–۱۹ و ۲۲ فرانت)؛ ویرایش دستی `generated/` با `.eslintignore` و hook: تغییر در `generated/` بدون تغییر snapshot ← شکست در `api:check` |
| **توکن/ذخیره** | `no-restricted-globals` (`localStorage`, `sessionStorage`) | ذخیرهٔ توکن یا داده GMP در مرورگر |
| **اعداد** | `no-restricted-syntax` | `parseFloat`، `Number(...)` روی مقدار decimal در `modules/**`؛ استفاده فقط از کتابخانهٔ اعشاری در `shared/lib/decimal` |
| **RTL** | `no-restricted-syntax` روی literal‌های className | `ml-`، `mr-`، `pl-`، `pr-`، `left-`، `right-`، `text-left`، `text-right` ← `ms-`، `me-`، `ps-`، `pe-`، `start-`، `end-` |
| **تاریخ** | `no-restricted-syntax` | `new Date(string)` و `toLocaleDateString` در `modules/**` ← فقط `shared/lib/date` |
| **کیفیت** | `@typescript-eslint` (`no-explicit-any`، `no-non-null-assertion`)، `max-lines` (250)، `react-hooks/exhaustive-deps` | `import/no-cycle` **انحراف ثبت‌شده**: پکیج جدید (`eslint-plugin-import-x` + resolver) لازم دارد ← F2 با تأیید product owner |
| **TypeScript** | `tsconfig` | `strict`، `noUncheckedIndexedAccess`، `exactOptionalPropertyTypes`، `verbatimModuleSyntax` |
| **هیچ چیز هاردکد** | `no-restricted-syntax` روی آرایهٔ literal از نام وضعیت‌ها (الگوی ساده) + بازبینی | لیست ثابت وضعیت/واحد در کامپوننت |

**«برش مرجع» فرانت** (F8): صفحهٔ واحدها (grid + فرم + AuditHistoryDrawer + امضا) الگوی کپی‌کردنی است.

---

## ۵. برش مرجع (Reference Slice) = الگوی کپی‌کردنی

**بک‌اند (قدم B8، D-69):** `Reference/Units` کامل از DB تا HTTP **همراه Audit، `changeReason` و امضا** (پس از B6 Audit و B7 امضا)، پیش از هر ماژول دیگر. هر برش بعدی با کپی از آن ساخته می‌شود (نه از حافظه). الگو فقط پس از **بازبینی بیرونی B8** معتبر است. مجموعهٔ فایل‌ها:
```
src/1.Core/ShahyarPharma.Core.Contracts/Reference/Commands/Units/      CreateUnitCommand, DeactivateUnitCommand
src/1.Core/ShahyarPharma.Core.Contracts/Reference/Queries/Units/       GetUnitQuery, ListUnitsQuery, UnitDto, IUnitQueryRepository (پورت خواندنی : IQueryRepository)
src/1.Core/ShahyarPharma.Core.Domain/Reference/Entities/               Unit (Aggregate)، UnitCode (VO)، UnitDeactivated
src/1.Core/ShahyarPharma.Core.Domain/Reference/Repositories/           IUnitCommandRepository : ICommandRepository<Unit, long>
src/1.Core/ShahyarPharma.Core.ApplicationService/Reference/Units/      CreateUnit/ (Handler، Validator)  DeactivateUnit/  ListUnits/ (QueryHandler)
src/2.Infra/Data/ShahyarPharma.Infra.Data.Sql.Commands/Reference/      UnitRepository، Configs/UnitConfig (EF)، Provenance/
src/2.Infra/Data/ShahyarPharma.Infra.Data.Sql.Commands/Common/         ShahyarDbContext، UnitOfWork، TransactionDecorator (تنها DbContext)
src/2.Infra/Data/ShahyarPharma.Infra.Data.Sql.Queries/Reference/       UnitQueryRepository (Dapper، internal)
src/3.Endpoints/ShahyarPharma.Endpoints.API/Controllers/Reference/     UnitsController.cs
db/reference/0001_units.sql                                            اسکریپت (idempotent، schema cfg، UTF-8 با BOM، N'...')
```
**فرانت (قدم F8):** `src/modules/reference/{api,components,pages}` (فرم‌ها در `components/`؛ پوشهٔ `forms/` فقط برای فرم بزرگ، D-166).

**راهنمای کپی:** `docs/templates/NEW-SLICE.md` (در هر ریپو) شامل چک‌لیست «ساخت برش جدید»: ۱) پوشه‌ها را کپی و نام‌ها را عوض کن ۲) Command/Query در Contracts ۳) Aggregate و قاعده‌ها در Domain ۴) Repository و EF Config در `Sql.Commands/<Area>`، Read Store در `Sql.Queries/<Area>` ۵) Handler و Validator در `ApplicationService/<Area>` ۶) Controller (یک خط) ۷) اسکریپت SQL ۸) منشأ فیلدها در `Provenance/` ۹) OpenAPI و `api:gen` فرانت ۱۰) گزارش قدم. **ایجنت مجاز نیست ساختار جدیدی اختراع کند؛ اگر نیاز دید، می‌پرسد.**

---

## ۶. شیوهٔ کار (Workflow) — چه کسی کد می‌نویسد؟

**الف) تا پایان MVP:** دستیار PM (ایجنت اصلی) **همهٔ کد را خودش می‌نویسد**، هر قدم را جدا و کوچک. بعد از هر قدم **بستهٔ بازبینی خودکفا** (`docs/review/STEP-XX.md`، قالب بخش ۸) آماده می‌کند: خلاصهٔ diff، فایل‌های لمس‌شده، چک‌لیست چفت‌وبست، راه اجرا. product owner این بسته را به **یک ایجنت قوی بیرونی** برای code review می‌دهد. یافته‌ها به PM برمی‌گردد؛ PM آن‌ها را **triage** می‌کند (پذیرش / رد با دلیل / به تعویق) و اصلاح می‌کند. قدم تا گذر از چک‌لیست و تأیید product owner «انجام‌شده» نیست.

**ب) بعد از MVP:** PM برای هر قدم **پرامپت دقیق و خودکفا** می‌نویسد (`docs/prompts/STEP-XX-PROMPT.md`: هدف، زمینه، فایل‌هایی که باید ساخته یا تغییر کنند، قواعد چفت‌وبست، معیار پذیرش، ممنوعات، قالب گزارش). product owner آن را به ایجنت‌های کدنویس مختلف می‌دهد. PM خروجی را code review می‌کند، فهرست ایراد می‌دهد، حلقهٔ «اصلاح ← بازبینی» تکرار می‌شود و بعد قدم بعدی.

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
7. **کنترلر:** فقط `ICommandDispatcher`/`IQueryDispatcher`+`ILogger`، یک خط، بدون `if`؛ مجوز با `[RequirePermission]`.
8. **Handler:** orchestration فقط؛ هیچ قاعدهٔ کسب‌وکار؛ Command از Repository، Query از Dapper؛ commit فقط توسط Decorator.
9. **Aggregate:** ناوردایی همان Aggregate، بدون setter عمومی، بدون I/O و زمان سیستم، خطا با `Result`.
10. **داده:** `rowversion` و `If-Match`، `Idempotency-Key` برای POST اثردار، `decimal` به‌صورت رشته در JSON، زمان UTC فقط از `TimeProvider`.
11. **GMP:** نوشتن داده GMP با `changeReason`، Audit خودکار، حذف فیزیکی نیست، منشأ فیلدها ثبت شد، فرمول با مجوز و ماسک.
12. **SQL:** اسکریپت `db/<ماژول>/NNNN_…sql` idempotent، قابل‌اجرا در SSMS، Collation/tempdb رعایت شد، FK بین schema مجاز ولی JOIN منطقی در کد نیست.
13. **OpenAPI:** `contracts/openapi.v1.json` به‌روز؛ `oasdiff breaking` سبز یا تغییر شکستنی تأییدشده؛ `info.version` شامل commit.
14. **مرز ناحیه (D-78):** هر نوع در `<Project>.<Area|Common>`؛ ارجاع به ناحیهٔ دیگر فقط `Contracts.<Y>.Integration` (SP1009/SP1010)؛ هیچ نوع `public` اضافه نیست (SP1006).

**پ) فرانت**
15. `npm run check` سبز (typecheck، lint با صفر هشدار، `api:check`، build).
16. فقط hookهای تولیدشدهٔ Orval؛ بدون fetch؛ `generated/` دست‌نخورده.
17. مرز ماژول و feature رعایت شد؛ فایل ≤ ۲۵۰ خط؛ کلاس‌های logical؛ تاریخ/اعداد فقط از `shared/lib`.
18. UI: RTL درست، حالت‌های loading/خطا/خالی، `<Can>`، متن فقط از کلید ترجمه.

**ت) شواهد**
19. خروجی build/lint، اسکرین‌شات یا `curl` طبق چک‌لیست همان قدم در بستهٔ بازبینی است؛ در صورت لزوم «شاهد لینوکس نهایی نیست؛ ویندوز/IIS» (D-51) ذکر شده است.
20. هیچ suppress درون کد نیست مگر در `build/SuppressionAllowList.txt` (SP1008)؛ هر انحراف از الگو در بخش «انحراف‌ها» با دلیل ثبت شد.
21. **تغییر چفت‌وبست (D-71):** هر تغییر در `build/`، `Directory.Build.*`، `Directory.Packages.props`، `.editorconfig`، `global.json`، `.gitattributes`، `.githooks/` یا پروژهٔ Analyzers (و هر به‌روزرسانی `build/guardrails.sha256`) با **فهرست فایل و دلیل** در بستهٔ بازبینی گزارش شد؛ تغییر بی‌دلیل = ❌.
22. **قواعد دامنه با مثال عددی (D-71):** برای هر قدم دامنه‌ای، قواعد پیاده‌شده در بستهٔ بازبینی با مثال عددی ورودی ← خروجی بیان شد (مثلاً MPS: تقاضا ۱۲۰٬۰۰۰ کپسول، موجودی ۲۰٬۰۰۰، بچ ۵۰٬۰۰۰ ← ۲ بچ؛ FEFO: Lot A انقضا ۱۴۰۵/۰۳ و Lot B ۱۴۰۵/۰۱ ← اول B).

---

## ۸. قالب «بستهٔ بازبینی» — `docs/review/STEP-XX.md`

```markdown
# بستهٔ بازبینی — قدم <XX>: <عنوان>
تاریخ (تهران): … · شاخه/commit: … · ریپو: Backend|Frontend

## ۱. زمینه برای بازبین (خودکفا، بدون فایل دیگر)
شهیار فارما: ERP تولید داروسازی (GMP, 21 CFR Part 11)، .NET 10 Modular Monolith + SQL Server 2022 + IIS؛ React 19 + Vite + TS.
قواعد سخت: (۱) کنترلر فقط Dispatcher؛ (۲) منطق فقط در Aggregate؛ (۳) CQRS: نوشتن EF+Repository، خواندن Dapper؛ (۴) بدون تست خودکار تا فاز ۳؛ (۵) هیچ چیز هاردکد نیست؛ (۶) ناحیه‌ها فقط از `Contracts.<Area>.Integration`؛ (۷) decimal/UTC/rowversion/idempotency طبق C0.
## ۲. هدف قدم و معیار پذیرش
## ۳. خلاصهٔ تغییر (۵ تا ۱۰ خط)
## ۴. فایل‌های لمس‌شده (گروه‌بندی‌شده، هر کدام یک خط هدف)
## ۵. تصمیم‌ها (D-xx / ADR) و انحراف‌ها از الگو (با دلیل)
## ۶. چک‌لیست چفت‌وبست (بند ۱ تا ۲۲ با ✅/❌ و شاهد) + فهرست تغییرات فایل‌های چفت‌وبست با دلیل (بند ۲۱) + قواعد دامنه با مثال عددی (بند ۲۲)
## ۷. اسکریپت‌های SQL و تغییر API (نام فایل‌ها، خروجی oasdiff)
## ۸. نحوهٔ اجرا و راستی‌آزمایی (دستورها، خروجی مورد انتظار، اسکرین‌شات)
## ۹. پرسش‌های مشخص از بازبین بیرونی
## ۱۰. یافته‌های بازبین (پر می‌شود)
| # | شدت | فایل:خط | مشکل | triage PM (پذیرش/رد/تعویق + دلیل) | commit اصلاح |
## ۱۱. نتیجهٔ نهایی: پاس ✅ / نیازمند اصلاح ❌ — تأیید product owner: …
```
**قالب پرامپت بعد از MVP (`docs/prompts/STEP-XX-PROMPT.md`):** عنوان و هدف · زمینهٔ خودکفا · فایل‌های دقیق برای ساخت/تغییر (از روی برش مرجع) · قواعد چفت‌وبست مرتبط (بخش ۲ تا ۴) · معیار پذیرش · ممنوعات (پکیج جدید، تست، تغییر قرارداد، پوشهٔ جدید) · نحوهٔ گزارش (قالب بستهٔ بازبینی).

---

## ۹. سؤال‌های مشخص برای بازبین (دور ۴، پس از بازسازی Onion)
1. گراف Onion (Domain/Contracts بدون ارجاع، API بدون Domain با `SpCompileOnlyDirectReferences`) + `internal` + یک نوع public در Sql.* + ban در Api واقعاً از تزریق `DbContext` در کنترلر جلوگیری می‌کند؟ چه راه دور زدنی می‌ماند (reflection، `dynamic`، `Activator`)؟
2. با ۶ پروژه، مرز ناحیه‌ها فقط با SP1009/SP1010 (namespace) اجبار می‌شود، نه کامپایلر: کدام راه بی‌صدا می‌ماند (مثلاً `global using`، alias، نوع generic باز)؟
3. SP-PROJ/SP-SETTINGS/SP-LAYOUT/SP1008 + manifest: آیا راه دیگری برای خاموش‌کردن بی‌صدای قواعد می‌ماند؟
4. جدول «چه چیزی کجا» و جای پورت خواندنی در Contracts (الگوی Planote): درست است؟
5. قواعد lint فرانت (boundaries با عنصر `generated`، اعداد/تاریخ، RTL) کجا ضعیف است؟
6. شیوهٔ کار و قالب بستهٔ بازبینی: چه چیزی کم است؟
