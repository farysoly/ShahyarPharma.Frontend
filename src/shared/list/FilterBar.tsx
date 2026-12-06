import type { ReactNode } from 'react';

export function FilterBar({ children }: { readonly children: ReactNode }) {
  return <div className="flex flex-wrap items-end gap-3">{children}</div>;
}
