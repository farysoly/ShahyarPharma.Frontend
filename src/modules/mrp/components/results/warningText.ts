const WARNING_KEYS: Readonly<Record<string, string>> = {
  'mrp.safety_stock_missing': 'mrp.warning.safetyStockMissing',
  'mrp.lead_time_missing': 'mrp.warning.leadTimeMissing',
  'mrp.need_date_clamped': 'mrp.warning.needDateClamped',
};

export function mrpWarningText(code: string, t: (k: string) => string): string {
  const key = WARNING_KEYS[code];
  if (key === undefined) return t(code) === code ? code : t(code);
  return t(key);
}
