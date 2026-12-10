import { SYSTEM_AUDIT_REASON } from './systemAuditReason';

/** Typed reason if present; otherwise the silent system reason. */
export function resolveChangeReason(typed: string): string {
  const trimmed = typed.trim();
  return trimmed === '' ? SYSTEM_AUDIT_REASON : trimmed;
}
