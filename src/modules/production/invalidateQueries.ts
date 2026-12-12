import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { FINISHED_GOODS_KEY, INVENTORY_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { PRODUCTION_KEY } from './queryKeys';

export function invalidateProductionQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY });
  void queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
  void queryClient.invalidateQueries({ queryKey: FINISHED_GOODS_KEY });
  void queryClient.invalidateQueries({ queryKey: PICKER_KEY });
  void invalidateWorkflowHistory(queryClient);
}
