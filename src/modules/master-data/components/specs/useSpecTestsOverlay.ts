import { useMemo, useState } from 'react';

import type { SpecTestView } from '../../api';

export interface SpecTestsOverlay {
  readonly creating: boolean;
  readonly editing: SpecTestView | null;
  readonly deactivating: SpecTestView | null;
  readonly blocking: boolean;
  readonly setCreating: (open: boolean) => void;
  readonly setEditing: (test: SpecTestView | null) => void;
  readonly setDeactivating: (test: SpecTestView | null) => void;
}

export function useSpecTestsOverlay(): SpecTestsOverlay {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<SpecTestView | null>(null);
  const [deactivating, setDeactivating] = useState<SpecTestView | null>(null);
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
