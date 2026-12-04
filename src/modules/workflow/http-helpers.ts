/** If-Match with quoted rowVersion (C0 §9) — always the parent StatusSet version for configuration mutations. */
export const workflowIfMatch = (rowVersion: string): RequestInit => ({
  headers: { 'If-Match': `"${rowVersion}"` },
});
