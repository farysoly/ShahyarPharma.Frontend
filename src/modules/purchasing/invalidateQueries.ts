import type { QueryClient } from '@tanstack/react-query';

import { invalidateWorkflowHistory } from '../workflow';
import { PURCHASING_KEY } from './queryKeys';

export function invalidatePurchasingQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: PURCHASING_KEY });
  void invalidateWorkflowHistory(queryClient);
}
