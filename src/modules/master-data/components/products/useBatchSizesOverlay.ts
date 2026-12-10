import { useMemo, useState } from 'react';

import type { AllowedBatchSizeView } from '../../api';

export interface BatchSizesOverlay {
  readonly creating: boolean;
  readonly editing: AllowedBatchSizeView | null;
  readonly deactivating: AllowedBatchSizeView | null;
  readonly blocking: boolean;
  readonly setCreating: (open: boolean) => void;
  readonly setEditing: (size: AllowedBatchSizeView | null) => void;
  readonly setDeactivating: (size: AllowedBatchSizeView | null) => void;
}

export function useBatchSizesOverlay(): BatchSizesOverlay {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<AllowedBatchSizeView | null>(null);
  const [deactivating, setDeactivating] = useState<AllowedBatchSizeView | null>(null);
  return useMemo(
    () => ({
      creating,
      editing,
      deactivating,
      blocking: creating || editing !== null || deactivating !== null,
      setCreating,
      setEditing,
      setDeactivating,
    }),
    [creating, deactivating, editing],
  );
}
