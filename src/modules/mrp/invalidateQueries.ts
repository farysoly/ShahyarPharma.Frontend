import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { PURCHASING_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { MRP_KEY } from './queryKeys';

export function invalidateMrpQueries(queryClient: QueryClient): Promise<void> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: MRP_KEY }),
    queryClient.invalidateQueries({ queryKey: PURCHASING_KEY }),
    queryClient.invalidateQueries({ queryKey: PICKER_KEY }),
    invalidateWorkflowHistory(queryClient),
  ]).then(() => undefined);
}
