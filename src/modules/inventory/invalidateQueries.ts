import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { PRODUCTION_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { INVENTORY_KEY } from './queryKeys';

export function invalidateInventoryQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
  void queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY });
  void queryClient.invalidateQueries({ queryKey: PICKER_KEY });
  void invalidateWorkflowHistory(queryClient);
}
