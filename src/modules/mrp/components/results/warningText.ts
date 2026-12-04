const WARNING_KEYS: Readonly<Record<string, string>> = {
  'mrp.safety_stock_missing': 'mrp.warning.safetyStockMissing',
  'mrp.lead_time_missing': 'mrp.warning.leadTimeMissing',
};

export function mrpWarningText(code: string, t: (k: string) => string): string {
  const key = WARNING_KEYS[code];
  if (key === undefined) return t(code) === code ? code : t(code);
  return t(key);
}
