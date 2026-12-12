import { useSearch } from '@tanstack/react-router';
import { useState } from 'react';

import { integerFromSearch } from './integerSearch';

/** Selected row id from `?id=`; follows URL changes on the same page. */
export function useSearchSelectedId(): {
  readonly id: number | null;
  readonly setId: (id: number | null) => void;
} {
  const searchId = integerFromSearch(useSearch({ strict: false }), 'id');
  const [selected, setSelected] = useState<number | null>(searchId);
  const [seenSearchId, setSeenSearchId] = useState(searchId);
  if (searchId !== seenSearchId) {
    setSeenSearchId(searchId);
    if (searchId !== null) setSelected(searchId);
  }
  return { id: selected, setId: setSelected };
}
