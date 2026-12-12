import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { INVENTORY_KEY, PRODUCTION_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { QC_KEY } from './queryKeys';

export function invalidateQcQueries(queryClient: QueryClient): Promise<void> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: QC_KEY }),
    queryClient.invalidateQueries({ queryKey: INVENTORY_KEY }),
    queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY }),
    queryClient.invalidateQueries({ queryKey: PICKER_KEY }),
    invalidateWorkflowHistory(queryClient),
  ]).then(() => undefined);
}
