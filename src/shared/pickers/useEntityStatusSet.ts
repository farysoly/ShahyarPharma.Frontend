import { usePickerStatusSet, usePickerStatusSets } from './api/workflow';
import { queryIsLoading } from './query';

export interface EntityStatus {
  readonly code: string;
  readonly isInitial: boolean;
  readonly isTerminal: boolean;
  readonly systemMeaning: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export function useEntityStatusSet(
  entityType: string,
  enabled = true,
): {
  readonly statuses: readonly EntityStatus[];
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly error: unknown;
} {
  const sets = usePickerStatusSets(enabled);
  const setId = (sets.data?.items ?? []).find((row) => row.entityType === entityType)?.id ?? null;
  const detail = usePickerStatusSet(setId, enabled);
  return {
    statuses: detail.data?.statuses ?? [],
    isPending: queryIsLoading(sets) || queryIsLoading(detail),
    isError: sets.isError || detail.isError,
    error: sets.error ?? detail.error,
  };
}
