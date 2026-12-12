/** Persian copy for the inventory API problem codes (`error:inventory.*`). */
export const inventoryErrorFaMessages = {
  'error:inventory.dispense.already_rejected': 'این توزین قبلاً رد شده است.',
  'error:inventory.dispense.reject_reason_required': 'دلیل رد توزین الزامی است.',
  'error:inventory.dispense.surplus_qty_invalid': 'مقدار برگشت مازاد معتبر نیست.',
  'error:inventory.dispense.not_verified': 'توزین هنوز تأیید نشده است.',
  'error:inventory.request.issue_incomplete':
    'صدور حواله فقط وقتی مجاز است که همهٔ ردیف‌ها تخصیص و توزین تأییدشده داشته باشند.',
  'error:inventory.request.batch_not_firm': 'درخواست مواد فقط برای بچ قطعی‌شده ممکن است.',
  'error:inventory.dispense.settings_not_found': 'تنظیم تحمل توزین پیدا نشد.',
  'error:inventory.dispense.tolerance_invalid': 'درصد تحمل باید بین ۰ و ۱۰۰ باشد.',
  'error:inventory.dispense.tolerance_not_defined': 'تحمل وزن توزین تعریف نشده است.',
  'error:inventory.lot.not_found': 'لات یافت نشد.',
  'error:inventory.lot.initial_status_missing': 'وضعیت آغازین لات تعریف نشده است.',
  'error:inventory.lot.transition_automatic_only': 'این گذار لات فقط از عملیات سیستمی مجاز است.',
  'error:inventory.stock.negative_not_allowed': 'موجودی نمی‌تواند منفی شود.',
  'error:inventory.sample.qty_must_be_integer': 'برای کالاهای شمارشی مقدار نمونه باید عدد صحیح باشد.',
  'error:inventory.sample.exhausts_lot':
    'مقدار نمونه نباید کل موجودی لات را مصرف کند. مقدار کمتری وارد کنید.',
  'error:inventory.container.not_found': 'ظرف یافت نشد.',
  'error:inventory.lot.number_required': 'شمارهٔ لات الزامی است.',
  'error:inventory.lot.item_required': 'کالا برای لات الزامی است.',
  'error:inventory.lot.unit_required': 'واحد برای لات الزامی است.',
  'error:inventory.lot.status_required': 'وضعیت لات الزامی است.',
  'error:inventory.lot.dates_invalid': 'تاریخ‌های لات معتبر نیست.',
  'error:inventory.lot.assay_invalid': 'مقدار عیار معتبر نیست.',
  'error:inventory.container.no_invalid': 'شمارهٔ ظرف معتبر نیست.',
  'error:inventory.container.qty_invalid': 'مقدار ظرف معتبر نیست.',
  'error:inventory.stock_transaction.qty_zero': 'مقدار تراکنش نمی‌تواند صفر باشد.',
  'error:inventory.stock_transaction.ledger_target_required':
    'تراکنش باید به لات مواد یا لات محصول وصل باشد. صفحه را تازه کنید.',
  'error:inventory.location.not_found': 'مکان انبار پیدا نشد. فهرست مکان‌ها را باز کنید.',
  'error:inventory.location.code_duplicate': 'کد مکان تکراری است. کد دیگری بگذارید.',
  'error:inventory.location.code_required': 'کد مکان الزامی است.',
  'error:inventory.location.name_required': 'نام مکان الزامی است.',
  'error:inventory.location.zone_required': 'زون مکان الزامی است. زون را انتخاب کنید.',
  'error:inventory.location.inactive': 'این مکان غیرفعال است. مکان فعال انتخاب کنید.',
  'error:inventory.stock.move_same_location': 'مبدأ و مقصد انتقال یکی است. مکان دیگری انتخاب کنید.',
  'error:inventory.stock.zone_status_not_allowed':
    'زون مکان مقصد با وضعیت لات سازگار نیست. مکان با زون مجاز انتخاب کنید.',
  'error:inventory.stock.storage_condition_mismatch':
    'شرایط نگهداری مکان مقصد با کالا هم‌خوان نیست. مکان مناسب انتخاب کنید.',
  'error:inventory.opening.already_posted': 'موجودی افتتاحیه قبلاً ثبت شده است و دوباره ثبت نمی‌شود.',
  'error:inventory.opening.reason_required': 'دلیل ثبت موجودی افتتاحیه الزامی است.',
  'error:inventory.opening.no_lines': 'افتتاحیه باید حداقل یک ردیف داشته باشد. ردیف اضافه کنید.',
  'error:inventory.opening.status_not_allowed': 'وضعیت لات برای افتتاحیه مجاز نیست. وضعیت مجاز انتخاب کنید.',
  'error:inventory.material_request.not_found': 'درخواست مواد پیدا نشد. فهرست درخواست‌ها را باز کنید.',
  'error:inventory.request.already_exists': 'برای این بچ از قبل درخواست مواد ساخته شده است.',
  'error:inventory.request.number_required': 'شمارهٔ درخواست مواد الزامی است.',
  'error:inventory.request.not_editable': 'درخواست مواد در این وضعیت قابل ویرایش نیست.',
  'error:inventory.request.auto_transition_missing':
    'گذار خودکار بعدی درخواست مواد در گردش‌کار تعریف نشده یا یکتا نیست؛ به مدیر سیستم اطلاع دهید.',
  'error:inventory.request.no_lines': 'درخواست مواد باید حداقل یک ردیف داشته باشد.',
  'error:inventory.request.bom_missing':
    'فرمول ساخت تأییدشده یا اندازهٔ بچ برای این محصول نیست. اطلاعات پایه را کامل کنید.',
  'error:inventory.allocation.not_found': 'تخصیص پیدا نشد. درخواست مواد را دوباره باز کنید.',
  'error:inventory.allocation.qty_invalid': 'مقدار تخصیص معتبر نیست. عدد بزرگ‌تر از صفر وارد کنید.',
  'error:inventory.allocation.exceeds_available': 'مقدار تخصیص از موجودی لات بیشتر است. مقدار را کم کنید.',
  'error:inventory.allocation.exceeds_required': 'جمع تخصیص از مقدار لازم بیشتر است. مقدار را کم کنید.',
  'error:inventory.allocation.lot_not_allocatable': 'این لات قابل تخصیص نیست. لات با وضعیت مجاز انتخاب کنید.',
  'error:inventory.allocation.lot_expired': 'این لات منقضی شده است. لات دیگری انتخاب کنید.',
  'error:inventory.allocation.non_fefo_reason_required':
    'برای تخصیص غیر اول‌انقضا اول‌خروج دلیل الزامی است. دلیل را وارد کنید.',
  'error:inventory.allocation.incomplete': 'تخصیص ناقص است. برای همهٔ ردیف‌ها مقدار تخصیص بگذارید.',
  'error:inventory.assay.lot_assay_missing':
    'عیار این لات ثبت نشده است. عیار لات را در کنترل کیفیت وارد کنید.',
  'error:inventory.assay.reference_missing':
    'عیار مرجع در فرمول ساخت تعریف نشده است. عیار مرجع ردیف فرمول را وارد کنید.',
  'error:inventory.dispense.not_found': 'توزین پیدا نشد. فهرست توزین را تازه کنید.',
  'error:inventory.dispense.already_exists': 'برای این تخصیص قبلاً توزین ثبت شده است.',
  'error:inventory.dispense.request_not_allocated':
    'وضعیت درخواست مواد برای توزین مناسب نیست. ابتدا تخصیص همهٔ ردیف‌ها را کامل کنید.',
  'error:inventory.dispense.already_verified': 'این توزین قبلاً تأیید شده است.',
  'error:inventory.dispense.out_of_tolerance':
    'وزن توزین خارج از تحمل است. وزن را اصلاح کنید یا توزین را رد کنید.',
  'error:inventory.dispense.same_user_verifier':
    'نفر دوم نمی‌تواند همان توزین‌کننده باشد. با حساب دیگری تأیید کنید.',
  'error:inventory.dispense.weight_invalid':
    'وزن توزین معتبر نیست. وزن ظرف خالی، ناخالص و خالص را بررسی کنید.',
  'error:inventory.issue_note.not_found': 'حوالهٔ مواد پیدا نشد. فهرست درخواست‌ها را باز کنید.',
} as const;
