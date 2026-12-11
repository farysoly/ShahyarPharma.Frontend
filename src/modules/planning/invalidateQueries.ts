import type { QueryClient } from '@tanstack/react-query';

import { invalidateWorkflowHistory } from '../workflow';
import { PLANNING_KEY } from './queryKeys';

export function invalidatePlanningQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: PLANNING_KEY });
  void invalidateWorkflowHistory(queryClient);
}
