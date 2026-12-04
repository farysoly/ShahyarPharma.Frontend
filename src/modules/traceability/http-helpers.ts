/** If-Match with quoted rowVersion (C0 §9) — for future mutations; traceability is query-only in MVP-1g. */
export const traceabilityIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
