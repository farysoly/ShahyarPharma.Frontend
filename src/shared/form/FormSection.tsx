import type { ReactNode } from 'react';

/** Logical field group: small title and a hairline, full dialog width. */
export function FormSection({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="col-span-full grid gap-4">
      <h3 className="border-b border-border pb-1 text-xs font-semibold text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
