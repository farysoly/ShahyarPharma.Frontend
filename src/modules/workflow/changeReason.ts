import { WORKFLOW_LIMITS } from './limits';

export const CHANGE_REASON_MIN_ERROR = 'error:workflow.changeReasonMinLength';

export function isChangeReasonValid(reason: string): boolean {
  return reason.trim().length >= WORKFLOW_LIMITS.changeReasonMinLength;
}
