export const FEFO_SHORTAGE_REASONS = {
  noLots: 'no_lots',
  notReleased: 'not_released',
  expiredOrRetest: 'expired_or_retest',
  noAvailableQty: 'no_available_qty',
  insufficient: 'insufficient',
} as const;

export function fefoShortageMessageKey(reason: string | null | undefined): string {
  if (reason === FEFO_SHORTAGE_REASONS.noLots) {
    return 'inventory.allocation.shortage.noLots';
  }

  if (reason === FEFO_SHORTAGE_REASONS.notReleased) {
    return 'inventory.allocation.shortage.notReleased';
  }

  if (reason === FEFO_SHORTAGE_REASONS.expiredOrRetest) {
    return 'inventory.allocation.shortage.expired';
  }

  if (reason === FEFO_SHORTAGE_REASONS.noAvailableQty) {
    return 'inventory.allocation.shortage.noQty';
  }

  if (reason === FEFO_SHORTAGE_REASONS.insufficient) {
    return 'inventory.allocation.shortage.insufficient';
  }

  return 'inventory.allocation.shortage.generic';
}
