/** If-Match with quoted rowVersion (C0 §9) — the rowVersion of the QC/OOS record being changed. */
export const qualityControlIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
