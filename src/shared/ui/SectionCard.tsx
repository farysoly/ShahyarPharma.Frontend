import type { ReactNode } from 'react';

/** Card surface from the design brief: wraps a table or a form section. */
export function SectionCard({ children }: { readonly children: ReactNode }) {
  return <section className="sp-card rounded-xl p-4">{children}</section>;
}
