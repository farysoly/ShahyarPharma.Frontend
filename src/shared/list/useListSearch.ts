import { useDebouncedValue } from '@shahyar/hooks';
import { useState } from 'react';

export function useListSearch() {
  const [term, setTerm] = useState('');
  const search = useDebouncedValue(term.trim());
  return { term, setTerm, search, isActive: search !== '' };
}
