import type { QueryClient } from '@tanstack/react-query';

import { invalidateWorkflowHistory } from '../workflow';
import { INVENTORY_KEY, RECEIVING_KEY } from './queryKeys';

export function invalidateReceivingQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: RECEIVING_KEY });
  void queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
  void invalidateWorkflowHistory(queryClient);
}
