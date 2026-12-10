import type { ReactNode } from 'react';

/** One editor line: item | qty | unit | remove, never a 90px stacked card. */
export function FormLineRow({ children }: { readonly children: ReactNode }) {
  return (
    <div className="grid w-full grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(12rem,1.6fr)_minmax(8rem,0.7fr)_minmax(8rem,0.7fr)_auto]">
      {children}
    </div>
  );
}
