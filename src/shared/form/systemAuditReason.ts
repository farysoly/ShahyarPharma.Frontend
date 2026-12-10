import { CHANGE_REASON_MIN_LENGTH } from './changeReasonMinLength';

/** Silent audit reason for ordinary data entry. GMP transitions still collect a typed reason. */
export const SYSTEM_AUDIT_REASON = 'ثبت داده';

export function systemAuditReason(userValue?: string | null): string {
  const value = userValue?.trim() ?? '';
  return value.length >= CHANGE_REASON_MIN_LENGTH ? value : SYSTEM_AUDIT_REASON;
}
