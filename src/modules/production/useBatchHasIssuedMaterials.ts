import { useQuery } from '@tanstack/react-query';

import { getMaterialRequest, listMaterialRequests } from '../inventory';
import { PRODUCTION_KEY } from './queryKeys';

/** GET /v1/inventory/material-requests — `PageQuery.MaxPageSize`. */
const MATERIAL_REQUESTS_PAGE_SIZE_CAP = 200;

/** True when this planned batch already has an issue note (start gate). */
export function useBatchHasIssuedMaterials(plannedBatchId: number, enabled = true) {
  const query = useQuery({
    queryKey: [...PRODUCTION_KEY, 'issued-materials', plannedBatchId],
    enabled,
    queryFn: async ({ signal }) => {
      const page = await listMaterialRequests(
        { plannedBatchId, page: 1, pageSize: MATERIAL_REQUESTS_PAGE_SIZE_CAP },
        { signal },
      );
      const details = await Promise.all(page.items.map((row) => getMaterialRequest(row.id, { signal })));
      return details.some((row) => row.issueNoteId !== null);
    },
  });
  const checkFailed = enabled && query.isError;
  const hasIssued = checkFailed ? false : query.data === true;
  const ready = !enabled || !query.isLoading;
  return { ready, hasIssued, checkFailed };
}
