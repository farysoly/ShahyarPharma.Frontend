/** Lookup `itemTypes` codes from seed `cfg.LookupItems` (not factory SKUs). */
export const ITEM_TYPE_RAW = 'RAW';
export const ITEM_TYPE_PKP = 'PKP';
export const ITEM_TYPE_PKS = 'PKS';
export const ITEM_TYPE_FILL = 'FILL';
export const ITEM_TYPE_GEL = 'GEL';
export const ITEM_TYPE_BULK = 'BULK';
export const ITEM_TYPE_FG = 'FG';
export const ITEM_TYPE_UTIL = 'UTIL';

/** کالای خروجی BOM: محصول نهایی و نیمه‌ساخته‌های تعریف‌شده در itemTypes. */
export const BOM_OUTPUT_TYPE_CODES = [ITEM_TYPE_FG, ITEM_TYPE_FILL, ITEM_TYPE_GEL, ITEM_TYPE_BULK] as const;

/** کالاهای خریدنی برای منبع تأییدشده. */
export const PURCHASABLE_TYPE_CODES = [ITEM_TYPE_RAW, ITEM_TYPE_PKP, ITEM_TYPE_PKS, ITEM_TYPE_UTIL] as const;

/** Item types made in-house (BOM owners). These are not purchased from suppliers. */
export const MANUFACTURED_ITEM_TYPE_CODES = [
  ITEM_TYPE_FILL,
  ITEM_TYPE_GEL,
  ITEM_TYPE_BULK,
  ITEM_TYPE_FG,
] as const;
