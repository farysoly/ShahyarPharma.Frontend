/** Silent audit reason for ordinary data entry. GMP transitions still collect a typed reason. */
export const SYSTEM_AUDIT_REASON = 'ثبت داده';

export function systemAuditReason(userValue?: string | null): string {
  const value = userValue?.trim() ?? '';
  return value.length >= 5 ? value : SYSTEM_AUDIT_REASON;
}
