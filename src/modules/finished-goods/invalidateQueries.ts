import type { QueryClient } from '@tanstack/react-query';

import { invalidateWorkflowHistory } from '../workflow';
import { FINISHED_GOODS_KEY } from './queryKeys';

export function invalidateFinishedGoodsQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: FINISHED_GOODS_KEY });
  void invalidateWorkflowHistory(queryClient);
}
