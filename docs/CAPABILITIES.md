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

**Integration:** `IWorkflowEngine` → `WorkflowEngine` (ثبت DI از Contracts/Integration؛ `TransitionAsync` با `CommandResult`، `WorkflowBusinessRecord` seen/after، `bySystem` برای گذارهای `IsAutomatic`). `IBomExplosion` → `BomExplosion` — `ExplodeApprovedAsync` فقط BOM تأییدشدهٔ فعال محصول (پرت مصرف‌کننده‌های بعدی).

### MasterData (MVP 1a)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/master-data/items | master_data_listItems | GetItemsQuery | MasterData.Item.View | فهرست صفحه‌بندی کالاها |
| GET | v1/master-data/items/{id} | master_data_getItem | GetItemQuery | MasterData.Item.View | جزئیات کالا با پرچم‌ها و ETag (`RowVersion`) |
| POST | v1/master-data/items | master_data_createItem | CreateItemCommand | MasterData.Item.Manage | ایجاد کالا (برای نوع FG محصول خالی همراه) |
| PUT | v1/master-data/items/{id} | master_data_updateItem | UpdateItemCommand | MasterData.Item.Manage | ویرایش کالا با دلیل تغییر |
| POST | v1/master-data/items/{id}/activate | master_data_activateItem | ActivateItemCommand | MasterData.Item.Manage | فعال‌سازی کالا |
| POST | v1/master-data/items/{id}/deactivate | master_data_deactivateItem | DeactivateItemCommand | MasterData.Item.Manage | غیرفعال‌سازی کالا |
| GET | v1/master-data/products | master_data_listProducts | GetProductsQuery | MasterData.Product.View | فهرست صفحه‌بندی محصولات (کالای FG) |
| GET | v1/master-data/products/{id} | master_data_getProduct | GetProductQuery | MasterData.Product.View | جزئیات محصول با اندازه‌های Batch و ETag |
| PUT | v1/master-data/products/{id} | master_data_updateProduct | UpdateProductCommand | MasterData.Product.Manage | ویرایش بسته‌بندی و ویژگی‌های محصول |
| GET | v1/master-data/products/{id}/batch-sizes | master_data_listBatchSizes | GetBatchSizesQuery | MasterData.Product.View | فهرست اندازه‌های Batch یک محصول |
| POST | v1/master-data/products/{id}/batch-sizes | master_data_createBatchSize | CreateBatchSizeCommand | MasterData.Product.Manage | افزودن اندازهٔ Batch (If-Match = RowVersion محصول) |
| PUT | v1/master-data/products/{id}/batch-sizes/{batchSizeId} | master_data_updateBatchSize | UpdateBatchSizeCommand | MasterData.Product.Manage | ویرایش اندازهٔ Batch (If-Match = RowVersion محصول) |
| POST | v1/master-data/products/{id}/batch-sizes/{batchSizeId}/deactivate | master_data_deactivateBatchSize | DeactivateBatchSizeCommand | MasterData.Product.Manage | غیرفعال‌سازی اندازهٔ Batch (If-Match = RowVersion محصول) |
| GET | v1/master-data/boms | master_data_listBoms | GetBomsQuery | MasterData.Bom.View | فهرست صفحه‌بندی BOM |
| GET | v1/master-data/boms/{id} | master_data_getBom | GetBomQuery | MasterData.Bom.View | جزئیات BOM با integrity، گذارها، ماسک فرمول |
| POST | v1/master-data/boms | master_data_createBom | CreateBomCommand | MasterData.Bom.Manage | ایجاد BOM نسخهٔ جدید برای کالا |
| POST | v1/master-data/boms/{id}/next-version | master_data_createNextBomVersion | CreateNextBomVersionCommand | MasterData.Bom.Manage | کپی نسخهٔ بعدی از BOM مبدأ |
| PUT | v1/master-data/boms/{id} | master_data_updateBom | UpdateBomCommand | MasterData.Bom.Manage | ویرایش سرآیند BOM |
| GET | v1/master-data/boms/{id}/lines | master_data_listBomLines | GetBomLinesQuery | MasterData.Bom.View | فهرست ردیف‌های BOM (ماسک فرمول یکسان با getBom) |
| POST | v1/master-data/boms/{id}/lines | master_data_createBomLine | CreateBomLineCommand | MasterData.Bom.Manage | افزودن ردیف (If-Match = RowVersion سرآیند) |
| PUT | v1/master-data/boms/{id}/lines/{lineId} | master_data_updateBomLine | UpdateBomLineCommand | MasterData.Bom.Manage | ویرایش ردیف |
| POST | v1/master-data/boms/{id}/lines/{lineId}/deactivate | master_data_deactivateBomLine | DeactivateBomLineCommand | MasterData.Bom.Manage | غیرفعال‌سازی ردیف |
| POST | v1/master-data/boms/{id}/transitions | master_data_transitionBom | TransitionBomCommand | policy:SignedIn | گذار وضعیت BOM (امضا/دلیل طبق گذار) |
| GET | v1/master-data/boms/{id}/explode | master_data_explodeBom | GetBomExplosionQuery | MasterData.Bom.View | پیش‌نمایش انفجار BOM داده‌شده (هر وضعیت) |
| GET | v1/master-data/suppliers | master_data_listSuppliers | GetSuppliersQuery | MasterData.Supplier.View | فهرست صفحه‌بندی تأمین‌کنندگان |
| GET | v1/master-data/suppliers/{id} | master_data_getSupplier | GetSupplierQuery | MasterData.Supplier.View | جزئیات تأمین‌کننده با ETag |
| POST | v1/master-data/suppliers | master_data_createSupplier | CreateSupplierCommand | MasterData.Supplier.Manage | ایجاد تأمین‌کننده |
| PUT | v1/master-data/suppliers/{id} | master_data_updateSupplier | UpdateSupplierCommand | MasterData.Supplier.Manage | ویرایش تأمین‌کننده |
| POST | v1/master-data/suppliers/{id}/activate | master_data_activateSupplier | ActivateSupplierCommand | MasterData.Supplier.Manage | فعال‌سازی |
| POST | v1/master-data/suppliers/{id}/deactivate | master_data_deactivateSupplier | DeactivateSupplierCommand | MasterData.Supplier.Manage | غیرفعال‌سازی (منطقی) |
| GET | v1/master-data/approved-sources | master_data_listApprovedSources | GetApprovedSourcesQuery | MasterData.Supplier.View | فهرست ASL |
| GET | v1/master-data/approved-sources/{id} | master_data_getApprovedSource | GetApprovedSourceQuery | MasterData.Supplier.View | جزئیات ASL + integrity + گذارها |
| POST | v1/master-data/approved-sources | master_data_createApprovedSource | CreateApprovedSourceCommand | MasterData.Supplier.Manage | ایجاد ASL |
| PUT | v1/master-data/approved-sources/{id} | master_data_updateApprovedSource | UpdateApprovedSourceCommand | MasterData.Supplier.Manage | ویرایش (قفل از `IsSystemLocked`) |
| POST | v1/master-data/approved-sources/{id}/transitions | master_data_transitionApprovedSource | TransitionApprovedSourceCommand | policy:SignedIn | گذار وضعیت ASL |
| GET | v1/master-data/specs | master_data_listSpecs | GetSpecsQuery | MasterData.Spec.View | فهرست مشخصات فنی |
| GET | v1/master-data/specs/{id} | master_data_getSpec | GetSpecQuery | MasterData.Spec.View | جزئیات Spec + آزمون‌ها + integrity + گذارها |
| POST | v1/master-data/specs | master_data_createSpec | CreateSpecCommand | MasterData.Spec.Manage | ایجاد Spec (نسخهٔ max+1) |
| POST | v1/master-data/specs/{id}/next-version | master_data_createNextSpecVersion | CreateNextSpecVersionCommand | MasterData.Spec.Manage | نسخهٔ بعد با کپی آزمون‌های فعال |
| POST | v1/master-data/specs/{id}/tests | master_data_createSpecTest | CreateSpecTestCommand | MasterData.Spec.Manage | افزودن آزمون (If-Match سرآیند) |
| PUT | v1/master-data/specs/{id}/tests/{testId} | master_data_updateSpecTest | UpdateSpecTestCommand | MasterData.Spec.Manage | ویرایش آزمون |
| POST | v1/master-data/specs/{id}/tests/{testId}/deactivate | master_data_deactivateSpecTest | DeactivateSpecTestCommand | MasterData.Spec.Manage | غیرفعال‌سازی آزمون |
| POST | v1/master-data/specs/{id}/transitions | master_data_transitionSpec | TransitionSpecCommand | policy:SignedIn | گذار وضعیت Spec |
| GET | v1/master-data/customers | master_data_listCustomers | GetCustomersQuery | MasterData.Customer.View | فهرست مشتریان |
| GET | v1/master-data/customers/{id} | master_data_getCustomer | GetCustomerQuery | MasterData.Customer.View | جزئیات مشتری با ETag |
| POST | v1/master-data/customers | master_data_createCustomer | CreateCustomerCommand | MasterData.Customer.Manage | ایجاد مشتری |
| PUT | v1/master-data/customers/{id} | master_data_updateCustomer | UpdateCustomerCommand | MasterData.Customer.Manage | ویرایش مشتری |
| POST | v1/master-data/customers/{id}/activate | master_data_activateCustomer | ActivateCustomerCommand | MasterData.Customer.Manage | فعال‌سازی |
| POST | v1/master-data/customers/{id}/deactivate | master_data_deactivateCustomer | DeactivateCustomerCommand | MasterData.Customer.Manage | غیرفعال‌سازی (منطقی) |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetItemsQuery | Query | GetItemsQueryHandler | فهرست کالاها |
| GetItemQuery | Query | GetItemQueryHandler | جزئیات یک کالا |
| CreateItemCommand | Command | CreateItemCommandHandler | ایجاد کالا |
| UpdateItemCommand | Command | UpdateItemCommandHandler | به‌روزرسانی کالا |
| ActivateItemCommand | Command | ActivateItemCommandHandler | فعال‌سازی |
| DeactivateItemCommand | Command | DeactivateItemCommandHandler | غیرفعال‌سازی |
| GetProductsQuery | Query | GetProductsQueryHandler | فهرست محصولات |
| GetProductQuery | Query | GetProductQueryHandler | جزئیات محصول |
| GetBatchSizesQuery | Query | GetBatchSizesQueryHandler | فهرست اندازه‌های Batch |
| UpdateProductCommand | Command | UpdateProductCommandHandler | به‌روزرسانی محصول |
| CreateBatchSizeCommand | Command | CreateBatchSizeCommandHandler | افزودن اندازهٔ Batch |
| UpdateBatchSizeCommand | Command | UpdateBatchSizeCommandHandler | ویرایش اندازهٔ Batch |
| DeactivateBatchSizeCommand | Command | DeactivateBatchSizeCommandHandler | غیرفعال‌سازی اندازهٔ Batch |
| GetBomsQuery | Query | GetBomsQueryHandler | فهرست BOM |
| GetBomQuery | Query | GetBomQueryHandler | جزئیات BOM |
| GetBomLinesQuery | Query | GetBomLinesQueryHandler | فهرست ردیف‌های BOM |
| CreateBomCommand | Command | CreateBomCommandHandler | ایجاد BOM |
| CreateNextBomVersionCommand | Command | CreateNextBomVersionCommandHandler | نسخهٔ بعدی |
| UpdateBomCommand | Command | UpdateBomCommandHandler | ویرایش سرآیند |
| CreateBomLineCommand | Command | CreateBomLineCommandHandler | افزودن ردیف |
| UpdateBomLineCommand | Command | UpdateBomLineCommandHandler | ویرایش ردیف |
| DeactivateBomLineCommand | Command | DeactivateBomLineCommandHandler | غیرفعال‌سازی ردیف |
| TransitionBomCommand | Command | TransitionBomCommandHandler | گذار وضعیت runtime |
| GetBomExplosionQuery | Query | GetBomExplosionQueryHandler | پیش‌نمایش انفجار BOM |
| GetSuppliersQuery | Query | GetSuppliersQueryHandler | فهرست تأمین‌کنندگان |
| GetSupplierQuery | Query | GetSupplierQueryHandler | جزئیات تأمین‌کننده |
| CreateSupplierCommand | Command | CreateSupplierCommandHandler | ایجاد |
| UpdateSupplierCommand | Command | UpdateSupplierCommandHandler | ویرایش |
| ActivateSupplierCommand | Command | ActivateSupplierCommandHandler | فعال‌سازی |
| DeactivateSupplierCommand | Command | DeactivateSupplierCommandHandler | غیرفعال‌سازی |
| GetApprovedSourcesQuery | Query | GetApprovedSourcesQueryHandler | فهرست ASL |
| GetApprovedSourceQuery | Query | GetApprovedSourceQueryHandler | جزئیات ASL |
| CreateApprovedSourceCommand | Command | CreateApprovedSourceCommandHandler | ایجاد ASL |
| UpdateApprovedSourceCommand | Command | UpdateApprovedSourceCommandHandler | ویرایش ASL |
| TransitionApprovedSourceCommand | Command | TransitionApprovedSourceCommandHandler | گذار وضعیت ASL |
| GetSpecsQuery | Query | GetSpecsQueryHandler | فهرست Spec |
| GetSpecQuery | Query | GetSpecQueryHandler | جزئیات Spec |
| CreateSpecCommand | Command | CreateSpecCommandHandler | ایجاد Spec |
| CreateNextSpecVersionCommand | Command | CreateNextSpecVersionCommandHandler | نسخهٔ بعد Spec |
| CreateSpecTestCommand | Command | CreateSpecTestCommandHandler | افزودن آزمون |
| UpdateSpecTestCommand | Command | UpdateSpecTestCommandHandler | ویرایش آزمون |
| DeactivateSpecTestCommand | Command | DeactivateSpecTestCommandHandler | غیرفعال‌سازی آزمون |
| TransitionSpecCommand | Command | TransitionSpecCommandHandler | گذار وضعیت Spec |
| GetCustomersQuery | Query | GetCustomersQueryHandler | فهرست مشتریان |
| GetCustomerQuery | Query | GetCustomerQueryHandler | جزئیات مشتری |
| CreateCustomerCommand | Command | CreateCustomerCommandHandler | ایجاد مشتری |
| UpdateCustomerCommand | Command | UpdateCustomerCommandHandler | ویرایش مشتری |
| ActivateCustomerCommand | Command | ActivateCustomerCommandHandler | فعال‌سازی مشتری |
| DeactivateCustomerCommand | Command | DeactivateCustomerCommandHandler | غیرفعال‌سازی مشتری |

**Integration:** `IBomExplosion` → `BomExplosion` (انفجار با ماسک گاوصندوق برای API و مصرف‌کننده‌های عمومی)؛ `IOperationalBomExplosion` → `BomExplosion` (همان پیاده‌سازی؛ انفجار بدون ماسک — فقط سرور: MRP، درخواست مواد؛ بدون endpoint)؛ `IPlanningProductCatalog` → `PlanningProductCatalog` (کاتالوگ FG برای Planning/MRP).

### Planning (MVP 1b)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/planning/sales-history | planning_getSalesHistory | GetSalesHistoryQuery | Planning.Sales.View | ماتریس سابقهٔ فروش ماهانه |
| GET | v1/planning/sales-history/import-template | planning_getImportTemplate | GetSalesHistoryImportTemplateQuery | Planning.Sales.View | قالب CSV سازگار با Excel برای سابقهٔ فروش |
| PUT | v1/planning/sales-history | planning_upsertSalesHistory | UpsertSalesHistoryCommand | Planning.Sales.Manage | upsert یک سلول سابقهٔ فروش |
| PUT | v1/planning/sales-history/bulk | planning_bulkUpsertSalesHistory | BulkUpsertSalesHistoryCommand | Planning.Sales.Manage | ثبت دسته‌ای سابقهٔ فروش |
| POST | v1/planning/sales-history/import | planning_importSalesHistory | ImportSalesHistoryCommand | Planning.Sales.Manage | ورود سابقهٔ فروش از CSV/Excel |
| GET | v1/planning/parameters | planning_listParameters | GetPlanningParametersQuery | Planning.Parameter.Manage | فهرست پارامترهای عمومی و بازنویسی محصول |
| PUT | v1/planning/parameters | planning_setParameter | SetPlanningParameterCommand | Planning.Parameter.Manage | تعریف یا ویرایش مقدار پارامتر |
| GET | v1/planning/forecasts | planning_getForecasts | GetForecastsQuery | Planning.Forecast.View | ماتریس پیش‌بینی (آخرین اجرا یا با شناسه) |
| GET | v1/planning/forecasts/workbench | planning_getWorkbench | GetForecastWorkbenchQuery | Planning.Forecast.View | فهرست اولویت‌دار دستیار برنامه‌ریز |
| GET | v1/planning/forecasts/workbench/{productId} | planning_getWorkbenchProduct | GetForecastWorkbenchProductQuery | Planning.Forecast.View | توضیح و نمودار پیش‌بینی یک محصول |
| POST | v1/planning/forecasts/run | planning_runForecast | RunForecastCommand | Planning.Forecast.Run | اجرای محاسبهٔ پیش‌بینی |
| PUT | v1/planning/forecasts/{forecastId}/adjustment | planning_adjustForecast | AdjustForecastCommand | Planning.Forecast.Adjust | اصلاح مقدار افق با دلیل |
| PUT | v1/planning/forecasts/products/{productId}/method | planning_setProductForecastMethod | SetProductForecastMethodCommand | Planning.Forecast.Run | تعیین روش پیش‌بینی محصول |
| GET | v1/planning/demand-signals | planning_listDemandSignals | ListDemandSignalsQuery | Planning.Forecast.View | فهرست رویدادهای بازار پیش‌بینی |
| PUT | v1/planning/demand-signals | planning_upsertDemandSignal | UpsertDemandSignalCommand | Planning.Forecast.Adjust | ثبت یا ویرایش رویداد بازار |
| DELETE | v1/planning/demand-signals/{id} | planning_deleteDemandSignal | DeleteDemandSignalCommand | Planning.Forecast.Adjust | حذف رویداد بازار |
| GET | v1/planning/stockouts | planning_listStockouts | GetStockoutMonthsQuery | Planning.Forecast.View | ماه‌های کمبود موجودی تشخیص‌داده‌شده |
| PUT | v1/planning/stockouts | planning_setStockoutOverride | SetStockoutOverrideCommand | Planning.Forecast.Adjust | تأیید یا رد کمبود موجودی یک ماه |
| GET | v1/planning/mps | planning_listMps | ListMpsVersionsQuery | Planning.Mps.View | فهرست نسخه‌های MPS |
| POST | v1/planning/mps | planning_createMps | CreateMpsVersionCommand | Planning.Mps.Manage | ایجاد نسخهٔ MPS |
| GET | v1/planning/mps/{id} | planning_getMps | GetMpsVersionQuery | Planning.Mps.View | جزئیات نسخهٔ MPS شامل منبع پیش‌بینی |
| POST | v1/planning/mps/{id}/calculate | planning_calculateMps | CalculateMpsCommand | Planning.Mps.Manage | محاسبهٔ خطوط MPS از آخرین اجرای پیش‌بینی |
| PUT | v1/planning/mps/{id}/lines | planning_updateMpsLines | UpdateMpsLinesCommand | Planning.Mps.Manage | ویرایش دستهٔ قطعی/افتتاحیه |
| POST | v1/planning/mps/{id}/transitions | planning_transitionMps | TransitionMpsVersionCommand | policy:SignedIn | گذار وضعیت نسخهٔ MPS |
| GET | v1/planning/mps/{id}/planned-batches | planning_listMpsPlannedBatches | ListMpsPlannedBatchesQuery | Planning.Batch.View | Batchهای یک نسخهٔ MPS |
| GET | v1/planning/planned-batches | planning_listPlannedBatches | ListPlannedBatchesQuery | Planning.Batch.View | فهرست Batchهای برنامه‌ریزی‌شده |
| POST | v1/planning/planned-batches/{id}/transitions | planning_transitionPlannedBatch | TransitionPlannedBatchCommand | policy:SignedIn | گذار Batch (شماره هنگام FIRM) |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetSalesHistoryQuery | Query | GetSalesHistoryQueryHandler | خواندن ماتریس با نام محصول از Integration |
| GetSalesHistoryImportTemplateQuery | Query | GetSalesHistoryImportTemplateQueryHandler | قالب CSV سابقهٔ فروش برای Excel |
| UpsertSalesHistoryCommand | Command | UpsertSalesHistoryCommandHandler | upsert یک سلول سابقه فروش |
| BulkUpsertSalesHistoryCommand | Command | BulkUpsertSalesHistoryCommandHandler | ثبت دسته‌ای سابقهٔ فروش |
| ImportSalesHistoryCommand | Command | ImportSalesHistoryCommandHandler | ورود سابقهٔ فروش از متن CSV |
| GetPlanningParametersQuery | Query | GetPlanningParametersQueryHandler | فهرست پارامترهای عمومی و بازنویسی محصول |
| SetPlanningParameterCommand | Command | SetPlanningParameterCommandHandler | تعریف یا ویرایش مقدار پارامتر |
| RunForecastCommand | Command | RunForecastCommandHandler | اجرای محاسبهٔ پیش‌بینی (back-test + افق) و ذخیرهٔ ForecastRun |
| SetProductForecastMethodCommand | Command | SetProductForecastMethodCommandHandler | تعیین روش پیش‌بینی فعال برای هر محصول |
| GetForecastsQuery | Query | GetForecastsQueryHandler | ماتریس اجرای پیش‌بینی (آخرین یا با شناسه) با دقت نمایشی |
| GetForecastWorkbenchQuery | Query | GetForecastWorkbenchQueryHandler | فهرست اولویت‌دار محصولات برای برنامه‌ریز |
| GetForecastWorkbenchProductQuery | Query | GetForecastWorkbenchProductQueryHandler | سری، پیشنهاد و مقایسهٔ روش‌ها برای یک محصول |
| AdjustForecastCommand | Command | AdjustForecastCommandHandler | اصلاح مقدار افق با دلیل و If-Match |
| ListDemandSignalsQuery | Query | ListDemandSignalsQueryHandler | فهرست رویدادهای بازار |
| UpsertDemandSignalCommand | Command | UpsertDemandSignalCommandHandler | ثبت یا ویرایش رویداد بازار |
| DeleteDemandSignalCommand | Command | DeleteDemandSignalCommandHandler | حذف رویداد بازار |
| GetStockoutMonthsQuery | Query | GetStockoutMonthsQueryHandler | ماه‌های کمبود موجودی |
| SetStockoutOverrideCommand | Command | SetStockoutOverrideCommandHandler | تأیید یا رد کمبود موجودی |
| CreateMpsVersionCommand | Command | CreateMpsVersionCommandHandler | ایجاد نسخهٔ MPS با شمارهٔ سری MPS |
| CalculateMpsCommand | Command | CalculateMpsCommandHandler | محاسبهٔ خطوط MPS از آخرین اجرای پیش‌بینی و پارامترها |
| ListMpsVersionsQuery | Query | ListMpsVersionsQueryHandler | فهرست صفحه‌بندی‌شدهٔ نسخه‌های MPS با `IsReadOnly` از workflow |
| GetMpsVersionQuery | Query | GetMpsVersionQueryHandler | جزئیات نسخهٔ MPS (ماتریس محصول/ماه، منبع پیش‌بینی، گذارها، یکپارچگی) |
| UpdateMpsLinesCommand | Command | UpdateMpsLinesCommandHandler | ویرایش دستهٔ قطعی/افتتاحیهٔ خطوط MPS و محاسبهٔ مجدد افق محصول |
| TransitionMpsVersionCommand | Command | TransitionMpsVersionCommandHandler | گذار وضعیت نسخهٔ MPS؛ ساخت PlannedBatch هنگام ورود به وضعیت تأییدشدهٔ جاری |
| ListPlannedBatchesQuery | Query | ListPlannedBatchesQueryHandler | فهرست صفحه‌بندی‌شدهٔ Batch برنامه‌ریزی‌شده با گذارها و نام محصول |
| ListMpsPlannedBatchesQuery | Query | ListMpsPlannedBatchesQueryHandler | فهرست Batchهای یک نسخهٔ MPS با همان فیلترها و گذارها |
| TransitionPlannedBatchCommand | Command | TransitionPlannedBatchCommandHandler | گذار Batch؛ تخصیص شمارهٔ BATCH هنگام خروج از وضعیت آغازین (پرچم‌ها) |

**Integration:** `IPlanningProductCatalog` → `PlanningProductCatalog` (MasterData)؛ `IApprovedMpsReader` → `ApprovedMpsReader` (B15)؛ `IShippedQuantityReader` → `ShippedQuantityReader`؛ `IOpenOrderReader` → `OpenOrderReader`؛ `IFgStockMovementReader` → `FgStockMovementReader`.

**Application:** `IPlanningParameterResolver` → `PlanningParameterResolver` (بازنویسی محصول سپس عمومی؛ بدون Lookup Attributes).

### Mrp (MVP 1c)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| POST | v1/mrp/runs | mrp_executeMrpRun | ExecuteMrpRunCommand | Mrp.Run.Execute | اجرای MRP بر پایهٔ MPS تأییدشده |
| GET | v1/mrp/runs | mrp_listMrpRuns | GetMrpRunsQuery | Mrp.Run.View | فهرست اجراهای MRP |
| GET | v1/mrp/runs/{id} | mrp_getMrpRun | GetMrpRunQuery | Mrp.Run.View | جزئیات اجرای MRP با گذارهای مجاز |
| GET | v1/mrp/runs/{id}/results | mrp_getMrpRunResults | GetMrpResultsQuery | Mrp.Run.View | نتایج MRP هر کالا در هر ماه با Pegging |
| POST | v1/mrp/runs/{id}/transitions | mrp_transitionMrpRun | TransitionMrpRunCommand | Mrp.Run.View | گذار وضعیت اجرای MRP (تأیید با امضای AUTHOR) |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| ExecuteMrpRunCommand | Command | ExecuteMrpRunCommandHandler | اجرای MRP روی MPS تأییدشده (انفجار BOM، موجودی صفر، سفارش باز) |
| GetMrpRunsQuery | Query | GetMrpRunsQueryHandler | فهرست صفحه‌بندی‌شدهٔ اجراهای MRP |
| GetMrpRunQuery | Query | GetMrpRunQueryHandler | جزئیات اجرای MRP با یکپارچگی، امضا و گذارهای مجاز |
| GetMrpResultsQuery | Query | GetMrpResultsQueryHandler | نتایج MRP با فیلتر کالا/سال/ماه |
| TransitionMrpRunCommand | Command | TransitionMrpRunCommandHandler | گذار وضعیت اجرای MRP؛ جایگزینی خودکار اجرای تأییدشدهٔ قبلی |

**Integration:** `IApprovedMpsReader` → `ApprovedMpsReader`؛ `IOperationalBomExplosion` → `BomExplosion` (انفجار عملیاتی بدون ماسک)؛ `IOpenPurchaseOrderReader` → `OpenPurchaseOrderReader` (B23)؛ ⏳ `IItemPlanningDataReader` (بدون impl)؛ `IPlanningProductCatalog` → `PlanningProductCatalog` (MasterData؛ اندازهٔ Batch در انفجار).

**نکتهٔ endpoint گذار:** action کنترلر `Mrp.Run.View` دارد؛ `Mrp.Run.Confirm` و امضا از `wf.Transitions` در موتور وضعیت بررسی می‌شود (بدون `[SignedTransition]`).

### Purchasing (MVP 1c)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/purchasing/requisitions | purchasing_listPurchaseRequisitions | GetPurchaseRequisitionsQuery | Purchasing.Requisition.View | فهرست درخواست‌های خرید |
| GET | v1/purchasing/requisitions/{id} | purchasing_getPurchaseRequisition | GetPurchaseRequisitionQuery | Purchasing.Requisition.View | جزئیات درخواست خرید با ردیف‌ها و گذارهای مجاز |
| POST | v1/purchasing/requisitions | purchasing_createPurchaseRequisition | CreatePurchaseRequisitionCommand | Purchasing.Requisition.Manage | ایجاد دستی درخواست خرید |
| POST | v1/purchasing/requisitions/from-mrp/{runId} | purchasing_createPurchaseRequisitionFromMrp | CreatePurchaseRequisitionFromMrpCommand | Purchasing.Requisition.Manage | ساخت درخواست خرید از نتایج اجرای MRP تأییدشده |
| PUT | v1/purchasing/requisitions/{id} | purchasing_updatePurchaseRequisition | UpdatePurchaseRequisitionCommand | Purchasing.Requisition.Manage | ویرایش درخواست پیش‌نویس با If-Match و دلیل |
| POST | v1/purchasing/requisitions/{id}/transitions | purchasing_transitionPurchaseRequisition | TransitionPurchaseRequisitionCommand | Purchasing.Requisition.View | گذار وضعیت درخواست (تأیید با امضای APPROVE) |
| GET | v1/purchasing/orders | purchasing_listPurchaseOrders | GetPurchaseOrdersQuery | Purchasing.Order.View | فهرست سفارش‌های خرید |
| GET | v1/purchasing/orders/{id} | purchasing_getPurchaseOrder | GetPurchaseOrderQuery | Purchasing.Order.View | جزئیات سفارش خرید |
| POST | v1/purchasing/orders | purchasing_createPurchaseOrder | CreatePurchaseOrderCommand | Purchasing.Order.Manage | ایجاد دستی سفارش خرید (کنترل ASL) |
| POST | v1/purchasing/orders/from-requisition/{id} | purchasing_createPurchaseOrderFromRequisition | CreatePurchaseOrderFromRequisitionCommand | Purchasing.Order.Manage | ساخت سفارش از درخواست خرید تأییدشده |
| PUT | v1/purchasing/orders/{id} | purchasing_updatePurchaseOrder | UpdatePurchaseOrderCommand | Purchasing.Order.Manage | ویرایش سفارش پیش‌نویس با If-Match و دلیل |
| POST | v1/purchasing/orders/{id}/transitions | purchasing_transitionPurchaseOrder | TransitionPurchaseOrderCommand | Purchasing.Order.View | گذار وضعیت سفارش (تأیید با امضای APPROVE) |
| GET | v1/purchasing/orders/{id}/print | purchasing_printPurchaseOrder | GetPurchaseOrderPrintQuery | Purchasing.Order.View | چاپ سادهٔ HTML سفارش |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| CreatePurchaseRequisitionCommand | Command | CreatePurchaseRequisitionCommandHandler | ایجاد دستی PR با سری PR و وضعیت آغازین `pr` |
| CreatePurchaseRequisitionFromMrpCommand | Command | CreatePurchaseRequisitionFromMrpCommandHandler | ایجاد PR از نتایج MRP تأییدشده |
| UpdatePurchaseRequisitionCommand | Command | UpdatePurchaseRequisitionCommandHandler | ویرایش پیش‌نویس PR با همگام‌سازی ردیف‌ها |
| GetPurchaseRequisitionsQuery | Query | GetPurchaseRequisitionsQueryHandler | فهرست صفحه‌بندی‌شدهٔ درخواست‌های خرید |
| GetPurchaseRequisitionQuery | Query | GetPurchaseRequisitionQueryHandler | جزئیات PR با یکپارچگی، امضا و گذارهای مجاز |
| TransitionPurchaseRequisitionCommand | Command | TransitionPurchaseRequisitionCommandHandler | گذار وضعیت درخواست خرید |
| CreatePurchaseOrderCommand | Command | CreatePurchaseOrderCommandHandler | ایجاد دستی سفارش خرید با سری PO و چک ASL |
| CreatePurchaseOrderFromRequisitionCommand | Command | CreatePurchaseOrderFromRequisitionCommandHandler | سفارش از ردیف‌های PR تأییدشده؛ گذار خودکار PR به CONVERTED اگر کامل |
| UpdatePurchaseOrderCommand | Command | UpdatePurchaseOrderCommandHandler | ویرایش پیش‌نویس PO با ASL روی تأمین‌کننده و ردیف‌ها |
| GetPurchaseOrdersQuery | Query | GetPurchaseOrdersQueryHandler | فهرست صفحه‌بندی‌شدهٔ سفارش‌های خرید |
| GetPurchaseOrderQuery | Query | GetPurchaseOrderQueryHandler | جزئیات PO با یکپارچگی، امضا و گذارهای مجاز |
| TransitionPurchaseOrderCommand | Command | TransitionPurchaseOrderCommandHandler | گذار وضعیت سفارش (تأیید با ASL و امضای APPROVE از موتور) |
| GetPurchaseOrderPrintQuery | Query | GetPurchaseOrderPrintQueryHandler | HTML سادهٔ چاپ سفارش خرید |

**Integration:** `IMrpResultReader` → `MrpResultReader`؛ `IApprovedSourceChecker` → `ApprovedSourceChecker`؛ `IItemPlanningDataReader` (Mrp/Integration، برای واحد پایه در PR دستی).

**نکتهٔ endpoint گذار:** actionهای گذار PR/PO فقط `Requisition.View` / `Order.View` دارند؛ مجوز Manage/Approve/Send و امضا از `wf.Transitions` در موتور وضعیت بررسی می‌شود (بدون `[SignedTransition]`).

### Receiving (MVP 1d)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/receiving/grns | receiving_listGoodsReceipts | GetGoodsReceiptsQuery | Receiving.Grn.View | فهرست رسیدهای انبار |
| GET | v1/receiving/grns/{id} | receiving_getGoodsReceipt | GetGoodsReceiptQuery | Receiving.Grn.View | جزئیات رسید با ردیف‌ها و گذارهای مجاز |
| POST | v1/receiving/grns | receiving_createGoodsReceipt | CreateGoodsReceiptCommand | Receiving.Grn.Manage | ایجاد پیش‌نویس رسید روی PO |
| PUT | v1/receiving/grns/{id} | receiving_updateGoodsReceipt | UpdateGoodsReceiptCommand | Receiving.Grn.Manage | ویرایش پیش‌نویس رسید با If-Match و دلیل |
| POST | v1/receiving/grns/{id}/post | receiving_postGoodsReceipt | PostGoodsReceiptCommand | Receiving.Grn.Post | ثبت رسید: ساخت Lot قرنطینه، ظرف‌ها، تراکنش موجودی، به‌روزرسانی PO |
| POST | v1/receiving/grns/{id}/transitions | receiving_transitionGoodsReceipt | TransitionGoodsReceiptCommand | Receiving.Grn.Manage | لغو پیش‌نویس رسید |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| CreateGoodsReceiptCommand | Command | CreateGoodsReceiptCommandHandler | ایجاد پیش‌نویس GRN با سری GRN و کنترل ردیف |
| UpdateGoodsReceiptCommand | Command | UpdateGoodsReceiptCommandHandler | ویرایش پیش‌نویس GRN با همگام‌سازی ردیف‌ها |
| PostGoodsReceiptCommand | Command | PostGoodsReceiptCommandHandler | ثبت GRN: Lot، ledger RECEIPT، PO ReceivedQty، گذار POSTED |
| TransitionGoodsReceiptCommand | Command | TransitionGoodsReceiptCommandHandler | گذار دستی GRN (مثلاً لغو پیش‌نویس) |
| GetGoodsReceiptsQuery | Query | GetGoodsReceiptsQueryHandler | فهرست صفحه‌بندی‌شدهٔ GRN |
| GetGoodsReceiptQuery | Query | GetGoodsReceiptQueryHandler | جزئیات GRN با یکپارچگی، امضا، گذارهای مجاز و مقادیر PO |

**Integration:** `IPurchaseOrderForReceivingReader` → `PurchaseOrderForReceivingReader`؛ `ILotReceiptWriter` → `LotReceiptWriter`؛ `IPurchaseOrderReceiptWriter` → `PurchaseOrderReceiptWriter`؛ `IApprovedSourceChecker` → `ApprovedSourceChecker`.

**نکتهٔ endpoint گذار:** action گذار GRN مجوز `Receiving.Grn.Manage` دارد؛ مجوز دقیق گذار از `wf.Transitions` در موتور وضعیت بررسی می‌شود. ثبت (`post`) فقط از `POST …/post` با `Grn.Post`.

### Inventory (MVP 1d)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/inventory/lots | inventory_listLots | GetLotsQuery | Inventory.Lot.View | فهرست Lotها با موجودی محاسبه‌شده از تراکنش‌ها |
| GET | v1/inventory/lots/{id} | inventory_getLot | GetLotQuery | Inventory.Lot.View | جزئیات Lot با ظرف‌ها و پرچم‌های وضعیت |
| GET | v1/inventory/lots/{id}/containers | inventory_listLotContainers | GetLotContainersQuery | Inventory.Lot.View | ظرف‌های یک Lot |
| GET | v1/inventory/lots/{id}/transactions | inventory_listLotTransactions | GetLotTransactionsQuery | Inventory.Lot.View | تراکنش‌های موجودی یک Lot |
| POST | v1/inventory/lots/{id}/transitions | inventory_transitionLot | TransitionLotCommand | Inventory.Lot.View | گذار وضعیت Lot (گذارهای خودکار فقط از QC) |
| POST | v1/inventory/lots/{id}/move | inventory_moveContainer | MoveContainerCommand | Inventory.Stock.Move | انتقال ظرف بین مکان‌ها با If-Match و کنترل زون/شرایط نگهداری (تراکنش MOVE بدون تغییر مقدار) |
| GET | v1/inventory/lots/{id}/label | inventory_getLotLabel | GetLotLabelQuery | Inventory.Lot.View | برچسب وضعیت قابل چاپ (HTML) |
| GET | v1/inventory/stock | inventory_getStockReport | GetStockReportQuery | Inventory.Stock.View | موجودی بر اساس Lot، ظرف، مکان و وضعیت با ترتیب FEFO |
| POST | v1/inventory/opening-balances | inventory_postOpeningBalance | PostOpeningBalanceCommand | Inventory.Opening.Post | ثبت موجودی افتتاحیه با امضای VERIFY (یک‌بار) |
| GET | v1/inventory/opening-balances | inventory_listOpeningBalances | GetOpeningBalancesQuery | Inventory.Stock.View | فهرست اسناد موجودی افتتاحیه |
| GET | v1/inventory/material-requests | inventory_listMaterialRequests | GetMaterialRequestsQuery | Inventory.Request.View | فهرست درخواست‌های مواد |
| GET | v1/inventory/material-requests/{id} | inventory_getMaterialRequest | GetMaterialRequestQuery | Inventory.Request.View | جزئیات درخواست مواد با ردیف‌ها و تخصیص‌ها، شامل پرچم کامل‌بودن تخصیص هر ردیف |
| POST | v1/inventory/material-requests/from-batch/{batchId} | inventory_createMaterialRequestFromBatch | CreateMaterialRequestFromBatchCommand | Inventory.Request.Manage | ساخت درخواست مواد از Batch قطعی (انفجار BOM) |
| POST | v1/inventory/material-requests/{id}/allocate | inventory_getFefoProposal | GetFefoProposalQuery | Inventory.Request.View | پیشنهاد تخصیص FEFO برای ردیف‌های درخواست مواد، شامل فهرست لات‌های واجد شرایط هر ردیف |
| PUT | v1/inventory/material-requests/{id}/allocations | inventory_saveAllocations | SaveAllocationsCommand | Inventory.Request.Manage | ذخیرهٔ تخصیص Lotها (غیر FEFO فقط با دلیل و مجوز Override) |
| POST | v1/inventory/material-requests/{id}/transitions | inventory_transitionMaterialRequest | TransitionMaterialRequestCommand | Inventory.Request.View | گذار وضعیت درخواست مواد (صدور حواله، لغو) |
| GET | v1/inventory/issue-notes/{id}/print | inventory_printIssueNote | GetIssueNotePrintQuery | Inventory.Request.View | چاپ سادهٔ HTML حوالهٔ خروج مواد |
| POST | v1/inventory/dispense-records | inventory_createDispenseRecord | CreateDispenseRecordCommand | Inventory.Dispense.Perform | ثبت توزین (Tare/Gross/Net) با امضای AUTHOR |
| POST | v1/inventory/dispense-records/{id}/verify | inventory_verifyDispenseRecord | VerifyDispenseRecordCommand | Inventory.Dispense.Verify | تأیید توزین توسط نفر دوم با امضای VERIFY و ثبت تراکنش ISSUE |
| POST | v1/inventory/dispense-records/{id}/reject | inventory_rejectDispenseRecord | RejectDispenseRecordCommand | Inventory.Dispense.Verify | رد توزین توسط نفر دوم با دلیل و انحراف؛ توزین دوباره مجاز است |
| POST | v1/inventory/dispense-records/{id}/surplus-return | inventory_returnDispenseSurplus | ReturnDispenseSurplusCommand | Inventory.Dispense.Perform | برگشت مازاد به همان Lot با تراکنش RETURN |
| GET | v1/inventory/dispense-records/{id}/return-label | inventory_printReturnLabel | GetDispenseReturnLabelQuery | Inventory.Request.View | چاپ برچسب برگشت مازاد (HTML) |
| GET | v1/inventory/allocations/{id}/dispensing-label/print | inventory_printDispensingLabel | GetDispensingLabelQuery | Inventory.Request.View | چاپ برچسب توزین (کالا، Lot، Batch، مقدار) |
| GET | v1/inventory/dispense-records | inventory_listDispenseRecords | GetDispenseRecordsQuery | Inventory.Request.View | فهرست توزین‌ها |
| GET | v1/inventory/dispense-settings | inventory_getDispenseSettings | GetDispenseSettingsQuery | Inventory.Dispense.Manage | خواندن تنظیم تحمل وزن توزین |
| PUT | v1/inventory/dispense-settings | inventory_updateDispenseSettings | UpdateDispenseSettingsCommand | Inventory.Dispense.Manage | به‌روزرسانی درصد تحمل توزین با If-Match و دلیل |
| GET | v1/inventory/locations | inventory_listLocations | GetLocationsQuery | Inventory.Stock.View | فهرست مکان‌های انبار |
| GET | v1/inventory/locations/{id} | inventory_getLocation | GetLocationQuery | Inventory.Stock.View | جزئیات مکان |
| POST | v1/inventory/locations | inventory_createLocation | CreateLocationCommand | Inventory.Location.Manage | ایجاد مکان |
| PUT | v1/inventory/locations/{id} | inventory_updateLocation | UpdateLocationCommand | Inventory.Location.Manage | ویرایش مکان |
| POST | v1/inventory/locations/{id}/active | inventory_setLocationActive | SetLocationActiveCommand | Inventory.Location.Manage | فعال/غیرفعال کردن مکان |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetLotsQuery | Query | GetLotsQueryHandler | فهرست صفحه‌بندی‌شدهٔ Lot با `QtyOnHand` و تعداد ظرف |
| GetLotQuery | Query | GetLotQueryHandler | جزئیات Lot با ظرف‌ها، یکپارچگی، امضا، گذارهای مجاز و پرچم‌های workflow |
| GetLotContainersQuery | Query | GetLotContainersQueryHandler | ظرف‌های یک Lot |
| GetLotTransactionsQuery | Query | GetLotTransactionsQueryHandler | تراکنش‌های موجودی یک Lot (صفحه‌بندی) |
| TransitionLotCommand | Command | TransitionLotCommandHandler | گذار دستی وضعیت Lot (گذارهای خودکار رد می‌شوند) |
| MoveContainerCommand | Command | MoveContainerCommandHandler | انتقال ظرف با If-Match؛ تراکنش MOVE با Qty=0 |
| GetLotLabelQuery | Query | GetLotLabelQueryHandler | HTML برچسب وضعیت قابل چاپ |
| GetStockReportQuery | Query | GetStockReportQueryHandler | گزارش موجودی؛ `FefoOrder` در handler با پرچم‌های موتور |
| PostOpeningBalanceCommand | Command | PostOpeningBalanceCommandHandler | ثبت موجودی افتتاحیه (Lot، ظرف، OPENING، امضای VERIFY) |
| GetOpeningBalancesQuery | Query | GetOpeningBalancesQueryHandler | فهرست اسناد موجودی افتتاحیه با خطوط و امضا |
| CreateMaterialRequestFromBatchCommand | Command | CreateMaterialRequestFromBatchCommandHandler | درخواست مواد از Batch؛ `IOperationalBomExplosion`؛ شکست اگر Total ناقص/Masked |
| GetMaterialRequestsQuery | Query | GetMaterialRequestsQueryHandler | فهرست درخواست‌های مواد |
| GetMaterialRequestQuery | Query | GetMaterialRequestQueryHandler | جزئیات درخواست با integrity و گذارهای مجاز |
| GetFefoProposalQuery | Query | GetFefoProposalQueryHandler | پیشنهاد FEFO بدون ذخیره؛ پرچم Lot و رزرو درخواست‌های باز |
| SaveAllocationsCommand | Command | SaveAllocationsCommandHandler | جایگزینی تخصیص‌ها (لغو منطقی)؛ قفل Lot؛ گذار خودکار پس از تکمیل |
| TransitionMaterialRequestCommand | Command | TransitionMaterialRequestCommandHandler | گذار دستی mreq؛ ساخت IssueNote روی صدور؛ لغو تخصیص‌های فعال |
| GetIssueNotePrintQuery | Query | GetIssueNotePrintQueryHandler | HTML چاپ حواله با دادهٔ همان Batch (بدون PDF) |
| CreateDispenseRecordCommand | Command | CreateDispenseRecordCommandHandler | توزین تخصیص؛ تحمل از تنظیمات؛ امضای AUTHOR؛ بدون تراکنش ISSUE (VERIFY در B33) |
| VerifyDispenseRecordCommand | Command | VerifyDispenseRecordCommandHandler | امضای VERIFY؛ ISSUE منفی به‌ازای Net؛ گذار خودکار mreq وقتی همهٔ تخصیص‌ها تأیید شدند |
| RejectDispenseRecordCommand | Command | RejectDispenseRecordCommandHandler | رد توزین قبل از VERIFY با دلیل؛ انحراف روی Lot؛ توزین مجدد همان تخصیص |
| ReturnDispenseSurplusCommand | Command | ReturnDispenseSurplusCommandHandler | برگشت مازاد پس از VERIFY به همان Lot/ظرف |
| GetDispensingLabelQuery | Query | GetDispensingLabelQueryHandler | HTML برچسب توزین برای تخصیص |
| GetDispenseReturnLabelQuery | Query | GetDispenseReturnLabelQueryHandler | HTML برچسب برگشت مازاد |
| GetDispenseRecordsQuery | Query | GetDispenseRecordsQueryHandler | فهرست توزین با TargetQty محاسبه‌شده، تحمل، integrity و امضا |
| GetDispenseSettingsQuery | Query | GetDispenseSettingsQueryHandler | خواندن ردیف تنظیم تحمل توزین |
| UpdateDispenseSettingsCommand | Command | UpdateDispenseSettingsCommandHandler | ثبت درصد مجاز اختلاف وزن توزین با If-Match و دلیل |
| GetLocationsQuery | Query | GetLocationsQueryHandler | فهرست صفحه‌بندی‌شدهٔ مکان‌های انبار |
| GetLocationQuery | Query | GetLocationQueryHandler | جزئیات یک مکان |
| CreateLocationCommand | Command | CreateLocationCommandHandler | ایجاد مکان با کنترل Lookup و یکتایی Code |
| UpdateLocationCommand | Command | UpdateLocationCommandHandler | ویرایش مکان با If-Match و Lookup |
| SetLocationActiveCommand | Command | SetLocationActiveCommandHandler | فعال/غیرفعال کردن مکان |

**Integration:** `ILotQueryRepository` → `LotQueryRepository`؛ `ILocationQueryRepository` → `LocationQueryRepository`؛ `ILotQcWriter` → `LotQcWriter`؛ `ILotReceiptWriter` → `LotReceiptWriter`؛ `ILotForQcReader` → `LotForQcReader`؛ `IQcQueueReader` → `QcQueueReader`؛ `IReleasedStockReader` → `ReleasedStockReader`؛ ⏳ `ILocationCommandRepository` (بدون ثبت DI در B24).

**نکتهٔ endpoint گذار:** action گذار Lot فقط `Inventory.Lot.View` دارد؛ مجوز دقیق گذار از `wf.Transitions` در موتور وضعیت بررسی می‌شود.

### QualityControl (MVP 1d)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/quality-control/samples | quality_control_listSamples | GetSamplesQuery | QualityControl.Sample.Manage | فهرست نمونه‌ها |
| GET | v1/quality-control/samples/{id} | quality_control_getSample | GetSampleQuery | QualityControl.Sample.Manage | جزئیات نمونه |
| POST | v1/quality-control/samples | quality_control_createSample | CreateSampleCommand | QualityControl.Sample.Manage | ثبت نمونه و گذار Lot به نمونه‌برداری‌شده |
| GET | v1/quality-control/samples/{id}/spec-tests | quality_control_listSampleSpecTests | GetSampleSpecTestsQuery | QualityControl.Result.Enter | آزمون‌های Spec تأییدشدهٔ کالای نمونه |
| GET | v1/quality-control/test-results | quality_control_listTestResults | GetTestResultsQuery | QualityControl.Result.Enter | نتایج آزمون |
| POST | v1/quality-control/test-results | quality_control_createTestResult | CreateTestResultCommand | QualityControl.Result.Enter | ثبت نتیجه؛ توصیفی با قبول/رد صریح، عددی با ارزیابی حد Spec |
| PUT | v1/quality-control/test-results/{id} | quality_control_updateTestResult | UpdateTestResultCommand | QualityControl.Result.Enter | ویرایش نتیجه با If-Match و دلیل |
| POST | v1/quality-control/decisions | quality_control_createDecision | CreateQcDecisionCommand | policy:SignedIn | تصمیم QC آزاد/رد با امضا |
| GET | v1/quality-control/decisions | quality_control_listDecisions | GetLotQcDecisionsQuery | policy:SignedIn | تصمیم‌های QC یک Lot |
| GET | v1/quality-control/oos | quality_control_listOos | GetOosListQuery | QualityControl.Oos.View | فهرست OOS |
| GET | v1/quality-control/oos/{id} | quality_control_getOos | GetOosQuery | QualityControl.Oos.View | جزئیات OOS |
| POST | v1/quality-control/oos | quality_control_createOos | CreateOosCommand | QualityControl.Oos.Manage | ثبت OOS برای یک نتیجه |
| POST | v1/quality-control/oos/{id}/transitions | quality_control_transitionOos | TransitionOosCommand | QualityControl.Oos.View | بستن OOS با نتیجه و امضای APPROVE |
| GET | v1/quality-control/queue | quality_control_getQueue | GetQcQueueQuery | QualityControl.Sample.Manage | صف QC: Lotهای قرنطینه و نمونه‌برداری‌شده |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetSamplesQuery | Query | GetSamplesQueryHandler | فهرست نمونه‌ها با `lotId?` |
| GetSampleQuery | Query | GetSampleQueryHandler | جزئیات نمونه |
| CreateSampleCommand | Command | CreateSampleCommandHandler | SMP + تراکنش نمونه + گذار خودکار Lot |
| GetSampleSpecTestsQuery | Query | GetSampleSpecTestsQueryHandler | آزمون‌های Spec تأییدشده برای کالای Lot نمونه |
| GetTestResultsQuery | Query | GetTestResultsQueryHandler | فهرست نتایج با `sampleId?` / `lotId?` |
| CreateTestResultCommand | Command | CreateTestResultCommandHandler | ثبت نتیجه با `TestResultPassResolver` |
| UpdateTestResultCommand | Command | UpdateTestResultCommandHandler | ویرایش نتیجه (قفل OOS) |
| CreateQcDecisionCommand | Command | CreateQcDecisionCommandHandler | تصمیم RELEASE/REJECT با قفل OOS و امضا |
| GetLotQcDecisionsQuery | Query | GetLotQcDecisionsQueryHandler | تصمیم‌های ثبت‌شده برای یک Lot |
| GetOosListQuery | Query | GetOosListQueryHandler | فهرست OOS |
| GetOosQuery | Query | GetOosQueryHandler | جزئیات OOS با گذارهای مجاز |
| CreateOosCommand | Command | CreateOosCommandHandler | ثبت OOS با سری OOS |
| TransitionOosCommand | Command | TransitionOosCommandHandler | بستن OOS با نتیجه |
| GetQcQueueQuery | Query | GetQcQueueQueryHandler | صف QC از `IQcQueueReader` + شمارنده‌های qc |

**Integration:** `IQcQueueReader` → `QcQueueReader` (Inventory)؛ `ILotForQcReader`؛ `ILotQcWriter`؛ `IApprovedSpecReader`؛ query/command repositoryهای `qc`.

**نکتهٔ endpoint تصمیم:** actionهای `decisions` فقط `[Authorize]` دارند؛ مجوز RELEASE/REJECT یا مشاهده در handler (SP1014 / ⏳ product owner).

**نکتهٔ endpoint گذار OOS:** action گذار `QualityControl.Oos.View` دارد؛ مجوز بستن و امضا از `wf.Transitions` در موتور وضعیت بررسی می‌شود.

### Production (MVP 1f)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/production/process-definitions | production_listProcessDefinitions | GetProcessStepDefinitionsQuery | Production.Batch.View | فهرست تعریف مراحل فرایند هر محصول |
| GET | v1/production/process-definitions/{id} | production_getProcessDefinition | GetProcessStepDefinitionQuery | Production.Batch.View | جزئیات مرحله با پارامترها |
| POST | v1/production/process-definitions | production_createProcessDefinition | CreateProcessStepDefinitionCommand | Production.Definition.Manage | ایجاد مرحلهٔ فرایند |
| PUT | v1/production/process-definitions/{id} | production_updateProcessDefinition | UpdateProcessStepDefinitionCommand | Production.Definition.Manage | ویرایش مرحله |
| POST | v1/production/process-definitions/{id}/active | production_setProcessDefinitionActive | SetProcessStepDefinitionActiveCommand | Production.Definition.Manage | فعال/غیرفعال کردن مرحله |
| POST | v1/production/process-definitions/{id}/parameters | production_createProcessParameter | CreateProcessParameterDefinitionCommand | Production.Definition.Manage | افزودن پارامتر/IPC به مرحله |
| PUT | v1/production/process-definitions/{id}/parameters/{parameterId} | production_updateProcessParameter | UpdateProcessParameterDefinitionCommand | Production.Definition.Manage | ویرایش پارامتر |
| GET | v1/production/batches | production_listBatches | GetProductionBatchesQuery | Production.Batch.View | فهرست Batchهای تولید |
| GET | v1/production/batches/{id} | production_getBatch | GetProductionBatchQuery | Production.Batch.View | پروندهٔ Batch (وضعیت batch، اجرا، Hold فعال) |
| POST | v1/production/batches/{id}/start | production_startBatch | StartProductionBatchCommand | Production.Batch.Execute | شروع اجرای Batch پس از حوالهٔ ISSUED (گذار خودکار FIRM → DISP) |
| GET | v1/production/batches/{id}/process-records | production_listProcessRecords | GetProcessRecordsQuery | Production.Batch.View | ثبت‌های مرحلهٔ یک Batch |
| GET | v1/production/process-records/{recordId} | production_getProcessRecord | GetProcessRecordQuery | Production.Batch.View | جزئیات ثبت مرحله با Integrity و ETag برای VERIFY |
| POST | v1/production/batches/{id}/process-records | production_createProcessRecord | CreateProcessRecordCommand | Production.Batch.Execute | ثبت مرحله با امضای AUTHOR |
| POST | v1/production/process-records/{recordId}/verify | production_verifyProcessRecord | VerifyProcessRecordCommand | Production.Batch.Verify | تأیید مرحلهٔ بحرانی توسط نفر دوم با امضای VERIFY |
| GET | v1/production/batches/{id}/readings | production_listReadings | GetParameterReadingsQuery | Production.Batch.View | خواندن‌های پارامتر/IPC یک Batch |
| POST | v1/production/batches/{id}/readings | production_createReading | CreateParameterReadingCommand | Production.Batch.Execute | ثبت خواندن پارامتر و محاسبهٔ درون‌حد بودن؛ پیشنهاد IPQC P56 |
| GET | v1/production/batches/{id}/waste | production_listWaste | GetWasteRecordsQuery | Production.Batch.View | اتلاف‌های یک Batch |
| POST | v1/production/batches/{id}/waste | production_createWaste | CreateWasteRecordCommand | Production.Batch.Execute | ثبت اتلاف با نوع Lookup wasteTypes |
| GET | v1/production/batches/{id}/packaging | production_getPackaging | GetPackagingQuery | Production.Batch.View | بسته‌بندی و تطبیق اقلام چاپی یک Batch |
| PUT | v1/production/batches/{id}/packaging | production_savePackaging | SavePackagingCommand | Production.Batch.Execute | ذخیرهٔ بسته‌بندی و تطبیق اقلام چاپی |
| GET | v1/production/batches/{id}/holds | production_listHolds | GetHoldsQuery | Production.Batch.View | Holdهای یک Batch |
| POST | v1/production/batches/{id}/holds | production_placeHold | PlaceHoldCommand | Production.Hold.Manage | توقیف Batch با امضای APPROVE و دلیل |
| POST | v1/production/holds/{holdId}/release | production_releaseHold | ReleaseHoldCommand | Production.Hold.Manage | آزادسازی توقیف و بازگشت به وضعیت پیش از Hold با امضای APPROVE |
| GET | v1/production/batches/{id}/yield | production_getYield | GetYieldQuery | Production.Batch.View | Yield یک Batch (Actual ÷ Theoretical) با هشدار حد |
| GET | v1/production/batches/{id}/yield-preview | production_getYieldPreview | GetYieldPreviewQuery | Production.Batch.View | پیش‌نمایش Yield با شمارش‌های در حال تایپ بسته‌بندی |
| GET | v1/production/yield-settings | production_getYieldSettings | GetYieldSettingsQuery | Production.Yield.Manage | خواندن حد هشدار بازده |
| PUT | v1/production/yield-settings | production_updateYieldSettings | UpdateYieldSettingsCommand | Production.Yield.Manage | به‌روزرسانی حد هشدار بازده با If-Match و دلیل |
| POST | v1/production/batches/{id}/transitions | production_transitionBatch | TransitionProductionBatchCommand | Production.Batch.View | گذار وضعیت Batch (DISP → WIP → PACK → QCQA) با قفل OOS |
| GET | v1/production/waste-report | production_getWasteReport | GetWasteReportQuery | Production.Batch.View | گزارش اتلاف بر اساس علت و مجموع حواله‌های خروج ثبت‌شده |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetProcessStepDefinitionsQuery | Query | GetProcessStepDefinitionsQueryHandler | فهرست با `productId?`، `isActive?` |
| GetProcessStepDefinitionQuery | Query | GetProcessStepDefinitionQueryHandler | جزئیات با پارامترها |
| CreateProcessStepDefinitionCommand | Command | CreateProcessStepDefinitionCommandHandler | ایجاد مرحله؛ کنترل StepNo و Lookup `lines` |
| UpdateProcessStepDefinitionCommand | Command | UpdateProcessStepDefinitionCommandHandler | ویرایش با If-Match و changeReason |
| SetProcessStepDefinitionActiveCommand | Command | SetProcessStepDefinitionActiveCommandHandler | فعال/غیرفعال با If-Match |
| CreateProcessParameterDefinitionCommand | Command | CreateProcessParameterDefinitionCommandHandler | پارامتر جدید روی مرحله |
| UpdateProcessParameterDefinitionCommand | Command | UpdateProcessParameterDefinitionCommandHandler | ویرایش پارامتر با If-Match |
| GetProductionBatchesQuery | Query | GetProductionBatchesQueryHandler | فهرست Batchهای تولید با فیلتر وضعیت/محصول/جستجو |
| GetProductionBatchQuery | Query | GetProductionBatchQueryHandler | پروندهٔ Batch با Hold فعال و Integrity اجرا |
| StartProductionBatchCommand | Command | StartProductionBatchCommandHandler | شروع اجرا؛ کنترل ISSUED اختیاری؛ گذار خودکار batch |
| GetProcessRecordsQuery | Query | GetProcessRecordsQueryHandler | ثبت‌های مرحله با readings و Integrity |
| GetProcessRecordQuery | Query | GetProcessRecordQueryHandler | یک ثبت مرحله با Integrity و RowVersion |
| CreateProcessRecordCommand | Command | CreateProcessRecordCommandHandler | ثبت AUTHOR؛ بدون Hold فعال |
| VerifyProcessRecordCommand | Command | VerifyProcessRecordCommandHandler | VERIFY برای مرحلهٔ بحرانی با If-Match |
| GetParameterReadingsQuery | Query | GetParameterReadingsQueryHandler | فهرست readings با متادیتای پارامتر |
| CreateParameterReadingCommand | Command | CreateParameterReadingCommandHandler | AddReading + پیشنهاد IPQC P56 اختیاری |
| GetWasteRecordsQuery | Query | GetWasteRecordsQueryHandler | فهرست اتلاف‌های Batch |
| CreateWasteRecordCommand | Command | CreateWasteRecordCommandHandler | ثبت اتلاف؛ Lookup wasteTypes؛ Step اختیاری |
| GetPackagingQuery | Query | GetPackagingQueryHandler | بسته‌بندی + اقلام چاپی؛ خالی اگر هنوز ذخیره نشده |
| SavePackagingCommand | Command | SavePackagingCommandHandler | ذخیره شمارش‌ها و تطبیق PRINT؛ SuggestedHold اگر اختلاف ≠ 0 (بدون Hold خودکار) |
| GetHoldsQuery | Query | GetHoldsQueryHandler | فهرست Holdهای Batch |
| PlaceHoldCommand | Command | PlaceHoldCommandHandler | توقیف + گذار به SystemMeaning HOLD + امضای APPROVE |
| ReleaseHoldCommand | Command | ReleaseHoldCommandHandler | آزادسازی با If-Match + گذار به PreviousBatchStatusCode |
| GetYieldQuery | Query | GetYieldQueryHandler | Yield محاسباتی از Batch، اجرا، بسته‌بندی و ضرایب محصول |
| GetYieldPreviewQuery | Query | GetYieldPreviewQueryHandler | پیش‌نمایش Yield با شمارش‌های بسته‌بندی بدون ذخیره |
| GetYieldSettingsQuery | Query | GetYieldSettingsQueryHandler | خواندن حد هشدار بازده |
| UpdateYieldSettingsCommand | Command | UpdateYieldSettingsCommandHandler | ذخیرهٔ حد هشدار بازده |
| TransitionProductionBatchCommand | Command | TransitionProductionBatchCommandHandler | گذار دستی؛ بدون Hold/automatic؛ قفل OOS برای ورود به QCQA (در صورت تشخیص) |
| GetWasteReportQuery | Query | GetWasteReportQueryHandler | گروه‌بندی اتلاف بر اساس علت و حواله‌های خروج ثبت‌شده برای دورهٔ بعد |

### Ipqc (MVP 1f)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/ipqc/decisions | ipqc_listDecisions | GetIpqcDecisionsQuery | Ipqc.Decision.View | فهرست تصمیم‌های IPQC |
| GET | v1/ipqc/decisions/queue | ipqc_getQueue | GetIpqcQueueQuery | Ipqc.Decision.View | کارتابل IPQC برای یک نقطه (P15/P56/P72) |
| GET | v1/ipqc/decisions/{id} | ipqc_getDecision | GetIpqcDecisionQuery | Ipqc.Decision.View | جزئیات تصمیم IPQC |
| POST | v1/ipqc/decisions | ipqc_createDecision | CreateIpqcDecisionCommand | Ipqc.Decision.Decide | ساخت تصمیم IPQC باز |
| POST | v1/ipqc/decisions/{id}/decide | ipqc_decideDecision | DecideIpqcDecisionCommand | Ipqc.Decision.Decide | ثبت outcome با امضای APPROVE/REJECT و اعمال اثر |
| POST | v1/ipqc/decisions/{id}/transitions | ipqc_transitionDecision | TransitionIpqcDecisionCommand | Ipqc.Decision.View | بستن تصمیم IPQC |
| GET | v1/ipqc/outcome-effects | ipqc_listOutcomeEffects | GetIpqcOutcomeEffectsQuery | Ipqc.Decision.View | فهرست نگاشت اثر outcome |
| POST | v1/ipqc/outcome-effects | ipqc_createOutcomeEffect | CreateIpqcOutcomeEffectCommand | Ipqc.Effect.Manage | ایجاد نگاشت اثر |
| PUT | v1/ipqc/outcome-effects/{id} | ipqc_updateOutcomeEffect | UpdateIpqcOutcomeEffectCommand | Ipqc.Effect.Manage | ویرایش نگاشت اثر |
| POST | v1/ipqc/outcome-effects/{id}/active | ipqc_setOutcomeEffectActive | SetIpqcOutcomeEffectActiveCommand | Ipqc.Effect.Manage | فعال/غیرفعال کردن نگاشت اثر |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetIpqcDecisionsQuery | Query | GetIpqcDecisionsQueryHandler | فهرست با `controlPoint?`، `statusCode?`، `refType?`، `refId?` |
| GetIpqcQueueQuery | Query | GetIpqcQueueQueryHandler | کارتابل یک نقطه؛ `point` الزامی؛ P15 شامل Lotهای ردشدهٔ بدون تصمیم به‌عنوان کاندید |
| GetIpqcDecisionQuery | Query | GetIpqcDecisionQueryHandler | جزئیات با integrity، امضاها، گذارهای مجاز |
| CreateIpqcDecisionCommand | Command | CreateIpqcDecisionCommandHandler | تصمیم باز؛ سری IPQC؛ جلوگیری از duplicate باز |
| DecideIpqcDecisionCommand | Command | DecideIpqcDecisionCommandHandler | outcome، امضا، گذار خودکار OPEN→DECIDED، اثر outcome |
| TransitionIpqcDecisionCommand | Command | TransitionIpqcDecisionCommandHandler | گذار دستی (مثلاً DECIDED→CLOSED) |
| GetIpqcOutcomeEffectsQuery | Query | GetIpqcOutcomeEffectsQueryHandler | فهرست نگاشت‌ها با `controlPoint?`، `isActive?` |
| CreateIpqcOutcomeEffectCommand | Command | CreateIpqcOutcomeEffectCommandHandler | ایجاد نگاشت؛ Lookup و موتور وضعیت |
| UpdateIpqcOutcomeEffectCommand | Command | UpdateIpqcOutcomeEffectCommandHandler | ویرایش مقصد و پرچم‌ها با If-Match |
| SetIpqcOutcomeEffectActiveCommand | Command | SetIpqcOutcomeEffectActiveCommandHandler | فعال/غیرفعال بدون حذف فیزیکی |

### QualityAssurance — Deviations (MVP 1g, B21)

**Endpoints** (handler/API در B22/B23)

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/quality-assurance/deviations | quality_assurance_searchDeviations | SearchDeviationsQuery | QualityAssurance.Deviation.View | فهرست انحراف‌ها |
| GET | v1/quality-assurance/deviations/{id} | quality_assurance_getDeviation | GetDeviationQuery | QualityAssurance.Deviation.View | جزئیات انحراف |
| GET | v1/quality-assurance/deviations/pending-ipqc | quality_assurance_listPendingIpqc | ListIpqcPendingDeviationsQuery | QualityAssurance.Deviation.View | IPQCهای «منتظر انحراف» بدون انحراف |
| POST | v1/quality-assurance/deviations | quality_assurance_createDeviation | CreateDeviationCommand | QualityAssurance.Deviation.Manage | ثبت انحراف |
| POST | v1/quality-assurance/deviations/from-ipqc/{ipqcDecisionId} | quality_assurance_createDeviationFromIpqc | CreateDeviationFromIpqcCommand | QualityAssurance.Deviation.Manage | ساخت انحراف از IPQC با یک کلیک |
| PUT | v1/quality-assurance/deviations/{id} | quality_assurance_updateDeviation | UpdateDeviationCommand | QualityAssurance.Deviation.Manage | ویرایش انحراف باز |
| GET | v1/quality-assurance/deviations/{id}/allowed-transitions | quality_assurance_getDeviationAllowedTransitions | GetDeviationAllowedTransitionsQuery | QualityAssurance.Deviation.View | گذارهای مجاز انحراف |
| POST | v1/quality-assurance/deviations/{id}/transitions | quality_assurance_transitionDeviation | TransitionDeviationCommand | QualityAssurance.Deviation.Close | بستن انحراف با امضای APPROVE و دلیل |
| POST | v1/quality-assurance/deviations/{id}/close | quality_assurance_closeDeviation | CloseDeviationCommand | QualityAssurance.Deviation.Close | بستن انحراف با امضای APPROVE و دلیل |
| POST | v1/quality-assurance/deviations/{id}/allow-minor-release | quality_assurance_allowMinorRelease | AllowMinorReleaseCommand | QualityAssurance.Deviation.Close | ثبت اجازهٔ صریح QA برای آزادسازی با انحراف MINOR باز |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| SearchDeviationsQuery | Query | SearchDeviationsQueryHandler | فیلتر وضعیت، طبقه، مرجع، سررسید گذشته |
| GetDeviationQuery | Query | GetDeviationQueryHandler | جزئیات |
| GetDeviationAllowedTransitionsQuery | Query | GetDeviationAllowedTransitionsQueryHandler | گذارهای مجاز انحراف برای کاربر فعلی |
| TransitionDeviationCommand | Command | TransitionDeviationCommandHandler | بستن انحراف از مسیر transitions |
| ListIpqcPendingDeviationsQuery | Query | ListIpqcPendingDeviationsQueryHandler | کارتابل IPQC |
| CreateDeviationCommand | Command | CreateDeviationCommandHandler | ثبت؛ سری DEV |
| CreateDeviationFromIpqcCommand | Command | CreateDeviationFromIpqcCommandHandler | پیوند IPQC |
| UpdateDeviationCommand | Command | UpdateDeviationCommandHandler | ویرایش اولیه |
| CloseDeviationCommand | Command | CloseDeviationCommandHandler | بستن |
| AllowMinorReleaseCommand | Command | AllowMinorReleaseCommandHandler | MINOR مجاز |

### QualityAssurance — Release decisions (MVP 1g, B24–B25)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| POST | v1/quality-assurance/release-decisions | quality_assurance_recordReleaseDecision | RecordReleaseDecisionCommand | policy:SignedIn | ثبت تصمیم آزادسازی/رد/Rework با امضا و snapshot چک‌لیست |
| GET | v1/quality-assurance/release-decisions | quality_assurance_listReleaseDecisions | ListReleaseDecisionsQuery | QualityAssurance.Batch.Release | فهرست تصمیم‌های آزادسازی |
| GET | v1/quality-assurance/release-decisions/batches/{batchId}/release-checklist | quality_assurance_getBatchReleaseChecklist | GetBatchReleaseChecklistQuery | QualityAssurance.Batch.Release | چک‌لیست زندهٔ پیش‌شرط‌های آزادسازی Batch؛ `signatureIntegrity` (کلید RELEASE/REJECT/REWORK) برای امضا |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| RecordReleaseDecisionCommand | Command | RecordReleaseDecisionCommandHandler | RELEASE/REJECT/REWORK؛ امضا؛ گذار Batch/FG؛ snapshot JSON |
| ListReleaseDecisionsQuery | Query | ListReleaseDecisionsQueryHandler | فهرست با `batchId?` |
| GetBatchReleaseChecklistQuery | Query | GetBatchReleaseChecklistQueryHandler | ده پیش‌شرط با پورت‌های Integration |

### FinishedGoods (MVP 1f–1g)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/finished-goods/lots | finished_goods_listLots | GetFgLotsQuery | FinishedGoods.Lot.View | فهرست FG Lotها |
| GET | v1/finished-goods/lots/{id} | finished_goods_getLot | GetFgLotQuery | FinishedGoods.Lot.View | جزئیات FG Lot |
| GET | v1/finished-goods/exit-requests | finished_goods_searchExitRequests | SearchExitRequestsQuery | FinishedGoods.Exit.View | فهرست درخواست‌های خروج |
| GET | v1/finished-goods/exit-requests/{id} | finished_goods_getExitRequest | GetExitRequestQuery | FinishedGoods.Exit.View | جزئیات درخواست خروج |
| POST | v1/finished-goods/exit-requests | finished_goods_createExitRequest | CreateExitRequestCommand | FinishedGoods.Exit.Manage | ساخت درخواست خروج |
| PUT | v1/finished-goods/exit-requests/{id} | finished_goods_updateExitRequest | UpdateExitRequestCommand | FinishedGoods.Exit.Manage | ویرایش درخواست خروج در پیش‌نویس |
| POST | v1/finished-goods/exit-requests/{id}/transitions | finished_goods_transitionExitRequest | TransitionExitRequestCommand | FinishedGoods.Exit.View | تأیید فروش یا لغو درخواست خروج |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetFgLotsQuery | Query | GetFgLotsQueryHandler | فهرست با `productId?`، `statusCode?`، `search?`؛ شمارهٔ Batch از پورت Planning |
| GetFgLotQuery | Query | GetFgLotQueryHandler | جزئیات FG Lot با `BatchNumber` و نسخه‌گذاری |
| CreateExitRequestCommand | Command | CreateExitRequestCommandHandler | سری ER؛ وضعیت آغازین `er` |
| UpdateExitRequestCommand | Command | UpdateExitRequestCommandHandler | فقط وضعیت آغازین؛ ReplaceLines |
| TransitionExitRequestCommand | Command | TransitionExitRequestCommandHandler | گذار دستی؛ رد automatic |
| GetExitRequestQuery | Query | GetExitRequestQueryHandler | enrich مشتری/محصول/DN qty |
| SearchExitRequestsQuery | Query | SearchExitRequestsQueryHandler | فیلتر وضعیت/مشتری/تاریخ |
| CreateDeliveryNoteCommand | Command | CreateDeliveryNoteCommandHandler | سری DN؛ ER تأییدشده |
| AllocateDeliveryNoteCommand | Command | AllocateDeliveryNoteCommandHandler | پیشنهاد FEFO بدون ذخیره |
| SaveDeliveryNoteLinesCommand | Command | SaveDeliveryNoteLinesCommandHandler | ذخیره ردیف‌ها؛ غیر FEFO + گذار ER |
| PostDeliveryNoteCommand | Command | PostDeliveryNoteCommandHandler | صدور VERIFY؛ FG_DISPATCH؛ گذار ER/FG |
| GetDeliveryNotePrintQuery | Query | GetDeliveryNotePrintQueryHandler | HTML چاپ حوالهٔ خروج FG |
| GetDeliveryNoteQuery | Query | GetDeliveryNoteQueryHandler | جزئیات حواله |
| SearchDeliveryNotesQuery | Query | SearchDeliveryNotesQueryHandler | فهرست حواله‌ها |

### FinishedGoods — Delivery notes (MVP 1g, B28)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/finished-goods/delivery-notes | finished_goods_searchDeliveryNotes | SearchDeliveryNotesQuery | FinishedGoods.Exit.View | فهرست حواله‌های خروج |
| GET | v1/finished-goods/delivery-notes/{id} | finished_goods_getDeliveryNote | GetDeliveryNoteQuery | FinishedGoods.Exit.View | جزئیات حوالهٔ خروج؛ `integrity` برای امضای VERIFY |
| POST | v1/finished-goods/delivery-notes | finished_goods_createDeliveryNote | CreateDeliveryNoteCommand | FinishedGoods.Delivery.Manage | ساخت حوالهٔ خروج برای یک درخواست خروج |
| POST | v1/finished-goods/delivery-notes/{id}/allocate | finished_goods_allocateDeliveryNote | AllocateDeliveryNoteCommand | FinishedGoods.Delivery.Manage | پیشنهاد FEFO با حداقل عمر (ذخیره نمی‌شود) |
| PUT | v1/finished-goods/delivery-notes/{id}/lines | finished_goods_saveDeliveryNoteLines | SaveDeliveryNoteLinesCommand | FinishedGoods.Delivery.Manage | ذخیرهٔ ردیف‌های FG Lot حواله با قاعدهٔ غیر FEFO |
| POST | v1/finished-goods/delivery-notes/{id}/post | finished_goods_postDeliveryNote | PostDeliveryNoteCommand | FinishedGoods.Delivery.Verify | صدور حوالهٔ خروج با امضای VERIFY انباردار، تراکنش خروج و گذار درخواست خروج |
| GET | v1/finished-goods/delivery-notes/{id}/print | finished_goods_printDeliveryNote | GetDeliveryNotePrintQuery | FinishedGoods.Exit.View | چاپ سادهٔ HTML حوالهٔ خروج |

## Traceability (MVP 1g — read-only)

### Requests (Command / Query)

| Command / Query | Kind | Handler | توضیح |
| GetBackwardTraceQuery | Query | GetBackwardTraceQueryHandler | درخت ردیابی رو به عقب از FG Lot |
| GetForwardTraceQuery | Query | GetForwardTraceQueryHandler | درخت ردیابی رو به جلو از Lot ماده |

### Endpoints

| Method | Path | operationId | Command / Query | Permission | توضیح |
| GET | v1/traceability/backward/{fgLotId} | traceability_getBackwardTrace | GetBackwardTraceQuery | Traceability.View | ردیابی رو به عقب از FG Lot تا PO و تأمین‌کننده |
| GET | v1/traceability/forward/{lotId} | traceability_getForwardTrace | GetForwardTraceQuery | Traceability.View | ردیابی رو به جلو از Lot ماده تا مشتری |

## Setup (first-run)

**Endpoints**

| VERB | route | operationId | Request | Permission | هدف |
|---|---|---|---|---|---|
| GET | v1/setup/status | identity_access_getSetupStatus | GetSetupStatusQuery | anonymous | آیا هنوز کاربری در سیستم نیست و صفحهٔ راه‌اندازی باید باز شود |
| POST | v1/setup/admin | identity_access_createFirstAdmin | CreateFirstAdminCommand | anonymous | ساخت نخستین مدیر با رمز موقت، فقط وقتی هیچ کاربری وجود ندارد |

**Requests**

| نام نوع | Command/Query | Handler | هدف |
|---|---|---|---|
| GetSetupStatusQuery | Query | GetSetupStatusQueryHandler | وضعیت راه‌اندازی (وجود یا نبود کاربر) |
| CreateFirstAdminCommand | Command | CreateFirstAdminCommandHandler | ایجاد نخستین کاربر با نقش admin و MustChangePassword |

## Frontend — API client و hook (D-125، D-170)

> clientها و hookهای پلتفرم در پکیج‌های `@shahyar/*` هستند و هر پکیج فهرست خود را در `shahyar.api-registry.json` دارد
> (`node_modules/@shahyar/<name>/shahyar.api-registry.json`؛ client تولیدی پلتفرم: `@shahyar/api/generated`). کنترل واقعی =
> `shahyar-api-registry` فرانت (`npm run guard`): هر operationId یک `@api-client` و حداکثر یک `@api-hook` در برنامه + همهٔ پکیج‌ها.
> پیش از نوشتن، آن json‌ها و `rg "@api-client <operationId>" src` را بگرد. clientهای Workflow در `src/modules/workflow/shahyar.api-registry.json`.
