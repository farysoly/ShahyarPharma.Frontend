/** Persian copy for the planning API problem codes (`error:planning.*`). */
export const planningErrorFaMessages = {
  'error:planning.sales_history.month_invalid': 'ماه باید بین ۱ و ۱۲ باشد.',
  'error:planning.sales_history.quantity_invalid': 'مقدار فروش نمی‌تواند منفی باشد.',
  'error:planning.sales_history.product_invalid': 'محصول انتخاب‌شده معتبر نیست.',
  'error:planning.sales_history.duplicate_month': 'برای این محصول و این ماه سابقه‌ای ثبت شده است.',
  'error:planning.sales_history.not_found': 'سابقهٔ فروش برای این ماه یافت نشد.',
  'error:planning.parameter.invalid': 'مقدار پارامتر معتبر نیست.',
  'error:planning.parameter.missing':
    'پارامتر برنامه‌ریزی تعریف نشده است؛ ابتدا آن را در پارامترهای برنامه‌ریزی وارد کنید.',
  'error:planning.parameter.not_found': 'پارامتر یافت نشد.',
  'error:planning.parameter.product_invalid': 'محصول برای بازنویسی پارامتر معتبر نیست.',
  'error:planning.forecast.method_invalid': 'روش پیش‌بینی معتبر نیست.',
  'error:planning.forecast.no_history': 'برای محاسبهٔ پیش‌بینی، سابقهٔ فروش ثبت نشده است.',
  'error:planning.forecast.not_found': 'پیش‌بینی یافت نشد.',
  'error:planning.forecast.adjust_reason_required': 'دلیل اصلاح پیش‌بینی الزامی است.',
  'error:planning.forecast.history_not_adjustable': 'پیش‌بینی ماه‌های گذشته قابل اصلاح نیست.',
  'error:planning.forecast.shipment_read_only': 'فروش این ماه از حواله خوانده شده و دستی قابل تغییر نیست.',
  'error:planning.demand_signal.not_found': 'رویداد بازار یافت نشد.',
  'error:planning.demand_signal.type_invalid': 'نوع رویداد بازار معتبر نیست.',
  'error:planning.sales_history.import_invalid': 'متن یا فایل واردشده قالب درستی ندارد.',
  'error:planning.mps.not_found': 'نسخهٔ برنامهٔ اصلی تولید یافت نشد.',
  'error:planning.mps.read_only': 'این نسخهٔ برنامهٔ اصلی تولید فقط-خواندنی است.',
  'error:planning.mps.no_forecast': 'برای این افق پیش‌بینی اجرا نشده است؛ ابتدا پیش‌بینی را اجرا کنید.',
  'error:planning.mps.batch_size_missing':
    'اندازهٔ بچ برای این محصول تعریف نشده است. در صفحهٔ محصول یک اندازه بسازید.',
  'error:planning.mps.batch_size_default_required':
    'برای این محصول چند اندازهٔ بچ وجود دارد؛ یکی را در صفحهٔ محصول به‌عنوان پیش‌فرض علامت بزنید.',
  'error:planning.mps.batch_code_token_missing': 'توکن کد بچ برای این محصول تعریف نشده است.',
  'error:planning.mps.line_not_found': 'ردیف برنامهٔ اصلی تولید یافت نشد.',
  'error:planning.mps.firm_reason_required': 'دلیل تغییر تعداد بچ قطعی الزامی است.',
  'error:planning.mps.batch_count_negative': 'تعداد بچ نمی‌تواند منفی باشد.',
  'error:planning.mps.status_unknown': 'وضعیت برنامهٔ اصلی تولید نامعتبر است.',
  'error:planning.batch.not_found': 'بچ برنامه‌ریزی‌شده یافت نشد.',
  'error:planning.batch.number_already_assigned': 'این بچ از قبل شماره دارد.',
  'error:planning.batch.hold_active':
    'این بچ توقیف است. اول توقیف را از پروندهٔ تولید آزاد کنید و بعد وضعیت را عوض کنید.',
  'error:planning.batch.open_oos':
    'این بچ پروندهٔ خارج از مشخصات باز دارد. اول آن را ببندید و بعد ادامه دهید.',
} as const;
