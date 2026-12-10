export const mrpFaMessages: Readonly<Record<string, string>> = {
  'nav.mrpRuns': 'محاسبهٔ نیاز مواد',
  'mrp.runs.title': 'اجراهای برنامه‌ریزی نیاز مواد',
  'mrp.runs.execute': 'اجرای برنامه‌ریزی نیاز مواد',
  'mrp.runs.empty.title': 'هنوز اجرای برنامه‌ریزی نیاز مواد ثبت نشده',
  'mrp.runs.empty.text':
    'اجرای برنامه‌ریزی نیاز مواد از روی برنامهٔ اصلی تولید تأییدشده محاسبه می‌شود. ابتدا نسخهٔ برنامهٔ اصلی تولید بسازید یا برنامه‌ریزی نیاز مواد را اجرا کنید.',
  'mrp.runs.empty.cta': 'رفتن به برنامهٔ اصلی تولید',
  'mrp.runs.number': 'شماره',
  'mrp.runs.mpsVersion': 'نسخهٔ برنامهٔ اصلی تولید',
  'mrp.runs.runAt': 'زمان اجرا',
  'mrp.runs.horizon': 'افق (ماه)',
  'mrp.runs.status': 'وضعیت',
  'mrp.runs.inventoryUnavailable': 'موجودی آزاد هنوز از انبار نمی‌آید (گام ۱د)؛ صفر فرض شد',
  'mrp.runs.useCurrentMps': 'برنامهٔ اصلی تولید تأییدشدهٔ جاری استفاده می‌شود',
  'mrp.results.title': 'نتایج برنامه‌ریزی نیاز مواد',
  'mrp.results.item': 'کالا',
  'mrp.results.month': 'ماه',
  'mrp.results.year': 'سال',
  'mrp.results.gross': 'نیاز ناخالص',
  'mrp.results.safetyStock': 'ذخیرهٔ اطمینان',
  'mrp.results.availableReleased': 'موجودی آزاد',
  'mrp.results.openPo': 'سفارش باز',
  'mrp.results.net': 'نیاز خالص',
  'mrp.results.suggested': 'پیشنهاد خرید',
  'mrp.results.unit': 'واحد',
  'mrp.results.needByDate': 'تاریخ نیاز',
  'mrp.results.warnings': 'هشدارها',
  'mrp.results.pegging': 'ردیابی نیاز',
  'mrp.results.select': 'انتخاب',
  'mrp.warning.safetyStockMissing': 'ذخیرهٔ اطمینان کالا تعریف نشده؛ صفر فرض شد',
  'mrp.warning.leadTimeMissing': 'زمان تأمین کالا تعریف نشده؛ تاریخ نیاز = روز اول ماه',
  'mrp.warning.stockUnitMismatch': 'واحد موجودی آزاد با واحد پایهٔ کالا فرق دارد؛ موجودی صفر فرض شد',
  'mrp.safety_stock_missing': 'ذخیرهٔ اطمینان کالا تعریف نشده؛ صفر فرض شد',
  'mrp.lead_time_missing': 'زمان تأمین کالا تعریف نشده؛ تاریخ نیاز = روز اول ماه',
  'mrp.pegging.title': 'منشأ نیاز (ردیابی نیاز)',
  'mrp.pegging.batch': 'بچ برنامه‌ریزی‌شده',
  'mrp.pegging.product': 'محصول',
  'mrp.pegging.contribution': 'سهم نیاز ناخالص',
  'mrp.pegging.invalid': 'دادهٔ ردیابی نیاز خوانده نشد',
  'mrp.pegging.month': 'ماه',
  'mrp.toPr.button': 'صدور درخواست خرید',
  'mrp.toPr.confirmAll': 'همهٔ پیشنهادهای این اجرا به درخواست خرید تبدیل شوند؟',
  'error:mrp.run.explosion_unavailable':
    'اجرای برنامه‌ریزی نیاز مواد ممکن نیست: فرمول ساخت تأییدشده‌ای با ردیف مواد برای محصولات این برنامه وجود ندارد.',
  'error:mrp.run.product_not_in_catalog':
    'محصول {{productCode}} در فهرست محصولات برنامه‌ریزی پیدا نشد (واحد پایهٔ محصول خالی است یا محصول ثبت نشده).',
  'error:mrp.run.batch_size_unresolved':
    'اندازهٔ بچ برای بچ‌های برنامه‌ریزی‌شدهٔ محصول {{productCode}} مشخص نیست یا غیرفعال شده است. اندازهٔ بچ را در بچ برنامه‌ریزی‌شده انتخاب کنید.',
  'error:mrp.run.formula_explosion_failed':
    'انفجار فرمول ساخت محصول {{productCode}} انجام نشد ({{explosionCode}}). صفحهٔ انفجار همان فرمول را ببینید.',
  'error:mrp.run.formula_masked':
    'فرمول محصول {{productCode}} محرمانه است و قلم {{itemCode}} برای اجرای MRP قابل خواندن نیست.',
  'error:mrp.run.leaf_base_unit_missing':
    'واحد پایهٔ قلم {{itemCode}} در فرمول محصول {{productCode}} مشخص نیست.',
  'error:mrp.run.item_planning_missing':
    'قلم {{itemCode}} دادهٔ برنامه‌ریزی ندارد (واحد پایه خالی یا قلم placeholder است).',
  'error:mrp.run.no_approved_mps': 'هیچ نسخهٔ تأییدشده‌ای از برنامهٔ اصلی تولید نیست.',
  'error:mrp.run.mps_not_approved': 'این نسخهٔ برنامهٔ اصلی تولید هنوز تأیید نشده است.',
  'error:mrp.run.not_found': 'این اجرای برنامه‌ریزی نیاز مواد پیدا نشد. فهرست اجراها را باز کنید.',
  'error:mrp.run.mps_required': 'نسخهٔ برنامهٔ اصلی تولید برای اجرا الزامی است.',
  'error:mrp.run.number_required': 'شمارهٔ اجرا الزامی است.',
  'error:mrp.run.number_series_missing':
    'شمارندهٔ سند اجرای برنامه‌ریزی نیاز مواد تعریف نشده است. از منوی اطلاعات پایه و تنظیمات، شمارندهٔ سندها را باز کنید.',
  'error:mrp.run.status_required': 'وضعیت اجرا الزامی است.',
  'error:mrp.run.horizon_invalid': 'افق اجرا نامعتبر است. تعداد ماه را درست وارد کنید.',
  'error:mrp.run.initial_status_missing':
    'وضعیت آغازین اجرای برنامه‌ریزی نیاز مواد در گردش کار تعریف نشده است. از تنظیمات گردش وضعیت بررسی کنید.',
  'error:mrp.result.run_required': 'نتیجه باید به یک اجرا وصل باشد. صفحه را تازه کنید و دوباره اجرا کنید.',
  'error:mrp.result.item_required': 'کالا برای ردیف نتیجه الزامی است.',
  'error:mrp.result.unit_required': 'واحد برای ردیف نتیجه الزامی است.',
  'error:mrp.result.month_invalid': 'ماه نتیجه باید بین ۱ و ۱۲ باشد.',
  'error:mrp.result.quantity_negative': 'مقدار نتیجه نمی‌تواند منفی باشد.',
  'error:mrp.result.json_required':
    'دادهٔ منشأ نیاز خالی است. اجرای برنامه‌ریزی نیاز مواد را دوباره انجام دهید.',
  'error:mrp.item.unit_precision_invalid':
    'تعداد رقم اعشار واحد کالا نامعتبر است. واحد سنجش کالا را در اطلاعات پایه اصلاح کنید.',
};


