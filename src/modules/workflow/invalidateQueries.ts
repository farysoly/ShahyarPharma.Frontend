import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { WORKFLOW_HISTORY_KEY, WORKFLOW_KEY } from './queryKeys';

export function invalidateWorkflowQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: WORKFLOW_KEY });
  void queryClient.invalidateQueries({ queryKey: PICKER_KEY });
  void invalidateWorkflowHistory(queryClient);
}

export function invalidateWorkflowHistory(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: WORKFLOW_HISTORY_KEY });
}
