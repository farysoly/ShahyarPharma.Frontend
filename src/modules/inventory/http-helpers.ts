/** If-Match with quoted rowVersion (C0 §9) — the rowVersion of the lot being changed. */
export const inventoryIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
