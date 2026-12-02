# رجیستری قابلیت‌ها (Capability Registry) — D-125

> **قاعدهٔ «بدون کار تکراری»:** پیش از ساختن هر endpoint، Command، Query، handler یا (در Frontend) تابع API client / hook،
> این فایل و `contracts/openapi.v1.json` را جست‌وجو کن. اگر قابلیت هست، **همان را استفاده یا گسترش بده** (فیلد/فیلتر/پارامتر
> جدید)، endpoint یا Command/Query موازی نساز. هر قابلیت تازه در **همان commit** اینجا ثبت می‌شود.
>
> **کنترل در build (SP1015، `tools/ShahyarPharma.Analyzers/CapabilityAnalyzer.cs`):** کد و این فایل در هر دو جهت مقایسه
> می‌شوند و هر اختلاف build را می‌شکند: endpoint/Command/Query/handler ثبت‌نشده، ردیف ثبت‌شده‌ای که در کد نیست، verb+route
> تکراری، operationId تکراری، نام نوع درخواست تکراری، دو handler برای یک درخواست، یک درخواست در دو endpoint، و ناهماهنگی
> operationId / Request / Permission. SP1014: هر action باید `[RequirePermission]`، `[AllowAnonymous]` یا `[Authorize(Policy)]` داشته باشد.

## قالب (جدول‌ها را ماشین می‌خواند)

- **Endpoints:** `| VERB | route بدون / ابتدایی و بدون PathBase، پارامتر بدون constraint ({id}) | operationId | نام Command/Query یا - | Permission | هدف |`
  - Permission: کد مجوز (`IdentityAccess.Users.View`)، یا `anonymous`، یا `policy:SignedIn`.
- **Requests:** `| نام نوع | Command یا Query | نام کلاس Handler | هدف |`
- ستون «هدف» اجباری است (فارسی، یک جمله). ردیف‌های دیگر (متن آزاد) نادیده گرفته می‌شوند.
- endpointهای زیرساخت (Minimal API در Program.cs) بیرون از این کنترل‌اند و فقط برای اطلاع فهرست شده‌اند:
  `GET /health`، `GET /health/ready`، `GET /openapi/v1.json`، `GET /scalar` (فقط Development).

## IdentityAccess (`sec`)

### Endpoints

| Verb | Route | OperationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/identity-access/auth/csrf | identity_access_getCsrfToken | - | anonymous | توکن CSRF برای فرم ورود (B4) |
| POST | v1/identity-access/auth/login | identity_access_login | LoginCommand | anonymous | ورود با نام کاربری/گذرواژه و ساخت نشست (B4) |
| POST | v1/identity-access/auth/logout | identity_access_logout | LogoutCommand | policy:SignedIn | خروج و ابطال نشست جاری (B4) |
| GET | v1/identity-access/me | identity_access_getMe | GetCurrentUserQuery | policy:SignedIn | کاربر واردشده و توکن CSRF تازه (B4) |
| GET | v1/identity-access/me/permissions | identity_access_getMyPermissions | GetMyPermissionsQuery | policy:SignedIn | مجوزهای مؤثر کاربر واردشده برای منو/دکمه‌ها (B5) |
| POST | v1/identity-access/me/change-password | identity_access_changePassword | ChangePasswordCommand | policy:SignedIn | تغییر گذرواژهٔ خود (B4) |
| POST | v1/identity-access/me/set-pin | identity_access_setPin | SetMyPinCommand | policy:SignedIn | تعیین PIN امضای خود (گذرواژه + PIN فعلی اگر هست) (B7) |
| GET | v1/identity-access/permissions | identity_access_listPermissions | GetPermissionCatalogQuery | IdentityAccess.Roles.View | فهرست مجوزهای تعریف‌شده در کد (B5) |
| GET | v1/identity-access/roles | identity_access_listRoles | GetRolesQuery | IdentityAccess.Roles.View | فهرست نقش‌ها با مجوزهایشان (B5) |
| GET | v1/identity-access/roles/{id} | identity_access_getRole | GetRoleQuery | IdentityAccess.Roles.View | یک نقش با rowVersion/ETag برای ویرایش (B5) |
| POST | v1/identity-access/roles | identity_access_createRole | CreateRoleCommand | IdentityAccess.Roles.Manage | ایجاد نقش (B5) |
| PUT | v1/identity-access/roles/{id} | identity_access_updateRole | UpdateRoleCommand | IdentityAccess.Roles.Manage | تغییر نام و مجموعهٔ مجوزهای نقش با If-Match و changeReason (B5، B6) |
| GET | v1/identity-access/users | identity_access_listUsers | GetUsersQuery | IdentityAccess.Users.View | فهرست صفحه‌بندی/جست‌وجوی کاربران (B5) |
| GET | v1/identity-access/users/{id} | identity_access_getUser | GetUserQuery | IdentityAccess.Users.View | یک کاربر با rowVersion/ETag (B5) |
| POST | v1/identity-access/users | identity_access_createUser | CreateUserCommand | IdentityAccess.Users.Manage | ایجاد کاربر با گذرواژهٔ موقت و نقش‌ها (B5) |
| PUT | v1/identity-access/users/{id}/roles | identity_access_setUserRoles | SetUserRolesCommand | IdentityAccess.Users.Manage | جایگزینی نقش‌های کاربر با If-Match و changeReason (B5، B6) |
| POST | v1/identity-access/users/{id}/activate | identity_access_activateUser | ActivateUserCommand | IdentityAccess.Users.Manage | فعال‌کردن کاربر؛ بدنه changeReason (B5، B6) |
| POST | v1/identity-access/users/{id}/deactivate | identity_access_deactivateUser | DeactivateUserCommand | IdentityAccess.Users.Manage | غیرفعال‌کردن کاربر و ابطال همهٔ نشست‌هایش؛ بدنه changeReason (B5، B6) |
| POST | v1/identity-access/users/{id}/reset-password | identity_access_resetUserPassword | ResetUserPasswordCommand | IdentityAccess.Users.Manage | بازنشانی گذرواژه به موقت، رفع قفل، ابطال نشست‌ها؛ با changeReason (B5، B6) |
| POST | v1/identity-access/users/{id}/reset-pin | identity_access_resetUserPin | ResetUserPinCommand | IdentityAccess.Users.Manage | PIN موقت برای کاربر و رفع قفل امضا با If-Match و changeReason (B7) |

### Requests

| Request | Kind | Handler | هدف |
|---|---|---|---|
| LoginCommand | Command | LoginCommandHandler | بررسی گذرواژه/قفل و ساخت نشست |
| LogoutCommand | Command | LogoutCommandHandler | ثبت رویداد خروج (ابطال نشست در فیلتر API) |
| ChangePasswordCommand | Command | ChangePasswordCommandHandler | تغییر گذرواژهٔ خود و ابطال نشست‌های دیگر |
| SetMyPinCommand | Command | SetMyPinCommandHandler | تعیین PIN امضای خود؛ تلاش ناموفق شمرده می‌شود |
| GetCurrentUserQuery | Query | GetCurrentUserQueryHandler | خواندن کاربر واردشده |
| GetMyPermissionsQuery | Query | GetMyPermissionsQueryHandler | مجوزهای مؤثر نشست جاری |
| GetPermissionCatalogQuery | Query | GetPermissionCatalogQueryHandler | کاتالوگ مجوزها (بازتاب [Permission] در Contracts) |
| GetRolesQuery | Query | GetRolesQueryHandler | همهٔ نقش‌ها |
| GetRoleQuery | Query | GetRoleQueryHandler | یک نقش |
| CreateRoleCommand | Command | CreateRoleCommandHandler | ایجاد نقش با کلید یکتا |
| UpdateRoleCommand | Command | UpdateRoleCommandHandler | ویرایش نقش با کنترل همزمانی و نگهبان آخرین مدیر |
| GetUsersQuery | Query | GetUsersQueryHandler | فهرست صفحه‌بندی کاربران |
| GetUserQuery | Query | GetUserQueryHandler | یک کاربر |
| CreateUserCommand | Command | CreateUserCommandHandler | ایجاد کاربر |
| SetUserRolesCommand | Command | SetUserRolesCommandHandler | تعیین نقش‌های کاربر با نگهبان آخرین مدیر |
| ActivateUserCommand | Command | ActivateUserCommandHandler | فعال‌کردن کاربر |
| DeactivateUserCommand | Command | DeactivateUserCommandHandler | غیرفعال‌کردن کاربر (نه خود، نه آخرین مدیر) |
| ResetUserPasswordCommand | Command | ResetUserPasswordCommandHandler | بازنشانی گذرواژهٔ کاربر توسط مدیر |
| ResetUserPinCommand | Command | ResetUserPinCommandHandler | PIN موقت توسط مدیر و رفع قفل امضا |

## Reference (`cfg`)

> برش مرجع B8 (الگوی `docs/templates/NEW-SLICE.md`). جست‌وجوی متنی لیست‌ها: `QueryRepository.ContainsPattern` (escape LIKE)؛
> بررسی کد فهرست در Command: `ILookupCodes` (Sql.Commands/Common؛ نوع تازه = یک SQL ثابت در `LookupKind`).

### Endpoints

| Verb | Route | OperationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/reference/units | reference_listUnits | GetUnitsQuery | Reference.Units.View | فهرست صفحه‌بندی/جست‌وجو/فیلتر واحدهای سنجش (B8) |
| GET | v1/reference/units/{id} | reference_getUnit | GetUnitQuery | Reference.Units.View | یک واحد با rowVersion/ETag، integrity، signatures و allowedTransitions (B8) |
| POST | v1/reference/units | reference_createUnit | CreateUnitCommand | Reference.Units.Manage | ایجاد واحد غیرسیستمی با کد UPPER_SNAKE و بُعد معتبر (B8) |
| PUT | v1/reference/units/{id} | reference_updateUnit | UpdateUnitCommand | Reference.Units.Manage | ویرایش نام‌ها و رقم اعشار نمایشی با If-Match و changeReason (B8) |
| POST | v1/reference/units/{id}/activate | reference_activateUnit | ActivateUnitCommand | Reference.Units.Manage | فعال‌کردن واحد با If-Match و changeReason (B8) |
| POST | v1/reference/units/{id}/deactivate | reference_deactivateUnit | DeactivateUnitCommand | Reference.Units.Manage | غیرفعال‌کردن واحد؛ واحد سیستمی فقط با امضای الکترونیک (B8، D-69) |

### Requests

| Request | Kind | Handler | هدف |
|---|---|---|---|
| GetUnitsQuery | Query | GetUnitsQueryHandler | فهرست صفحه‌بندی واحدها |
| GetUnitQuery | Query | GetUnitQueryHandler | یک واحد با بلوک‌های C0 §8 |
| CreateUnitCommand | Command | CreateUnitCommandHandler | ایجاد واحد (کد یکتا، بُعد فعال) |
| UpdateUnitCommand | Command | UpdateUnitCommandHandler | ویرایش واحد با کنترل همزمانی |
| ActivateUnitCommand | Command | ActivateUnitCommandHandler | فعال‌کردن واحد |
| DeactivateUnitCommand | Command | DeactivateUnitCommandHandler | غیرفعال‌کردن واحد؛ امضای الکترونیک برای واحد سیستمی |

## Compliance (`aud` / `sig` / `cmp`)

> ردپای ممیزی **endpoint نوشتن ندارد**: هر تغییر هر aggregate را `AuditInterceptor` (Sql.Commands/Common) در همان تراکنش
> در `aud.AuditEntries` می‌نویسد (B6). برای ممیزی موجودیت تازه هیچ کد جدیدی لازم نیست؛ فقط ستون‌های رمز را
> `.IsAuditMasked()` کن (SP-AUDIT). دلیل تغییر: Command را `IChangeReasonCommand` کن (SP1016 برای Commandهای دارای IfMatch).
>
> **امضای الکترونیک (B7) endpoint جدا ندارد:** امضا داخل درخواست خود عمل می‌آید (C0 §8). برای عمل امضادار تازه
> سرویس مشترک `IElectronicSigner` (ApplicationService/Common) را در Handler صدا بزن — Command را `ISignedCommand` کن،
> `SignableRecord` نسخهٔ جاری را بساز و معنای لازم (`cmp.SignatureMeanings`) را بده؛ ردیف `sig.ESignatures` در همان تراکنش
> نوشته می‌شود. بلوک `integrity` در GET: `RecordIntegrity.Integrity(record)`. هش/JCS، PIN و شمارش خطا را دوباره ننویس.
> **B8:** گذار امضادار = کلید در `SignedTransitions` (Contracts/Common) + معنا در `ApplicationService:SignatureMeanings` (پیکربندی،
> بررسی در شروع) + `[SignedTransition(key, Condition=...)]` روی action (OpenAPI: `x-requires-signature`). در GET:
> `signatures[]` از `ISignatureQueryRepository` و `allowedTransitions[]` از `TransitionView`. نمونهٔ کامل: `UnitSignature` و
> `DeactivateUnitCommandHandler` (نسخهٔ دیده‌شده بررسی، نسخهٔ حاصل امضا می‌شود — D-145).

### Endpoints

| Verb | Route | OperationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/compliance/audit/{entityType}/{entityId} | compliance_getAuditTrail | GetAuditTrailQuery | Compliance.Audit.View | ردپای ممیزی یک موجودیت (قبل/بعد، کاربر، زمان، دلیل)، جدیدترین اول (B6) |

### Requests

| Request | Kind | Handler | هدف |
|---|---|---|---|
| GetAuditTrailQuery | Query | GetAuditTrailQueryHandler | خواندن صفحه‌ای ردیف‌های aud.AuditEntries یک موجودیت |
