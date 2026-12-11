export function skippedEarlierLot(
  eligible: ReadonlyArray<{ id: number; expiryDate: string | null }>,
  selectedLotIds: readonly number[],
): boolean {
  if (eligible.length <= 1) {
    return false;
  }

  const selected = new Set(selectedLotIds.filter((id) => id > 0));
  const rank = (expiry: string | null) => expiry ?? '9999-12-31';
  let latest: string | null = null;
  for (const lot of eligible) {
    if (!selected.has(lot.id)) {
      continue;
    }

    const value = rank(lot.expiryDate);
    if (latest === null || value > latest) {
      latest = value;
    }
  }

  if (latest === null) {
    return false;
  }

  return eligible.some((lot) => rank(lot.expiryDate) < latest && !selected.has(lot.id));
}
