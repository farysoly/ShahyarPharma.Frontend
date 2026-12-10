import { useDebouncedValue } from '@shahyar/hooks';
import { useState } from 'react';

export function useListSearch(initial = '') {
  const [term, setTerm] = useState(initial);
  const search = useDebouncedValue(term.trim());
  return { term, setTerm, search, isActive: search !== '' };
}
