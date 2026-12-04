import type { TransitionTargetView } from './api';

export function transitionTarget(targets: readonly TransitionTargetView[] | undefined, code: string): string {
  const found = targets?.find((item) => item.transitionCode === code);
  return found?.toStatusCode ?? code;
}
