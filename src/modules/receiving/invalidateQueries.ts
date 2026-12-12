import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { INVENTORY_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { RECEIVING_KEY } from './queryKeys';

export function invalidateReceivingQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: RECEIVING_KEY });
  void queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
  void queryClient.invalidateQueries({ queryKey: PICKER_KEY });
  void invalidateWorkflowHistory(queryClient);
}
