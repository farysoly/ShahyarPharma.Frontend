# رجیستری قابلیت‌ها (Capability Registry) — D-125

> **قاعدهٔ «بدون کار تکراری»:** پیش از ساختن هر endpoint، Command، Query، handler یا (در Frontend) تابع API client / hook،
> این فایل و `contracts/openapi.v1.json` را جست‌وجو کن. اگر قابلیت هست، **همان را استفاده یا گسترش بده** (فیلد/فیلتر/پارامتر
> جدید)، endpoint یا Command/Query موازی نساز. هر قابلیت تازه در **همان commit** اینجا ثبت می‌شود.
>
> **کنترل در build (SP1015، `CapabilityAnalyzer` در پکیج `Shahyar.Build`):** کد و این فایل در هر دو جهت مقایسه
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

## قابلیت‌های پلتفرم (D-168) — اینجا تکرار نمی‌شوند

ناحیه‌های **IdentityAccess** (`sec`)، **Reference** (`cfg`) و **Compliance** (`aud`/`sig`/`cmp`) در پکیج‌های `Shahyar.*` (نسخهٔ
lockstep در `Directory.Packages.props`) هستند. رجیستری آن‌ها در خود پکیج است:
`Shahyar.Build/<version>/buildTransitive/capabilities/<Area>.capabilities.md` (منبع: `Shahyar.Platform.Backend/docs/CAPABILITIES.md`؛
فهرست endpointها همچنین در `contracts/openapi.v1.json`). SP1015 این قطعه‌ها را هم می‌خواند: endpoint، operationId، Command/Query
یا handler تکراریِ چیزی که پلتفرم دارد **خطای build** است — همان را استفاده یا در ریپوی پلتفرم گسترش بده (نسخهٔ تازهٔ پکیج).

## ناحیه‌های ShahyarPharma

### Workflow (MVP 1.0)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/workflow/status-sets | workflow_listStatusSets | GetStatusSetsQuery | Workflow.StatusSet.View | فهرست صفحه‌بندی مجموعه‌های وضعیت |
| GET | v1/workflow/status-sets/{id} | workflow_getStatusSet | GetStatusSetQuery | Workflow.StatusSet.View | جزئیات مجموعه با وضعیت‌ها، گذارها، integrity، `configurationSignatureMeaning` (اگر سابقهٔ پیکربندی) و امضاها |
| POST | v1/workflow/status-sets | workflow_createStatusSet | CreateStatusSetCommand | Workflow.StatusSet.Manage | ایجاد مجموعهٔ وضعیت |
| PUT | v1/workflow/status-sets/{id} | workflow_updateStatusSet | UpdateStatusSetCommand | Workflow.StatusSet.Manage | ویرایش نام و نوع موجودیت با If-Match و دلیل |
| POST | v1/workflow/status-sets/{id}/activate | workflow_activateStatusSet | ActivateStatusSetCommand | Workflow.StatusSet.Manage | فعال‌سازی مجدد مجموعه |
| POST | v1/workflow/status-sets/{id}/deactivate | workflow_deactivateStatusSet | DeactivateStatusSetCommand | Workflow.StatusSet.Manage | غیرفعال‌سازی مجموعه (با امضای APPROVE اگر در سابقهٔ استفاده باشد) |
| POST | v1/workflow/status-sets/{id}/statuses | workflow_createStatus | CreateStatusCommand | Workflow.StatusSet.Manage | افزودن وضعیت به مجموعه |
| PUT | v1/workflow/status-sets/{id}/statuses/{statusId} | workflow_updateStatus | UpdateStatusCommand | Workflow.StatusSet.Manage | ویرایش وضعیت فعال |
| POST | v1/workflow/status-sets/{id}/statuses/{statusId}/activate | workflow_activateStatus | ActivateStatusCommand | Workflow.StatusSet.Manage | فعال‌سازی وضعیت (امضای پیکربندی اگر مجموعه در مصرف؛ D-189) |
| POST | v1/workflow/status-sets/{id}/statuses/{statusId}/deactivate | workflow_deactivateStatus | DeactivateStatusCommand | Workflow.StatusSet.Manage | غیرفعال‌سازی وضعیت (امضای APPROVE اگر مجموعه در مصرف) |
| POST | v1/workflow/status-sets/{id}/transitions | workflow_createTransition | CreateTransitionCommand | Workflow.StatusSet.Manage | تعریف گذار جدید |
| PUT | v1/workflow/status-sets/{id}/transitions/{transitionId} | workflow_updateTransition | UpdateTransitionCommand | Workflow.StatusSet.Manage | ویرایش گذار |
| POST | v1/workflow/status-sets/{id}/transitions/{transitionId}/activate | workflow_activateTransition | ActivateTransitionCommand | Workflow.StatusSet.Manage | فعال‌سازی گذار (امضای پیکربندی اگر مجموعه در مصرف؛ D-189) |
| POST | v1/workflow/status-sets/{id}/transitions/{transitionId}/deactivate | workflow_deactivateTransition | DeactivateTransitionCommand | Workflow.StatusSet.Manage | غیرفعال‌سازی گذار (امضای APPROVE اگر مجموعه در مصرف) |
| GET | v1/workflow/history/{entityType}/{entityId} | workflow_getStatusHistory | GetStatusHistoryQuery | Workflow.History.View | تاریخچهٔ append-only تغییر وضعیت یک موجودیت |
| GET | v1/workflow/signature-meanings | workflow_listSignatureMeanings | GetWorkflowSignatureMeaningsQuery | Workflow.StatusSet.View | معانی فعال امضا (پلتفرم `ISignatureMeaningReader`، D-190) |
| GET | v1/workflow/permission-options | workflow_listPermissionOptions | GetWorkflowPermissionOptionsQuery | Workflow.StatusSet.Manage | فهرست کد و عنوان مجوزهای تعریف‌شده در کد (`PermissionCatalog`) برای فرم گذار |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetStatusSetsQuery | Query | GetStatusSetsQueryHandler | فهرست مجموعه‌های وضعیت |
| GetStatusSetQuery | Query | GetStatusSetQueryHandler | جزئیات یک مجموعه |
| GetStatusHistoryQuery | Query | GetStatusHistoryQueryHandler | تاریخچهٔ وضعیت |
| GetWorkflowSignatureMeaningsQuery | Query | GetWorkflowSignatureMeaningsQueryHandler | فهرست معانی امضا برای UI |
| GetWorkflowPermissionOptionsQuery | Query | GetWorkflowPermissionOptionsQueryHandler | فهرست مجوزها برای UI گذار |
| CreateStatusSetCommand | Command | CreateStatusSetCommandHandler | ایجاد مجموعه |
| UpdateStatusSetCommand | Command | UpdateStatusSetCommandHandler | به‌روزرسانی مجموعه |
| DeactivateStatusSetCommand | Command | DeactivateStatusSetCommandHandler | غیرفعال‌سازی با امضای اختیاری |
| ActivateStatusSetCommand | Command | ActivateStatusSetCommandHandler | فعال‌سازی مجموعه |
| CreateStatusCommand | Command | CreateStatusCommandHandler | افزودن وضعیت |
| UpdateStatusCommand | Command | UpdateStatusCommandHandler | ویرایش وضعیت فعال |
| ActivateStatusCommand | Command | ActivateStatusCommandHandler | فعال‌سازی وضعیت |
| DeactivateStatusCommand | Command | DeactivateStatusCommandHandler | غیرفعال‌سازی وضعیت |
| CreateTransitionCommand | Command | CreateTransitionCommandHandler | افزودن گذار |
| UpdateTransitionCommand | Command | UpdateTransitionCommandHandler | ویرایش گذار |
| ActivateTransitionCommand | Command | ActivateTransitionCommandHandler | فعال‌سازی گذار |
| DeactivateTransitionCommand | Command | DeactivateTransitionCommandHandler | غیرفعال‌سازی گذار |

**Integration:** `IWorkflowEngine` → `WorkflowEngine` (ثبت DI از Contracts/Integration؛ `TransitionAsync` با `CommandResult`، `WorkflowBusinessRecord` seen/after، `bySystem` برای گذارهای `IsAutomatic`).

## Frontend — API client و hook (D-125، D-170)

> clientها و hookهای پلتفرم در پکیج‌های `@shahyar/*` هستند و هر پکیج فهرست خود را در `shahyar.api-registry.json` دارد
> (`node_modules/@shahyar/<name>/shahyar.api-registry.json`؛ client تولیدی پلتفرم: `@shahyar/api/generated`). کنترل واقعی =
> `shahyar-api-registry` فرانت (`npm run guard`): هر operationId یک `@api-client` و حداکثر یک `@api-hook` در برنامه + همهٔ پکیج‌ها.
> پیش از نوشتن، آن json‌ها و `rg "@api-client <operationId>" src` را بگرد. clientهای Workflow در `src/modules/workflow/shahyar.api-registry.json`.
