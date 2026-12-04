import type { QueryClient } from '@tanstack/react-query';

import { INVENTORY_KEY } from './queryKeys';

export function invalidateInventoryQueries(queryClient: QueryClient): Promise<void> {
  return queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
}
