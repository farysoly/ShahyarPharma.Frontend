# STEP-UI-FIX — ایرادهای مسدودکننده UI

تاریخ (تهران): 2026-12-09 · ریپو: ShahyarPharma.Frontend

## بخش ۱-۱ — مقدار گزینه‌های لیست‌ها با عدد لاتین (یک کمکی مشترک + pickerهای مشترک)

یافته‌ها: #37، #52 (ریشهٔ #77 «قالب نامعتبر» و بخشی از #46، #53، #75، #86)

**وضعیت:** اصلاح شد.

`formatInteger` برای نمایش است و رقم فارسی برمی‌گرداند؛ مقدار گزینه/فرم باید رقم لاتین بدون جداکننده باشد تا schema «قالب نامعتبر» ندهد.

- کمکی جدید: `src/shared/ids/toIdValue.ts` (`toIdValue(id: number) => String(id)`)؛ `src/shared/ids/index.ts` فقط همین را export می‌کند.
- در pickerهای مشترک، `formatInteger` روی مقدار گزینه، `onChange`، مقایسه با `value`، و مقدارهای `unitId`/`itemId`ی `onLineChosen` با `toIdValue` عوض شد. `formatInteger` فقط در برچسب نمایشی ماند (`LotPickers` شماره ظرف، `PurchaseOrderPicker` شماره خط و شناسهٔ کالا در label).
- `parseIntegerText` دست نخورده ماند.

فایل‌ها: `src/shared/ids/toIdValue.ts`، `src/shared/ids/index.ts`، `src/shared/pickers/{UnitIdSelect,ItemPicker,PartnerPickers,ProductPicker,PlanningPickers,LotPickers,FgLotPicker,PurchaseOrderPicker}.tsx`.

`CurrencySelect` و `WorkflowPickers` مقدار کد رشته‌ای دارند، نه `formatInteger`.

## بخش ۱-۲ — مقدار گزینه‌ها و مقدار اولیهٔ فرم‌ها در ماژول‌ها

یافته‌ها: #37، #52، #75 (پیش‌پر نشدن واحد/زون در ویرایش)

**وضعیت:** اصلاح شد.

همان ریشهٔ ۱-۱ داخل `src/modules`: مقدار ماشینی (گزینه، values/useState، prop به نام `…Id`) با `toIdValue` از `src/shared/ids`؛ `formatInteger` فقط برای متن نمایشی ماند. `parseIntegerText` دست نخورده است.

- مقدار گزینه: `ReadingCreateForm.tsx`، `WasteTab.tsx`، `ProcessRecordFormDialog.tsx`، `ApprovedSourcesPage.tsx`، `ApprovedSourceFormFields.tsx`، `OpeningBalanceLineFields.tsx` (خط ۲۹: `toLatinDigits(formatInteger(loc.id))` → `toIdValue`).
- مقدار اولیهٔ فرم: `BomLineFormDialog` (`componentItemId`، `unitId`؛ `lineNo` نمایشی ماند)، `BomFormDialog`، `ApprovedSourceFormDialog`، `PurchaseOrderFormDialog`، `RequisitionFormDialog`، `EditExitRequestDialog` (خطوط ۲۹، ۳۵، ۳۷)، `ProcessParameterFormDialog` (`unitId`).
- prop ماشینی: `DispenseFormDialog` (`lotId`)، `AllocationEditor` (`itemId` و مقایسه با `draft.lotId`)، `DeliveryNoteLinesEditor` (`productId`).
- از قبل لاتین بود (تغییر نداد): `GoodsReceiptFormDialog`، `SpecTestFormDialog`، `BatchSizeFormDialog`، `TestResultFormDialog` با `String(id)`؛ `CustomerFormDialog` و `SupplierFormDialog` و `DeviationFormDialog`/`EditDeviationDialog` مقدار کد/رشته دارند نه `formatInteger`.

**#75:** `ItemFormDialog` از قبل `baseUnitId` را با `String(item.baseUnitId)` (رقم لاتین) می‌گذارد؛ بعد از ۱-۱ مقدار `UnitIdSelect` هم `toIdValue` است و باید پیش‌پر شود. `LocationFormDialog` زون را با `zoneCode` به `LookupSelect` (`item.code`) می‌بندد، نه id — از قبل درست بود.

## بخش ۱-۳ — افزودن ردیف به فرمول ساخت (BOM)

یافته‌ها: #11

**وضعیت:** اصلاح شد.

**علت:** مسیر هوک (`useCreateBomLine`) و کلاینت تولیدشده بدنه را عوض نمی‌کنند. در `BomLineFormDialog` مقدار اولیه `changeReason` خالی است و `onSubmit` با `emptyToNull('')` آن را `null` می‌فرستاد؛ `CreateBomLineCommand.ChangeReason => Body.ChangeReason` و اینترسپتور با `ChangeReasonMinLength = 5` پاسخ `400 audit.reason_required` می‌دهد. ثابت `SYSTEM_AUDIT_REASON` روی دیسک نبود (برخلاف نسخهٔ گیت که «ثبت داده» می‌فرستاد).

- کمکی مشترک (بخش ۲-۵ هنوز نبود): `src/shared/audit/` — `SYSTEM_AUDIT_REASON` («ثبت داده»)، `resolveChangeReason`، `AuditReasonField` (نمایش فیلد فقط وقتی دلیل تایپ‌شده لازم است).
- ایجاد ردیف روی BOM پیش‌نویس: بدون فیلد دلیل؛ بدنه `resolveChangeReason` می‌فرستد. ویرایش: `AuditReasonField` و همان min-5 اسکیما.
- `applyFieldErrors` در `modules/master-data/formErrors.ts` خطای `changeReason` را به فیلد دلیل وصل می‌کند؛ `FormErrorAlert` ماژول برچسب `field.reason` («دلیل تغییر») می‌گذارد تا «فیلد «changeReason»: …» دیده نشود.

فایل‌ها: `src/shared/audit/{systemAuditReason,resolveChangeReason,AuditReasonField,index}.ts(x)`، `src/modules/master-data/{formErrors.ts,FormErrorAlert.tsx}`، `src/modules/master-data/components/boms/BomLineFormDialog.tsx`.

## بخش ۱-۴ — زنجیرهٔ تولید: «قطعی کردن» و «شروع» بچ

یافته‌ها: #54، #56، #58 (ستون شروع‌شده)

**وضعیت:** اصلاح شد.

**علت:** `BatchTransitions` همهٔ `allowedTransitions` گردش Batch را با `useTransitionProductionBatch` می‌فرستاد. بک‌اند اگر Execution نباشد `production.batch.not_started` می‌دهد؛ گذار برنامه‌ریزی `PLANNED_TO_FIRM` مال ماژول planning است نه تولید. ماشین وضعیت اشتباه نیست — UI مسیر را عوض کرده بود.

- اگر `isStarted === false`: گذار تولید نشان داده نمی‌شود.
- گذار بدون امضا (قطعی کردن) از `PlannedBatchTransitionButtons` (خروجی `index.ts` ماژول planning؛ همان `useTransitionPlannedBatch` که `PlannedBatchActions` دارد) فرستاده می‌شود. کد وضعیت هاردکد نشد.
- اگر قطعی باشد (`batchNumber` هست و گذار بدون امضا نمانده) و شروع نشده: «شروع بچ» با `useStartProductionBatch`. شرط حواله از `useMaterialRequests`/`useMaterialRequest` (خروجی `index.ts` انبار) خوانده می‌شود؛ اگر `issueNoteId` نباشد دکمه غیرفعال و متن «اول حوالهٔ مواد این بچ را صادر کنید».
- دکمهٔ شروع از هدر پرونده برداشته شد تا روی بچ برنامه‌ریزی‌شده دیده نشود. `changeReason` شروع با `resolveChangeReason` پر می‌شود (IChangeReasonCommand).
- بک‌اند تغییر نکرد.

فایل‌ها: `src/modules/production/components/file/{BatchTransitions,StartBatchButton,BatchFileHeader}.tsx`، `src/modules/production/useBatchHasIssuedMaterials.ts`، `src/modules/production/pages/ProductionBatchFilePage.tsx`، `src/modules/production/components/batches/StartProductionBatchDialog.tsx`، `src/modules/planning/components/batches/{PlannedBatchTransitionButtons,PlannedBatchActions}.tsx`، `src/modules/planning/{index,transitionTarget,i18n-keys}.ts`، `src/modules/inventory/index.ts`.

## بخش ۱-۵ — ثبت مرحله و دادهٔ یکپارچگی امضا

یافته‌ها: #55

**وضعیت:** اصلاح شد.

**علت:** `ProcessRecordFormDialog` (و دیالوگ توقیف) وقتی `integrity === null` بود خطای قرمز `integrity_required` می‌گذاشت و ذخیره را می‌بست. برای بچ شروع‌نشده این مقدار عمداً null است (`ProductionBatchView.Integrity` nullable). دکمهٔ «ثبت مرحله»/«توقیف» بدون شروع بچ نشان داده می‌شد.

- تا `isStarted === false`: دکمهٔ ثبت مرحله و توقیف (و CTA خالی) نشان داده نمی‌شود؛ پیام «ثبت مرحله بعد از شروع بچ ممکن است».
- خطای `integrity_required` فقط اگر بچ شروع شده و باز هم integrity نیاید.
- اگر تعریف مرحله برای محصول خالی باشد: لینک «تعریف مراحل تولید» به `/production/process-definitions`.
- بک‌اند: `GetProductionBatchQueryHandler` وقتی Execution هست `RecordIntegrity.Integrity` را می‌گذارد و `IsStarted` همان `execution is not null` است — از قبل درست بود؛ تغییری در بک‌اند نیست.

فایل‌ها: `src/modules/production/pages/ProductionBatchFilePage.tsx`، `src/modules/production/components/records/{ProcessRecordsTab,ProcessRecordFormDialog}.tsx`، `src/modules/production/components/holds/{HoldsTab,PlaceHoldDialog,ReleaseHoldDialog}.tsx`، `src/modules/production/i18n-keys.ts`.

## بخش ۱-۶ — دکمهٔ «مرحلهٔ تازه» در تعریف مراحل تولید

یافته‌ها: #57

**وضعیت:** اصلاح شد.

**علت:** دکمه با `disabled={productId === null}` بدون توضیح خاموش بود؛ CTA خالی هم بدون محصول دیالوگ را باز می‌کرد. مقدار فارسی ProductPicker در ۱-۱ درست شده بود.

- اگر کاتالوگ فقط یک محصول فعال دارد (`usePickerProducts`، همان هوک picker)، خودکار با `toIdValue` انتخاب می‌شود.
- وگرنه کنار دکمهٔ غیرفعال متن «اول محصول را انتخاب کنید». CTA خالی همان متن را می‌گذارد و بدون محصول دیالوگ را باز نمی‌کند.

فایل‌ها: `src/modules/production/pages/ProcessDefinitionsPage.tsx`، `src/modules/production/i18n-keys.ts`، `src/shared/pickers/index.ts` (`usePickerProducts` از index).

## بخش ۱-۷ — خطای 500 گزارش اتلاف

یافته‌ها: #1، #47، #65

**وضعیت:** اصلاح شد (فرانت). نگاشت SQL در ریپوی بک‌اند.

**علت فرانت (#47، متن):** `WasteReportPanel` روی داشبورد در هر بارگذاری `useWasteReport` را با `enabled = batchView` صدا می‌زد. `dash.waste.hint` «برای دورهٔ بعد» بود.

- درخواست فقط وقتی کارت در viewport دیده شود (`useElementVisible` + `enabled: canSee && visible`).
- hint: «این ماه». خالی: همان `dash.waste.empty` («اتلافی ثبت نشده است.»).

فایل‌ها: `src/modules/dashboard/useElementVisible.ts`، `src/modules/dashboard/components/WasteReportPanel.tsx`، `src/modules/dashboard/i18n-keys.ts`.

## بخش ۱-۸ — لیست‌هایی که روی «در حال بارگذاری…» گیر می‌کنند

یافته‌ها: #53، #63، #62، #36، #86

**وضعیت:** اصلاح شد.

**علت:** در TanStack Query v5 کوئری با `enabled: false` همیشه `isPending = true` است. pickerها `isPending` را بارگذاری می‌گرفتند و `SelectField` همان متن را گزینهٔ خالی می‌کرد.

- `queryIsLoading` = `isPending && isFetching`. prop `SearchSelect` از `isPending` به `isLoading` عوض شد. همهٔ `isPending={*.isPending}` در pickerها به `isLoading={queryIsLoading(...)}` تبدیل شد.
- وابسته به انتخاب قبلی: ردیف سفارش «اول سفارش خرید را انتخاب کنید»؛ ظرف «اول لات را انتخاب کنید»؛ وضعیت «اول مجموعهٔ وضعیت را انتخاب کنید». خالی واقعی: `picker.empty` («موردی نیست»).
- #62: `StatusSetCodeSelect` دیگر گزینهٔ خالی «در حال بارگذاری…» ندارد (فقط وقتی مجموعه واقعاً خالی است «موردی نیست»).
- #63: بعد از انتخاب نوع ردگیری، `FgLotPicker`/`LotPicker` لات می‌آورد؛ خالی «موردی نیست». تعویض نوع شناسه را پاک می‌کند.
- #86: `usePickerMps` دیگر `sort: '-id'` نمی‌فرستد (`id` در SortColumns MPS نیست). `sort: 'number'` بدون فیلتر وضعیت؛ برچسب همان `row.number` است (MPS-2026-0001/0002).
- #53: بک‌اند `receiving.grn.po_required` است. لیست سفارش خالی: «سفارش خرید تأییدشده‌ای نیست».
- `StatusFilter` و `UnitIdSelect` هم `queryIsLoading` دارند تا کوئری غیرفعال بارگذاری نماند.

فایل‌ها: `src/shared/pickers/{query,SearchSelect,i18n-keys,PurchaseOrderPicker,LotPickers,PlanningPickers,ProductPicker,PartnerPickers,ItemPicker,FgLotPicker,UnitIdSelect,WorkflowPickers}.ts(x)`، `src/shared/pickers/api/planning.ts`، `src/shared/list/StatusFilter.tsx`، `src/modules/traceability/pages/TraceabilityPage.tsx`، `src/modules/reference-admin/components/UnitPairFields.tsx`.

بک‌اند تغییر نکرد.

## بخش ۱-۹ — پیام فارسی برای خطاهای مسیر اصلی

یافته‌ها: #38، #54 (پیام عمومی «خطای غیرمنتظره رخ داد.»)

**وضعیت:** اصلاح شد.

`FormErrorAlert` برای کدی که کلید `error:<code>` ندارد پیام عمومی می‌گذارد. این پنج کد مسیر اصلی کلید نداشتند.

- `error:production.batch.not_started`
- `error:mrp.run.explosion_unavailable`
- `error:inventory.request.batch_not_firm`
- `error:mrp.run.no_approved_mps`
- `error:mrp.run.mps_not_approved`

فایل‌ها: `src/modules/production/i18n-keys.ts`، `src/modules/mrp/i18n-keys.ts`، `src/modules/inventory/i18n-keys.ts`.

## بخش ۲-۱ — حذف کامل «جای‌نگهدار» از فرم‌ها و لیست‌ها

یافته‌ها: #7، #8، #34، #51، #22 (گزینهٔ جای‌نگهدار)

**وضعیت:** اصلاح شد.

چک‌باکس، ستون گرید، نشان DetailsSheet و `PlaceholderBadge` حذف شد. کلیدهای `masterData.placeholder` / `production.placeholder` / `ipqc.effects.placeholder` حذف شدند. contract هنوز فیلد دارد؛ body همیشه `isPlaceholder: false` می‌فرستد.

**بک‌اند (بدون تغییر):** ستون/فلگ `IsPlaceholder` ماند. تنظیم بازده و تحمل توزین در دامنه `IsPlaceholder` دارند (تا وقتی مقدار ذخیره نشده true است). فرانت هشدار خالی را با `warningLimitPct === null` / `weightTolerancePct === null` نشان می‌دهد، نه با فلگ.

فایل‌ها: فرم/schema/grid/DetailsSheet در master-data (BOM، ASL، مشتری، تأمین‌کننده، محصول، اندازهٔ بچ، مشخصات، آزمون، کالا)، production (تعریف مرحله/پارامتر، YieldSettings)، ipqc (OutcomeEffect)، inventory (DispenseSettings). حذف `PlaceholderBadge.tsx` در master-data و production.

## بخش ۲-۲ — حذف فیلد «منبع داده» از فرم‌ها (ثبت خودکار پشت صحنه)

یافته‌ها: #22، #67

**وضعیت:** اصلاح شد.

کاربر فیلد منبع داده را نمی‌بیند. کدهای lookup از seed `0001_restore_reference_data.sql`: `MANUAL` (دستی)، `IMPORT` (ورود Excel). فرم‌ها در onSubmit `DataSourceCode.Manual` (`MANUAL`) می‌فرستند.

- `DataSourceBadge` و ستون/ردیف نمایش از صفحات عادی حذف شد (گرید BOM، DetailsSheetها، BomHeaderFields، OpeningBalanceList). ردپای ممیزی همان `AuditTrailPage` + `AuditHistoryDrawer` است.
- کلیدهای `masterData.dataSource` / `planning.dataSource` / `inventory.opening.dataSource` حذف شدند.
- `SalesHistoryImportDialog` / `PasteDialog` در کد نیست؛ اگر بعداً آمد باید `DataSourceCode.Excel` (`IMPORT`) بفرستد.
- بک‌اند عوض نشد.

فایل‌ها: `src/shared/dataSource/dataSourceCode.ts`؛ فرم‌های master-data / planning SalesHistoryCellDialog / inventory OpeningBalanceForm.

## بخش ۲-۳ — حذف دکمهٔ «نمایش منشأ داده» از صفحه‌های عادی

یافته‌ها: #95 (بخش منشأ داده)

**وضعیت:** اصلاح شد.

`ProvenanceToggle` / `ProvenanceHint` / `ProvenanceProvider` از همهٔ صفحات لیست و جزئیات برداشته شد. `PageHeader` prop جدا برای منشأ نداشت (فقط `actions`)؛ توضیح کامنت به‌روز شد. `DetailProperties.tsx` در این مخزن نیست.

فقط `AuditTrailPage` Provider و Toggle را نگه داشت. `AuditHistoryDrawer` در جزئیات ماند (ردپای ممیزی، نه دکمهٔ منشأ). بک‌اند عوض نشد.

## بخش ۲-۴ — حذف دکمهٔ «فقط-خواندنی» در ردیف‌های MPS

یافته‌ها: #45

**وضعیت:** اصلاح شد.

ستون گرید و نشان `planning.readOnly` حذف شد. وضعیت نسخه فقط با `StatusChip` (کد/نام وضعیت گردش) دیده می‌شود. کلید `error:planning.mps.read_only` ماند. دکمه‌های محاسبه/ویرایش ردیف هنوز با `isReadOnly` غیرفعال می‌شوند.

## بخش ۲-۵ — فیلد مشترک «دلیل تغییر» با گزینه‌های آماده

یافته‌ها: #64، #74، #11 (GMP: دلیل و امضا می‌مانند)

**وضعیت:** اصلاح شد.

`ChangeReasonField` با گزینه‌های آماده (`shared.reason.*`) برای ویرایش، گذار وضعیت و تنظیمات. ایجاد عادی هنوز `SYSTEM_AUDIT_REASON` بی‌صدا است. ستاره/خطای حداقل ۵ نویسه قبل از لمس یا ارسال نمی‌آید (#64). دلایل دامنه‌ای جدا (رد توزین، تصمیم QC، افتتاحیه، و غیره) همان `ReasonField` ماند.

## بخش ۲-۶ — پیش‌فرض‌های درست: واحد از خود کالا، بدون «کیلوگرم» الکی

یافته‌ها: #21، #42، #75، #76

**وضعیت:** اصلاح شد.

**علت:** `UnitIdSelect` با `autoSelect = true` و `preferredCode = 'KG'` هر فرم خالی را «کیلوگرم (KG)» می‌کرد.

- `UnitIdSelect`: `autoSelect` / `preferredCode` / `DEFAULT_CODES` حذف شد؛ واحد خالی می‌ماند تا کاربر یا کالا پر کند.
- با انتخاب کالا، `onItemChosen` واحد را از `baseUnitId` همان کالا می‌گذارد (قابل تغییر): درخواست خرید، سفارش خرید، ردیف BOM، هدر BOM، افتتاحیه. رسید کالا از قبل واحد را از خط سفارش می‌گرفت (نه KG). خروج محصول با `ProductPicker` واحد پایهٔ همان کالا را از GET کالا می‌آورد.
- فرم کالای جدید: واحد پایه خالی و اجباری (`required` + schema).
- #76: جزئیات کالا (`ItemDetailsFields` در `ItemDetailsSheet`) واحد را «گرم (G)» نشان می‌دهد، نه id.

بک‌اند عوض نشد.

## بخش ۲-۷ — فیلتر لیست کالاها بر اساس نوع، و کد کالا

یافته‌ها: #20، #43، #6، #18، #19

**وضعیت:** اصلاح شد.

- `ItemPicker` prop اختیاری `typeCodes` از `src/shared/pickers/itemTypes.ts`. کالای خروجی BOM (`BomFormDialog`، برچسب «کالای خروجی»): `FG` + نیمه‌ساخته‌های تعریف‌شده (`FILL`، `GEL`، `BULK`). منبع تأییدشده: خریدنی‌ها (`RAW`، `PKP`، `PKS`، `UTIL`). ردیف BOM: همهٔ کالاها به‌جز خود محصول خروجی (`excludeItemId`). `BomHeaderFields` فقط نمایش است؛ picker در فرم ساخت/ویرایش است.
- **#6:** ستون کد در `itemGridColumns.tsx` از قبل `code` را نشان می‌داد نه id — از قبل درست بود.
- **#19 UI:** متن خالی صفحهٔ محصولات: «محصول از روی کالای نوع محصول نهایی ساخته می‌شود». فیلدهای نوع بسته‌بندی و دستهٔ محصول در فرم ویرایش از قبل `LookupSelect` روی contract بودند — از قبل درست بود.

ساخت خودکار محصول FG، ماتریس پیش‌بینی برای همهٔ محصولات فعال، و اسکریپت `ITM-####` در ریپوی بک‌اند.

## بخش ۲-۸ — «نوع موجودیت» در ردپای ممیزی به‌صورت لیست

یافته‌ها: #17

**وضعیت:** اصلاح شد.

جعبهٔ متنی `AuditTrailPage` با `SelectField` عوض شد. کدها همان `Area.Aggregate` اینترسپتور ممیزی‌اند (`AuditModel.EntityTypeName`؛ الگوی مجاز `GetAuditTrailQueryValidator.EntityTypePattern`). فهرست از AggregateRootهای دامنهٔ محصول و پلتفرم (IdentityAccess / Reference). برچسب فارسی از `workflow.audit.entity.{code}` در `messages.fa.ts`؛ نقشهٔ کد→کلید تا مرحلهٔ ۳ در `src/modules/workflow/auditEntityTypes.ts`. بک‌اند عوض نشد.

## بخش ۲-۹ — کاربران، نقش‌ها و منو

یافته‌ها: #14، #78، #79، #15

**وضعیت:** #14/#78 و #79 اصلاح شد. #15 تصمیم کسب‌وکاری است — کد و seed عوض نشد.

### #14 / #78 — ستون «نقش‌ها» در لیست کاربران

**علت:** لیست نقش‌ها صفحه‌بندی نیست (`GET /v1/identity-access/roles` کل فهرست). `UserView` لیست و جزئیات هر دو `roleIds` دارند (`UserQueryRepository.WithRolesAsync`). مشکل نوع id در گرید بود: `Map` با کلید `r.id` (number) و `roleNames.get(id)` با SameValueZero؛ اگر AG Grid/JSON مقدار `roleIds` را رشته کند (`"1"` ≠ `1`) سلول «نقشی انتخاب نشده» می‌ماند، در حالی که جزئیات با `find` روی همان نقش‌ها «مدیر سیستم» را نشان می‌دهد. بستن `cellRenderer` متنی روی Map خالی قبل از آمدن `useRoles` هم سلول را تازه نمی‌کرد.

- کمکی `resolveUserRoleNames`: مقایسه با `toIdValue(r.id) === String(rid)` (همان الگوی جزئیات).
- سلول گرید `UserRolesCell` با `useRoles` تا با آمدن نقش‌ها دوباره رسم شود.
- `UserDetailsSheet` همان کمکی را می‌گذارد.

فایل‌ها: `src/modules/identity-admin/components/users/{resolveUserRoleNames.ts,UserRolesCell.tsx,userGridColumns.tsx,UserDetailsSheet.tsx}`، `src/modules/identity-admin/pages/UsersPage.tsx`.

### #79 — زیرمنوی ناوبری باز می‌ماند

Escape و کلیک بیرون از قبل بود؛ `onNavigate` روی لینک هم `setOpen(false)` می‌کرد. با رفتن به صفحه اگر `onClick` نیاید یا ماوس روی لایهٔ `z-50` بماند، منو کلیک‌ها را می‌گیرد.

- `useEffect` روی `pathname` منو را می‌بندد.

فایل: `src/modules/app-shell/components/NavGroupMenu.tsx`.

### #15 — نه نقش از ده نقش «۰ مجوز» (پیشنهاد برای فرزاد؛ اعمال نشود)

Seed `Shahyar.Platform.Backend/db/identity-access/0003_create_roles_permissions.sql` (D-122): فقط `admin` مجوز `IdentityAccess.Users/Roles` View+Manage می‌گیرد. اسکریپت‌های بعدی ماژول هم فقط به `$AdminRoleKey$` می‌دهند. نه نقش عملیاتی خالی می‌مانند تا product owner تصمیم بگیرد.

| کلید | نام | پیشنهاد مجوز پیش‌فرض |
| --- | --- | --- |
| `admin` | مدیر سیستم | همان وضعیت فعلی: IdentityAccess + همهٔ grantهای ماژول‌ها در اسکریپت‌های بعدی. عوض نشود مگر فرزاد بخواهد نقش‌های عملیاتی را پر کند و admin را محدود کند. |
| `plan` | برنامه‌ریز تولید | `Planning.Sales.View/Manage`، `Planning.Parameter.Manage`، `Planning.Forecast.View/Run/Adjust`، `Planning.Mps.View/Manage`، `Planning.Batch.View/Firm`، `Mrp.Run.View/Execute`، `MasterData.Item.View`، `MasterData.Product.View`، `MasterData.Bom.View`، `MasterData.Formula.View`. تأیید نهایی MPS (`Planning.Mps.Approve`) و تأیید MRP (`Mrp.Run.Confirm`) بهتر است جدا (admin/QA) بماند مگر فرزاد بخواهد پیش برنامه‌ریز باشد. |
| `buy` | مدیر تأمین | `Purchasing.Requisition.View/Manage/Approve`، `Purchasing.Order.View/Manage/Approve/Send`، `MasterData.Supplier.View/Manage`، `MasterData.Asl.Approve`، `MasterData.Item.View`، `Receiving.Grn.View`. |
| `wh` | انباردار مواد اولیه | `Receiving.Grn.View/Manage/Post`، `Inventory.Lot.View`، `Inventory.Location.Manage`، `Inventory.Stock.View/Move`، `Inventory.Opening.Post`، `Inventory.Request.View/Manage`، `Inventory.Allocation.Override`، `Inventory.Dispense.Perform/Verify`، `FinishedGoods.Lot.View`، `FinishedGoods.Exit.View`، `FinishedGoods.Delivery.Manage/Verify`، `FinishedGoods.Allocation.Override`. تنظیم تحمل توزین (`Inventory.Dispense.Manage`) بهتر است با سرپرست/admin بماند. |
| `qc` | مدیر QC | `QualityControl.Sample.Manage`، `QualityControl.Result.Enter`، `QualityControl.Lot.Release/Reject`، `QualityControl.Oos.View/Manage/Close`، `MasterData.Spec.View`، `Inventory.Lot.View`. آزادسازی QA روی Batch/FG جدا از QC مواد است. |
| `ipqc` | IPQC | `Ipqc.Decision.View`، `Ipqc.Decision.Decide`، `QualityControl.Oos.View`، `Inventory.Lot.View`، `Production.Batch.View`. نگاشت اثر outcome (`Ipqc.Effect.Manage`) پیشنهاد: admin/QA نه اپراتور IPQC. |
| `qa` | QA (فرد مجاز آزادسازی) | `QualityAssurance.Deviation.View/Manage/Close`، `QualityAssurance.Batch.Release/Reject`، `QualityControl.Oos.View/Close`، `MasterData.Bom.View/Approve`، `MasterData.Spec.View/Approve`، `Compliance.Audit.View`، `Workflow.StatusSet.View`، `Workflow.History.View`، `Ipqc.Decision.View`، `Production.Hold.Manage`، `FinishedGoods.Lot.View`. |
| `prod` | مدیر تولید | `Production.Definition.Manage`، `Production.Batch.View/Execute/Verify`، `Production.Hold.Manage`، `Production.Yield.Manage`، `Inventory.Request.View/Manage`، `Inventory.Dispense.Perform`، `Planning.Batch.View`، `MasterData.Bom.View`، `MasterData.Product.View`، `MasterData.Formula.View`. |
| `sales` | فروش و توزیع | `FinishedGoods.Lot.View`، `FinishedGoods.Exit.View/Manage/Approve`، `FinishedGoods.Delivery.Manage`، `MasterData.Customer.View/Manage`، `MasterData.Product.View`، `Planning.Sales.View/Manage`. صدور حواله با VERIFY انباردار (`FinishedGoods.Delivery.Verify`) پیشنهاد: نقش `wh` نه فروش. |
| `acc` | حسابداری | ماژول حسابداری جدا نیست. پیشنهاد حداقلی مشاهده: `Purchasing.Requisition.View`، `Purchasing.Order.View`، `FinishedGoods.Exit.View`، `Mrp.Run.View`، `Traceability.View`. اگر ثبت مالی لازم است، فرزاد باید بگوید کدام صفحه. |

تأییدهای امضادار (BOM/Spec/MPS، آزادسازی QA، VERIFY توزین/حواله) را عمداً از نقش اجرایی جدا پیشنهاد کردم. Lookups/Units/NumberSeries و IdentityAccess فقط برای admin مگر فرزاد بخواهد مشاهدهٔ Lookup را به همه بدهد (برچسب فهرست پایه برای کاربر واردشده در C0 §4 جداست).

## بخش ۲-۱۰ — اعتبارسنجی: بعد از لمس، با نام فیلد

یافته‌ها: #35، #41، #77، #64

**وضعیت:** اصلاح شد.

### خطا فقط بعد از لمس یا ذخیره

`setValue(..., { shouldValidate: true })` در درخواست/سفارش خرید (و بقیهٔ دیالوگ‌ها) با باز شدن یا پر شدن picker، Zod را روی فیلد خالی اجرا می‌کرد و «این مقدار الزامی است» دیده می‌شد.

- `shouldValidateOnChange` / `setValueValidateOpts`: `shouldValidate` فقط اگر `isSubmitted` یا فیلد از قبل touched باشد؛ مقداردهی اولیه بدون validate.
- `labelledFieldError` پیام را نشان نمی‌دهد مگر همان شرط.

### پیام الزامی با نام فیلد

ثابت‌های `REQUIRED` / `INVALID_FORMAT` در `formText` ماژول‌ها ماند (کلید Zod). نمایش از کمکی `src/shared/form/requiredFieldMessage.ts`: «{برچسب} را وارد کنید.» یا «{برچسب} را انتخاب کنید.» برای لیست/picker/تاریخ. قالب نامعتبر: `{برچسب}: قالب نامعتبر است.`. `fieldMessage` دیالوگ‌ها برچسب همان فیلد را می‌دهد.

### #64 — هشدار نفر دوم

متن ثابت روی تب مراحل پروندهٔ بچ برداشته شد. فقط وقتی دیالوگ تصدیق باز است، داخل `SignatureDialog` با prop اختیاری `notice` می‌آید (ریپوی پلتفرم).

فایل‌های اصلی: `src/shared/form/{requiredFieldMessage,shouldValidateOnChange,index}.ts`، دیالوگ‌های master-data / purchasing / receiving / inventory / workflow، `ProcessRecordsTab.tsx`.

## بخش ۲-۱۱ — ستون‌های جابه‌جای تأمین‌کننده، فرم مشتری و متن راهنمای واحدها

یافته‌ها: #12، #16، #23

**وضعیت:** #12 از قبل درست بود؛ #16 اصلاح شد؛ #23 ستون DB اضافه نشد (تصمیم با فرزاد).

### #12 — لیست تأمین‌کننده

`supplierGridColumns.tsx` از قبل با `SupplierView` و فرم یکی است: `contactName` → «نام تماس»، `phone` → «تلفن»، `email` → رایانامه. مدل فقط یک فیلد تلفن دارد (موبایل/ثابت جدا نیست). تغییری داده نشد.

### #16 — راهنمای تبدیل واحدها

`ref.conv.intro`: «سه ردیف پیش‌فرض … کافی است» شد «ردیف‌های پیش‌فرض برای شروع کافی است» (بدون عدد).

### #23 — تلفن/نشانی مشتری

`CustomerView` / `CreateCustomerCommand` / `UpdateCustomerRequest` فیلد تلفن یا نشانی ندارند. جدول `mdm.Customers` هم فقط کد و نام است. به فرم چیزی اضافه نشد و ستون DB ساخته نشد. اگر لازم است، فرزاد باید فیلد را در قرارداد بگذارد.

## بخش ۳-۱ — نقشهٔ مرکزی برچسب‌های فارسی (یک منبع حقیقت)

یافته‌ها: #2، #5، #24–#33، #39، #48–#50، #66–#73، #82 (زیرساخت)

**وضعیت:** اصلاح شد.

پوشهٔ `src/shared/labels`: `codeLabelKinds.ts`، `useCodeLabel.ts`، `labelMessages.fa.ts`، `index.ts`.

- `useCodeLabel().label(kind, code)` = `t(kind + '.' + code)` با fallback؛ گذار `FROM_TO_TO` می‌شود «انتقال به » + برچسب وضعیت مقصد؛ وگرنه خود کد + `console.warn` در development.
- متن‌ها در `labelMessages.fa.ts` (ثبت آخر در `App.tsx` تا بر بقیه غالب شود). کلیدهای `status.*` از `messages.fa.ts` و داشبورد به همین فایل منتقل شد.
- فهرست از seed/restore بک‌اند: `base-data/0001` و `0002`، `workflow/0002`، `ReleasePreconditionNames`، معانی امضا در پلتفرم (`AUTHOR`…`REJECT`)، lookupهای پلتفرم.

نمونه: `status.PLANNED` برنامه‌ریزی‌شده، `transition.PLANNED_TO_FIRM` قطعی کردن، `itemType.RAW` ماده اولیه، `unit.EA` عدد، `signMeaning.VERIFY` تصدیق، `planningParam.HORIZON` افق برنامه‌ریزی (ماه).

## بخش ۳-۲ — برچسب فارسی گذارها و دیالوگ گذار/امضا

یافته‌ها: #31، #39، #49، #50، #69، #82، #84 (متن)

**وضعیت:** اصلاح شد.

### گذارها

همهٔ `labelFor={(tr) => tr.code}` به `label('transition', tr.code)` از `useCodeLabel` عوض شد (`BomStatusActions`، `SpecStatusActions`، `ApprovedSourceStatusActions`، `MrpRunStatusActions`، `MpsStatusActions`، `GoodsReceiptStatusActions`، `RequisitionStatusActions`، `PurchaseOrderStatusActions`، `OosStatusActions`، `LotStatusActions`، `RequestStatusActions`، `ExitRequestStatusActions`، `DeviationDetailPage`، `IpqcDecisionForm`، `BatchTransitions`، `PlannedBatchTransitionButtons`). `TransitionView` نام ندارد.

عنوان دیالوگ گذار و دکمهٔ تأیید در `TransitionActions` همان `labelFor` است.

`StatusSetDetailsSheet` از قبل نام پیکربندی / activate-deactivate است، نه `tr.code`.

### دیالوگ امضا

`SignatureDialog` در `@shahyar/gmp` (ریپوی پلتفرم) از قبل `meaningTitle?: string` دارد و `{t('sign.meaning')}: <strong>{meaningTitle ?? meaningCode}</strong>` را نشان می‌دهد. پکیج پچ نشد.

اپ `meaningTitle={label('signMeaning', …)}` می‌فرستد: گذار از `signatureMeaning`، پیکربندی از `ConfigurationSignatureDialog`، بقیهٔ فرم‌ها با کد ثابت (`APPROVE` / `VERIFY` / `AUTHOR` / `RELEASE` / `REJECT`).

## بخش ۳-۳ — وضعیت‌ها همه‌جا با StatusChip فارسی

یافته‌ها: #2، #32، #58، #71، #72، #85

**وضعیت:** اصلاح شد.

### StatusChip

`src/shared/ui/StatusChip.tsx` از `useCodeLabel('status')` می‌خواند (دیگر `t('status.*')` و نام بک‌اند نیست). `TONE_BY_CODE` برای همهٔ کدهای seed کامل شد: `PLANNED`، `FIRM`، `STARTED`، `PENDING`، `DRAFT`، `HOLD`، `QCQA`، `WIP`، … .

### چاپ خام → StatusChip

ستون‌ها، شیت‌ها، هدرها و صفحهٔ آزادسازی که `statusCode` یا `StatusBadge label={statusCode}` نشان می‌دادند `StatusChip` شدند. داشبورد (`RecentLists`، خط لولهٔ بچ) از قبل Chip داشت. `ProductDetailsSheet` / `ItemDetailsSheet` / `locationGridColumns` / `parameterGridColumns` وضعیت گردش‌کار ندارند (فعال/غیرفعال یا کد پارامتر) — از قبل درست بود.

عنوان آزادسازی: «آزادسازی بچ». خط «شماره · PLANNED» → شماره + Chip. چک‌لیست: `label('checklist', code)` به‌جای کد انگلیسی. `StatusTimeline` هم Chip فارسی است.

### فیلتر و picker

`StatusFilter` و گزینه‌های `WorkflowPickers` / `LotPickers` برچسب `label('status', code)` است، نه `row.name` (دیگر «توقیف (Hold)» دیده نمی‌شود).

## بخش ۳-۴ — نوع کالا، واحد، زون و انبارش در لیست‌ها و لیست‌های انتخابی

یافته‌ها: #5، #25، #28، #66، #67

**وضعیت:** اصلاح شد.

### نوع کالا و واحد پایه

`itemGridColumns`: نوع کالا با `label('itemType', code)`؛ واحد پایه با نام فارسی (`useUnitName().nameByCode`). جزئیات کالا هم همین نقشه را می‌گیرد (نه کد انگلیسی و نه `گرم (G)`).

### واحد در جدول‌ها در برابر select

`UnitIdSelect` از قبل «گرم (G)» است — دست نخورده. جدول‌ها و هدرها `nameById` / `nameByCode` (فقط نام فارسی). کمکی `src/shared/pickers/useUnitName.ts`.

ستون‌ها و نمایش مقدار: لات، موجودی، ظرف، تراکنش، صف QC، نمونه، رسید، درخواست خرید، سفارش، MRP، پارامتر فرایند، آزمون مشخصات، BOM، انفجار، اندازه بچ، ضایعات. `MaskedQuantity` هم نام فارسی می‌گذارد.

### تبدیل واحدها

`UnitConversionsPage`: from/to با نام فارسی؛ ضریب `formatDecimal` (صفرهای اضافه از قبل حذف می‌شود). فرم جفت واحد همان «گرم (G)» است (select).

### زون و انبارش

`locationGridColumns` و موجودی: `label('zone')` / `label('storage')`. فرم مکان و فیلتر زون از قبل `LookupSelect` با `labels.fa` (seed: قرنطینه / دمای محیط) — از قبل درست بود.

### موجودی افتتاحیه

برچسب‌ها: «شمارهٔ لات تأمین‌کننده»، «وضعیت لات»، «تاریخ آزمون مجدد»، «عیار»، «امضای تصدیق».

`ItemPicker` از قبل `codeName(item.code, item.name)` است (نه شناسه). «۱ — …» یعنی `Code` در دیتابیس رقمی بوده؛ کلاینت سری `ITM-` نمی‌سازد (اسکریپت بک‌اند `0010`).

## بخش ۳-۵ — نقش‌ها، سری شماره، lookupها، پارامترهای برنامه‌ریزی و مجموعه‌های وضعیت

یافته‌ها: #24، #26، #27، #29، #48، #70

**وضعیت:** اصلاح شد.

### نقش‌ها

ستون «شناسهٔ نقش» از لیست حذف شد؛ نام فارسی ستون اصلی است. شناسه در فرم جزئیات (`CodeField`) ماند.

### سری شماره

ستون کد: `ITM «کالا»` (`seriesCodeCaption` + `series.*`). ستون «نمونه» کنار الگو (`patternSample`: `{####}` → `0001`، `{PRD}-{YY}{###}` → `ABC-26001`). همان نمونه در فرم.

### lookup و پارامتر برنامه‌ریزی

عنوان صفحه از قبل «پارامترهای برنامه‌ریزی» بود. جدول پارامتر با `label('planningParam')` (ماه / ٪). نوع فهرست `planParams` با `lookupType.planParams`. اسکریپت بک‌اند `base-data/0004` عنوان نوع و `LabelFa` را همسان می‌کند.

### مجموعه‌های وضعیت

نوع موجودیت: `label('entityType')` (لیست و جزئیات و فرم Select). کد مجموعه: `label('statusSet')`. اسکریپت `workflow/0004` فقط `Name` را برای batch/fg/grn/lot فارسی می‌کند.

### IPQC اثر نتیجه

گزینهٔ مجموعه با `label('statusSet')` (سایهٔ `label` در picker هم برداشته شد). نقطهٔ کنترل: `P15 — …`. ستون‌های نگاشت: مجموعه / وضعیت / نتیجه فارسی.

## بخش ۳-۶ — واژه‌های انگلیسی داخل متن‌های فارسی (واژه‌نامهٔ یکدست)

یافته‌ها: #4، #29، #31، #43، #49، #67، #69، #71، #73، #95

**وضعیت:** اصلاح شد.

مقدار متن‌ها در همهٔ `*i18n-keys.ts` و `src/app/messages.fa.ts` طبق واژه‌نامه عوض شد؛ نام کلید و شناسهٔ کد دست نخورده است.

نمونه‌ها: «فرمول ساخت جدید»، «ردیف‌های فرمول»، تب‌های پروندهٔ بچ «بازده / توقف / کنترل کیفیت بالک / کنترل کیفیت نهایی»، «رو به عقب (از لات محصول)»، PIN → «رمز امضا».

راهنمای «Ctrl+K» از هدر برداشته شد؛ میان‌بر در `AppLayout` ماند.

باقی‌ماندهٔ لاتین در جستجوی پذیرش فقط روی کلید کد است (`workflow.audit.entity.Inventory.Lot`، `workflow.audit.entity.Production.Hold`).

## بخش ۳-۷ — پیام فارسی خطاهای تولید، برنامه‌ریزی و MRP

یافته‌ها: #38، #54 و همهٔ خطاهای بدون پیام

**وضعیت:** اصلاح شد.

`Codes.cs` تولید / برنامه‌ریزی / MRP با کلیدهای `error:` فرانت مقایسه شد؛ کد تازه‌ای غیر از فهرست بخش نبود. کلیدهای ۱-۹ (`production.batch.not_started`، `mrp.run.explosion_unavailable`، `mrp.run.no_approved_mps`، `mrp.run.mps_not_approved`) دست نخورده ماندند.

پیام فارسی کوتاه (چه شد + چه کند) برای بقیهٔ کدهای بدون کلید در `production/i18n-keys.ts`، `planning/i18n-keys.ts` و `mrp/i18n-keys.ts` اضافه شد: تعریف مرحله، توقیف، بسته‌بندی، خواندن، ثبت مرحله، اتلاف، بازده، `planning.batch.hold_active` / `open_oos`، و اجرا/نتیجهٔ برنامه‌ریزی نیاز مواد.

## بخش ۳-۸ — پیام فارسی خطاهای اطلاعات پایه و خرید

یافته‌ها: همهٔ خطاهای بدون پیام

**وضعیت:** اصلاح شد.

`Codes.cs` اطلاعات پایه و خرید با کلیدهای `error:` فرانت مقایسه شد. کلیدهای قبلی اطلاعات پایه دست نخورده ماندند. کد اضافهٔ بک‌اند `masterdata.bom.component_is_owner` هم پیام گرفت.

پیام‌ها در `master-data/i18n-keys.ts` (کالا، محصول، فرمول، تأمین‌کننده، مشخصات، مشتری) و `purchasing/i18n-keys.ts` (درخواست و سفارش خرید؛ قبلاً هیچ `error:` نداشت).

## بخش ۳-۹ — پیام فارسی خطاهای انبار

یافته‌ها: همهٔ خطاهای بدون پیام

**وضعیت:** اصلاح شد.

`Codes.cs` انبار با کلیدهای `error:` فرانت مقایسه شد؛ کد تازه‌ای غیر از فهرست بخش نبود. کلیدهای قبلی (از جمله ۱-۹ `inventory.request.batch_not_firm`) دست نخورده ماندند.

پیام فارسی کوتاه در `inventory/i18n-keys.ts` برای تخصیص، عیار، توزین، حواله، مکان، افتتاحیه، درخواست مواد، انتقال موجودی و هدف دفتر.

## بخش ۳-۱۰ — پیام فارسی خطاهای محصول نهایی، IPQC، QA و QC + جایگزین عمومی بهتر

یافته‌ها: همهٔ خطاهای بدون پیام، #38

**وضعیت:** اصلاح شد.

`Codes.cs` این چهار ماژول با کلیدهای `error:` مقایسه شد؛ کد تازه‌ای غیر از فهرست بخش نبود. کلیدهای قبلی دست نخورده ماندند.

پیام‌ها در `finished-goods`، `ipqc`، `quality-assurance` و `quality-control` / `i18n-keys.ts`.

جایگزین عمومی داخل `FormErrorAlert` پکیج نیست؛ `problemMessage` → `errorText` اگر `error:<code>` نباشد `app.errorWithCode` را می‌خواند. اپ این کلید را override می‌کند (`src/app/messages.fa.ts`): «عملیات انجام نشد ({{code}}). اگر تکرار شد به پشتیبانی خبر دهید.» پکیج پلتفرم پچ نشد.

## بخش ۳-۱۱ — متن‌های داشبورد

یافته‌ها: #3، #4، #65

**وضعیت:** اصلاح شد.

- `dash.alerts.none`: «هشداری نیست.»
- کارت KPI و چیپ میان‌بر: «برنامهٔ اصلی تولید» (چیپ از ۳-۶ از قبل همین بود؛ عنوان کارت از «نسخه‌های …» کوتاه شد).
- دکمهٔ جستجوی هدر: `app.searchQuick` = «جستجو» (placeholder پالت `app.commandSearch` ماند).

## بخش ۴-۲ — نوار پایین فرم‌ها و قرارداد دکمه‌ها در اپ

یافته‌ها: #81، #84، #91، #95

**وضعیت:** منتظر ۴-۱.

اپ هنوز `@shahyar/ui` 0.2.7 است (`file:../../Packages/npm/shahyar-ui-0.2.7.tgz`). propهای `footer` و `size` در این نسخه نیستند؛ ۴-۱ فقط در سورس پلتفرم است تا فرزاد 0.2.8 را بسازد.

هیچ دیالوگی در اپ عوض نشد. پس از آمدن 0.2.8: دکمه‌ها به `footer`، ترتیب اصلی/انصراف راست و خطرناک چپ، راهنمای دکمهٔ غیرفعال، فرم کالای جدید.

## بخش ۴-۳ — ویرایش از کشوی جزئیات: یک لایه، نه دو لایه

یافته‌ها: #80

**وضعیت:** اصلاح شد.

۴-۲ هنوز 0.2.7 است؛ ویرایش داخل همان کشو با `footer` ممکن نبود. با زدن ویرایش (و فعال‌سازی، ثبت وضعیت، آزمون مشخصات، اندازهٔ بچ، تبدیل درخواست به سفارش، ثبت رسید) کشو بسته می‌شود و دیالوگ به‌صورت خواهر باز می‌شود. `id` انتخاب‌شده می‌ماند؛ بعد از ذخیره یا انصراف کشو با دادهٔ تازه برمی‌گردد.

کشوی فقط‌نمایش (`FgLotDetailsSheet`، `MrpPeggingSheet`) از قبل یک لایه بود.

باقی‌مانده: `AuditHistoryDrawer` پکیج هنوز کشوی دوم را از روی جزئیات باز می‌کند (تریگر داخل پکیج است).

## بخش ۴-۴ — توکن‌های تم: فونت، کنتراست، چیپ وضعیت

یافته‌ها: #88، #90، #93، #84

**وضعیت:** اصلاح شد.

`html` از ۱۳٫۵px به ۱۶px برگشت (مبنای rem) و متن پایهٔ `body` ۱۴px شد. برچسب فرم ۱۳px medium. کف ۱۲px برای `text-xs` و اندازه‌های ۱۰–۱۱٫۵px. نشان ناوبری و عنوان بخش هم ۱۲px.

`--muted-foreground` روشن: `#475569` (حداقل ۴٫۵:۱ روی پس‌زمینه). دکمهٔ اصلی غیرفعال دیگر opacity ۵۰٪ بنفش/سفید نیست؛ پس‌زمینهٔ یاسی با متن بنفش تیره (`--primary-disabled`).

`StatusChip`: ۱۲px medium؛ متن تیره روی زمینهٔ روشن هر tone (سبز `#065f46` روی `#d1fae5` و مشابه برای بقیه).

## بخش ۴-۵ — جدول‌ها: ارتفاع ردیف، سربرگ، zebra، تراز عدد، ستون عملیات

یافته‌ها: #85، #87، #88

**وضعیت:** اصلاح شد.

ظاهر جدول از CSS اپ (`src/styles/index.css`، متغیرهای `--ag-*` و کلاس‌های `.ag-row` / `.ag-header`): ارتفاع ردیف ۳۸px، سربرگ ۴۰px با پس‌زمینهٔ متمایز و متن ۱۳px/۶۵۰، سلول ۱۳px، zebra ۸٪ primary، hover ۱۴٪. `.ag-row { cursor: pointer }`. ستون عددی: `.ag-cell-numeric` (LTR، چپ‌چین، tabular).

کمکی‌های `src/shared/list`: `emptyCell` → «—»؛ `numericCellClass` روی colDef مقدار/تعداد/درصد؛ `gridEditColumn` + `GridEditButton` (مداد + `aria-label` ویرایش، `stopPropagation`). ستون عملیات در کالا، تأمین‌کننده، مشتری، مکان، BOM و منبع تأییدشده. پهنا: flex با minWidth (نه ستون خالی ۳۱۳px).

#85 بچ تولید: شماره/خط/زمان خالی «—»؛ محصول از `productCode`/`productName` (نه شناسه)؛ «شروع‌شده» چیپ بله/خیر.

**Platform:** `rowHeight`/`headerHeight` و `rowClass=ag-row-clickable` داخل `@shahyar/data-grid` است؛ اپ هنوز 0.2.7 است و این propها تا 0.2.8 اعمال نمی‌شوند. ارتفاع و cursor از CSS اپ همین حالا دیده می‌شود.

## بخش ۴-۶ — فرم‌ها: فاصله‌ها، بخش‌بندی، ویرایشگر ردیف‌ها

یافته‌ها: #91

**وضعیت:** اصلاح شد.

فاصلهٔ برچسب تا ورودی در `FormField` پکیج از قبل `gap-1.5` (۶px در ریشهٔ ۱۶px) بود؛ پکیج عوض نشد.

بین فیلدها ۱۶px (`formGridClass` / `gap-y-4` و `form[novalidate] { row-gap: 16px }`). گروه‌های منطقی: `FormSection` (عنوان ۱۲px و خط). فاصلهٔ واضح قبل از نوار ذخیره: `form[novalidate] > .flex.justify-end` با `border-t` و `padding-top` ۱۶px.

`RoleFormDialog`: مجوزها در شبکهٔ ۲/۳ ستونه؛ «دلیل تغییر» با `col-span-full` و خط جدا از آخرین چک‌باکس.

ویرایشگر ردیف درخواست خرید، سفارش خرید و رسید انبار: جدول‌وارهٔ تمام‌عرض (`FormLineRow`: کالا/ردیف سفارش | مقدار | واحد | حذف؛ `minmax(8rem)` نه ۹۰px). دکمهٔ «افزودن ردیف» زیر جدول. دیالوگ‌ها `className="max-w-4xl"` (معادل `size='lg'`). prop `size` در `@shahyar/ui` 0.2.7 نیست؛ بعد از 0.2.8 همان کلاس پهنا را نگه می‌دارد.

## بخش ۴-۷ — ویرایشگر مجوزهای نقش

یافته‌ها: #92

**وضعیت:** اصلاح شد.

جعبهٔ اسکرول کوتاه برداشته شد؛ لیست مجوزها `min-h-[60vh]` است و overflow جدا ندارد — فقط بدنهٔ دیالوگ اسکرول می‌شود.

- جستجو بالای لیست (تمام‌عرض) و شمارندهٔ «n از m انتخاب‌شده».
- سربرگ هر گروه چسبان؛ دکمهٔ «انتخاب همهٔ گروه» / «لغو انتخاب گروه».
- برچسب چک‌باکس از `description` کاتالوگ (فارسی روی `[Permission]`). عنوان گروه از `identity.permGroup.*` (نه کد انگلیسی).
- گروه‌بندی: دو بخش اول کد سه‌تکه؛ برای `Traceability.View` فقط بخش اول.

فایل‌ها: `src/modules/identity-admin/components/roles/{RolePermissionsEditor,RolePermissionGroup,permissionGroupCode,permissionGroupLabel}.ts(x)`، `RoleFormDialog.tsx`، `src/modules/identity-admin/i18n-keys.ts`.

## بخش ۴-۸ — صفحهٔ جزئیات BOM

یافته‌ها: #83

**وضعیت:** از قبل درست بود.

## بخش ۴-۹ — صفحهٔ بچ‌های برنامه‌ریزی: دکمهٔ قطعی کردن و فیلترها

**وضعیت:** اصلاح شد (ص-۳؛ قبلاً در STEP ثبت نشده بود).

دکمهٔ «قطعی کردن» در ستون عملیات لیست از size پیش‌فرض `sm` کامپوننت `TransitionActions` بود.

- `PlannedBatchTransitionButtons`: prop اختیاری `size` به `TransitionActions` پاس می‌شود.
- `PlannedBatchActions` (لیست): `size="default"`. پروندهٔ بچ (`BatchTransitions`) size نمی‌فرستد؛ پیش‌فرض `sm` می‌ماند.
- فاصلهٔ برچسب فیلتر `PlannedBatchesPage`: از قبل درست بود (`FilterBar` مشترک با `items-end gap-3`).

فایل‌ها: `src/modules/planning/components/batches/{PlannedBatchTransitionButtons,PlannedBatchActions}.tsx`.

## بخش ۴-۱۰ — هدر و منوی بالا

یافته‌ها: #93، #4

**وضعیت:** اصلاح شد.

آیتم‌های منوی بالا `text-sm` (۱۴px) با متن روشن روی نوار تیره. وضعیت فعال زیرخط بنفش و رنگ سفید است، نه پس‌زمینهٔ دکمه‌مانند؛ باز بودن زیرمنو دیگر کلاس فعال نمی‌گیرد. زیرآیتم جاری در زیرمنو رنگ primary و نوار کناری دارد. دکمهٔ جستجو `whitespace-nowrap`، `shrink-0` و متن کوتاه `app.searchQuick` («جستجو»).

فایل‌ها: `src/modules/app-shell/components/{HeaderBar,TopNav,NavGroupMenu,NavMenuItems}.tsx`، `src/styles/index.css` (`.nav-group-trigger*`، `.nav-item-active`).

## بخش ۴-۱۱ — داشبورد

یافته‌ها: #94

**وضعیت:** اصلاح شد.

شبکهٔ کارت‌ها `auto-fit` است تا ردیف تمام عرض را پر کند (ستون خالی سمت چپ نماند). خط لولهٔ بچ مرحله‌ای است: عدد هر وضعیت و برچسب فارسی (`useCodeLabel`)، نه چیپ روی نوار. میان‌برهای خوشامد سفید روی بنفش تیره.

فایل‌ها: `src/modules/dashboard/pages/DashboardPage.tsx`، `components/{BatchPipeline,BatchPipelineStages,KpiGrid,WelcomeCard,DashCard,FlowPanels,RecentLists,WasteReportPanel}.tsx`.

## بخش ۴-۱۲ — دکمه‌های «جدید» و «بازگشت» یکدست

یافته‌ها: #95

**وضعیت:** اصلاح شد.

دکمه‌های ایجاد در `PageHeader` (از طریق `ListPage`) همه `CreateButton` هستند: دکمهٔ اصلی پر (`sp-btn-primary`) با آیکن «+». لینک بازگشت در صفحه‌های جزئیات همه `BackToListLink` هستند: فلش به چپ با `rtl:rotate-180` برای RTL.

- `src/shared/ui/CreateButton.tsx`، `BackToListLink.tsx` (و `SectionCard.tsx` جدا از `PageHeader` برای یک نوع در هر فایل).
- `ListPage` عنوان را با `PageHeader` می‌گذارد؛ CTA خالی غیرcompact همان `CreateButton` است.
- «اجرای پیش‌بینی» دکمهٔ ایجاد موجودیت نیست و عوض نشد.

## بخش ۵-۱ — عدد فارسی در آدرس صفحه‌ها

یافته‌ها: #13، #59

**وضعیت:** اصلاح شد.

`formatInteger` فقط نمایش است (رقم فارسی). params مسیر، href، و id/key عنصر با `toIdValue` (`src/shared/ids`) ساخته می‌شوند تا آدرس مثل `/master-data/boms/3` باشد.

فایل‌ها: params/href در فهرست BOM، MPS، MRP، بچ تولید، درخواست/حوالهٔ خروج، آزادسازی بچ، چک‌لیست آزادسازی، داشبورد، سربرگ پرونده، استپر برنامه‌ریزی، ارجاع OOS. id/key در `dn-lot-*`، `prd-pi-*`، FEFO، ویرایشگر حواله، گزارش موجودی، و فیلدهای مشابه.

## بخش ۵-۲ — یک سیستم عدد برای نمایش + اعشار اضافه

یافته‌ها: #9، #28، #33، #68، #89

**وضعیت:** اصلاح شد.

قاعده در `AGENTS.md` بند ۱۰: عدد نمایشی (مقدار، درصد، تاریخ، تعداد، تلفن) با `formatInteger` / `formatDecimal` / `formatJalaliDate*` (رقم فارسی)؛ کد سند/شناسه (ITM-0001، MPS-2026-0001) لاتین می‌ماند.

- «۰ مجوز»: `roleGridColumns` با `formatInteger`.
- اعشار اضافه: تبدیل واحد (`ConversionFormDialog` پیش‌نمایش و مقدار اولیه)، `DispenseSettingsPage`، `YieldSettingsPage` — `formatDecimal` صفر انتهایی را حذف می‌کند (۱۰۰۰، ۲٪، ۹۵٪). مقدار فرم با `toLatinDigits(formatDecimal(...))` است تا ورودی لاتین بماند.
- جدول تبدیل واحد از قبل `formatDecimal` بود.
- `FlowPanels`: پهنای نوار CSS با `Math.round` لاتین (`toFixed` برداشته شد؛ رقم فارسی در CSS معتبر نیست). شمارنده از قبل `formatInteger` بود.
- `planning/ForecastSeriesChart.tsx` در درخت نیست؛ فایلی ساخته نشد.
- تلفن تأمین‌کننده در جدول و جزئیات با `toPersianDigits`.
- برچسب مقدار ظرف و ردیف سفارش در picker، و مقدار خواندن در جزئیات رکورد فرآیند، با `formatDecimal`.

#9 (نام آزمایشی ژلوفن) در ریپوی بک‌اند با اسکریپت SQL جدا ثبت شد.

## بخش ۵-۳ — متن‌های چسبیده و شناسه کنار نام

یافته‌ها: #43، #44، #46، #60، #61

**وضعیت:** اصلاح شد.

کمکی `src/shared/labels/entityLabel.ts`: `entityLabel(name, code?)` → «نام (کد)» یا فقط نام؛ شناسه و `#` نمی‌چسبد.

- پیش‌بینی / سابقه فروش / MPS: نام محصول با `entityLabel`؛ سربرگ سابقه یک رشته با فاصله (`فروردین ۱۴۰۴ سابقه`).
- استپر برنامه‌ریزی: عدد و برچسب در یک رشته (`۴ محاسبهٔ MPS`).
- بچ‌های برنامه‌ریزی: فقط `productName`.
- درخواست/حوالهٔ خروج: فقط نام مشتری؛ خطوط فقط نام محصول.
- OOS / IPQC / انحراف / چک‌لیست آزادسازی: برچسب نوع موجودیت + شمارهٔ سند (نه `#id`).
- #61: گزینهٔ بچ در picker: نام محصول — شمارهٔ بچ (اگر خالی، سال/ماه).
- به‌جای id خام: نام (و کد در صورت نیاز) در لیست/جزئیات لات محصول، FEFO، اقلام چاپی، بچ تولید، اتلاف، خوانش پارامتر، نتایج MRP؛ سربرگ اجرای MRP شمارهٔ MPS است نه `mpsVersionId`.

orval اجرا نشد؛ فیلدهای نمایشی روی تقاطع نوع محلی در `modules/*/api/types.ts` هستند. endpointهایی که نام/شماره را باید برگردانند در STEP بک‌اند ثبت شد.

## بخش ۵-۴ — بسته نشدن دیالوگ بعد از ذخیره و به‌روز نشدن لیست

یافته‌ها: #45، #60، #61

**وضعیت:** از قبل درست بود.

- `CreateMpsDialog`: بعد از موفقیت `onOpenChange(false)` سپس `navigate` به جزئیات MPS؛ `useCreateMps` با `onSettled` کلید `PLANNING_KEY` را invalidate می‌کند.
- `DeviationFormDialog`: بعد از موفقیت بسته می‌شود؛ `useCreateDeviation` کلید `QUALITY_ASSURANCE_KEY` را invalidate می‌کند.
- `ExitRequestFormDialog`: بعد از موفقیت بسته می‌شود؛ `useCreateExitRequest` / `useUpdateExitRequest` / `useTransitionExitRequest` با `onSettled` کلید `FINISHED_GOODS_KEY` را invalidate می‌کنند (لیست `['finished-goods','exit-requests','list',…]`).

مرور `useMutation` در `src/modules`: mutationهای تغییردهندهٔ داده همه `onSettled`/`onSuccess` دارند و کلید لیست همان ماژول را invalidate می‌کنند. استثناهای عمدی (لیست موجودیت عوض نمی‌شود): چاپ برچسب/حواله؛ `useAllocateDeliveryNote` (پیشنهاد FEFO در حافظه)؛ ورود/خروج/setup و PIN/رمز (`ME_KEY` / پاک کردن کش).

دیالوگ‌های ایجاد/ویرایش بعد از موفقیت بسته می‌شوند (`onSuccess` یا `mutateAsync` سپس `onOpenChange(false)`): MPS، پیش‌بینی، پارامتر برنامه‌ریزی، سابقه فروش، انحراف، خروج، حواله، کالا/تأمین‌کننده/مشتری/BOM/مشخصات/محصول/منبع تأییدشده، مکان، درخواست مواد، توزیع، رسید، سفارش/درخواست خرید، MRP، نقش/کاربر، سری شماره/lookup/تبدیل واحد، مجموعه وضعیت، تعریف فرآیند، OOS/نمونه/نتیجه، IPQC، آزادسازی بچ، hold، رکورد فرآیند.

## بخش ۵-۵ — سرعت: بارگذاری اول، لیست کالاها و بچ‌ها

یافته‌ها: #10، #36، #58

**وضعیت:** اصلاح شد.

پکیج تازه یا تغییر نسخه اضافه نشد.

- **صفحات lazy:** همهٔ routeها از قبل `lazyRouteComponent(loadXPage)` بودند (`router.tsx`، `app-pages.ts`). عوض نشد.
- **manualChunks:** در `vite.config.ts` برای react، ag-grid، tanstack، i18n — تا JS اول یک باندل غول نباشد.
- **picker staleTime:** `PICKER_STALE_MS = ۵ دقیقه` در `src/shared/pickers/query.ts` برای واحدها، کالاها، محصولات، تأمین‌کننده/مشتری. نوع‌ها (`LookupSelect`) از قبل در پلتفرم ۱۰ دقیقه بودند. لات/سفارش/بچ معاملاتی همان ۱۵–۳۰ ثانیه ماندند.
- **#10 کالاها (~۱۵ ثانیه):** واحد به‌ازای ردیف نبود. موازی: لیست کالا + lookup نوع + **کل واحدها** (گرید `useUnitName`) + اگر دیالوگ فرم همیشه سوار بود lookup وضعیت/انبار/پرچم. بک‌اند لیست یک JOIN است (N+1 نیست). اصلاح: دیالوگ/کشو فقط وقتی باز است سوار می‌شود؛ نام واحد از همان JOIN لیست (`baseUnitName`) می‌آید نه درخواست جدا. orval اجرا نشد؛ فیلد روی تقاطع نوع محلی است.
- **گزارش اتلاف:** فقط داشبورد (`WasteReportPanel`، `enabled: canSee && visible`). `export { useWasteReport }` از `production/index.ts` برداشته شد تا بارگذاری اول (App i18n + nav) API تولید را نکشد. پنل از `production/api/readingWasteHooks` می‌گیرد.
- **اسکلت:** `index.html` لوگو + سه نوار تا JS بیاید؛ React محتوی `#root` را عوض می‌کند.

#58 ایندکس لیست بچ در STEP بک‌اند.

## اصلاحات بازبینی ۱ تا ۳

### بخش R-1 — شناسهٔ rowId، id و key با toIdValue (ادامهٔ ۱-۲)

منبع: بازبینی ۱-۲

**وضعیت:** اصلاح شد.

`formatInteger` برای نمایش است و رقم فارسی برمی‌گرداند؛ شناسهٔ ماشینی (`rowId` جدول، `id` عنصر، `key` ری‌اکت) باید رقم لاتین بدون جداکننده باشد (`toIdValue` از `src/shared/ids`). متن نمایشی دست نخورده ماند. params مسیر مال بخش ۵-۱ است و عوض نشد.

**rowId** — از قبل درست بود: `CustomersPage`، `SuppliersPage`، `SpecsPage`، `ApprovedSourcesPage`، `SpecTestsSection`، `IpqcQueuePanel`.

**id=** — از قبل درست بود: `PrintedItemsEditor` (`prd-pi-*`)، `EditMpsLineRow` (`pln-mps-*`)، `ForecastMethodSelect` (`pln-fc-method-*`). htmlFor / aria جدا با همان شناسه نبود.

**key=** — از قبل درست بود: `WasteReportPanel`، `MpsMatrix`، `BomExplosionPanel`، `StockReportPage`.

**کلیدهای مانده با `formatInteger`:** `ForecastMatrix` و `SalesHistoryMatrix` (سال/ماه/productId). همان الگو در `ForecastSeriesChart` (فایل بعد از کپی قبل از مرحلهٔ ۴؛ جستجوی پذیرش `key={…formatInteger}`). فقط `key` به `toIdValue` عوض شد؛ برچسب ماه/سال و محور نمودار همان `formatInteger` ماند.

فایل‌ها: `src/modules/planning/components/forecasts/{ForecastMatrix,ForecastSeriesChart}.tsx`، `src/modules/planning/components/sales-history/SalesHistoryMatrix.tsx`.

### بخش R-2 — استوار کردن «قطعی کردن» و «شروع» بچ (ادامهٔ ۱-۴)

منبع: بازبینی ۱-۴

**وضعیت:** اصلاح شد.

`ProductionBatchView` / `ProductionBatchSummaryView` وضعیت planning را در `StatusCode` دارند (`PlanningWorkflowCodes.Batch`). `StartProductionBatchCommandHandler` وضعیت را با فلگ گردش‌کار می‌سنجد (نه initial، نه terminal، `SystemMeaning` خالی، دقیقاً یک گذار خودکار خروجی) که در seed همان `FIRM` است.

- `BatchTransitions`: قبل از شروع همهٔ `allowedTransitions` از endpoint planning (`PlannedBatchTransitionButtons`)؛ بعد از شروع همه از endpoint تولید. حدس `requiresSignature` و `batchNumber` حذف شد.
- «شروع» فقط وقتی `statusCode === STARTABLE_BATCH_STATUS_CODE` (`FIRM` در `startableBatchStatusCode.ts`).
- `useBatchHasIssuedMaterials`: همهٔ درخواست‌های مواد با `pageSize` سقف endpoint (`PageQuery.MaxPageSize` = ۲۰۰)؛ صادرشده = دست‌کم یکی `issueNoteId`. در خطا `hasIssued=false` و `checkFailed=true`.
- `BatchTransitions` در `checkFailed` پیام «وضعیت حوالهٔ مواد خوانده نشد»؛ دکمهٔ شروع غیرفعال نمی‌شود. بدون حواله همان «اول حوالهٔ مواد این بچ را صادر کنید» و دکمه غیرفعال می‌ماند.
- لینک: کلید تازه `production.batch.goToPlannedBatches` = «بچ‌های برنامه‌ریزی‌شده» به‌جای `production.batches.empty.cta`.

فایل‌ها: `src/modules/production/{startableBatchStatusCode,useBatchHasIssuedMaterials,i18n-keys}.ts`، `src/modules/production/components/file/{BatchTransitions,StartBatchButton}.tsx`، `src/modules/inventory/index.ts` (`getMaterialRequest` / `listMaterialRequests` از خروجی ماژول).

### بخش R-3 — منبع واحد دلیل سیستمی و حداقل طول دلیل (ادامهٔ ۱-۳ و ۲-۵)

منبع: بازبینی ۱-۳ و ۲-۵

**وضعیت:** اصلاح شد.

`src/shared/form/systemAuditReason.ts` بعد از ادغام با main وجود داشت؛ منبع واحد `SYSTEM_AUDIT_REASON` است. `resolveChangeReason` به `src/shared/form/resolveChangeReason.ts` منتقل شد. import ماژول‌ها از `src/shared/audit` به `shared/form` رفت. `src/shared/audit/systemAuditReason.ts` و `resolveChangeReason.ts` حذف شدند. `audit/index.ts` خالی نشد (`AuditReasonField` ماند) و حذف نشد.

- ثابت واحد `CHANGE_REASON_MIN_LENGTH = 5` در `src/shared/form/changeReasonMinLength.ts` و export از `shared/form/index.ts`. `ChangeReasonField` و `systemAuditReason` از همان می‌خوانند.
- هفت `formText` ماژول (`master-data`، `inventory`، `purchasing`، `receiving`، `production`، `ipqc`، `quality-control`) ثابت محلی را با re-export از `shared/form` عوض کردند.
- `BomLineFormDialog`: وضعیت از `bom.statusCode` (از قبل روی دیالوگ بود). اگر پیش‌نویس (`DRAFT_BOM_STATUS_CODE`) باشد، فیلد دلیل نشان داده نمی‌شود و بدنه `resolveChangeReason` می‌فرستد (ایجاد و ویرایش). غیرپیش‌نویس: فیلد اجباری و اسکیمای min-5. ثابت آماده در master-data نبود؛ `draftBomStatusCode.ts` از روی seed مجموعهٔ `bom` / `DRAFT` گذاشته شد تا رشته در دیالوگ تکرار نشود.

فایل‌ها: `src/shared/form/{changeReasonMinLength,systemAuditReason,resolveChangeReason,ChangeReasonField,index}.ts(x)`، `src/shared/audit/index.ts`، هفت `modules/*/formText.ts`، `src/modules/master-data/{draftBomStatusCode.ts,components/boms/BomLineFormDialog.tsx}`، `src/modules/production/components/batches/StartProductionBatchDialog.tsx`.

### بخش R-4 — دلیل تغییر در تنظیمات اجباری بماند (ادامهٔ ۲-۵ / #64)

منبع: بازبینی ۲-۵

**وضعیت:** اصلاح شد.

بعد از مرحله‌های ۴ و ۵، `YieldSettingsPage` و `DispenseSettingsPage` فیلد دلیل نداشتند و `SYSTEM_AUDIT_REASON` بی‌صدا می‌فرستادند. `required` روی `ChangeReasonField` هم به `FormField` نمی‌رسید (ستاره دیده نمی‌شد).

- تنظیمات: فیلد دلیل با `required` برگشت. ذخیره تا `CHANGE_REASON_MIN_LENGTH` نویسه غیرفعال است و متن `error:workflow.changeReasonMinLength` راهنماست. بدنه همان دلیل تایپ‌شده را می‌فرستد.
- `PlanningParameterDialog` (تنها صفحهٔ تنظیماتی که از قبل `ChangeReasonField` داشت): در ویرایش `required` و همان قفل ذخیره؛ ایجاد همچنان `systemAuditReason` بی‌صدا است.
- `ChangeReasonField`: `required` به برچسب می‌رود. خطای محلی فقط بعد از لمس، submit فرم، یا prop `submitted` (الگوی ۲-۱۰). ستاره از اول مجاز است.

فایل‌ها: `src/shared/form/ChangeReasonField.tsx`، `src/modules/production/pages/YieldSettingsPage.tsx`، `src/modules/inventory/pages/DispenseSettingsPage.tsx`، `src/modules/planning/components/parameters/PlanningParameterDialog.tsx`.

### بخش R-6 — متن فارسی هاردکد به i18n (requiredFieldMessage و useCodeLabel)

منبع: بازبینی ۲-۱۰ و ۳-۱

**وضعیت:** اصلاح شد.

- `requiredFieldMessage` از `t` با کلیدهای `shared.form.requiredEnter` / `shared.form.requiredSelect` (interpolation `{{label}}`) در `src/shared/form/i18n-keys.ts` می‌خواند. `formFieldMessage` / `labelledFieldError` همان `t` را می‌فرستند.
- کلیدهای `error:validation.*` دیگر در `requiredFieldMessage` تعریف نمی‌شوند. ثابت مشترک `REQUIRED` / `INVALID_FORMAT` در `src/shared/form/validationMessageKeys.ts`؛ پنج `formText` (`master-data`، `inventory`، `purchasing`، `receiving`، `quality-control`) re-export می‌کنند.
- `useCodeLabel` fallback گذار از `labels.transitionTo` = «انتقال به {{status}}» در `labelMessages.fa.ts`.

فایل‌های منطق `src/shared` دیگر آن سه عبارت را ندارند. متن فقط در فایل‌های ترجمه مانده است (`i18n-keys.ts`، `labelMessages.fa.ts`).

### بخش R-7 — منبع واحد برچسب «نوع موجودیت» (ادامهٔ ۲-۸)

منبع: بازبینی ۲-۸

**وضعیت:** اصلاح شد.

- `AuditTrailPage` فیلتر را با `label('entityType', code)` می‌سازد. جدول جداگانه‌ای روی این صفحه بعد از مرحله‌های ۴ و ۵ نیست؛ ستون نوع موجودیت در `StatusSetsPage` از قبل همین `label` را داشت.
- `auditEntityTypes.ts` فقط کدهاست (بدون `labelKey`). همهٔ کدها از قبل `entityType.<code>` در `labelMessages.fa.ts` داشتند؛ کلید تازه لازم نبود.
- کلیدهای `workflow.audit.entity.*` از `messages.fa.ts` حذف شدند. در `i18n-keys` از قبل نبودند. `workflow.audit.entityId` ماند.
- `entityTypeSelectOptions`: فهرست از روی نقشهٔ ترجمه ساخته نمی‌شود. آرایهٔ ثابت از seed مجموعهٔ وضعیت (`db/base-data/0002` و اسکریپت‌های بعدی ماژول؛ همان ۱۷ نوع) و برچسب از `label('entityType')`.

فایل‌ها: `src/modules/workflow/{auditEntityTypes,entityTypeSelectOptions}.ts`، `src/modules/workflow/pages/AuditTrailPage.tsx`، `src/app/messages.fa.ts`.

### بخش R-8 — واژه‌های لاتین باقی‌مانده (ادامهٔ ۳-۶)

منبع: بازبینی ۳-۱ و ۳-۶

**وضعیت:** اصلاح شد.

فقط مقدار کلیدها عوض شد (کلیدها دست‌نخورده). `ref.series.patternHint` دست نخورده.

- `labelMessages.fa.ts`: CAPA، OOS، QC/QA، BOM، IPQC، MPS، MRP، Excel، FEFO، IPC و بقیهٔ فهرست بخش با واژه‌نامهٔ ۳-۶ فارسی شدند.
- دو `entityType` هم‌معنی متمایز شد: `QualityControl.OosRecord` → «پروندهٔ خارج از مشخصات»؛ `Ipqc.IpqcDecision` → «پروندهٔ تصمیم کنترل حین تولید».
- ماژول‌ها: ER، Tare/Gross/Net، outcome، Overage، Lookup، Spec، Pegging، IPC، QCQA، MINOR، PO در `i18n-keys` مربوط.

فایل‌ها: `src/shared/labels/labelMessages.fa.ts`، `src/modules/{finished-goods,inventory,ipqc,master-data,mrp,production,quality-assurance,quality-control,receiving}/i18n-keys.ts`.

### بخش R-9 — نوع مرجع با برچسب فارسی (ادامهٔ ۳-۳)

منبع: بازبینی ۳-۳

**وضعیت:** اصلاح شد.

بخش ۵-۳ برچسب را از `entityType` می‌گرفت، نه `refKind`؛ تراکنش لات هنوز `refType/id` خام می‌نوشت.

- شش فایل نمایش: `label('refKind', refType)` سپس شماره/شناسه با `formatInteger` (کمکی `formatRefKind`).
- کلیدهای `refKind.*` برای کدهای RefType/EntityType بک‌اند که نبودند اضافه شد (توزین، ظرف، موجودی اول دوره، نمونه، ردیف رسید/حواله، و بقیهٔ ثابت‌های Contracts/Core). سه کلید قبلی (بچ، لات مواد، لات محصول) ماند.

فایل‌ها: `src/shared/labels/{formatRefKind.ts,index.ts,labelMessages.fa.ts}`، `src/modules/quality-assurance/{components/deviations/deviationGridColumns.tsx,pages/DeviationDetailPage.tsx,components/deviations/PendingIpqcPanel.tsx}`، `src/modules/quality-control/components/oos/OosRef.tsx`، `src/modules/ipqc/components/decisions/decisionGridColumns.tsx`، `src/modules/inventory/components/lots/lotTransactionGridColumns.tsx`.

### بخش R-10 — نوع اتلاف با برچسب فارسی در داشبورد

منبع: بازبینی ۱-۷ و ۳-۴

**وضعیت:** اصلاح شد.

`WasteReportPanel` کد خام `wasteTypeCode` را نشان می‌داد. همان `useLookupLabels('wasteTypes')` که فرم ثبت اتلاف (`LookupSelect`) و گریدهای lookup از آن برچسب می‌گیرند؛ اگر آیتم در فهرست نباشد همان کد می‌ماند.

فایل‌ها: `src/modules/dashboard/components/WasteReportPanel.tsx`.

### بخش R-11 — پاک کردن کلیدهای بی‌استفاده و متن «جای‌نگهدار»

منبع: بازبینی ۲-۱ و ۳-۱

**وضعیت:** اصلاح شد.

- `lookup.PLACEHOLDER` در `labelMessages.fa.ts`: «مقدار اولیهٔ سیستمی» (کلید ماند).
- `production.transition.RWK_TO_WIP` و `WIP_TO_PACK` از `production/i18n-keys.ts` حذف شدند؛ هیچ خواننده‌ای نبود (برچسب گذار از `label('transition', …)` است).
- در planning کلید `planning.status.*` نبود. `planning.transition.PLANNED_TO_FIRM` و `FIRM_TO_PLANNED` هم خوانده نمی‌شدند (حتی ساخت پویای کلید)؛ حذف شدند. `planning.status` و `planning.statusHistory` برچسب ستون/صفحه هستند و ماندند.

فایل‌ها: `src/shared/labels/labelMessages.fa.ts`، `src/modules/production/i18n-keys.ts`، `src/modules/planning/i18n-keys.ts`.

### بخش R-12 — اسکریپت تازه برای نام فارسی بقیهٔ مجموعه‌های وضعیت (ادامهٔ ۳-۵)

منبع: بازبینی ۳-۵

**وضعیت:** اسکریپت `db/workflow/0005_persian_status_set_names_rest.sql` در Backend ساخته شد.

`statusSet.bom` / `ipqc` / `mps` / `mrp` / `oos` در `labelMessages.fa.ts` همان نام‌های بخش هستند (بخش R-8). فرانت عوض نشد.

### بخش R-14 — فهرست کارهای Orval برای فرزاد (بدون ویرایش کد)

منبع: بازبینی ۴-۵ و تغییرهای MPS

**وضعیت:** فقط فهرست؛ هیچ فایل تولیدی عوض نشد.

#### کارهای فرزاد

1. بعد از `dotnet build` بک‌اند، `api/openapi.snapshot.json` و Orval باید دوباره ساخته شوند. `ProductionBatchSummaryView` و `PlannedBatchForProduction` فیلدهای `productCode` و `productName` گرفته‌اند و فرانت (`batchGridColumns`) از آن‌ها استفاده می‌کند. در snapshot و `src/shared/api/generated/model/productionBatchSummaryView.ts` این دو فیلد هنوز نیستند. `PlannedBatchForProduction` نوع یکپارچه‌سازی بک‌اند است و در OpenAPI نمی‌آید؛ فیلدهای لیست بچ در قرارداد همان `ProductionBatchSummaryView` است.

2. فهرست گفته‌شده (`src/shared/api/generated/model/mpsForecastSourceView.ts`، `mpsVersionDetailView.ts`، `model/index.ts`، `api/openapi.snapshot.json`) در کد فعلی دستی ویرایش نشده‌اند: `mpsForecastSourceView.ts` وجود ندارد؛ بقیه `forecastSource` / `latestForecastRunId` / schema `MpsForecastSourceView` ندارند. پوشش موقت در `src/modules/planning/api/types.ts` است. بعد از Orval خروجی را با همان پوشش و `MpsVersionDetailView` / `MpsForecastSourceView` بک‌اند مقایسه کن.

3. فایل تولیدی دیگری در `src/shared/api/generated` دستی ویرایش نشده. پوشش‌های مشابه (خارج از generated) که Orval باید جذب کند: `src/modules/production/api/types.ts` (`productCode`/`productName`، `itemCode`/`itemName` بسته‌بندی، `stepNo`/`stepName` خوانش و اتلاف)، `src/modules/finished-goods/api/types.ts` (`FgLotView` / `FgAllocationProposalView`)، `src/modules/mrp/api/types.ts` (`itemCode`/`itemName`، `mpsNumber`)، `src/modules/quality-assurance/api/types.ts` و `quality-control/api/types.ts` (`refNumber`)، `src/modules/master-data/api/types.ts` (`baseUnitName`).

### بخش R-15 — بهداشت فایل‌ها: BOM، LF و خط آخر

منبع: بازبینی کلی

**وضعیت:** اصلاح شد.

`git status` فقط خوانده شد. فایل‌های FIX-UI و همین بازبینی (بدون `src/shared/api/generated`) از نظر UTF-8 بدون BOM، LF و خط آخر خالی بررسی شدند. شش فایل پایان خط CRLF داشتند و به LF تبدیل شدند:

- `src/modules/master-data/draftBomStatusCode.ts`
- `src/modules/production/startableBatchStatusCode.ts`
- `src/shared/form/changeReasonMinLength.ts`
- `src/shared/form/resolveChangeReason.ts`
- `src/shared/form/validationMessageKeys.ts`
- `src/shared/labels/formatRefKind.ts`

بقیه از قبل درست بودند.

### بخش R-16 — بعد از ادغام با main: اعمال همین اصلاحات روی فایل‌های مخصوص main

منبع: بازبینی ۲-۳ و ۱-۳

**وضعیت:** اصلاح شد.

ادغام با main (Mvp 6، `c01eb8e`) انجام شده بود. کد فعلی بعد از مرحله‌های ۴ و ۵ خوانده شد و اصلاحات روی همان اعمال شد.

**Provenance (۲-۳):** `ProvenanceHint` / `ProvenanceToggle` / `ProvenanceProvider` و فیلد نمایشی provenance از `src/shared/detail/DetailProperties.tsx`، `ForecastWorkbenchPage.tsx`، `DemandSignalsPage.tsx` و بقیهٔ صفحه‌هایی که جستجوی پذیرش ۲-۳ از فایل‌های main می‌گرفت برداشته شد (`ForecastsPage`، `SalesHistoryPage`، `YieldSettingsPage`، `DispenseSettingsPage`، `BomDetailPage`، DetailsSheetهای اطلاعات پایه، `field`/`entityType` روی `DetailProperty`). فقط `AuditTrailPage` ماند؛ توضیح `workflow/permissions.ts` دست نخورده است.

**form/index.ts:** از قبل درست بود. conflict نمانده؛ `SYSTEM_AUDIT_REASON` یک‌بار export می‌شود (طبق R-3).

**جستجوهای پذیرش روی کل `src`:**

- **۱-۱** — از قبل درست بود: `value: formatInteger(` / `onChange(formatInteger(` در `src/shared/pickers` نتیجه‌ای ندارد؛ مقدار گزینه `toIdValue` است.
- **۱-۲** — از قبل درست بود برای مقدار فرم/گزینه (`value: formatInteger(` در `src` نیست). باقی‌ماندهٔ `formatInteger(…Id)` فقط متن نمایشی جدول/جزئیات است.
- **۱-۸** — از قبل درست بود: `isPending={….isPending}` در `src` نیست؛ pickerها `queryIsLoading` / `isLoading` دارند.
- **۲-۱** — چک‌باکس، schema و مقدار فرم `isPlaceholder` که با ادغام main برگشته بود حذف شد. بدنهٔ درخواست همان `isPlaceholder: false` ثابت را می‌فرستد. PlaceholderBadge و کلید «جای‌نگهدار» در `src/modules` نیستند.
- **۲-۳** — همان provenance؛ جستجو فقط `AuditTrailPage` و توضیح `permissions` را نشان می‌دهد.
- **۳-۲** — از قبل درست بود: `labelFor` با `label('transition', tr.code)` (یا `labelForSetTransition`). تنها `\(tr\) => tr\.code` در `StatusSetDetailsSheet` برای `find` است، نه برچسب دکمه.
- **۳-۶** — از قبل درست بود: جستجو فقط کلید کد (`identity.permGroup.*.Batch/Lot/Hold/Yield` و مشابه) را می‌گیرد؛ مقدارها فارسی‌اند.

فایل‌های ۲-۱: فرم/اسکیمای کالا، محصول، اندازهٔ بچ، مشتری، تأمین‌کننده، منبع تأییدشده، فرمول و ردیف فرمول، آزمون مشخصات، مرحله و پارامتر فرایند، اثر پیامد.

**۲-۲ (منبع داده)** در فهرست جستجوی این بخش نبود و دست نخورده ماند.

## بخش ص-۱ — حذف دوبارهٔ «منبع داده» از فرم‌ها (بازگشت ۲-۲ بعد از merge)

یافته‌ها: #22، #67 (بازگشت فیلد بعد از ادغام)

**وضعیت:** اصلاح شد.

بعد از مرحله‌های ۴ و ۵ و R-16، `LookupSelect` با `typeCode="dataSources"` و فیلد فرم `dataSourceCode` دوباره در هفت فرم بود. کاربر فیلد را نمی‌بیند؛ بدنه همان `DataSourceCode.Manual` (`MANUAL`) را می‌فرستد.

- `SpecFormDialog` و `OpeningBalanceForm`: از قبل درست بود.
- `DataSourceBadge` و کلید `masterData.dataSource`: از قبل درست بود (نبود؛ ساخته نشد).
- فرم‌ها: Lookup و `dataSourceCode` از schema / defaultValues برداشته شد؛ onSubmit `DataSourceCode.Manual` می‌فرستد.
- `SalesHistoryCellDialog`: state و `emptyToNull`/null برای `dataSourceCode` حذف شد؛ بدنه `DataSourceCode.Manual`.
- کلید بلااستفادهٔ `planning.dataSource` (بعد از برداشتن فیلد) مطابق ۲-۲ حذف شد.

فایل‌ها: فرم/schema تأمین‌کننده، مشتری، کالا، محصول، منبع تأییدشده، فرمول ساخت؛ `SalesHistoryCellDialog.tsx`؛ `planning/i18n-keys.ts`.

## بخش ص-۲ — اندازهٔ دیالوگ‌های چندردیفی (بازگشت ۴-۶ بعد از merge)

یافته‌ها: #91

**وضعیت:** اصلاح شد.

بعد از ادغام، `className="max-w-4xl"` روی `DialogContent` سه دیالوگ چندردیفی نبود. همان کلاس ۴-۶ برگردانده شد (معادل `size='lg'`). prop `size` / `footer` اضافه نشد؛ پلتفرم هنوز 0.2.7 است.

- `RoleFormDialog`: از قبل درست بود.
- `RequisitionFormDialog`، `PurchaseOrderFormDialog`، `GoodsReceiptFormDialog`: `className="max-w-4xl"` برگشت.

## بخش ص-۳ — بخش ۴-۹ انجام نشده

**وضعیت:** اصلاح شد. متن کامل در بخش ۴-۹.

- دکمهٔ ردیف لیست: `PlannedBatchActions` مقدار `size="default"` می‌فرستد.
- فاصلهٔ برچسب فیلتر `PlannedBatchesPage`: از قبل درست بود (`FilterBar`).

## بخش ص-۴ — ترتیب مراحل خط بچ داشبورد از مجموعهٔ وضعیت

یافته‌ها: ادامهٔ ۴-۱۱

**وضعیت:** اصلاح شد.

آرایهٔ ثابت `BATCH_PIPELINE_ORDER` (کدهای `PLANNED`، `FIRM` و بقیه) با قاعدهٔ «وضعیت‌ها قابل پیکربندی‌اند» در تضاد بود.

- ترتیب از `sortOrder` وضعیت‌های فعال مجموعهٔ وضعیت بچ (`PRODUCTION_BATCH_ENTITY`) خوانده می‌شود.
- هوک‌ها: `useStatusSets` / `useStatusSet` از خروجی `index` ماژول workflow (همان GET مجموعهٔ وضعیت که فیلتر وضعیت و جزئیات مجموعه استفاده می‌کنند). برچسب همان `useCodeLabel('status')` مثل `StatusChip`.
- اگر مجموعه نیامده باشد، ترتیب همان ترتیب `bars` پاسخ سرور است؛ کد وضعیت در فرانت نوشته نشد.
- کدهای غایب از مجموعه، بعد از مراحل پیکربندی‌شده می‌آیند.

فایل‌ها: `src/modules/dashboard/components/BatchPipelineStages.tsx`، `src/modules/workflow/index.ts` (`useStatusSet` / `useStatusSets`).

## بخش ص-۵ — مرز ماژول در WasteReportPanel

یافته‌ها: ادامهٔ ۵-۵ / ۱-۷

**وضعیت:** اصلاح شد.

`WasteReportPanel` از `'../../production/api/readingWasteHooks'` import می‌کرد و مرز ماژول را می‌شکست.

- `useWasteReport` از `index` عمومی production export شد (فقط همین هوک، نه کل `api`).
- داشبورد از `'../../production'` می‌گیرد. production به dashboard وابسته نیست؛ چرخه نیست.
- بخش ۵-۵ این export را برای بارگذاری اول برداشته بود؛ مرز ماژول بر آن اولویت دارد.

فایل‌ها: `src/modules/production/index.ts`، `src/modules/dashboard/components/WasteReportPanel.tsx`.

## بخش ص-۶ — شمارهٔ سند لاتین بماند (قاعدهٔ ۵-۲)

منبع: بازبینی ۵-۲ / R-9

**وضعیت:** اصلاح شد.

`refNumber` کد سند است (شمارهٔ بچ، لات، `L-1405-001`) و طبق ۵-۲ باید لاتین بماند. `toPersianDigits` و `formatInteger(parsed)` روی آن برداشته شد؛ خود `number` گذاشته می‌شود. فقط حالت بدون `refNumber` (`refId` عددی) با `formatInteger` می‌ماند.

پذیرش: `formatRefKind('لات', 5, 'L-1405-001')` → `'لات L-1405-001'`.

فایل: `src/shared/labels/formatRefKind.ts`.

## بخش ص-۷ — شناسهٔ خام در نمایش (۵-۳)

منبع: بازبینی ۵-۳

**وضعیت:** اصلاح شد.

- `RecentLists`: `#` + `formatInteger(plannedBatchId)` برداشته شد. خالی: `dash.recent.noBatchNumber` = «بدون شمارهٔ بچ».
- `OosDetailsSheet`: ردیف `testResultId` حذف شد. `OosView` نام آزمون ندارد (نه generated، نه تقاطع محلی، نه قرارداد بک‌اند).
- `PurchaseOrderLinePicker`: برچسب با `entityLabel(itemName, itemCode)`؛ اگر در view نبود، نام از `getPickerItem` (هوک کالا در pickers). `itemId` دیگر در متن گزینه نیست. `lineNo` و مقدار همان `formatInteger` / `formatDecimal` نمایشی‌اند.
- `BatchReleasePage`: `batchNumber` تهی → `qa.release.noBatchNumber` = «بدون شمارهٔ بچ».
- `ReleaseChecklistPanel`: از قبل درست بود. `ReleasePreconditionView` فقط `blockingRefType` / `blockingRefId` دارد؛ سرور شماره نمی‌دهد. لینک با برچسب نوع موجودیت ماند؛ `formatRefKind` بدون شماره همان id را نشان می‌داد.

فایل‌ها: `RecentLists.tsx`، `dashboard/i18n-keys.ts`، `OosDetailsSheet.tsx`، `PurchaseOrderPicker.tsx`، `pickers/api/purchasing.ts`، `BatchReleasePage.tsx`، `quality-assurance/i18n-keys.ts`.

## بخش ص-۸ — متن لاتین باقی‌مانده در UI (R-8)

منبع: بازبینی R-8 / ۳-۶

**وضعیت:** اصلاح شد.

فقط مقدار کلیدها عوض شد (نام کلید دست‌نخورده).

- `planningModule.titleFa`: «برنامه‌ریزی فروش و تولید اصلی».
- `finishedGoods.lots.mfgMissing`: «(Q-18)» حذف شد.
- `receiving.grn.inspectionCoa`: «بررسی گواهی آنالیز».
- `status.OOS` در `messages.fa.ts`: «(OOS)» حذف شد. همان کلید در `labelMessages.fa.ts`: از قبل درست بود.
- `production.readings.ipqcSuggested`: «P56» از متن برداشته شد. `IPQC_CONTROL_POINTS` دست نخورد.

فایل‌ها: `planning/index.ts`، `finished-goods/i18n-keys.ts`، `receiving/i18n-keys.ts`، `app/messages.fa.ts`، `production/i18n-keys.ts`.

## بخش ص-۹ — یک منبع برای resolveChangeReason (R-3)

منبع: بازبینی R-3

**وضعیت:** اصلاح شد.

re-export `resolveChangeReason` از `shared/audit/index.ts` حذف شد. `AuditReasonField` ماند.

- `BomLineFormDialog` و `StartProductionBatchDialog`: از قبل درست بود (import از `shared/form`).
- هیچ import دیگری از `shared/audit` برای `resolveChangeReason` نبود.
- `TransitionActionDialogs` تابع محلی با امضای دیگر دارد (دلیل فیلد یا امضا)؛ export مشترک نیست و عوض نشد.

پذیرش: `resolveChangeReason` فقط از `shared/form` export می‌شود.

## بخش ص-۱۰ — اصلاح STEP و بهداشت فایل

**وضعیت:** اصلاح شد.

- R-12: به‌جای «از قبل درست بود» ثبت شد که اسکریپت `db/workflow/0005_persian_status_set_names_rest.sql` در Backend ساخته شد.
- ص-۳ برای ۴-۹: از قبل درست بود (بخش ۴-۹ و بخش ص-۳ هر دو در STEP بودند).
- `index.html` و همین فایل: خط خالی اضافهٔ انتها حذف شد (فقط یک newline).

## بخش ص۲-۱ — اسکریپت‌های SQL جدید باید UTF-8 با BOM باشند

منبع: DbMigrator D-70

**وضعیت:** اصلاح شد (Backend).

شش اسکریپت تازهٔ FIX-UI بدون BOM ذخیره شده بودند و DbMigrator با «not saved as UTF-8 with BOM (D-70)» می‌ایستاد. قانون «بدون BOM» فقط برای فایل‌های کد است؛ SQL باید با BOM باشد.

فقط بایت‌های `EF BB BF` به ابتدای همین شش فایل اضافه شد؛ محتوا، LF و خط آخر دست نخورد. اسکریپت دیگری عوض نشد. اعمال روی دیتابیس نشده بود.

فایل‌ها (Backend `tools/ShahyarPharma.DbMigrator/db`): `base-data/0004_persian_plan_params_labels.sql`، `master-data/0010_normalize_numeric_item_codes.sql`، `master-data/0011_persian_digits_test_item_name.sql`، `planning/0008_index_planned_batches_status_product.sql`، `workflow/0004_persian_status_set_names.sql`، `workflow/0005_persian_status_set_names_rest.sql`.

ثبت کامل در STEP بک‌اند.

## بخش ص۲-۲ — خواندن مجموعهٔ وضعیت در خط بچ داشبورد فقط با مجوز

**وضعیت:** اصلاح شد.

`BatchPipelineStages` همیشه `useStatusSets` / `useStatusSet` را می‌زد و کاربر بدون `Workflow.StatusSet.View` پاسخ ۴۰۳ می‌گرفت.

- هوک‌ها پارامتر اختیاری `enabled` (پیش‌فرض `true`) گرفتند؛ `StatusSetsPage` و `StatusSetDetailsSheet` عوض نشدند.
- خط بچ: `usePermissions().has(WORKFLOW_PERMISSIONS.statusSetView)` از index ماژول workflow؛ بدون مجوز درخواست نمی‌رود و ترتیب همان `bars` سرور است.
- `BatchPipeline`: از قبل درست بود (نمایش کارت با `PRODUCTION_PERMISSIONS.batchView`).

فایل‌ها: `src/modules/workflow/api/hooks.ts`، `src/modules/dashboard/components/BatchPipelineStages.tsx`.

## بخش ص۲-۳ — عنوان لاتین ماژول MRP (جامانده از ص-۸)

منبع: بازبینی ص-۸ / R-8

**وضعیت:** اصلاح شد.

`mrpModule.titleFa`: «برنامه‌ریزی نیاز مواد». «(MRP)» از متن برداشته شد. کلید و بقیه دست نخورد. تست یا منو به رشتهٔ قدیمی وابسته نبود.

## FIX-LIVE-2 — اصلاحیه‌های آزمون زندهٔ مجدد + روان‌سازی

تاریخ (تهران): 2026-12-10 · ریپو: ShahyarPharma.Frontend

### ز-۱ — resolver مشترک برچسب (کالا / تأمین‌کننده / سفارش خرید)

**وضعیت:** اصلاح شد.

`src/shared/pickers/useEntityLabels.ts` با `itemLabel` / `supplierLabel` / `purchaseOrderLabel`؛ نبود برچسب «—» است نه شناسهٔ خام. فهرست‌ها idهای صفحه را یک‌جا می‌دهند. نمونه‌بردار: `identity-admin` هوک کاربر را از index عمومی export نمی‌کند؛ ستون `sampledById` «—» است.

### ز-۲ — ارز در جزئیات سفارش خرید

**وضعیت:** اصلاح شد.

`PurchaseOrderDetailsFields` همان الگوی `CurrencySelect`: `t('picker.currency.' + کد با حروف کوچک, { defaultValue: خود کد })`. برای IRR برچسب «ریال ایران (IRR)» است. lookup ارز در دیتابیس نیست.

### ز-۳ — شمارهٔ بچ خالی و محصول سربرگ بچ

**وضعیت:** اصلاح شد.

`batchNumberText`: اگر شماره خالی و `statusCode === PLANNED` متن `planning.batchNumber.afterFirm` («پس از قطعی‌شدن»)؛ وگرنه «—». داشبورد، فهرست بچ تولید، فهرست بچ برنامه‌ریزی‌شده، سربرگ پرونده. متن فارسی داخل font-mono/ltr نیست. سربرگ محصول با `itemLabel(productId)` چون `ProductionBatchView` نام محصول ندارد.

### ز-۴ — برچسب بسته‌بندی / دسته / کلاس انحراف

**وضعیت:** اصلاح شد.

فهرست محصولات همان `label('packaging')` / `label('productCategory')` جزئیات را با `valueGetter` می‌گذارد تا مقدار سلول کد انگلیسی (`BLISTER`/`OTC`) نباشد. فهرست و جزئیات انحراف: `label('lookup', classCode)` (`lookup.MINOR` جزئی، `lookup.MAJOR` عمده).

### ز-۵ — پیام حداقل طول دلیل پیش از ورود

**وضعیت:** اصلاح شد.

`<p>` تکراری کنار ذخیره در `DispenseSettingsPage`، `YieldSettingsPage` و `PlanningParameterDialog` حذف شد. دکمهٔ ذخیره تا آماده بودن دلیل غیرفعال می‌ماند؛ پیام حداقل ۵ نویسه فقط از `ChangeReasonField` پس از لمس فیلد یا `submitted={attemptedSubmit}` دیده می‌شود.

### ز-۶ — تاریخچهٔ وضعیت (فرانت)

**وضعیت:** اصلاح شد (درخواست خروج، فرمول ساخت). رسید: از قبل درست بود.

`ExitRequestStatusActions` داخل `Can(exitApprove)` بود؛ حالا `WorkflowPanel`/`StatusTimeline` بیرون است و دکمه‌های گذار داخل `Can`. رسید: `GoodsReceiptStatusActions` با `parts="buttons"` همان `WorkflowPanel` را با timeline رندر می‌کند (`canViewWorkflowHistory` = `Workflow.History.View` + `Receiving.Grn.View`). فرمول ساخت: `BomStatusActions` با `parts="buttons"` کل پنل را رد می‌کرد و تاریخچه نشان داده نمی‌شد؛ مثل بقیه `parts === 'dialogs'` فقط دیالوگ را برمی‌گرداند. سند دیگری تاریخچه را داخل Can گذار نگذاشته بود.

فیلتر CreatedAtUtc در بک‌اند (STEP بک‌اند).

### ز-۷ — خطای فیلد تصمیم QC

**وضعیت:** اصلاح شد.

`QcDecisionDialog`: `collectFieldErrors`/`fieldErrors()` زیر فیلد assay و retestDate. پیش از ارسال `normalizeDecimalInput`؛ رشتهٔ خالی `null` (`emptyToNull`). اگر assay پس از نرمال‌سازی نامعتبر باشد امضا باز نمی‌شود و خطای فیلد همان‌جا دیده می‌شود. خطای 400 مدل‌بایندینگ امضا را می‌بندد تا پیام زیر فیلد دیده شود نه فقط «برخی مقادیر نامعتبرند.» در دیالوگ امضا. assay تهی خطا نمی‌دهد.

### ز-۸ — ثبت نتیجه در میز کار QC

**وضعیت:** اصلاح شد.

اگر فهرست نمونه‌های لات دقیقاً یک نمونه دارد همان خودکار انتخاب می‌شود (بدون دادهٔ placeholder لات قبلی). بخش نتایج دیگر `null` برنمی‌گرداند: بدون انتخاب «برای ثبت نتیجهٔ آزمون، یک نمونه را از فهرست بالا انتخاب کنید.»؛ بدون نمونه «ابتدا نمونه ثبت کنید.» دکمهٔ ثبت نمونه از قبل در `LotSamplesSection` است.

### ز-۹ — توکن کد بچ اجباری

**وضعیت:** اصلاح شد.

`productFormSchema`: `trim` + `min(1)` اجباری، حداکثر ۲۰، الگوی `^[A-Z0-9-]+$` با پیام «فقط حروف بزرگ انگلیسی، رقم و خط تیره»؛ حروف کوچک به بزرگ تبدیل نمی‌شوند. `ProductPackagingFields`: `required` و راهنما «در شمارهٔ بچ استفاده می‌شود؛ بدون آن بچ قطعی نمی‌شود.» اعتبارسنجی بک‌اند دست نخورده (محصولات قدیمی بدون توکن خواندنی می‌مانند).

### ز-۱۰ — مسیر `/planning/mrp`

**وضعیت:** اصلاح شد.

مسیر `/planning/mrp` با مجوز `MRP_PERMISSIONS.runView` در `beforeLoad` با `throw redirect({ to: '/mrp/runs' })` به فهرست اجرای MRP می‌رود. متن «ERR» از صفحهٔ ناموجود/خطای پیش‌فرض TanStack برای مسیر ثبت‌نشده بود (`defaultNotFoundComponent` / `defaultErrorComponent`)، نه از صفحهٔ MRP.

### ز-۱۱ — select اندازه‌های مجاز بچ

**وضعیت:** پیدا نشد.

کلید `masterData.batchSizes` («اندازه‌های مجاز بچ») در هیچ `Select`/`SearchSelect`/`UnitIdSelect` با `t(...)` استفاده نشده؛ فقط در i18n مانده است. همان متن عنوان بخش `BatchSizesSection` با `masterData.batchSize.title` است (جدول اندازه‌ها، نه select). انفجار فرمول `masterData.explosion.batchSize` فیلد عددی است. `queryIsLoading` از قبل `isPending && isFetching` است (کوئری غیرفعال یا خطا loading نیست).

### ز-۱۲ — نام محصول در ردیف درخواست خروج

**وضعیت:** اصلاح شد.

اگر `productName` تهی است `itemLabel(productId)`.

### ز-۱۳ — تاریخ انقضای گزارش موجودی

**وضعیت:** اصلاح شد.

`expiryDate` و `retestDate` دیگر `field` خام ISO نیستند؛ `cellRenderer` با `formatJalaliDate` (ارقام فارسی) و تهی «—». `containerNo` و `fefoOrder` با `valueGetter` و `formatInteger`.

### ز-۱۵ — دکمهٔ ویرایش ردیف

**وضعیت:** اصلاح شد.

`GridEditButton` متن `app.edit` کنار آیکون؛ `gridEditColumn` با `minWidth` ۹۶ و بدون `maxWidth`.

### ز-۱۶ — ترتیب منوی نوع کالا

**وضعیت:** از قبل درست بود.

`cfg.LookupItems` برای `itemTypes` به `SortOrder` است (RAW، PKP، PKS، FILL، GEL، BULK، FG، UTIL). `LookupQueryRepository` هم `ORDER BY SortOrder, Code` دارد و `LookupSelect` مرتب‌سازی سمت کاربر ندارد. نام‌های «فیل/ژل/بالک» تصمیم محصول است.

### ز-۱۷ — عنوان/یادداشت درخواست خرید

**وضعیت:** بک‌اند پشتیبانی نمی‌کند.

`CreatePurchaseRequisitionRequest` فقط `Lines` دارد؛ عنوان یا یادداشت در بک‌اند نیست. فیلد به فرم اضافه نشد.

### ر-۱ — پیوند سفارش خرید به رسید

**وضعیت:** اصلاح شد.

پیوند «رسیدهای این سفارش» و «ثبت رسید» (نه DRAFT/RET/CLOSED + مجوز grnManage). `validateSearch` برای `purchaseOrderId` و `new`. فهرست رسید فیلتر و دیالوگ ساخت را از search می‌خواند.

### ر-۲ — پیوند رسید ↔ لات و لات ↔ QC

**وضعیت:** اصلاح شد.

شمارهٔ لات ردیف رسید اگر `lotId` دارد Link به لات است. متن پیوند QC: «میز کار کنترل کیفیت این لات». `grnLineId` در سربرگ لات بدون dir/font-mono ماند (شناسهٔ رسید در view نیست).

### ر-۳ — پیش‌پر رسید

**وضعیت:** اصلاح شد.

`receivedAt` امروز ISO محلی. `onLineChosen` مقدار باقی‌مانده (`qtySubtract`) و واحد را می‌دهد؛ اگر `qtyReceived` خالی باشد پر می‌شود.

### ر-۴ — پیش‌پر ردیف درخواست خرید

**وضعیت:** اصلاح شد.

پس از انتخاب کالا: `needByDate` = امروز + `leadTimeDays` (یا ۷). اگر دقیقاً یک منبع تأییدشده و مجوز `MasterData.Supplier.View`، تأمین‌کننده پر می‌شود (`usePickerApprovedSourcesLoader` در shared/pickers).

### ر-۵ — واحد در درخواست خروج

**وضعیت:** اصلاح شد.

اگر GET کالا خطا بدهد، زیر واحد: «واحد پایهٔ محصول خوانده نشد؛ واحد را انتخاب کنید.»

### ر-۶ — اقدام پس از ثبت رسید

**وضعیت:** اصلاح شد.

`PostedLotsAlert`: Link «رفتن به لات» و `LotLabelPrintButton` از index ماژول انبار. toast ساخته نشد.

### ر-۷ — پیوند خطای توکن و عمر قفسه

**وضعیت:** اصلاح شد.

`TransitionActions.errorAction`. خطای `planning.mps.batch_code_token_missing` پیوند به `/master-data/products?search=`. `validateSearch` برای search محصولات. FEFO: پیوند «تنظیم عمر قفسهٔ محصول» اگر `productCode` هست.

### ر-۸ — آزادسازی QC بدون نتیجه

**وضعیت:** اصلاح شد.

`useTestResults({ lotId, page: 1, pageSize: 1 })`؛ بدون نتیجه دکمهٔ آزادسازی غیرفعال با توضیح. رد فعال می‌ماند.

### ر-۹ — داشبورد لات و انحراف

**وضعیت:** اصلاح شد.

`LOT_BAR_CODES`: QUAR, SAMPLED, RETEST, HOLD, REL, REJ. عدد صف QC در پنل وضعیت لات. شمارش انحراف OPEN+INV+CAPA. recent بدون CLOSED. توقیف با کد HOLD.

### ر-۱۰ — میانبر داشبورد

**وضعیت:** اصلاح شد.

میانبر رسیدها و درخواست‌های خرید با مجوز مشاهده.

### ر-۱۱ — اعداد MPS

**وضعیت:** اصلاح شد.

سلول‌ها و ردیف ویرایش: `wholeQtyDisplay` و `formatInteger` برای تعداد بچ. مقدار ذخیره‌شده عوض نشد.

### ر-۱۲ — راهنمای ذخیرهٔ غیرفعال

**وضعیت:** اصلاح شد.

راهنمای MPS کنار ذخیره وقتی invalid. تنظیمات توزین/بازده/پارامتر بدون `<p>` تکراری (ز-۵).

### ر-۱۳ — نوع تراکنش و ناحیه در صفحهٔ لات

**وضعیت:** اصلاح شد.

`stockTx.*`: RECEIPT رسید، SAMPLE نمونه‌برداری، MOVE انتقال، OPENING افتتاحیه، ISSUE صدور، RETURN برگشت، FG_RECEIPT ورود محصول نهایی، FG_DISPATCH خروج محصول نهایی. ستون نوع تراکنش و مکان ظرف `colId`+`valueGetter` (نه `field`) تا AG Grid کد خام نگذارد. مکان ظرف با `label('zone', code)`؛ کلید ناشناخته همان کد.

نیازمند بک‌اند (انجام نشد): پیوند لات←رسید (`LotDetailView` فقط `grnLineId`)؛ نام‌ها داخل viewهای فهرست؛ نام نمونه‌بردار؛ پارامتر محصول در خطای توکن؛ عنوان/یادداشت PR؛ toast سراسری.

## FIX-LIVE-2-REVIEW — اصلاحیه‌های بازبینی اجرای FIX-LIVE-2

تاریخ (تهران): 2026-12-10 · ریپو: ShahyarPharma.Frontend

### ب-۱ — هوک مشترک «مجموعهٔ وضعیت بر اساس نوع موجودیت»

**وضعیت:** اصلاح شد.

الگوی `usePickerStatusSets` → `find(entityType)` → `usePickerStatusSet` در `src/shared/pickers/useEntityStatusSet.ts` جمع شد. هوک `entityType` می‌گیرد و `{ statuses, isPending, isError }` برمی‌گرداند (`statuses`: code، isInitial، isTerminal، systemMeaning، sortOrder، isActive). `isPending` همان `queryIsLoading` دو کوئری است تا کوئری غیرفعال «در حال بارگذاری» نماند (۱-۸).

- `PickerStatus` در `api/workflow.ts` فیلدهای قرارداد (`sortOrder`، `isInitial`، `isTerminal`، `systemMeaning`) را گرفت.
- `StatusFilter` و `StatusCodeMultiSelect` از هوک می‌خوانند. جستجوی `entityType` در لایهٔ picker فقط در همین هوک است.
- `StatusCodeSelect` با `statusSetCode` (نه نوع موجودیت) است و عوض نشد.
- `BatchPipelineStages` همان هوک‌های ماژول workflow با مجوز `statusSetView` است (ص۲-۲) و عوض نشد.

فایل‌ها: `src/shared/pickers/{useEntityStatusSet.ts,index.ts,api/workflow.ts,WorkflowPickers.tsx}`، `src/shared/list/StatusFilter.tsx`.

### ب-۲ — داشبورد: حذف فهرست کد وضعیت لات و انحراف (D-25)

**وضعیت:** اصلاح شد.

`LOT_BAR_CODES` و `OPEN_DEVIATION_CODES` حذف شدند. ستون‌ها و شمارش باز از هوک ب-۱ (`useEntityStatusSet`) با `LOT_ENTITY` / `DEVIATION_ENTITY` می‌آیند: وضعیت فعال و `isTerminal=false`، مرتب با `sortOrder`. تا آماده شدن مجموعه، شمارش لات/توقیف/انحراف باز `enabled` نیست.

- توقیف لات: seed مجموعهٔ `lot` برای `HOLD` مقدار `SystemMeaning=HOLD` دارد؛ با `WORKFLOW_SYSTEM_MEANINGS` پیدا می‌شود. فایل ثابت کد وضعیت ساخته نشد.
- API انحراف فقط `statusCode` تکی دارد (`QualityAssuranceSearchDeviationsParams`). فیلتر سمت‌کاربر `CLOSED` از فهرست اخیر برداشته شد؛ `pageSize` کامل با `StatusChip` نشان داده می‌شود (چیپ از قبل بود).
- نمودار لات علاوه بر شش کد قبلی، `EXP` (غیرپایانی) را هم نشان می‌دهد؛ `CONS` پایانی است و نمی‌آید. شمارش همان کدهای قبلی با همان endpoint برابر است.

فایل‌ها: `src/modules/dashboard/api/hooks.ts`، `src/modules/dashboard/components/FlowPanels.tsx`، `src/modules/workflow/index.ts` (`WORKFLOW_SYSTEM_MEANINGS`).

### ب-۳ — دکمهٔ «ثبت رسید» در جزئیات سفارش خرید (D-25)

**وضعیت:** اصلاح شد.

شرط `DRAFT` / `RET` / `CLOSED` با پرچم‌های مجموعهٔ وضعیت سفارش (`useEntityStatusSet` + `PURCHASE_ORDER_ENTITY`) عوض شد. دکمه فقط اگر وضعیت جاری `isInitial=false` و `isTerminal=false` باشد. تا بارگذاری مجموعه نشان داده نمی‌شود.

پذیرش seed (`po`): DRAFT آغازین، RET و CLOSED پایانی — دکمه نیست؛ APPR / SENT / TRANSIT / PART / RCVD نه آغازین نه پایانی — دکمه هست.

فایل: `src/modules/purchasing/components/orders/PurchaseOrderDetailsSheet.tsx`.

### ب-۴ — متن شمارهٔ بچ برنامه‌ریزی‌شده (D-25)

**وضعیت:** اصلاح شد.

`batchNumberText` دیگر `statusCode === 'PLANNED'` ندارد؛ پرچم `isInitial` می‌گیرد. فراخوان‌ها `isInitial` را از `useEntityStatusSet(PLANNED_BATCH_ENTITY)` می‌دهند — یک‌بار در هوک ستون‌ها / سربرگ / کارت داشبورد، نه به‌ازای هر سطر. `isInitialStatus` همان جستجوی کد در مجموعه است.

seed `batch`: `PLANNED` آغازین است؛ شمارهٔ خالی همان `planning.batchNumber.afterFirm` («پس از قطعی‌شدن»)؛ وگرنه «—».

فایل‌ها: `src/modules/planning/{batchNumberText.ts,index.ts,components/batches/plannedBatchGridColumns.tsx}`، `src/modules/production/components/{batches/batchGridColumns,file/BatchFileHeader}.tsx`، `src/modules/dashboard/components/RecentLists.tsx`.

### ب-۵ — وضعیت APPROVED در منابع تأیید‌شده (ASL)

**وضعیت:** اصلاح شد.

- کد وضعیت: `APPROVED_SOURCE_STATUS_CODE` در `src/shared/pickers/approvedSourceStatusCode.ts` (seed مجموعهٔ `asl` / `APPROVED`). هر دو هوک از همان ثابت می‌خوانند.
- درخواست: `fetchApprovedSources` در `api/approvedSources.ts`؛ `usePickerApprovedSources` و `usePickerApprovedSourcesLoader` همان تابع را صدا می‌زنند.

فایل‌ها: `src/shared/pickers/approvedSourceStatusCode.ts`، `src/shared/pickers/api/approvedSources.ts`.

### ب-۶ — پیش‌پر ردیف درخواست خرید: closure کهنه

**وضعیت:** اصلاح شد.

والد `RequisitionFormDialog` با RHF است. `onChange` ویرایشگر updater است و والد `update(form.getValues('lines'))` را `setValue` می‌کند تا آخرین مقدار فرم مبنا باشد.

پس از async (lead time / ASL) فقط `needByDate` و `suggestedSupplierId` همان ردیف پر می‌شوند، و فقط اگر هنوز خالی باشند و `itemId` ردیف هنوز همان کالای انتخاب‌شده باشد. پاسخ دیرِ کالای قبلی نادیده گرفته می‌شود؛ ویرایش هم‌زمان ردیف‌های دیگر از `...row` حفظ می‌شود.

فایل‌ها: `src/modules/purchasing/components/requisitions/{RequisitionLinesEditor,RequisitionFormDialog}.tsx`.

### ب-۷ — پیش‌پر مقدار رسید وقتی باقی‌مانده صفر یا منفی است

**وضعیت:** اصلاح شد.

اگر `qtyReceived` خالی است، فقط وقتی `remainingQty` اکیداً مثبت باشد پیش‌پر می‌شود. مقایسه با `qtyCompare` در `shared/qty` (مقیاس ثابت bigint، بدون `Number`/`parseFloat`). صفر، منفی (بیش‌دریافت) یا مقدار نامعتبر خالی می‌ماند.

فایل‌ها: `src/shared/qty/index.ts`، `src/modules/receiving/components/grns/GoodsReceiptLineFields.tsx`.

### ب-۸ — دکمهٔ آزادسازی QC وقتی خواندن نتایج خطا می‌دهد

**وضعیت:** اصلاح شد.

دکمهٔ آزادسازی فقط وقتی `results.isSuccess` و `total === 0` است غیرفعال است. در خطا دکمه فعال می‌ماند و زیر آن `qc.decision.resultsCheckFailed` («وجود نتیجهٔ آزمون بررسی نشد») دیده می‌شود. بدون نتیجه همان `qc.decision.needResults` است.

فایل‌ها: `src/modules/quality-control/components/decisions/QcDecisionPanel.tsx`، `src/modules/quality-control/i18n-keys.ts`.

### ب-۹ — برچسب تأمین‌کننده و سفارش خرید خارج از ۱۰۰ ردیف اول

**وضعیت:** اصلاح شد.

بعد از لیست picker، شناسه‌های غایب با GET جزئیات (`useQueries`) خوانده می‌شوند: تأمین‌کننده `usePickerSuppliersByIds`، سفارش `usePickerPurchaseOrdersByIds` (همان `fetchPurchaseOrder` که `usePickerPurchaseOrder` دارد). تا لیست نیاید درخواست جزئیات زده نمی‌شود. کلاینت `@api-client` تکراری ساخته نشد.

`purchaseOrderNumber` / `itemName` مقدار `null` می‌دهند اگر رکورد نباشد. `PurchaseOrderLinePicker` با `null` کار می‌کند نه با مقایسهٔ `'—'`.

فایل‌ها: `src/shared/pickers/{useEntityLabels.ts,PurchaseOrderPicker.tsx,api/partners.ts,api/purchasing.ts}`.

### ب-۱۰ — خطای بارگذاری اندازه‌های مجاز بچ (ادامهٔ ز-۱۱)

**وضعیت:** اصلاح شد.

اگر `useBatchSizes` خطا بدهد، به‌جای EmptyState «اندازه‌ای ثبت نشده» یک `Alert` destructive با `problemMessage(sizes.error)` نشان داده می‌شود (الگوی `LotSamplesSection`). خالی واقعی فقط وقتی است که خطا نباشد.

فایل: `src/modules/master-data/components/products/BatchSizesSection.tsx`.

## FIX-LIVE-2-REVIEW-2 — اصلاحیه‌های بازبینی اجرای FIX-LIVE-2-REVIEW

تاریخ (تهران): 2026-12-10 · ریپو: ShahyarPharma.Frontend

### ب۲-۱ — داشبورد و دکمهٔ «ثبت رسید» وقتی مجموعهٔ وضعیت خوانده نمی‌شود

**وضعیت:** اصلاح شد.

`useEntityStatusSet` پارامتر اختیاری `enabled` (پیش‌فرض true) گرفت و به `usePickerStatusSets` / `usePickerStatusSet` می‌دهد. بدون `Workflow.StatusSet.View` درخواست `/v1/workflow/status-sets` زده نمی‌شود.

- داشبورد (`useDashLotBars` / `useDashDeviationCount` / `useDashHoldLotCount`): مجموعه فقط با همان مجوز خوانده می‌شود. نبود مجوز یا خطای مجموعه به `error` / `isError` هوک می‌رود تا پنل‌ها `Alert` با `problemMessage` نشان دهند، نه نمودار خالی یا شمارش ۰. کد وضعیت سخت‌کد نشد.
- `FlowPanels`: از قبل `lotBars.error` و `q.isError` را با `problemMessage` نشان می‌داد — از قبل درست بود.
- `workflow/index.ts`: `WORKFLOW_PERMISSIONS` از قبل export بود — از قبل درست بود.
- `PurchaseOrderDetailsSheet`: درخواست مجموعه فقط با مجوز؛ اگر مجموعه خطا بدهد یا مجوز نباشد، به‌جای پنهان‌کردن بی‌صدای «ثبت رسید» متن `purchasing.order.createGrnStatusUnknown` زیر ردیف دکمه‌ها می‌آید.

فایل‌ها: `src/shared/pickers/{useEntityStatusSet.ts,api/workflow.ts}`، `src/modules/dashboard/api/hooks.ts`، `src/modules/purchasing/components/orders/PurchaseOrderDetailsSheet.tsx`، `src/modules/purchasing/i18n-keys.ts`.

### ب۲-۲ — پیش‌پر ردیف درخواست خرید با شناسهٔ ردیف به‌جای شمارهٔ ردیف

**وضعیت:** اصلاح شد.

`RequisitionLineForm` فیلد فرم‌فقط `clientKey` گرفت (`crypto.randomUUID()` در `emptyRequisitionLine` و `fromView`). `toInputs` همان payload قبلی را می‌سازد و `clientKey` را به سرور نمی‌فرستد. ردیف‌ها با `key={line.clientKey}` رندر می‌شوند؛ `onItemChosen` همان کلید را نگه می‌دارد و `fillLeadAndAsl` / patch / حذف با `clientKey` کار می‌کنند، نه index. شرط `itemId` و پر کردن فقط فیلد خالی ماند. `values` فرم با `useMemo([requisition])` ثابت است تا UUID هر رندر عوض نشود.

## FIX-LIVE-2-REVIEW-3 — اصلاحیه‌های بازبینی اجرای FIX-LIVE-2-REVIEW-2

تاریخ (تهران): 2026-12-10 · ریپو: ShahyarPharma.Frontend

### ب۳-۱ — پنل هشدار داشبورد: خطای مجموعهٔ وضعیت نباید هشدارهای دیگر را پنهان کند

**وضعیت:** اصلاح شد.

`AlertPanel` دیگر خطای hold/deviations را جایگزین کل فهرست نمی‌کند. هشدارهای موجود (سررسید گذشته، OOS، …) همیشه دیده می‌شوند؛ خطای مجموعهٔ وضعیت / نبود `StatusSet.View` یک خط کوچک `problemMessage` زیر فهرست است. اگر هشداری نباشد و خطا باشد، همان پیام به‌جای «هشداری نیست» می‌آید.

- `useDashHoldLotCount` / `useDashDeviationCount`: از قبل خطا را به خروجی می‌دادند — از قبل درست بود.
- `LotStatusPanel`: خطا همچنان به‌جای نمودار است — از قبل درست بود.

فایل: `src/modules/dashboard/components/FlowPanels.tsx`.

### ب۳-۲ — فرم درخواست خرید با باز شدن دوبارهٔ دیالوگ خالی نشود

**وضعیت:** اصلاح شد.

با هر بار باز شدن، `useDialogFormReset` فرم را `form.reset(toForm(requisition))` می‌کند تا ردیف خالی با `clientKey` تازه ساخته شود (الگوی `LocationFormDialog`). `useMemo([requisition])` برای `values` ماند تا در یک بار باز بودن کلیدها ثابت بمانند. انصراف و باز کردن «درخواست جدید» یک ردیف خالی است؛ ویرایش همان ردیف‌های سرور را می‌گذارد.

- `RequisitionsPage` / `RequisitionDetailsSheet`: از قبل دیالوگ را با `requisition={null}` / `data` صدا می‌زدند — از قبل درست بود.

## FIX-MRP-EXPLOSION

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### الف-۱ — کد خطای جدا برای هر شاخهٔ انفجار

**وضعیت:** بک‌اند (ریپوی ShahyarPharma.Backend).

### الف-۲ — پیام‌های فارسی در فرانت

**وضعیت:** اصلاح شد.

شش کلید `error:mrp.run.*` کنار `explosion_unavailable` در `src/modules/mrp/i18n-keys.ts` آمد؛ کدها با بک‌اند یکی‌اند (`product_not_in_catalog`، `batch_size_unresolved`، `formula_explosion_failed`، `formula_masked`، `leaf_base_unit_missing`، `item_planning_missing`). `errorText` پارامترهای problem را به `{{productCode}}` / `{{itemCode}}` / `{{explosionCode}}` می‌دهد. کلید قدیمی ماند.

## FIX-PROCESS-PARAMS

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### بخش ۱ — فیلد «واحد» در فرم پارامتر مرحله

**وضعیت:** اصلاح شد.

`ProcessParameterFormDialog` فیلد واحد را از `Input` متنی به `UnitIdSelect` عوض کرد. شناسه `prd-par-unit`، برچسب `production.parameters.unit`، state رشته‌ای `unitId` و ارسال `parseIntegerText(unitId)` همان ماند. `font-mono` و `dir="ltr"` برداشته شد. جدول پارامترها از قبل `nameById(unitId)` است.

### بخش ۲ — افزودن بُعد «زمان» و واحد «دقیقه»

**وضعیت:** اصلاح شد (Backend: `db/base-data/0005_seed_time_unit.sql`).

فرم `/reference/units` بُعد را از `LookupSelect` (`typeCode="unitDimensions"` → `cfg.UnitDimensions`) می‌خواند، نه فهرست ثابت داخل کد — از قبل درست بود.

### بخش ۳ — خطای ۴۱۲ هنگام ویرایش پارامتر

**وضعیت:** اصلاح شد.

ویرایش پارامتر `If-Match` را از `parameter.rowVersion` به `stepRowVersion` (ریشهٔ aggregate) عوض کرد. بک‌اند دست نخورده است. `ProcessParametersEditor` پارامتر انتخاب‌شده را با `id` از `step.parameters` تازه پیدا می‌کند. بی‌اعتبارسازی کش از قبل درست بود.

### بخش ۴ — «بحرانی» برای مرحله (نمایش، بدون ستون جدید)

**وضعیت:** اصلاح شد.

در جزئیات مرحله، اگر دست‌کم یک پارامتر فعال `isCritical` باشد نشان «مرحلهٔ بحرانی» و راهنمای کوتاه دیده می‌شود. ستون جدول مراحل و بک‌اند عوض نشد. `production.records.critical` («بحرانی») برای نشان مرحله کافی نبود؛ کلیدهای `production.definitions.criticalStep` و `criticalHint` اضافه شد.

### بخش ۵ — باقی‌مانده‌های پیام‌های نیاز مواد

**وضعیت:** اصلاح شد.

`error:mrp.run.product_not_in_catalog` دیگر به `{{productCode}}` وابسته نیست. در `formula_masked` «MRP» و در `item_planning_missing` «placeholder» فارسی شدند. خط خالی اضافهٔ انتهای `i18n-keys.ts` برداشته شد. بک‌اند عوض نشد.

## FIX-BOM-BASIS

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### الف — مبنای مقدار ردیف فرمول اجباری

**وضعیت:** اصلاح شد.

`qtyBasisCode` مثل `componentItemId` با `z.string().trim().min(1, REQUIRED)` اجباری شد (ساخت و ویرایش از همین object). LookupSelect مبنای مقدار (`id="md-bl-basis"`) ویژگی `required` گرفت. ستون دیتابیس NOT NULL نشد.

### ب — جلوگیری از ارسال به بررسی (و تأیید) فرمول ناقص

**وضعیت:** اصلاح شد.

کلید `error:masterdata.bom.line_not_explosion_ready` با `{{itemCode}}` در `src/modules/master-data/i18n-keys.ts`. کد لاتین انفجار به فرانت فرستاده نمی‌شود.

### ج — نمایش متن فارسی کد انفجار در پیام MRP

**وضعیت:** اصلاح شد.

`explosionReasonText` اگر خطا `mrp.run.formula_explosion_failed` باشد `explosionCode` را با `errorText` به فارسی برمی‌گرداند؛ اگر کلید نبود `mrp.runs.explosionReasonUnknown` («علت نامشخص»). پیام اصلی عوض نشد. فقط در `ExecuteMrpRunDialog` همین خطا نشان داده می‌شود.

### د — تأیید نسخهٔ جدید فرمول بدون نقض ایندکس یکتا

**وضعیت:** از قبل درست بود.

کلید `error:masterdata.bom.approved_exists` («برای این کالا نسخهٔ تأییدشدهٔ دیگری وجود دارد.») از قبل در `i18n-keys.ts` بود. فرانت عوض نشد.

## FIX-BOM-BASIS-2

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### ۱ — تبدیل CRLF به LF در explosionReasonText.ts

**وضعیت:** اصلاح شد.

پایان خط `src/modules/mrp/explosionReasonText.ts` از CRLF به LF تبدیل شد. بدون BOM؛ خط آخر خالی ماند. محتوا عوض نشد.

## FIX-QC-DESCRIPTIVE

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### الف-۱ — قبول/رد صریح برای ردیف آزمون توصیفی

**وضعیت:** اصلاح شد.

مدل‌های تولیدشده و `api/openapi.snapshot.json` برای `isPass` در Create/UpdateTestResultRequest دستی ویرایش شد (مطابق قرارداد بک‌اند). باید بعداً api:sync اجرا شود تا تفاوتی نماند.

فرم نتیجه برای ردیف توصیفی (بدون min/max) فیلد فارسی «قبول یا رد» می‌فرستد؛ برای عددی `isPass` را null می‌گذارد. کلیدهای `error:quality_control.test_result.manual_pass_required` و `manual_pass_not_allowed` فارسی‌اند.

### الف-۲ — قرارداد API و کلاینت

**وضعیت:** از قبل درست بود.

`api/openapi.snapshot.json` برای Create/UpdateTestResultRequest با `contracts/openapi.v1.json` یکی است (`isPass` از نوع nullable boolean، در `required` مثل `textResult`). مدل‌های `createTestResultRequest.ts` و `updateTestResultRequest.ts` فیلد `isPass` را پس از `textResult` دارند (در Update پیش از `changeReason`). `resultHooks.ts` بدنه را بدون تغییر عبور می‌دهد؛ `clients.ts` همان توابع تولیدشده را re-export می‌کند. باید بعداً api:sync اجرا شود تا تفاوتی نماند.

### الف-۳ — فرم ثبت/ویرایش نتیجه با حد مشخصات و قبول/رد توصیفی

**وضعیت:** اصلاح شد.

`TestResultFormDialog` حد مشخصات را فقط‌خواندنی نشان می‌دهد (`formatDecimal` و `useUnitName`). ردیف توصیفی با `isDescriptiveSpecLine` (هر دو حد عددی null) فیلد مقدار ندارد؛ SelectField «نتیجه» الزامی است و متن «مشاهدات (اختیاری)». عددی همان فیلد مقدار است و قبول/رد ندارد. Submit برای توصیفی `isPass` true/false و `value: null` می‌فرستد. گزینهٔ آزمون فقط `testCode` است — الگوی توضیح کوتاه در دیالوگ دیگری از همین ماژول نبود.

### الف-۴ — کد خطاهای جدید و نتیجه‌های قدیمی بدون قبول/رد

**وضعیت:** اصلاح شد.

کلیدهای `error:quality_control.test_result.manual_pass_required` و `manual_pass_not_allowed` فارسی شدند. `error:quality_control.decision.spec_tests_incomplete` به متن روشن «برای همهٔ آزمون‌های مشخصات باید نتیجهٔ قبول یا رد ثبت شده باشد.» به‌روز شد.

**از قبل درست بود:** `error:quality_control.test_result.value_required` («مقدار یا نتیجهٔ توصیفی الزامی است.»). نتیجه‌های قدیمی با `IsPass` تهی دست نخورده می‌مانند؛ کاربر ویرایش یا نتیجهٔ تازه ثبت می‌کند. اسکریپت SQL نوشته نشد.

### ج-۱ — برچسب امضای الکترونیکی: PIN → رمز امضا

**وضعیت:** اصلاح شد.

`messages.fa.ts`: `sign.pin` = «رمز امضا». در `@shahyar/lib` پنج کلید با واژهٔ PIN بود: `sign.pin`، `me.pin`، `me.pinExpires`، `error:signature.invalid_credentials`، `error:signature.pin_locked`. دو خطای آخر از قبل در همین فایل بدون PIN بودند. `me.pin` / `me.pinExpires` هم اینجا بازنویسی شد. در `@shahyar/gmp` پنجره فقط `t('sign.pin')` را نشان می‌دهد؛ PIN در کامنت کد است نه متن رابط. `sign.pinRequired` در پلتفرم نبود.

### ج-۲ — برچسب تصمیم‌های قبلی QC (آزادسازی / رد)

**وضعیت:** اصلاح شد.

`decisionKindLabelKey` مقدار `RELEASE`/`REJECT` را به `qc.decision.release` / `qc.decision.reject` می‌برد؛ ناشناخته «—». کد لاتین در فهرست دیده نمی‌شود.

نام تصمیم‌گیرنده نیاز به فیلد جدید بک‌اند دارد. `QcDecisionView` فقط `decidedById` دارد و بلوک `audit` ندارد؛ سطر تصمیم‌گیرنده دست نخورد.

### ج-۳ — ستون آزمایشگر در جدول نتایج: نام به‌جای شناسه

**وضعیت:** اصلاح شد.

`CreateTestResultCommandHandler` مقدار `AnalystId` را از کاربر جاری می‌گذارد؛ `UpdateTestResultCommandHandler` آن را عوض نمی‌کند. ستون آزمایشگر `audit.createdBy?.name` را نشان می‌دهد و در نبود نام «—». شناسهٔ عددی نمایش داده نمی‌شود.

## FIX-QC-DESCRIPTIVE-2

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### الف — تاریخ پایان تولید از سال/ماه جلالی در خوانندهٔ دسته

**وضعیت:** مربوط به بک‌اند است.

### ب — الزامی بودن مقدار برای آزمون عددی

**وضعیت:** اصلاح شد.

اسکیمای فرم برای ردیف عددی مقدار خالی را `REQUIRED` می‌داند؛ `DecimalField` وقتی خط عددی است `required` دارد. کلید `error:quality_control.test_result.numeric_value_required` افزوده شد. رفتار ردیف توصیفی عوض نشد.

### ج — پاکسازی CRLF، eqeqeq، و خط خالی انتهای STEP-UI-FIX.md

**وضعیت:** اصلاح شد.

`decisionKindLabelKey.ts` و `specLineKind.ts` با LF بازنویسی شدند. شرط `specLineKind` با `=== null` / `=== undefined`. خط خالی اضافه از انتهای این فایل برداشته شد.

## FIX-FEFO-ALLOC

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### الف-۱ — دلیل کمبود در هر ردیف پیشنهاد FEFO

**وضعیت:** اصلاح شد.

مدل تولیدشده `fefoProposalLineView.ts` فیلد nullable `shortageReasonCode` گرفت (بدون orval). بک‌اند همان کد را در `FefoProposalLineView` می‌گذارد.

### الف-۲ — پیشنهاد FEFO در فرم و پیام فارسی کمبود

**وضعیت:** اصلاح شد.

`useFefoProposal` همیشه `enabled: false` است و با `staleTime`/`gcTime` صفر فقط با refetch می‌آید. کلیک پیشنهاد فرم را با `mergeDrafts` پر می‌کند؛ دکمهٔ «اعمال پیشنهاد» حذف شد. کمبود مثبت با `qtyCompare` و پیام فارسی `fefoShortageMessageKey` دیده می‌شود. `Alert` پکیج `success`/`info` ندارد — پیام اعمال با `default` است. اسکریپت SQL ساخته نشد.

### ب — مقدار نمونهٔ QC نباید کل موجودی لات را مصرف کند

**وضعیت:** اصلاح شد.

کلید `error:inventory.sample.exhausts_lot` در `inventory/i18n-keys.ts`. بک‌اند همان کد را روی نمونهٔ برابر/بیشتر از موجودی لات برمی‌گرداند.

### ج-۱ — نام تصمیم‌گیرنده در تصمیم‌های قبلی QC

**وضعیت:** اصلاح شد.

مدل `qcDecisionView.ts` فیلد `audit` گرفت. پنل به‌جای شناسه، `row.audit.createdBy?.name` را نشان می‌دهد و بدون نام «—» است.

### ج-۲ — تاریخ انقضای شمسی در LotPicker

**وضعیت:** اصلاح شد.

برچسب گزینه با `formatJalaliDate` است. `PickerLot.expiryDate` رشتهٔ غیرnull است — شاخهٔ خط تیره لازم نبود. `LotPicker` در تخصیص، گزارش موجودی، ردگیری، خارج از مشخصات و انحراف فقط شناسه را ذخیره می‌کند؛ برچسب نمایشی را عوض کردن فرم را نمی‌شکند. `DeliveryNoteLineFields` از `FgLotPicker` است (بدون تاریخ انقضا در برچسب) — از قبل درست بود.

### ج-۳ — نتایج QC هنگام تعویض نمونه/لات دادهٔ قبلی را نشان ندهد

**وضعیت:** اصلاح شد.

`SampleResultsSection` در `isPlaceholderData` ردیف خالی و loading گرید است، نه EmptyState و نه نتایج نمونهٔ قبل. `QcDecisionPanel` آزادسازی را تا پایان placeholder غیرفعال می‌گذارد. هوک `useTestResults` عوض نشد.

### ج-۴ — فقط یادداشت

- ویرایش نتیجهٔ آزمون در QC: **وضعیت:** از قبل درست بود (ویرایش با کلیک ردیف)
- محل انبار در فرم رسید کالا: بهبود آینده؛ ظرف‌ها بدون محل ساخته می‌شوند و محل در فیلتر FEFO نیست، پس تخصیص را مسدود نمی‌کند.
- تخصیص دستی بدون ظرف وقتی لات ظرف دارد: بهبود آیندهٔ `AllocationLineFields` (انتخاب خودکار ظرف اگر لات فقط یک ظرف دارد).

## FIX-FEFO-ALLOC-2

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### الف — پیشنهاد قدیمی بعد از ذخیره یا تغییر وضعیت

**وضعیت:** اصلاح شد.

بعد از ذخیرهٔ تخصیص و بعد از تغییر وضعیت، `detail.refetch().then(() => { setAppliedProposal(null); })` تا فرم با `rowVersion` تازه از تخصیص ذخیره‌شده ساخته شود و پنل پیشنهاد کهنه برداشته شود. پیام `proposalApplied` فقط با `hasProposalRows` وقتی حداقل یک ردیف پیشنهادی هست؛ پنل کمبود همان `appliedProposal` را نشان می‌دهد. دکمهٔ پیشنهاد عوض نشد.

### ب — حذف BOM، CRLF و خط پایانی

**وضعیت:** مربوط به بک‌اند است.

### ج — پارامتر بلااستفادهٔ proposalCount

**وضعیت:** مربوط به بک‌اند است.

### د — نوع ورودی helper و طول خط‌های i18n

**وضعیت:** اصلاح شد.

نوع پارامتر `string | null | undefined` و شکستن `shortage.notReleased` / `shortage.generic`: از قبل درست بود. فایل `fefoShortageMessageKey.ts` هنوز CR داشت؛ به LF بدون BOM و با خط آخر خالی تبدیل شد. محتوا عوض نشد. `null` و `undefined` کلید generic می‌دهند.

### ت — مدل تولیدشده برای shortageReasonCode و audit

**وضعیت:** اصلاح شد.

فیلدهای `FefoProposalLineView.shortageReasonCode` و `QcDecisionView.audit` از مدل تولیدشده افتاده بودند و `tsc` روی `FefoProposalPanel` و `QcDecisionPanel` می‌ایستاد. همان شکل خروجی orval برگردانده شد. باید بعداً api:sync اجرا شود تا با snapshot یکی بماند.

## FIX-BULK-QC

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

### بخش ۱ — نتیجهٔ آزمون نمونهٔ بچ با LotId تهی

**وضعیت:** اصلاح شد (مدل). مصرف `testResult.lotId`: از قبل درست بود.

`testResultView.ts` فیلد `lotId` را مثل خروجی orval برای عدد nullable گرفت (`/** @nullable */` و `number | null`). orval اجرا نشد؛ باید بعداً api:sync اجرا شود تا با snapshot یکی بماند.

جستجوی `testResult.lotId` / `field: 'lotId'` روی `TestResultView` در فرانت مصرفی نداشت (`resultGridColumns`، `SampleResultsSection`، `TestResultFormDialog` از `lotId` نتیجه استفاده نمی‌کنند).

### بخش ۲ — ثبت نتیجهٔ آزمون برای نمونهٔ بالک (و نهایی)

**وضعیت:** اصلاح شد.

`SampleResultsSection` و نوع `SampleView` از index عمومی quality-control export شد. `BatchQcPanel` همان بخش را از index می‌گیرد (نه مسیر داخلی). نمونهٔ جاری = انتخاب کاربر در فهرست، وگرنه آخرین نمونه؛ با بیش از یک نمونه `SelectField` با `qc.samples.number`، با یکی فقط همان شماره. `SampleResultsSection` زیر ساخت نمونه و بالای `ReasonField` است (وقتی `samples.isPending` نیست). همان پنل برای `FINAL` هم هست.

`production.bulkQc.hint` مسیر سه مرحله‌ای فارسی شد. لینک `/quality-control/queue` از `BulkQcTab` برداشته شد؛ لینک IPC ماند.

`TestResultFormDialog`: هشدار فهرست خالی (`noSpec` = بارگذاری موفق و صفر آزمون) از قبل بود. متن `qc.results.noApprovedSpec` به «برای این محصول مشخصات تأییدشدهٔ دارای آزمون ثبت نشده است» به‌روز شد.

`invalidateQueries.ts`: کل `QC_KEY` را باطل می‌کند؛ کلید نتایج `sampleId` را در params دارد و تصمیم‌ها هم زیر همان کلیدند — از قبل درست بود.

### بخش ۳ — فهرست پارامتر در «خواندن پارامتر» خالی است

**وضعیت:** اصلاح شد.

`ReadingCreateForm` به‌جای `useProcessDefinitions` (فهرست با `parameters: []`) از `useProcessDefinition(record?.stepId ?? null)` می‌خواند. `useProcessDefinition` از قبل از `api/index` export بود. گزینه‌ها از `stepDetail.data?.parameters` و فقط `isActive`؛ برچسب «کد — نام». اگر مرحله انتخاب شده، بارگذاری موفق، و پارامتر فعال نباشد، `production.readings.noActiveParameter` زیر فیلد می‌آید. پراپ `productId` از فرم، `ReadingsTab` و فراخوان پروندهٔ بچ برداشته شد.

جستجوی بقیهٔ production: `ProcessRecordFormDialog` فقط نام/شمارهٔ مرحله از فهرست می‌گیرد — از قبل درست بود. `ProcessRecordsTab` فقط `total` فهرست را برای خالی‌بودن مراحل می‌بیند. `ProcessDefinitionsPage` / `ProcessParametersEditor` پارامتر را از GET جزئیات (`useProcessDefinition`) می‌خوانند — از قبل درست بود. بک‌اند و SQL دست نخورد.

### بخش ۴ — تأیید نفر دوم و audit.reason_required

**وضعیت:** مربوط به بک‌اند است. سیم‌کشی فرانت (`ProcessRecordsTab` / `signature.ts`) از قبل درست بود؛ کد Platform دست نخورد.

### بخش ۵ — نام اپراتور و تأییدکننده در جدول مراحل

**وضعیت:** اصلاح شد.

`processRecordView.ts` فیلدهای nullable `operatorName` و `checkedByName` گرفت (شکل orval). ستون‌ها و جزئیات نام را با `emptyCell` نشان می‌دهند؛ شناسهٔ عددی نمایش داده نمی‌شود. orval اجرا نشد؛ باید بعداً api:sync اجرا شود تا با snapshot یکی بماند.

### بخش ۶ — زمان شروع و پایان مرحله

**وضعیت:** مربوط به بک‌اند است. فرانت دست نخورد (همچنان null می‌فرستد؛ سرور لحظهٔ ثبت را می‌گذارد).

### بخش ۷ — فهرست «خط» در پنجرهٔ «شروع بچ» خالی است

**وضعیت:** از قبل درست بود. علت: نبود داده (کد نوع lookup اشتباه نیست).

`StartProductionBatchDialog` (و `ProcessStepFormDialog`) از `LookupSelect` با `typeCode="lines"` استفاده می‌کند. همین کد در بک‌اند (`ProductionLookupChecks.Lines`) و seed پلتفرم (`cfg.LookupTypes.Code = lines`، عنوان «خطوط و ظرفیت») است. `typeCode` عوض نشد.

`masterDataNav` فهرست lookup ندارد. مسیر واقعی در گروه «اطلاعات پایه و تنظیمات»: بخش «مرجع» → «فهرست‌های پایه» (`/settings/lookups`) → نوع «خطوط و ظرفیت» (`lines`) → کاربر باید حداقل یک خط فعال ثبت کند.

### بخش ۸ — شروع بچ به «در توزین» و صدور حواله بدون امضا

**وضعیت:** فقط بررسی؛ کد فرانت عوض نشد.

`StartProductionBatchDialog` فقط `useStartProductionBatch` را صدا می‌زند (بدون امضا). طبق طراحی بک‌اند این کار گذار **سیستمی** FIRM→DISP («در توزین») است؛ «شروع ساخت» DISP→WIP دستی و جداست.

صدور حوالهٔ مواد از `POST …/material-requests/{id}/transitions` است؛ دستور `ISignedCommand` دارد ولی گذار seed `DISPENSED_TO_ISSUED` معنای امضا ندارد پس UI امضا نمی‌خواهد. جزئیات در STEP بک‌اند.

## FIX-COLLECTED-BUGS

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

رفع خطای گارد D-125: خطوط تولید با useLookup پلتفرم، انتقال SESSION_ENDED_REASON، برچسب endShellSession.

بخش ۱۸: طبق تصمیم محصول، سفارش خرید بدون قیمت مجاز است؛ گارد قیمت حذف شد/اضافه نشده بود.

صدور حوالهٔ مواد: تصمیم محصول، بدون امضا.

### بخش ۱ — بازدهٔ ۱۰ برابر («۹۸۰٪») و نبود هشدار بالای ۱۰۰٪

**وضعیت:** انجام شد. علت: تب بازده کد هشدار لاتین را خام نشان می‌داد و واحد نداشت؛ بک‌اند واقعی را در واحد پایه ضرب می‌کرد (`YieldCalculator.cs`).

`YieldTab.tsx`: مقدار تئوریک/واقعی با نام واحد (`useUnitName`، نه شناسه)؛ هشدار کم از `isBelowWarningLimit` / `isBelowExpected`؛ هشدار بیش از ۱۰۰٪ از `isAboveTheoretical` با متن فارسی `production.yield.aboveTheoretical`؛ بقیهٔ `warnings` با `error:<code>`. مدل `yieldView.ts` فیلدهای `isAboveTheoretical` و `unitId` را مثل orval گرفت. orval اجرا نشد.

### بخش ۲ — کدهای خام انگلیسی روی صفحه

**وضعیت:** انجام شد.

برچسب تصمیم QC در `shared/labels` (kind `qcDecision`: RELEASE=آزادسازی، REJECT=رد؛ ثابت‌های `QcDecisionKinds` فقط همین دو کد را دارند). تب QC بچ و تاریخچهٔ لات QC از `useCodeLabel('qcDecision', …)` استفاده می‌کنند.

- `codeLabelKinds.ts` / `labelMessages.workflow.fa.ts`: kind و کلیدهای `qcDecision`.
- `BatchQcPanel.tsx`: «آخرین تصمیم: آزادسازی» به‌جای RELEASE.
- `QcDecisionPanel.tsx`: تاریخچه با همان kind.
- `DeliveryNotePage.tsx`: `nonFefoReasonCode` با `label('lookup', …)` (MANUAL → دستی).
- `HoldsTab.tsx`: دلیل با lookup؛ وضعیت قبلی با `StatusChip`.
- `WasteTab.tsx`: نوع اتلاف با lookup.
- `decisionGridColumns.tsx` (IPQC): نتیجه با lookup؛ نقطهٔ کنترل با `controlPointCaption` (فقط فارسی).
- `controlPointCaption.ts` / `ipqc/index.ts`: برچسب نقطه بدون کد لاتین؛ خروجی عمومی برای پنل انحراف.
- `PendingIpqcPanel.tsx`: نقطهٔ کنترل فارسی از خروجی عمومی ماژول ipqc.

جاروی نمایش در `src/modules`: بقیهٔ `statusCode` از قبل `StatusChip` داشتند؛ `typeCode` تراکنش انبار از قبل `stockTx` بود. کد خام تصمیم/دلیل/وضعیت در مسیر امروز نماند.

### بخش ۳ — پیش‌شرط «بچ در وضعیت تضمین کیفیت» بعد از آزادسازی قرمز «رد»

**وضعیت:** انجام شد.

بعد از آزادسازی، بک‌اند روی `BATCH_IN_QA` مقدار `Detail = ALREADY_RELEASED` و `Passed = true` می‌گذارد. فرانت کد خام را نشان نمی‌دهد.

- `ReleaseChecklistPanel.tsx`: اگر تصمیم آزادسازی ثبت شده یا `detail` همان توکن باشد، همهٔ ردیف‌ها سبز «آزادشده» (بدون «رد» و بدون مانع).
- `BatchReleasePage.tsx`: `released` از تاریخچهٔ تصمیم `RELEASE` یا همان `detail`.
- `i18n-keys.ts`: `qa.release.released` = آزادشده.

لات مصرفی و QC نهایی به وضعیت پایانی بچ وابسته نیستند و بعد از آزادسازی خودبه‌خود «رد» نمی‌شوند؛ پوشش فرانت کل فهرست را هم سبز می‌کند. قبل از آزادسازی همان قبول/رد قبلی است.

### بخش ۴ — تاریخچهٔ وضعیت خالی/بدون تازه‌سازی و نیاز به رفرش بعد از امضا

**وضعیت:** انجام شد.

`EntityType` فرانت با ثبت انتقال یکی است (`Purchasing.PurchaseRequisition` / `Purchasing.PurchaseOrder` / `Receiving.GoodsReceipt` / `Inventory.Lot` / `FinishedGoods.Lot` / `Planning.PlannedBatch`). انتقال‌ها در `wf.StatusHistory` ثبت می‌شوند. تاریخچهٔ خالی از فیلتر `OccurredAtUtc >= CreatedAtUtc` در بک‌اند و از کش React Query بدون invalidate کلید تاریخچه بود. `auditEntityTypes` برای audit است (`FinishedGoods.FgLot`) نه برای گردش وضعیت؛ تایم‌لاین از ثابت ماژول (`FG_LOT_ENTITY` و مشابه) استفاده می‌کند.

- `queryKeys.ts` / `invalidateQueries.ts` ماژول workflow: `WORKFLOW_HISTORY_KEY` و `invalidateWorkflowHistory` از index عمومی.
- `StatusTimeline.tsx`: اسپینر در `isPending` یا refetch خالی؛ «تاریخچه‌ای ثبت نشده است.» فقط `isSuccess && !isFetching` و فهرست خالی.
- `invalidateQueries.ts` در purchasing، receiving، production، finished-goods، quality-assurance، planning (جدید) و به‌روزرسانی inventory / quality-control: کلید ماژول + تاریخچه. هوک‌های mutation از همان تابع استفاده می‌کنند.
- آزادسازی QA علاوه بر کلید خودش، production / planning / finished-goods را هم invalidate می‌کند.
- شیت لات محصول نهایی `WorkflowPanel` + `StatusTimeline` با `FG_LOT_ENTITY` گرفت.

### بخش ۵ — موجودی لات محصول نهایی بعد از ارسال (۹۸ به‌جای ۴۸) و صفحهٔ `/finished-goods/lots/1`

**وضعیت:** انجام شد.

کسر موجودی در ثبت حواله از قبل بود (`FgStockWriter.AppendFgDispatchAsync` با مقدار منفی). جدول فقط `qty` (مقدار تولید) را نشان می‌داد. API حالا `qtyOnHand` را از همان SQL موجودی `FgLotStockReader` پر می‌کند.

- `fgLotGridColumns.tsx` / `FgLotDetailsSheet.tsx`: ستون و فیلد «موجودی باقی‌مانده» کنار «مقدار تولید».
- مسیر `/finished-goods/lots/$lotId` مثل لات مواد؛ `?id=` هم شیت را باز می‌کند. لینک حوالهٔ خروج و چک‌لیست آزادسازی (`FinishedGoods.Lot`) به همین مسیر می‌روند.

### بخش ۶ — «تطبیق اقلام چاپی» در بسته‌بندی، عنوان خالی

**وضعیت:** انجام شد.

بک‌اند فیلدها و `SavePackaging` را داشت (`issuedQty` / `consumedQty` / `wasteQty` / `returnedQty`). `PrintedItemsEditor` عنوان را در گرید دوتایی می‌گذاشت و فقط روی `printedItems` ذخیره‌شده فیلد می‌ساخت؛ GET خالی یعنی فقط عنوان.

حالا همان چهار فیلد با برچسب فارسی هستند، متن راهنما وقتی ردیفی نیست، و «افزودن قلم چاپی» با `ItemPicker`. برچسب چک‌لیست `checklist.PRINTED_RECONCILIATION_ZERO` عوض نشد.

### بخش ۷ — فرم تصمیم QC نهایی و تب‌ها

**وضعیت:** انجام شد.

- `BatchQcPanel.tsx`: برای FINAL فیلد مقدار نگهداری `required` است، راهنمای `qc.decision.retentionHint`، و آزادسازی بدون مقدار یا بدون واحد بچ غیرفعال.
- `FinalQcTab.tsx`: لینک صف QC حذف شد؛ لینک IPC مثل بالک؛ `production.finalQc.hint` سه‌مرحله‌ای.
- `qc.results.noApprovedSpec`: «برای این مورد مشخصات تأییدشدهٔ دارای آزمون ثبت نشده است».
- `useTestResults(..., enabled)`؛ `SampleResultsSection` فقط وقتی `sample !== null`.

### بخش ۸ — محصول نهایی در «موجودی انبار» و تاریخ انقضای لات محصول نهایی

**وضعیت:** انجام شد.

موجودی FG جدا از انبار مواد است (ماژول finished-goods، جدول `fg.Lots`). `StockReportPage` وقتی خالی است یا کالای نوع FG انتخاب شده، راهنمای لینک‌دار `/finished-goods/lots` نشان می‌دهد؛ از ماژول finished-goods import نشده.

جدول و شیت لات FG برای انقضای خالی «—» می‌گذارند. لات‌های قبلی (مثل FGL-2026-0001) با SQL عوض نشدند.

### بخش ۹ — ارتفاع جدول نتایج آزمون، «در حال بارگذاری…» اضافه و لینک‌های توزین

**وضعیت:** انجام شد.

- جدول نتایج: `DataGrid` پلتفرم ارتفاع ثابت `h-[32rem]` دارد و prop برای autoHeight ندارد (Platform دست نخورده). `staticGrid.ts` ماژول QC با `staticGridShellStyle`/`staticGridShellClass` همان قاب را به ارتفاع ردیف‌ها می‌رساند.
- توزین: اسپینر با `queryIsLoading` (نه `isPending` کوئری غیرفعال). `useDispenseRecords(..., enabled: selectedId !== null)`. `?id=` با `useSearch` و `validateSearch` در `app-pages.ts`.
- جزئیات درخواست مواد: «رفتن به توزین» به `/inventory/dispensing?id=` وقتی وضعیت نه اولیه است نه پایانی و تخصیص دارد.

### بخش ۱۰ — برنامه‌ریزی: پنجرهٔ قطعی‌کردن بچ، ماه ۱۴۰۵/۴ در پیشنهادهای MRP، اندازهٔ بچ

**وضعیت:** انجام شد (فهرست و اندازهٔ بچ). ماه MRP: علت داده‌ای / افق MPS.

- فهرست بچ‌های برنامه‌ریزی‌شده: فیلتر ماه/سال، وضعیت پیش‌فرض وضعیت اولیهٔ قابل قطعی (بدون هاردکد PLANNED/FIRM)، و فقط ردیف‌هایی که گذار خروجی به معنای سیستمی FIRM دارند (`canFirmPlannedBatch` + `transitionTarget`). seed فعلی `SystemMeaning` وضعیت FIRM را خالی دارد؛ در آن حالت وضعیت اولیه با گذار مجاز ملاک است.
- ستون اندازهٔ بچ: مقدار + نام واحد (`useUnitName`). `BatchSizeQuantity`/`BatchSizeUnitId` از `PlanningProductCatalog` روی `BatchSizeId` موجود، نه Domain MasterData.
- پیشنهادهای MRP از بچ‌های غیرپایانی ساخته می‌شوند؛ `horizonMonths` فقط روی سند اجرا ذخیره می‌شود و پنجرهٔ ماه با `<`/`<=` بریده نمی‌شود. `monthOptions` ماه ۴ دارد؛ `defaultJalaliRange` بازهٔ بسته است. اگر ۱۴۰۵/۴ در پیشنهاد نیست، در MPS آن ماه بچ (با FirmBatches>0) ساخته نشده یا افق MPS آن را پوشش نمی‌دهد.

### بخش ۱۱ — رسید کالا (GRN): ساعت UTC و شمارهٔ ردیف از ۳

**وضعیت:** انجام شد.

- زمان: فهرست و جزئیات از قبل `formatJalaliDateTime` داشتند. فرم `receivedAtUtc.slice(0, 10)` و ذخیره با `T00:00:00.000Z` (نیمه‌شب UTC) می‌کرد. حالا خواندن با `formatJalaliDateTime` + `parseJalaliDate` و ذخیره نیمه‌شب محلی تهران است.
- شمارهٔ ردیف: بک‌اند `GoodsReceipt.NextLineNo` از قبل برای همان سند از ۱ می‌شمرد. جدول `poLineId` (شناسهٔ ردیف سفارش) را نشان می‌داد. ستون `lineNo` اضافه شد. دادهٔ قبلی عوض نشد.

### بخش ۱۲ — مسیر جزئیات مرحلهٔ فرایند، واحد پیش‌فرض درخواست خروج، اسکلت سربرگ بچ، پیام موفقیت درخواست خروج

**وضعیت:** انجام شد.

- مسیر: ثابت `PROCESS_DEFINITIONS_PATH` / `PROCESS_DEFINITION_STEP_PATH` از index ماژول تولید. جزئیات مرحله در `/production/process-definitions/$stepId` است تا رفرش کار کند. `/master-data/processes` و `/master-data/processes/$stepId` به همان مسیر redirect می‌شوند.
- واحد خروج: از واحد پایهٔ کالا (picker محصول / GET آیتم). در محصول `SalesUnitId` و واحد جدا در بسته‌بندی نیست؛ EA از فهرست واحدها هاردکد نشد.
- سربرگ بچ: تا بارگذاری نام کالا `Skeleton` است نه «—».
- toast موفقیت برای ثبت و انتقال درخواست خروج و ساخت/ثبت حواله (`showSuccessToast`).

### بخش ۱۳ — ورود عدد با کیبورد در فیلد تاریخ شمسی

**وضعیت:** Platform؛ کد اپ عوض نشد.

فیلد `JalaliDateField` از `@shahyar/form-fields` 0.2.7 است (Shahyar.Platform.Frontend). اپ فقط import می‌کند. `src/shared/form/isoDate.ts` فقط `todayIsoDate` / `addDaysIso` روی ISO میلادی است و ورودی کیبورد را نمی‌خواند.

علت تایپ اشتباه (تقویم درست است):

- `JalaliDateField.js`: در `onChange` هر کلید `parseJalaliDate` می‌شود. الگو ماه/روز ۱–۲ رقمی است؛ `۱۴۰۵/۰۹/۲` همان روز ۲ ثبت می‌شود، والد ISO می‌گیرد، بعد `value !== shownValue` متن را با `formatJalaliDate` (ارقام فارسی و صفر جلو) بازنویسی می‌کند و رقم بعدی (مثلاً ۰ برای روز ۲۰) گم/غلط می‌شود.
- `@shahyar/lib` `maskJalaliInput` همهٔ غیررقم را حذف می‌کند و `/` را از روی شمار رقم می‌گذارد؛ `parseJalaliDate` ارقام فارسی/عربی را به لاتین تبدیل می‌کند. تحلیل نهایی در پکیج است نه در اپ.
- Space / Arrow در `onKeyDown` تاریخ را عوض می‌کنند و با تایپ تداخل دارند.

اصلاح باید در Platform (`JalaliDateField` + `parseJalaliDate`/`maskJalaliInput`) باشد. Platform دست نخورد.

### بخش ۱۴ — پایان نشست بی‌صدا و `/login` که نشست را تمام نمی‌کند

**وضعیت:** انجام شد. صفحهٔ ورود در همین مخزن است (`LoginPage` در app-shell)، نه Platform. `@shahyar/api` رویداد 401 نشست را با `onUnauthenticated` می‌فرستد؛ `src/shared/api/http.ts` فقط چاپ HTML است.

- `query-client.ts`: روی خطای 401 همهٔ queryهای در جریان `cancelQueries` می‌شوند تا اسپینر نماند. 4xx از قبل retry نمی‌شد.
- `AppLayout`: قبل از هدایت، `sessionEnded` می‌شود و همهٔ queryها cancel/clear می‌شوند؛ Navigate با `reason=session_ended` است (دیگر search خالی نیست). اسپینر بعد از پایان نشست نشان داده نمی‌شود.
- `LoginPage`: پیام `auth.sessionEnded` = «نشست شما به پایان رسید؛ لطفاً دوباره وارد شوید.» اگر `/login` بدون reason باز شود، همان API خروج (`POST /v1/identity-access/auth/logout` با CSRF در صورت نیاز) نشست را تمام می‌کند.
- چاپ HTML اگر 401 بگیرد به همان `/login?reason=session_ended` می‌رود.

Platform دست نخورد.

### بخش ۱۵ — تصمیم QC بالک و نهایی بدون امضای الکترونیک

**وضعیت:** انجام شد. معنای امضا از D-138 / `cmp.SignatureMeanings` است: `RELEASE` و `REJECT` (کد جدید ساخته نشد).

- `QcDecisionDialog` لات مواد از قبل `SignatureDialog` و `toSignatureRequest` می‌فرستاد؛ دست نخورد.
- `BatchQcPanel`: هر دو دکمهٔ آزادسازی/رد پنجرهٔ امضا (رمز + PIN + توضیح) را باز می‌کنند؛ دلیل همان `ReasonField`.
- `error:signature.required` = «امضا لازم است.»

Platform دست نخورد.

### بخش ۱۶ — دلیل خالی در امضای نفر دوم توزین و ثبت حوالهٔ خروج

**وضعیت:** انجام شد.

- `VerifyDispenseDialog`: فیلد دلیل برای رد توزین است و حذف نشد. اگر توضیح پنجرهٔ امضا خالی باشد همان متن فیلد به `signature.reason` می‌رود؛ اگر هر دو خالی باشند بک‌اند ثابت فارسی می‌گذارد.
- `PostDeliveryNoteDialog` فیلد دلیل جدا ندارد؛ دلیل از توضیح امضا یا ثابت بک‌اند می‌آید.

پاک شدن رمز و PIN بعد از خطا مربوط به `SignatureDialog` بستهٔ Platform است. Platform دست نخورد.

### بخش ۱۷ — تخصیص FEFO: دلیل غیر FEFO با یک لات، و دلیل در اولین ذخیره

**وضعیت:** انجام شد.

- تخصیص مواد و ردیف حوالهٔ خروج: فیلد دلیل غیر FEFO فقط وقتی دیده می‌شود که بین لات‌های picker همان کالا/محصول، لات زوداتری نسبت به انتخاب فعلی کنار گذاشته شده باشد (`skippedEarlierLot` جدا در هر ماژول). تنها لات یا لات‌های هم‌تاریخ فیلد را نشان نمی‌دهند. با برگشت به FEFO دلیل پاک می‌شود. بک‌اند منبع حقیقت است.
- اولین ذخیره (هنوز تخصیص/خط فعال نیست): `ChangeReasonField` نیست؛ `resolveChangeReason` همان `ثبت داده` را می‌فرستد. ذخیرهٔ بعدی فیلد دلیل تغییر را نشان می‌دهد.
- گذار خودکار DRAFT→ALLOCATED / APPROVED→ALLOCATED با `IsAutomatic=1` بدون امضا طبق seed است؛ فرانت جریان وضعیت را عوض نکرد.

Platform دست نخورد.

### بخش ۱۸ — ارسال سفارش خرید بدون قیمت

**وضعیت:** طبق تصمیم محصول برگردانده شد. سفارش خرید بدون قیمت مجاز است؛ کلید `error:purchasing.order.price_required` حذف شد.

### بخش ۱۹ — تأیید نسخهٔ جدید مشخصات و ایندکس UQ_Specs_Item_Approved

**وضعیت:** انجام شد.

`error:masterdata.spec.approved_exists` = «برای این کالا نسخهٔ تأییدشدهٔ دیگری از مشخصات وجود دارد.» اگر نسخهٔ قبلی قابل جایگزینی نماند نشان داده می‌شود. Platform دست نخورد.

### بخش ۲۰ — مقدار اعشاری در بسته‌بندی، و راهنمای خط خالی در شروع بچ

**وضعیت:** انجام شد.

شمارش بسته‌بندی: `IntegerField` پلتفرم در `onChange` با `replace(/[^0-9-]/g, '')` نقطه را حذف می‌کرد (۹٫۸ → ۹۸). این چهار فیلد از `IntegerField` درآمدند. ورودی خام می‌ماند؛ `parseCountInteger` در `shared/qty` فقط رقم (با تبدیل فارسی/عربی) را می‌پذیرد و اعشار یا جداکننده را حذف نمی‌کند. پیام `production.packaging.integerOnly` = «فقط عدد صحیح وارد کنید.» بقیهٔ مصرف‌کننده‌های qty عوض نشدند. `IntegerField` پلتفرم دست نخورد.

شروع بچ: اگر lookup `lines` بارگذاری شده و آیتم فعال ندارد، متن «هنوز خط تولیدی تعریف نشده است.» و لینک «تعریف خط در تنظیمات ← فهرست‌ها (خطوط و ظرفیت)» به `/settings/lookups`. داده seed نشد. Platform دست نخورد.

### بخش ۲۱ — ریزه‌کاری‌های بازبینی FIX-BULK-QC

**وضعیت:** انجام شد (M4). M3/M5/M8 در بخش ۷ و M9 در بخش ۱۶ بودند؛ اینجا تکرار نشد.

`ReadingCreateForm.tsx`: `noActiveParams` یک خط است (کمتر از ۱۱۰ نویسه). Platform دست نخورد.

### بخش ۲۲ — تصمیم‌های محصول و یادداشت‌ها

**وضعیت:** فقط گزارش؛ کد عوض نشد.

۱) صدور حوالهٔ مواد (`DISPENSED_TO_ISSUED`): طبق تصمیم محصول بدون امضای الکترونیک می‌ماند. کد عوض نشد.

۲) دقت زمان امضا (M7): در بک‌اند است؛ فرانت عوض نشد.

۳) Platform (دست نخورد): پاک شدن رمز و PIN در `SignatureDialog` بعد از خطا. بخش ۱۳ ورودی تاریخ شمسی در `JalaliDateField` پلتفرم است. بخش ۱۴ پایان نشست در `LoginPage` / app-shell همین مخزن است نه Platform.

۴) بیرون از این کار: FIX-FORECAST-COST و حذف دادهٔ آزمایشی.

## FIX-COLLECTED-BUGS-2

بخش ۱: انجام شد. فیلتر قطعی از فهرست بچ‌های برنامه‌ریزی‌شده برداشته شد؛ پنجرهٔ قطعی جدا وجود ندارد و قطعی کردن از ستون اقدام همین فهرست است.

بخش ۲: انجام شد. فیلد دلیل غیر FEFO با `forceReason` از خطای سرور نشان داده می‌شود؛ `skippedEarlierLot` یک نسخه در `src/shared/fefo` است.

بخش ۳: انجام شد. امضای تصمیم QC بچ به `Planning.PlannedBatch` همان بچ اشاره می‌کند، نه به `QualityControl.QcDecision` ناموجود (بک‌اند).

بخش ۴: انجام شد. واحد آزاد در حالت بسته‌ای با `PerPrimary` به بسته تبدیل می‌شود و با شمار بسته‌ها جمع نمی‌شود (بک‌اند).

بخش ۵: انجام شد. شرط `OccurredAtUtc` با تلورانس ۶۰ ثانیه برگشت؛ تاریخچه بیش از ۶۰ ثانیه زودتر از `CreatedAtUtc` ثبت نمی‌شود (بک‌اند).

بخش ۶: انجام شد. ارتفاع جدول نتایج آزمون با کلاس `sp-static-grid` و CSS واقعی `--sp-grid-h` است، نه انتخابگر Tailwind شکسته.

بخش ۷: انجام شد. کد مردهٔ FEFO/OnHand حذف شد؛ BOM و namespace و ثابت `reasons` یکدست شد (بک‌اند).

بخش ۸: انجام شد. `== null` و `as never` و متن تکراری بازده و کلید بی‌مصرف `auth.expired` برداشته شد؛ lookup خط تولید کلید کش جدا دارد.

بعد از build بک‌اند، npm run api:sync و npm run api:gen لازم است. YieldView، PlannedBatchListItemView و پارامترهای فهرست بچ‌ها تغییر کرده‌اند.

## FIX-COLLECTED-BUGS-3

بخش ۱: انجام شد. `src/shared/fefo/index.ts` و `skippedEarlierLot.ts` و این فایل با LF و یک LF در آخر بازنویسی شدند.

بخش ۲: انجام شد. یادداشت نسخهٔ OfPending و مهر زمان در STEP-UI-FIX.md بک‌اند نوشته شد (بک‌اند).

## FIX-POST-DEPLOY

تاریخ (تهران): 2026-12-11 · ریپو: ShahyarPharma.Frontend

بخش ۱: انجام شد. (بک‌اند)

بخش ۲: انجام شد. (بک‌اند)

بخش ۳: انجام شد. DispenseAllocationsPanel شمارهٔ لات را نشان می‌دهد. DispenseFormDialog فقط lotId را به ContainerPicker می‌دهد و VerifyDispenseDialog لات نشان نمی‌دهد — از قبل درست بود.

بخش ۴: انجام شد + گزارش تاریخ کسب‌وکار UTC.

تاریخ کسب‌وکار با `DateOnly.FromDateTime(receivedAtUtc.UtcDateTime)` از تاریخ UTC گرفته می‌شود. فرانت `toUtcInstant` (`formText.ts:35`) تاریخ انتخابی را به نیمه‌شب محلی تهران تبدیل می‌کند (۲۰:۳۰ UTC روز قبل)، پس برای کاربر تهران ممکن است تاریخ کسب‌وکار یک روز عقب بیفتد. بک‌اند و فرم عوض نشد.

مصرف (فقط گزارش):
- `CreateGoodsReceiptCommandHandler.cs:63` → اعتبارسنجی انقضا `GoodsReceiptLineChecks.cs:71` (`ExpiryDate <= receiptBusinessDate`، کد `receiving.grn.expired_on_receipt`) و تخصیص شمارهٔ GRN `CreateGoodsReceiptCommandHandler.cs:83` (`_numbers.NextAsync`).
- `UpdateGoodsReceiptCommandHandler.cs:72` → همان اعتبارسنجی انقضا (`GoodsReceiptLineChecks.cs:71`)؛ شماره دوباره تخصیص نمی‌شود.
- `PostGoodsReceiptCommandHandler.cs:89` → دوباره انقضا، سپس `PostGoodsReceiptLots.cs:30` / `LotReceiptRequest.BusinessDate` و `LotReceiptWriter.cs:39` سری شمارهٔ LOT. تراکنش موجودی با `_clock.UtcNow` است (`LotReceiptWriter.cs:83`) نه businessDate؛ ساخت/انقضای لات از ردیف GRN است.

بخش ۵: فقط گزارش — خط دوم Description مخفی (sr-only) پلتفرم است و روی صفحه دیده نمی‌شود.
