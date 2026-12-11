import type { QueryClient } from '@tanstack/react-query';

import { FINISHED_GOODS_KEY } from '../finished-goods';
import { PLANNING_KEY } from '../planning';
import { PRODUCTION_KEY } from '../production';
import { invalidateWorkflowHistory } from '../workflow';
import { QUALITY_ASSURANCE_KEY } from './queryKeys';

export function invalidateQualityAssuranceQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: QUALITY_ASSURANCE_KEY });
  void queryClient.invalidateQueries({ queryKey: PRODUCTION_KEY });
  void queryClient.invalidateQueries({ queryKey: PLANNING_KEY });
  void queryClient.invalidateQueries({ queryKey: FINISHED_GOODS_KEY });
  void invalidateWorkflowHistory(queryClient);
}
