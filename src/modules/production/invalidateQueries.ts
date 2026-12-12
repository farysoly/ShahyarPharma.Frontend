import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { FINISHED_GOODS_KEY, INVENTORY_KEY, PLANNING_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { PRODUCTION_KEY } from './queryKeys';

export function invalidateProductionQueries(queryClient: QueryClient): Promise<void> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY }),
    queryClient.invalidateQueries({ queryKey: PLANNING_KEY }),
    queryClient.invalidateQueries({ queryKey: INVENTORY_KEY }),
    queryClient.invalidateQueries({ queryKey: FINISHED_GOODS_KEY }),
    queryClient.invalidateQueries({ queryKey: PICKER_KEY }),
    invalidateWorkflowHistory(queryClient),
  ]).then(() => undefined);
}
