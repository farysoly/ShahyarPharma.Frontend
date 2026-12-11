import type { QueryClient } from '@tanstack/react-query';

import { invalidateWorkflowHistory } from '../workflow';
import { INVENTORY_KEY, QC_KEY } from './queryKeys';

export function invalidateQcQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: QC_KEY });
  void queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
  void invalidateWorkflowHistory(queryClient);
}
