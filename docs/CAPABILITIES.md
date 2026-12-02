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
| GET | v1/identity-access/permissions | identity_access_listPermissions | GetPermissionCatalogQuery | IdentityAccess.Roles.View | فهرست مجوزهای تعریف‌شده در کد (B5) |
| GET | v1/identity-access/roles | identity_access_listRoles | GetRolesQuery | IdentityAccess.Roles.View | فهرست نقش‌ها با مجوزهایشان (B5) |
| GET | v1/identity-access/roles/{id} | identity_access_getRole | GetRoleQuery | IdentityAccess.Roles.View | یک نقش با rowVersion/ETag برای ویرایش (B5) |
| POST | v1/identity-access/roles | identity_access_createRole | CreateRoleCommand | IdentityAccess.Roles.Manage | ایجاد نقش (B5) |
| PUT | v1/identity-access/roles/{id} | identity_access_updateRole | UpdateRoleCommand | IdentityAccess.Roles.Manage | تغییر نام و مجموعهٔ مجوزهای نقش با If-Match (B5) |
| GET | v1/identity-access/users | identity_access_listUsers | GetUsersQuery | IdentityAccess.Users.View | فهرست صفحه‌بندی/جست‌وجوی کاربران (B5) |
| GET | v1/identity-access/users/{id} | identity_access_getUser | GetUserQuery | IdentityAccess.Users.View | یک کاربر با rowVersion/ETag (B5) |
| POST | v1/identity-access/users | identity_access_createUser | CreateUserCommand | IdentityAccess.Users.Manage | ایجاد کاربر با گذرواژهٔ موقت و نقش‌ها (B5) |
| PUT | v1/identity-access/users/{id}/roles | identity_access_setUserRoles | SetUserRolesCommand | IdentityAccess.Users.Manage | جایگزینی نقش‌های کاربر با If-Match (B5) |
| POST | v1/identity-access/users/{id}/activate | identity_access_activateUser | ActivateUserCommand | IdentityAccess.Users.Manage | فعال‌کردن کاربر (B5) |
| POST | v1/identity-access/users/{id}/deactivate | identity_access_deactivateUser | DeactivateUserCommand | IdentityAccess.Users.Manage | غیرفعال‌کردن کاربر و ابطال همهٔ نشست‌هایش (B5) |
| POST | v1/identity-access/users/{id}/reset-password | identity_access_resetUserPassword | ResetUserPasswordCommand | IdentityAccess.Users.Manage | بازنشانی گذرواژه به موقت، رفع قفل، ابطال نشست‌ها (B5) |

### Requests

| Request | Kind | Handler | هدف |
|---|---|---|---|
| LoginCommand | Command | LoginCommandHandler | بررسی گذرواژه/قفل و ساخت نشست |
| LogoutCommand | Command | LogoutCommandHandler | ثبت رویداد خروج (ابطال نشست در فیلتر API) |
| ChangePasswordCommand | Command | ChangePasswordCommandHandler | تغییر گذرواژهٔ خود و ابطال نشست‌های دیگر |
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

## Reference (`cfg`)

هنوز قابلیتی ندارد (B7).

## Compliance (`aud` / `sig` / `cmp`)

هنوز قابلیتی ندارد (B6 به بعد).
