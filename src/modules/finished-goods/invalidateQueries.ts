import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { INVENTORY_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { FINISHED_GOODS_KEY } from './queryKeys';

export function invalidateFinishedGoodsQueries(queryClient: QueryClient): Promise<void> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: FINISHED_GOODS_KEY }),
    queryClient.invalidateQueries({ queryKey: INVENTORY_KEY }),
    queryClient.invalidateQueries({ queryKey: PICKER_KEY }),
    invalidateWorkflowHistory(queryClient),
  ]).then(() => undefined);
}
