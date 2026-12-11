import type { QueryClient } from '@tanstack/react-query';

import { invalidateWorkflowHistory } from '../workflow';
import { PRODUCTION_KEY } from './queryKeys';

export function invalidateProductionQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY });
  void invalidateWorkflowHistory(queryClient);
}
