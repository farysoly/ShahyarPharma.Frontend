import type { TransitionView } from './api/types';

/** Resolves a status-set configuration transition from server-provided <c>allowedTransitions</c>. */
export function findAllowedSetTransition(
  allowed: readonly TransitionView[],
  code: string,
): TransitionView | undefined {
  return allowed.find((t) => t.code === code);
}
