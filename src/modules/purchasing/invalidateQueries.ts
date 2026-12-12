import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { MRP_KEY, RECEIVING_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { PURCHASING_KEY } from './queryKeys';

export function invalidatePurchasingQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: PURCHASING_KEY });
  void queryClient.invalidateQueries({ queryKey: MRP_KEY });
  void queryClient.invalidateQueries({ queryKey: RECEIVING_KEY });
  void queryClient.invalidateQueries({ queryKey: PICKER_KEY });
  void invalidateWorkflowHistory(queryClient);
}
