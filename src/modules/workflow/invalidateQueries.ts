import type { QueryClient } from '@tanstack/react-query';

import { WORKFLOW_HISTORY_KEY } from './queryKeys';

export function invalidateWorkflowHistory(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: WORKFLOW_HISTORY_KEY });
}
