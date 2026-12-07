# قرارداد API شهیار فارما (C0) — نسخهٔ ۰٫۳ (پس از بازبینی ۲)

**وضعیت:** تأییدشده برای شروع B0 (product owner، 2026-12-02) · منبع: `docs/API-CONTRACT.md` ریپوی بک‌اند (sync به فرانت).
**ماژول‌های فاز ۰:** `identity-access`، `reference`، `compliance`. بقیه از فاز ۱ می‌آیند.
**قاعده:** بک‌اند و فرانت دو پروژهٔ کاملاً جدا هستند و **فقط از راه این قرارداد (HTTP + OpenAPI)** به هم وصل‌اند. هیچ کد یا پوشهٔ مشترکی وجود ندارد.

## تغییرات نسخهٔ ۰٫۳ (بازبینی ۲، 2026-12-02)
(۱) **قالب ثابت decimal برای canonicalization هش امضا** بر اساس نوع فیلد (پیش‌فرض ۶ رقم اعشار؛ جدول در §۳) (D-72). (۲) سقف مطلق نشست **۱۲ ساعت** قطعی شد (D-75). (۳) برش مرجع در B8 (پس از Audit B6 و امضا B7) (D-69). (۴) رویدادهای امنیتی (امضا/ورود ناموفق، قفل PIN) حتی وقتی درخواست شکست می‌خورد ثبت می‌شوند (D-67)؛ پاسخ HTTP همان خطای C0 §۸ است.

## تغییرات پس از بازبینی ۱ (2026-12-02)
نسبت به ۰٫۱: (۱) **JWT و Refresh حذف شد**؛ فقط کوکی نشست ASP.NET Core با sliding ۲۰ دقیقه و ابطال سمت سرور (D-50). (۲) **CSRF:** `SameSite=Strict` + توکن antiforgery در هدر + بررسی `Origin`، بدون CORS (با D-191 برای دو سایت جدا CORS با مبدأهای مجاز فعال است). (۳) **بدون ARR:** `/api` یک IIS Application جدا زیر همان سایت است؛ همه چیز هم‌مبدأ (D-51؛ **جایگزین شد با D-191**: فرانت و بک‌اند دو سایت IIS جدا، CORS با مبدأهای `Web:Csrf:AllowedOrigins`). (۴) ماژول `platform` شکست: `identity-access`، `reference`، `compliance` (D-56). (۵) **امضا:** `recordHash` روی canonical JSON از «نسخهٔ تغییرناپذیر» و ورودی `recordVersion` (D-54). (۶) PIN: حداقل ۶ رقم، انقضا، قفل، اعلان. (۷) سرور ارقام فارسی/عربی همهٔ ورودی‌های متنی را به لاتین نرمال می‌کند (D-57). (۸) `oasdiff` و اسکریپت `api:check` فرانت و `info.version` همراه commit (D-57). (۹) تست خودکار تا فاز ۳ نیست (D-61)؛ این‌ها همه بررسی build/lint هستند.

## زمینه برای خوانندهٔ بیرونی
- **شهیار فارما:** ERP داخلی برنامه‌ریزی و اجرای تولید برای کارخانهٔ داروسازی (سافت‌ژل) تحت **GMP** و **21 CFR Part 11**. جریان: پیش‌بینی فروش ← MPS ← MRP ← خرید ← رسید/قرنطینه ← QC ← انبار (FEFO) ← تولید ← آزادسازی QA ← انبار محصول ← ردیابی.
- **پشته:** بک‌اند .NET 10 (ساختار Onion، ASP.NET Core، EF Core برای نوشتن و Dapper برای خواندن) روی SQL Server 2022 و IIS در Windows Server. فرانت React 19 + Vite + TypeScript (SPA)، TanStack Router/Query، shadcn + Tailwind 4 (RTL فارسی)، AG Grid Community. کلاینت API با **Orval** از OpenAPI بک‌اند تولید می‌شود. استقرار: یک سایت IIS روی یک نام میزبان؛ فرانت استاتیک در ریشه و `/api` یک IIS Application جدا با App Pool خودش است (بدون proxy و ARR؛ از دید مرورگر هم‌مبدأ).
- **الزام‌های مؤثر بر API:** Audit Trail با مقدار قبل و بعد و دلیل؛ امضای الکترونیک (رمز + PIN جدا)؛ مجوزمحور؛ حذف فیزیکی ممنوع؛ «هیچ چیز هاردکد نیست» (لیست‌ها قابل‌تعریف‌اند)؛ **منشأ داده** (برای هر عدد: تعریف پایه / ورود دستی / محاسبهٔ سیستم / یکپارچگی).
- **تصمیم‌های ثبت‌شده:** دو ریپوی جدا (D-40)، امضا = رمز + PIN (D-41)، احراز هویت = Cookie ساده بدون JWT (D-50)، IIS = یک سایت و `/api` Application جدا (D-51؛ جایگزین شد با D-191: دو سایت جدا)، تست خودکار تا فاز ۳ نیست (D-45 و D-61)، کلید `bigint`، Collation `Persian_100_CI_AI`.
- **زبان سند:** فارسی، با نمونه‌کد انگلیسی. «MUST/SHOULD» به معنای الزامی/توصیه است.

---

## ۱. مسیرها و نسخه‌گذاری

| قاعده | مقدار |
|---|---|
| قالب | `/api/v1/{module}/{resource}` ؛ `module` و `resource` به صورت kebab-case و **جمع** (`/api/v1/reference/lookup-types`) |
| زیرمنبع | `/api/v1/inventory/lots/{lotId}/movements` |
| عمل غیر CRUD (گذار وضعیت، تصویب، محاسبه) | `POST .../{id}/{verb}` با فعل kebab-case: `POST /api/v1/planning/mps-plans/42/approve` |
| متدها | `GET` خواندن · `POST` ساخت/عمل · `PUT` جایگزینی کامل · `PATCH` اصلاح جزئی (JSON Merge Patch) · `DELETE` ابطال/غیرفعال‌سازی (نه حذف فیزیکی؛ بند ۱۰) |
| شناسه در مسیر | `bigint`؛ در JSON عدد (بند ۳) |
| نسخه | بخشی از مسیر: `v1`. در یک نسخه فقط تغییر **افزایشی** مجاز است (فیلد اختیاری، endpoint تازه). حذف/تغییر نوع/معنای فیلد = تغییر شکستنی ← نسخهٔ `v2` یا دورهٔ منسوخی با هدر `Deprecation` |
| سلامت | `GET /api/health` (بدون احراز، فقط وضعیت) و `GET /api/health/ready` (به دیتابیس وصل است؟)؛ خارج از `/api/v1`. |
| **PathBase** | همهٔ مسیرهای این سند **مسیر عمومی کامل** هستند (با `/api`). روی IIS، `/api` مسیر Application است و ASP.NET Core آن را به‌عنوان PathBase می‌شناسد؛ در Development (Kestrel) بک‌اند `UsePathBase("/api")` را فعال می‌کند تا مسیرها یکسان باشند. **در استقرار دودی S1 صحت این رفتار روی IIS واقعی بررسی می‌شود** و OpenAPI مسیرهای `servers: [{url: "/api"}]` را با همین قاعده منتشر می‌کند. |
| ماژول‌ها | `identity-access`، `reference`، `compliance`، `workflow`، `master-data`، `planning`، `procurement`، `quality`، `inventory`، `production`، `qa-release`، `reporting` |
| کش | همهٔ پاسخ‌های API: `Cache-Control: no-store` (به جز فایل‌های ایستا) |
| هدر ردیابی | درخواست `X-Correlation-Id` (GUID، اختیاری؛ در نبودش سرور می‌سازد) ← همیشه در پاسخ و لاگ و Audit برمی‌گردد |

## ۲. نام‌گذاری JSON
- **camelCase** برای فیلدها؛ عدد/رشته/بولین بدون پوشش (envelope) ؛ پاسخ موفق همان DTO است.
- بولین با پیشوند `is/has/can` (`isActive`). مجموعه‌ها جمع (`items`, `lines`).
- هیچ فیلد با نام یا برچسب فارسی در API نیست؛ **برچسب‌ها را فرانت از Lookup/i18n می‌گیرد** (بند ۴).
- فیلد ناشناختهٔ درخواست: نادیده گرفته نمی‌شود و **400** می‌دهد (`validation.unknown_field`) تا خطای تایپی پنهان نماند.
- `null` فقط وقتی معنا دارد که در OpenAPI `nullable` باشد. فیلد اختیاری یا `null` است یا حذف می‌شود؛ هر دو یک معنا دارند.
- **کد موجودیت** (کالا، شریک، مکان، فهرست، واحد، شمارنده، پارامتر فرآیند، مجموعه/وضعیت/گذار گردش، نقش) را سرور با `IEntityCodeAllocator` می‌سازد. کلاینت در ایجاد کد نمی‌فرستد (یا اگر بفرستد نادیده گرفته می‌شود) و پس از ذخیره فقط نمایش می‌دهد. endpoint تخصیص شماره وجود ندارد.

## ۳. انواع داده

| نوع | نمایش در JSON | نمونه | نکته |
|---|---|---|---|
| شناسه | عدد صحیح | `"id": 1042` | `bigint`؛ مقدار هرگز به 2^53 نمی‌رسد. |
| **مقدار اعشاری** (`decimal`: وزن، مقدار، درصد) | **رشتهٔ اعشاری** | `"quantity": "12.500000"` | برای جلوگیری از خطای `double` در مرورگر. ورودی هم به همین شکل (نقطه، ارقام لاتین). الگو: `^-?\d{1,12}(\.\d{1,6})?$`. در OpenAPI: `type: string, format: decimal`. |
| زمان رویداد (Instant) | ISO 8601 UTC با `Z` | `"2026-12-02T10:30:00.000Z"` | میلی‌ثانیه؛ سرور فقط UTC می‌پذیرد/برمی‌گرداند. |
| تاریخ کسب‌وکار | `YYYY-MM-DD` | `"2026-12-02"` | بدون ساعت و منطقهٔ زمانی؛ روز تقویمی کارخانه. |
| ماه برنامه‌ریزی | `YYYY-MM` | `"2026-12"` | برای MPS/Forecast. |
| enum سیستمی | رشتهٔ PascalCase | `"Released"` | هرگز عدد. فقط برای «معنای سیستمی» ثابت (بند ۴). |
| کد Lookup | رشتهٔ UPPER_SNAKE ASCII | `"KG"` | بند ۴. |
| GUID | رشته (حروف کوچک) | | فقط CorrelationId/IdempotencyKey. |
| رشتهٔ متنی | UTF-8 | | سرور ی/ک عربی را به ی/ک فارسی، **ارقام فارسی و عربی (`۰-۹`، `٠-٩`) را به لاتین** نرمال می‌کند و فاصله‌های ابتدا/انتها را حذف می‌کند (روی همهٔ رشته‌های ورودی؛ برای `pin` هم). رمز عبور **دست‌نخورده** می‌ماند. نمایش ارقام فارسی فقط در فرانت است. |

**قالب ثابت decimal (D-72):** هم در JSON و هم در **Snapshot هش امضا**، هر `decimal` با تعداد رقم اعشار **ثابت بر اساس نوع فیلد** نوشته می‌شود (نه «هر چه کاربر وارد کرد»): نقطه به‌عنوان جداکننده، ارقام لاتین، بدون `+`، بدون صفر پیشروی اضافه، بدون نماد علمی؛ `-0` ← صفر مثبت. نوع هر فیلد در OpenAPI با `x-decimal-kind` اعلام می‌شود.

| نوع فیلد (`x-decimal-kind`) | ستون SQL | رقم اعشار ثابت | نمونه |
|---|---|---|---|
| `quantity` (مقدار، وزن، حجم) — **پیش‌فرض** | `decimal(18,6)` | ۶ | `"12.500000"` |
| `factor` (ضریب تبدیل واحد، نسبت BOM) | `decimal(18,6)` | ۶ | `"1000.000000"` |
| `percent` (درصد، Yield، Assay) | `decimal(9,4)` | ۴ | `"98.5000"` |
| `money` (مبلغ؛ فاز ۲) | `decimal(19,4)` | ۴ | `"1250000.0000"` |
مقدار با رقم اعشار بیشتر از قالب در ورودی رد می‌شود (**`400 validation.decimal_scale`**؛ انحراف پیشنهادی B9، D-151: خطا در خواندن JSON پیش از Handler است)، گرد نمی‌شود. پیاده‌سازی: `DecimalJson` (B9) و `[property: DecimalKind(...)]` روی DTO. هش امضا فقط از این رشتهٔ قالب‌دار ساخته می‌شود.

**تاریخ و زمان (قاعدهٔ طلایی):**
1. دیتابیس: `datetime2(3)` برای Instant (UTC) و `date` برای تاریخ کسب‌وکار.
2. API فقط **میلادی ISO 8601** می‌گوید و می‌پذیرد؛ **تاریخ جلالی هرگز به API نمی‌رسد**.
3. تبدیل و نمایش **جلالی فقط در فرانت** است (ورودی جلالی ← تبدیل به ISO قبل از ارسال).
4. زمان امضا، Audit و هر ثبت GMP را **سرور** با ساعت خودش می‌زند و ساعت کلاینت هرگز مبنا نیست (فیلد زمان از کلاینت پذیرفته نمی‌شود).
5. استثنا (فاز ۲، در صورت تولید PDF رسمی در سرور): قالب‌بندی جلالی فقط روی خروجی چاپی و با یک سرویس مجزا.

## ۴. Lookup، وضعیت و enum
- هر فیلد دارای فهرست قابل‌تعریف **فقط کد پایدار** را حمل می‌کند: `"unitCode": "KG"`، `"statusCode": "QUARANTINE"`.
- برچسب‌ها از یک endpoint واحد: `GET /api/v1/reference/lookups/{typeCode}` (فرانت یک `queryKey` مشترک و کش دارد):
```json
{ "typeCode": "units", "items": [
  { "code": "KG", "labels": { "fa": "کیلوگرم", "en": "Kilogram" }, "sortOrder": 10,
    "isActive": true, "isSystem": true, "systemMeaning": null, "attributes": { "baseUnit": "G", "factor": "1000" } } ] }
```
- **وضعیت‌ها** (Quarantine/Released/Rejected …): کد و برچسب و رنگ قابل‌تعریف‌اند، ولی هر وضعیت یک `systemMeaning` ثابت دارد (enum سیستمی) که منطق FEFO/MRP/آزادسازی فقط به آن تکیه می‌کند. فرانت منطق کسب‌وکار را بر پایهٔ `systemMeaning` یا مجوزها می‌نویسد، نه بر پایهٔ برچسب. گذار مجاز را سرور تعیین می‌کند و در DTO می‌آید: `"allowedTransitions": [{ "code": "RELEASE", "requiresSignature": true, "signatureMeaning": "RELEASE" }]`.
- کد غیرفعال هنوز در رکوردهای قدیمی معتبر است؛ ساخت رکورد جدید با آن `422` می‌دهد (`lookup.item_inactive`).

## ۵. صفحه‌بندی، مرتب‌سازی، فیلتر

**پاسخ فهرست:**
```json
{ "page": 1, "pageSize": 20, "total": 134, "items": [ { "id": 1, "rowVersion": "AAAAAAAB4kE=" } ] }
```
- `GET ...?page=1&pageSize=20` ؛ پیش‌فرض ۲۰، حداکثر ۲۰۰ (بیشتر ← کاهش خودکار نه خطا؛ در `pageSize` پاسخ دیده می‌شود). شروع از ۱.
- **مرتب‌سازی:** `sort=-createdAtUtc,name` (پیشوند `-` نزولی). فقط فیلدهای مجاز هر endpoint (در OpenAPI با `x-sortable`)؛ فیلد نامجاز ← 400 `query.invalid_sort`. همیشه یک کلید یکتا ثانویهٔ پایدار (`id`) اضافه می‌شود.
- **فیلتر:** پارامترهای نام‌دار و ساده، نه زبان کوئری: `q` (جست‌وجوی متنی)، `statusCode=QUARANTINE&statusCode=RELEASED` (چندمقداری با تکرار)، بازه‌ها با پسوند `From/To` (`receivedFrom=2026-11-01&receivedTo=2026-11-30`)، `isActive=true`. هر endpoint پارامترهایش را در OpenAPI اعلام می‌کند. پارامتر ناشناخته ← 400.
- **AG Grid:** فرانت مدل Server-Side/Infinite را به همین `page/pageSize/sort/filter` ترجمه می‌کند؛ endpoint مخصوص AG Grid ساخته نمی‌شود.
- `total` همیشه برمی‌گردد (برای جدول‌های خیلی بزرگ در آینده ممکن است `totalIsEstimate` اضافه شود).

## ۶. خطا (RFC 9457 ProblemDetails) و نگاشت Result

**قالب یکسان برای همهٔ خطاها** (`Content-Type: application/problem+json`):
```json
{
  "type": "urn:shahyar:error:inventory.lot.not_released",
  "title": "Business rule violated",
  "status": 422,
  "detail": "Lot L-05041 is in Quarantine and cannot be issued.",
  "code": "inventory.lot.not_released",
  "params": { "lotNumber": "L-05041", "statusCode": "QUARANTINE" },
  "errors": [ { "field": "lines[0].lotId", "code": "validation.required", "params": {} } ],
  "traceId": "00-7f3a...-01",
  "correlationId": "b7c6c7ac-8e4c-4b61-9a43-0b0f6fb9a8c1"
}
```
- `code`: **پایدار** و `module.area.reason` با حروف کوچک و `_`. بخشی از قرارداد است و تغییرش شکستنی است. فرانت متن فارسی را از i18n با `code` و `params` می‌سازد؛ `detail` انگلیسی فقط برای توسعه‌دهنده است و به کاربر نشان داده نمی‌شود.
- `errors[]` فقط برای خطای اعتبارسنجی؛ `field` مسیر JSON (`lines[0].quantity`).
- جزئیات داخلی (stack، SQL) هرگز در پاسخ نیست.

| نوع شکست در `Result` | وضعیت HTTP | نمونه `code` |
|---|---|---|
| Validation | **400** | `validation.failed` + `errors[]` |
| Unauthenticated | **401** | `auth.unauthenticated`، `auth.session_expired`، `auth.session_revoked`، `auth.invalid_credentials` (ورود؛ کاربر ناموجود/غیرفعال/رمز غلط یکسان، B4) |
| Forbidden | **403** | `auth.permission_denied` (+ `params.requiredPermission`)، `auth.csrf_invalid`، `auth.origin_invalid`، `auth.password_change_required` (گذرواژهٔ موقت، B4)، `identity_access.password.current_invalid`، `signature.invalid_credentials` |
| NotFound | **404** | `{module}.{entity}.not_found` (B5: `identity_access.user.not_found`، `identity_access.role.not_found`) |
| Conflict (تکراری/وضعیت ناسازگار) | **409** | `master_data.item.code_duplicate`، `signature.record_changed`، `identity_access.user.user_name_duplicate`، `identity_access.role.duplicate` (B5) |
| Precondition failed (rowVersion قدیمی) | **412** | `concurrency.version_mismatch` |
| BusinessRule (قانون دامنه) | **422** | `inventory.lot.not_released`، `planning.mps.already_approved`، `identity_access.user.unknown_role`، `identity_access.user.last_administrator`، `identity_access.user.self_deactivation`، `identity_access.role.unknown_permission` (B5، D-123) |
| PreconditionRequired (نبود `If-Match`) | **428** | `concurrency.if_match_required` |
| Locked (قفل حساب/PIN) | **423** | `auth.account_locked` (+ `params.lockedUntilUtc`)، `signature.pin_locked` |
| RateLimited | **429** | `rate_limit.exceeded` (+ `Retry-After`) |
| Unexpected | **500** | `server.unexpected` (+ `traceId`) |

**نگاشت در کد (بک‌اند):** Handler مقدار `Result<T>` برمی‌گرداند. `Error` = `{ Type, Code, Params }`. کلاس پایهٔ کنترلر فقط نگاشت می‌کند (جدول بالا). استثنا فقط برای خطاهای غیرمنتظره است.
```csharp
public sealed record Error(ErrorType Type, string Code, IReadOnlyDictionary<string, object?>? Params = null);
// success → 200 + DTO | create → 201 + Location + DTO | no content → 204
// failure → ProblemDetails with status from ErrorType
```
**نام‌های C# در B1 (D-92، سبک Zamin؛ شکل JSON بالا تغییر نکرد):** Handler فرمان `CommandResult` یا `CommandResult<T>` و Handler پرس‌وجو `QueryResult<T>` برمی‌گرداند (هر دو از `ApplicationServiceResult`)؛ `Error` در کد `ApplicationServiceError` نام دارد (`Error` در زبان‌های دیگر .NET کلیدواژه است، CA1716) و `FieldErrors` همان `errors[]` است؛ مقدار عددی `ErrorType` همان وضعیت HTTP جدول بالاست. نقض قاعدهٔ دامنه در Aggregate با `DomainStateException(code, params)` اعلام و در Dispatcher به 422 تبدیل می‌شود؛ کنترلر استثنا نمی‌بیند.

**کدهای عمومی افزوده‌شده در B1/B2 (افزایشی، غیرشکستنی؛ ثابت‌ها در `Core.Contracts.Common.ErrorCodes`):** کدهای `errors[].code` از FluentValidation (D-94): `validation.required`، `validation.length` (`params`: `minLength`/`maxLength`/`totalLength`)، `validation.out_of_range` (`from`/`to` یا `comparisonValue`)، `validation.invalid_format`، `validation.invalid_value`، `validation.invalid`؛ بدنهٔ ناخوانا یا نوع نادرست ← 400 `validation.failed` با `errors[].code = validation.malformed`؛ فیلد ناشناخته ← `validation.unknown_field`. وضعیت‌های بدون بدنه از خود ASP.NET Core هم همین قالب را می‌گیرند: 404 `http.not_found`، 405 `http.method_not_allowed`، 415 `http.unsupported_media_type`، 401/403/429 با کدهای جدول بالا و بقیه `http.status_<N>`. `title` عبارت استاندارد HTTP است؛ `detail` فعلاً پر نمی‌شود. همهٔ پاسخ‌ها (موفق و خطا) هدر `X-Correlation-Id` دارند (GUID ورودی معتبر حفظ می‌شود، وگرنه UUID v7 تازه).

**صفحه‌بندی در کد (B2):** پرس‌وجوی فهرست از `PageQuery<TItem>` مشتق می‌شود (`page`، `pageSize`، `sort` از query string؛ `GetEffectivePage()`/`GetEffectivePageSize()` قواعد بند ۵ را اعمال می‌کنند؛ فقط `page`/`pageSize`/`sort` از query string bind و در OpenAPI اعلام می‌شوند) و `PagedData<TItem>` برمی‌گرداند؛ `SortTerm.Parse` عبارت `sort` را می‌شکند و فهرست فیلدهای مجاز و افزودن `id` کار Query Repository هر endpoint است (B3 به بعد). ردِ «پارامتر ناشناختهٔ query» هنوز ساخته نشده (موکول به اولین endpoint فهرست).

موفقیت **envelope ندارد** (`{data: …}` نداریم)؛ فقط فهرست‌ها `{page,pageSize,total,items}` هستند.

## ۷. احراز هویت، نشست و CSRF (D-50)

| موضوع | قرارداد |
|---|---|
| مکانیزم | **ASP.NET Core Cookie Authentication** ساده. **JWT و Refresh نداریم.** بلیت نشست سمت سرور در `sec.Sessions` نگه داشته می‌شود (`ITicketStore`)؛ کوکی فقط شناسهٔ مبهم نشست را دارد. |
| کوکی | `sp_session`: `HttpOnly; Secure; SameSite=Strict; Path=/`. JS هرگز آن را نمی‌بیند. localStorage برای توکن ممنوع. |
| ورود | `POST /api/v1/identity-access/auth/login` با `{ "userName": "...", "password": "..." }` ← 200 با پروفایل و `csrfToken` و تنظیم کوکی. |
| انقضا | **Sliding ۲۰ دقیقه** بی‌کاری (قابل‌تنظیم، پیش‌فرض D-50) + **سقف مطلق** (پیش‌فرض ۱۲ ساعت، قابل‌تنظیم). پایان ← 401 `auth.session_expired` و رفتن به صفحهٔ ورود. هر درخواست معتبر انقضا را تمدید می‌کند (به‌روزرسانی زمان آخرین فعالیت در DB با throttle). |
| **ابطال سمت سرور** | خروج، تغییر رمز، قفل یا غیرفعال‌سازی کاربر، ریست PIN و «خروج اجباری» توسط مدیر، ردیف نشست را باطل می‌کنند؛ درخواست بعدی با همان کوکی ← 401 `auth.session_revoked`. |
| خروج | `POST /api/v1/identity-access/auth/logout` (ابطال نشست و پاک‌کردن کوکی) |
| کاربر جاری | `GET /api/v1/identity-access/me` (پروفایل + `csrfToken` جدید) و `GET /api/v1/identity-access/me/permissions` (مجوزها برای منو و `<Can>`) |
| رمز و PIN | `POST .../me/change-password`، `POST .../me/set-pin` (PIN جدا از رمز، حداقل ۶ رقم، هش با pepper بیرون از DB، انقضا، قفل جدا). جزئیات بند ۸. |
| رفتار 401 فرانت | **هیچ Refresh و تکراری وجود ندارد.** 401 ← پاک کردن cache کاربر و انتقال به صفحهٔ ورود (با بازگشت به مسیر قبلی بعد از ورود). |
| قفل حساب | ۵ رمز غلط ← قفل ۱۵ دقیقه (قابل‌تنظیم)، با Audit و اعلان به مدیر. |
| **CSRF (لایه‌ای)** | (۱) `SameSite=Strict` برای کوکی. (۲) **توکن antiforgery در هدر `X-CSRF-Token`** برای همهٔ `POST/PUT/PATCH/DELETE` (ASP.NET Core `IAntiforgery`؛ توکن را `GET /api/v1/identity-access/auth/csrf` (بی‌نام) قبل از ورود و `login`/`me` بعد از ورود می‌دهد). نبودن/ناهمخوانی ← 403 `auth.csrf_invalid`. (۳) **بررسی `Origin`** (و در نبودش `Referer`) با مبدأ مجاز سایت روی همین متدها ← 403 `auth.origin_invalid`. (۴) **CORS فعال نیست** (هم‌مبدأ؛ هدر `Access-Control-*` فرستاده نمی‌شود). **یادداشت (D-191):** با D-191 برای دو سایت جدا، CORS با مبدأهای مجاز فعال است (مبدأهای `Web:Csrf:AllowedOrigins` با `AllowCredentials`؛ همان فهرست مبدأ مجاز CSRF). |
| هم‌مبدأ | فرانت و API زیر یک نام میزبان و یک گواهی هستند: `https://host/` (فرانت استاتیک) و `https://host/api/...` (IIS Application جدا). **proxy یا ARR نداریم**. در توسعه، Vite `/api` را به Kestrel پروکسی می‌کند تا مبدأ یکی بماند. هدر `X-Forwarded-*` استفاده نمی‌شود. **یادداشت (D-191، جایگزین D-51):** با D-191 فرانت و بک‌اند دو سایت IIS جدا هستند و «هم‌مبدأ» دیگر برقرار نیست؛ فرانت آدرس کامل بک‌اند را از `config.js` می‌خواند و CORS با مبدأهای مجاز فعال است. دو سایت باید HTTPS و **هم‌سایت** باشند (همان نام میزبان با پورت متفاوت، یا زیردامنه‌های یک دامنهٔ اصلی) تا کوکی `SameSite=Strict` فرستاده شود؛ در dev همان proxy ویت (D-165). |
| مجوز | هر endpoint یک مجوز (`Module.Action`) می‌خواهد (در OpenAPI با `x-permission`). نبودش ← 403. |
| لینک عمیق | چون `SameSite=Strict`، لینک ورودی از ایمیل/پیام‌رسان در اولین باز شدن کوکی را نمی‌فرستد؛ فرانت (فایل استاتیک) باز می‌شود و اولین `GET /me` از همان صفحه کوکی را می‌فرستد، پس مشکلی نیست؛ ولی لینک‌های دانلود مستقیم از API باید از داخل اپ باز شوند. |

## ۸. امضای الکترونیک (Part 11)

**اصل:** امضا **همراه خود عمل** و در همان درخواست و همان تراکنش انجام می‌شود (نه توکن جداگانهٔ قابل‌بازپخش). گذارهایی که امضا لازم دارند در OpenAPI با `x-requires-signature: true` و `x-signature-meaning: "RELEASE"` علامت می‌خورند و در DTO هم `allowedTransitions[].requiresSignature` می‌آید.

**چه چیزی هش می‌شود (D-54):**
- هر موجودیت قابل‌امضا یک **نسخهٔ تغییرناپذیر** (`versionNumber`) و یک **Snapshot قانونی** دارد: فهرست صریح فیلدهای کسب‌وکاری (کد Lookupها، مقدارهای `decimal` با **قالب ثابت نوع فیلد** از §۳، تاریخ‌های ISO، شناسه‌ها). فیلدهای فرّار (`rowVersion`، زمان‌ها و نام‌های `audit`) در Snapshot **نیستند**.
- `recordHash = "sha256:" + hex( SHA-256( JCS( { entityType, entityId, versionNumber, snapshot } ) ) )` که JCS = **JSON Canonicalization Scheme (RFC 8785)** است (کلیدها مرتب، بدون فاصلهٔ اضافه، UTF-8).
- سرور در GET هر DTO قابل‌امضا بلوک `integrity` می‌دهد: `{ "version": 7, "hash": "sha256:9f2c…e1", "algorithm": "SHA-256/JCS-RFC8785" }`. فرانت **هش را نمی‌سازد**؛ فقط همان را برمی‌گرداند.
- **تغییر پس از امضا:** (الف) برای موجودیت‌های دارای وضعیت تأیید (BOM، طرح MPS، دستور تولید، …) نسخهٔ امضاشده **تغییرناپذیر** است و هر ویرایش نسخهٔ جدید می‌سازد که دوباره امضا می‌خواهد (ویرایش مستقیم ← 422 `signature.version_locked`). (ب) برای بقیه، امضای قبلی در پاسخ‌ها با `signatures[].status = "Superseded"` و `versionNumber` خودش دیده می‌شود، نه به‌عنوان امضای نسخهٔ فعلی.

**شکل درخواست:**
```http
POST /api/v1/qa-release/batches/77/release
X-CSRF-Token: <token>
If-Match: "AAAAAAAB4kE="
Idempotency-Key: 2f1c4b3e-0a7d-4e0f-9d34-3f5c1a9b7e10
Content-Type: application/json

{
  "decision": "Release",
  "comment": "All release criteria met",
  "signature": {
    "password": "••••••••",
    "pin": "••••••",
    "meaningCode": "RELEASE",
    "reason": "Batch record reviewed",
    "recordVersion": 7,
    "recordHash": "sha256:9f2c…e1"
  }
}
```
- `password` و `pin`: هر دو الزامی. کاربر همان کاربر نشست است و **امضا برای کاربر دیگر ممنوع است**.
- `pin`: **حداقل ۶ رقم**، ارقام فارسی نرمال می‌شود. سرور آن را با `HMAC-SHA256(pepper, pin)` و هش کند (PBKDF2/Argon2) می‌سنجد؛ pepper **بیرون از دیتابیس** نگه داده می‌شود. PIN انقضا دارد (پیش‌فرض ۹۰ روز)؛ منقضی ← 403 `signature.pin_expired` (کاربر باید `set-pin` کند). ریست توسط مدیر PIN موقتی می‌سازد که در اولین استفاده باید عوض شود (`signature.pin_must_change`).
- `meaningCode`: از Lookup `signatureMeanings`؛ باید با معنای گذار بخواند. `reason`: الزامی اگر پیکربندی گذار بخواهد.
- `recordVersion` و `recordHash`: همان‌هایی که کاربر در `integrity` دیده است. سرور هنگام امضا هش نسخهٔ جاری را دوباره حساب می‌کند. اگر نسخه یا هش فرق داشت ← **409 `signature.record_changed`** و امضا انجام نمی‌شود. زمان را سرور می‌زند.
- **پاسخ موفق** شامل رسید امضا:
```json
{ "id": 77, "statusCode": "RELEASED",
  "signature": { "id": 5521, "signedAtUtc": "2026-12-02T10:30:00.123Z", "signerId": 12, "signerName": "…",
                 "meaningCode": "RELEASE", "reason": "Batch record reviewed", "recordVersion": 7, "recordHash": "sha256:9f2c…e1", "status": "Valid" } }
```
- **خطاها:** رمز یا PIN غلط ← **403** `signature.invalid_credentials` (نه 401، تا نشست باطل نشود و فرانت به صفحهٔ ورود نرود)، با شمارش جدا (رمز و PIN) و Audit ناموفق؛ **هر تلاش ناموفق به خود کاربر و مدیر امنیت اعلان می‌شود**؛ بعد از N بار (پیش‌فرض ۳) قفل PIN ← 423 `signature.pin_locked`.
- **ایمنی:** `password`، `pin` و کل `signature.*` در لاگ، Audit و هر ردیابی **ماسک** می‌شوند؛ فقط روی HTTPS؛ هرگز در URL/Query. رکورد امضا در جدول append-only Ledger (`sig.ESignatures`) ثبت می‌شود.
- **پیاده‌سازی (B7، D-137..D-140):** PIN با `POST /api/v1/identity-access/me/set-pin` `{ currentPassword, currentPin?, newPin }` (PIN فعلی اگر هست الزامی؛ خطا شمرده می‌شود) و بازنشانی مدیر با `POST /api/v1/identity-access/users/{id}/reset-pin` `{ temporaryPin, changeReason }` + `If-Match` (نه برای حساب خود: `identity_access.user.self_pin_reset`). معنای نامعتبر ← 422 `signature.meaning_invalid` (`params.expected`)؛ نبود بلوک ← 400 `signature.required`؛ PIN تعیین‌نشده ← 403 `signature.pin_not_set`؛ PIN تکراری ← 422 `signature.pin_reused`. قفل پیش‌فرض تا بازنشانی مدیر است (`Auth:Signature:LockoutMinutes = 0`). اعلان تلاش ناموفق فعلاً فقط رویداد `security.signature_failed` (D-140).

## ۹. Audit و منشأ داده در DTO

**۹-۱ بلوک `audit`** در DTO هر موجودیت (فقط‌خواندنی؛ ورودی نمی‌پذیرد):
```json
"audit": { "createdAtUtc": "2026-12-01T08:00:00.000Z", "createdBy": { "id": 12, "name": "…" },
           "modifiedAtUtc": "2026-12-02T10:30:00.000Z", "modifiedBy": { "id": 15, "name": "…" } }
```
- `createdBy`/`modifiedBy` برای ردیف‌هایی که DbMigrator ساخته (seed) `null` است (B6، D-129). اکنون در `UserView` و `RoleView`.
- تاریخچهٔ کامل: `GET /api/v1/compliance/audit/{entityType}/{entityId}?page=&pageSize=` (مجوز `Compliance.Audit.View`) ← صفحه‌بندی‌شده، **جدیدترین اول** (مرتب‌سازی ثابت)، هر ردیف `{ id, at, user: {id,name}|null, action, field, oldValue, newValue, reason, correlationId, command }` (B6، D-127):
  - `entityType` = `Area.Aggregate` (مثل `IdentityAccess.User`، `IdentityAccess.Role`)؛ `action` = `Created | Updated | Deleted`؛ یک ردیف برای **هر فیلد** تغییرکرده.
  - مقدارها متن invariant (زمان ISO-8601 UTC با میلی‌ثانیه، عدد invariant، `true/false`)؛ مجموعهٔ مالکیتی (نقش‌های کاربر، مجوزهای نقش) آرایهٔ JSON مرتب (`["1","4"]`)؛ رازها (هش گذرواژه، PIN) همیشه `***`.
  - `command` نام نوع درخواستی است که تغییر را داد (`UpdateRoleCommand`)؛ جای «منو» در طرح MVP (انحراف D-127: سرور منو را نمی‌شناسد). ردیف‌های DbMigrator: `user = null`، `command = DbMigrator.*`.
  - entity ناموجود ← 200 با صفحهٔ خالی (Audit حذف‌شده‌ها هم خواندنی است).
- **دلیل تغییر (B6، D-130):** هر Command که موجودیتِ **موجود** را تغییر می‌دهد (`If-Match` دارد) `changeReason` در بدنه می‌خواهد (SP1016)؛ اکنون: `PUT roles/{id}`، `PUT users/{id}/roles`، `POST users/{id}/activate|deactivate` (بدنه `{ "changeReason": "…" }`)، `POST users/{id}/reset-password`. طول **پس از trim** بین `ApplicationService:ChangeReasonMinLength` (پیش‌فرض ۵) و ۵۰۰؛ وگرنه 400 `audit.reason_required` با `params: { minLength, maxLength }` و خطای فیلد `changeReason` (پیش از تراکنش؛ هیچ تغییری نمی‌شود). دلیل trimشده با هر ردیف Audit همان درخواست ذخیره می‌شود.

**۹-۲ منشأ داده (Provenance):**
- **سطح فیلد (ایستا):** `GET /api/v1/compliance/provenance/{entity}` برای هر فیلد می‌گوید `kind` (`BaseDefinition | ManualEntry | SystemCalculation | Integration`)، نقش واردکننده و منو (برای دستی)، فرمول یا نام موتور (برای محاسبه) و منبع (برای یکپارچگی). فرانت با آن «نمایش منشأ» را می‌سازد. DTO این‌ها را تکرار نمی‌کند.
- **سطح ردیف (پویا)، فقط برای فیلدهای چندمنشأ** (مثل پیش‌بینی نهایی که هم محاسبه‌شده و هم دستی‌اصلاح‌شده است):
```json
"sources": { "finalForecast": { "kind": "ManualEntry", "ref": { "type": "User", "id": 15 }, "at": "2026-12-01T08:00:00.000Z" },
             "systemForecast": { "kind": "SystemCalculation", "ref": { "type": "ForecastRun", "id": 310 } } }
```
- اجرای محاسبه (`ForecastRun`, `MpsRun`, `MrpRun`) خودش منبع قابل‌خواندن است: `GET /api/v1/planning/mps-runs/{id}` ورودی‌ها و نسخهٔ پارامترها را می‌دهد.
- **ماسک فرمول (گاوصندوق):** فیلدهای مقدار فرمول بدون مجوز `Bom.ViewFormula` برگردانده نمی‌شوند: مقدار `null` و نام فیلد در `maskedFields: ["lines[].quantity"]`. هر مشاهدهٔ مجاز Audit می‌شود و خروجی فایل وجود ندارد.

## ۱۰. همزمانی، حذف و idempotency

**همزمانی خوش‌بینانه:**
- هر Aggregate یک `rowVersion` (SQL `rowversion`، base64) دارد. در GET تکی هم هدر `ETag: "AAAAAAAB4kE="` و هم فیلد `rowVersion` برمی‌گردد؛ در فهرست فقط فیلد.
- `PUT/PATCH/DELETE` و عمل‌ها **باید** `If-Match: "<rowVersion>"` بفرستند. نبود ← 428؛ ناهمخوانی ← 412 (فرانت داده را دوباره می‌خواند و تفاوت را نشان می‌دهد).
- **پیاده‌سازی B5 (D-121):** `ConcurrencyCheck` + `IVersionedRepository.ExpectVersion` برای هر Aggregate؛ `If-Match` ناخوانا (base64 نامعتبر یا طول غیر ۸ بایت) هم 412 است؛ UPDATE شرطی روی `RowVersion` تغییر هم‌زمانِ پس از بررسی را هم 412 می‌کند. GET تکی با `IVersionedView` و `ToVersionedResult` هدر `ETag` می‌دهد.

**حذف:** `DELETE` رکورد GMP را فقط **ابطال/غیرفعال** می‌کند (با `changeReason`) و ردیف همچنان در تاریخچه می‌ماند. حذف فیزیکی تنها برای داده‌های موقت غیر GMP (پیش‌نویس) و با تصریح در OpenAPI.

**Idempotency:**
- برای `POST`هایی که اثر جانبی ثبت‌شده دارند (GRN، صدور مواد، توزین، ثبت نتیجهٔ QC، ساخت PO، آزادسازی، خروج محصول) هدر `Idempotency-Key: <GUID>` **الزامی** است؛ در بقیه اختیاری.
- سرور کلید + کاربر + مسیر + هش بدنه را ۲۴ ساعت نگه می‌دارد. تکرار با همان بدنه ← همان پاسخ اول با `Idempotency-Replayed: true`. همان کلید با بدنهٔ دیگر ← 422 `idempotency.key_reuse`. درخواست اول هنوز در جریان ← 409 `idempotency.in_progress`. نبودن کلید در endpointهای الزامی ← 400 `idempotency.key_required`.
- فرانت برای هر «تلاش کاربر» یک GUID می‌سازد و در تکرار (Retry) همان را می‌فرستد.

## ۱۱. فایل و موارد دیگر
- بارگذاری Excel/پیوست: `POST .../imports` با `multipart/form-data`؛ حداکثر اندازه پیکربندی‌شدنی؛ نتیجه شامل `importBatchId` و گزارش اعتبارسنجی؛ ثبت نهایی با درخواست جداگانهٔ `.../imports/{id}/commit`.
- دانلود فایل: `GET` با `Content-Disposition`؛ **خروجی فایل فرمول ممنوع** (بند ۹-۲).
- ورودی‌های بزرگ‌تر از حد (بدنه > ۱ مگابایت JSON) ← 413.
- زبان پیام‌ها: سرور فقط `code/params` را تضمین می‌کند؛ `Accept-Language` در MVP نادیده گرفته می‌شود.

## ۱۲. انتشار OpenAPI و تولید کلاینت (Orval)

**بک‌اند:**
1. .NET 10 `Microsoft.AspNetCore.OpenApi` سند **OpenAPI 3.1** در `/openapi/v1.json` می‌دهد؛ Scalar فقط در Development.
2. هنگام build فایل `contracts/openapi.v1.json` (مرتب و پایدار، برای diff قابل‌خواندن) تولید و در git ثبت می‌شود. **این فایل تنها قرارداد منتشرشده است.**
3. الزام‌های سند: `operationId` یکتا و پایدار `{module}_{verb}{Resource}` (مثل `reference_listLookupItems`)؛ برچسب (`tags`) = ماژول؛ نام اسکیماها بدون namespace؛ `required`/`nullable` دقیق؛ همهٔ پاسخ‌ها (از جمله `application/problem+json`) تایپ شده؛ enumها با مقادیر؛ افزونه‌های `x-permission`، `x-requires-signature`، `x-signature-meaning`، `x-sortable`.
4. تغییر شکستنی طبق بند ۱ ممنوع مگر با نسخهٔ جدید؛ **`oasdiff breaking`** بین `contracts/openapi.v1.json` فعلی و نسخهٔ آخرین release در CI اجرا می‌شود (بررسی build است، تست نیست). `info.version` به شکل `1.0.0+<commit-hash>` منتشر می‌شود.

**پیاده‌سازی بک‌اند (B2، D-98/D-102/D-103):** `operationId` = `{module}_{action}` که module پوشهٔ ناحیهٔ کنترلر به snake_case است (نام Action باید فعل+منبع باشد، مثل `ListLookupItems`)؛ تکراری = خطای build؛ همهٔ پاسخ‌های خطا `default` با `application/problem+json` و اسکیمای `ApiProblem`؛ فایل `contracts/openapi.v1.json` نسخهٔ `1.0.0` (بدون commit) و سند زنده `1.0.0+<commit>`؛ قرارداد منتشرشده = برچسب git `api-release-*` و `scripts/openapi-check.*` (oasdiff) در برابر آن؛ سند زنده و Scalar فقط در Development.

**فرانت:**
1. فایل بک‌اند به `api/openapi.snapshot.json` کپی می‌شود (`npm run api:sync`؛ منبع: فایل `contracts/openapi.v1.json` از آخرین commit بک‌اند).
2. `npm run api:gen` با **Orval** کد را در `src/shared/api/generated/` می‌سازد: hookهای TanStack Query، اسکیماهای Zod و تایپ‌ها، با یک `mutator` (`http.ts`) که `credentials: "include"`، هدر `X-CSRF-Token`، `X-Correlation-Id` و تبدیل ProblemDetails را انجام می‌دهد (Refresh وجود ندارد؛ 401 ← صفحهٔ ورود).
3. **`npm run api:check`** (اسکریپت، نه تست): `info.version`/commit فایل snapshot را چاپ می‌کند، بررسی می‌کند `generated/` با snapshot فعلی هم‌خوان است (Orval در پوشهٔ موقت اجرا و مقایسه می‌شود) و با `--against <مسیر|URL>` snapshot را با فایل بک‌اند مقایسه می‌کند. در CI و پیش از هر commit فرانت اجرا می‌شود.
4. پوشهٔ `generated/` **هرگز دستی ویرایش نمی‌شود** و در git ثبت می‌شود تا تفاوت‌ها دیده شوند. بعد از هر `api:gen` باید `typecheck` سبز باشد؛ هر ناسازگاری در زمان کامپایل آشکار می‌شود.
5. fetch یا تایپ دستی برای endpoint ممنوع است؛ برای هر endpoint دقیقاً یک hook و یک `queryKey` وجود دارد.
6. مقادیر `format: decimal` در فرانت رشته می‌مانند و فقط برای نمایش/ورودی با یک کتابخانهٔ اعشاری فرمت می‌شوند؛ محاسبهٔ کسب‌وکاری در فرانت ممنوع است (سرور محاسبه می‌کند).

## ۱۳. چک‌لیست انطباق هر endpoint جدید
مسیر طبق بند ۱ · مجوز و `x-permission` · DTO با `audit` و `rowVersion` · خطاها با `code` ثبت‌شده · `If-Match` برای نوشتن · `Idempotency-Key` اگر اثر جانبی دارد · `signature` اگر گذار امضادار است · `changeReason` اگر داده GMP است · منشأ فیلدها ثبت شده · OpenAPI به‌روز و `operationId` یکتا · ردیف Endpoint و Request در `docs/CAPABILITIES.md` ثبت شده و پیش از ساختن، همان‌جا و در `contracts/openapi.v1.json` جست‌وجو شده که قابلیت تکراری نباشد (D-125، SP1015) · `[RequirePermission]`/`[AllowAnonymous]`/`[Authorize(Policy)]` اعلام شده (SP1014).

---

## ۱۴. تصمیم‌ها

**گرفته‌شده:** CSRF = `SameSite=Strict` + antiforgery + Origin (D-50) · انقضای بی‌کاری = ۲۰ دقیقه، قابل‌تنظیم (D-50) · احراز = Cookie بدون JWT (D-50) · بدون ARR (D-51) · PIN ≥ ۶ رقم با pepper (D-54) · **سقف مطلق نشست ۱۲ ساعت (D-75)** · **قالب ثابت decimal در هش (D-72)**.

**پیش‌فرض ★ اجرا می‌شود تا product owner خلافش را بگوید (بند ۴ بسته شد):**
۱. **مقدار اعشاری در JSON:** ★الف) رشته (`"12.500000"`، دقیق) · ب) عدد JSON (ساده‌تر، ولی ریسک گرد شدن در مرورگر)
۲. **شناسه در JSON:** ★الف) عدد · ب) رشته (امن‌تر برای آینده، کمی ناخوشایندتر)
۳. **Idempotency-Key:** ★الف) الزامی فقط برای POSTهای ثبت‌کنندهٔ GMP (فهرست بند ۱۰) · ب) الزامی برای همهٔ POSTها · ج) اختیاری در همه‌جا
۴. ~~سقف مطلق نشست~~ ✅ ۱۲ ساعت (D-75)

## سؤال‌های بازبین
> ثابت (نقد نشود): تست خودکار تا فاز ۳ نیست؛ دو ریپوی جدا؛ Cookie Auth بدون JWT؛ IIS یک سایت + `/api` Application.

1. **رشتهٔ اعشاری** برای `decimal` (به‌جای عدد): با Orval/Zod و AG Grid کجا اذیت می‌کند؟
2. **Cookie Auth با `ITicketStore` در DB + `SameSite=Strict` + antiforgery در هدر + بررسی `Origin` + بدون CORS** روی یک مبدأ: حفره‌ای (login CSRF، لینک‌های عمیق، انقضای توکن antiforgery، چند تب) می‌بینید؟ توکن antiforgery وابسته به هویت کاربر بعد از ورود چطور باید تازه شود؟
3. **PathBase روی IIS Application `/api`:** مسیرهای عمومی کامل در OpenAPI و `UsePathBase("/api")` در Development، آیا درست و پایدار است؟ چه دام دیگری دارد (سرصفحه‌ها، redirect، cookie path)؟
4. **امضای یک‌مرحله‌ای** (رمز + PIN + `recordVersion` + `recordHash` درون درخواست عمل) در برابر امضای دومرحله‌ای: کدام با §11.50/§11.70/§11.200/§11.300 و Annex 11 مطمئن‌تر است؟ **تعریف هش** (JCS روی Snapshot قانونی نسخهٔ تغییرناپذیر، حذف فیلدهای فرّار) کافی و بی‌ابهام است؟ قاعدهٔ «نسخهٔ امضاشده قفل است / `Superseded`» درست است؟
5. **سیاست PIN** (≥۶ رقم، pepper بیرون DB، انقضا ۹۰ روز، قفل بعد از ۳ تلاش، اعلان تلاش ناموفق): فاصله‌ای باقی مانده؟
6. **403 برای رمز/PIN غلط** (نه 401) و 423 برای قفل: قرارداد درستی است؟
7. **`If-Match` الزامی (428/412)** و Idempotency-Key الزامی برای POSTهای ثبت‌کننده: بار اضافه برای فرانت قابل‌قبول است؟ حالت‌های لبه کامل است؟
8. **ProblemDetails با `code` پایدار + `params`** و ترجمه در فرانت: راه بهتری برای مدیریت کاتالوگ کدها هست؟
9. **صفحه‌بندی Offset** با `total`: کی به Keyset نیاز داریم؟ الان باید جا بگذاریم؟
10. **بلوک `audit` + `sources` + `maskedFields` + `integrity` در DTO:** متناسب است یا آلوده‌کننده؟
11. **انتشار قرارداد بین دو ریپو** با کپی فایل OpenAPI، `api:check` و `oasdiff`، و `info.version` با commit: روش بهتری بدون کد مشترک هست؟
12. چه چیز مهمی برای یک ERP دارویی GMP در قرارداد API جا افتاده (ترتیب رویدادها، webhook، bulk، soft-lock رکورد در حال ویرایش)؟
