import type { QueryClient } from '@tanstack/react-query';

import { PICKER_KEY } from '../../shared/pickers';
import { PURCHASING_KEY } from '../../shared/queryKeys';
import { invalidateWorkflowHistory } from '../workflow';
import { MRP_KEY } from './queryKeys';

export function invalidateMrpQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: MRP_KEY });
  void queryClient.invalidateQueries({ queryKey: PURCHASING_KEY });
  void queryClient.invalidateQueries({ queryKey: PICKER_KEY });
  void invalidateWorkflowHistory(queryClient);
}
