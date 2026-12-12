import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { MRP_KEY, RECEIVING_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { PURCHASING_KEY } from './queryKeys';

export function invalidatePurchasingQueries(queryClient: QueryClient): Promise<void> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: PURCHASING_KEY }),
    queryClient.invalidateQueries({ queryKey: RECEIVING_KEY }),
    queryClient.invalidateQueries({ queryKey: MRP_KEY }),
    queryClient.invalidateQueries({ queryKey: PICKER_KEY }),
    invalidateWorkflowHistory(queryClient),
  ]).then(() => undefined);
}
