import type { ReactNode } from 'react';

interface PageHeaderProps {
  readonly title: string;
  readonly description?: string;
  /** Primary actions (create, provenance toggle...), shown at the end of the row. */
  readonly actions?: ReactNode;
}

/** Page title: 20px semibold on the start side, primary actions on the end side. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[20px] font-semibold leading-7 tracking-tight">{title}</h1>
        {description !== undefined && (
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">{description}</p>
        )}
      </div>
      {actions !== undefined && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

/** Card surface from the design brief: wraps a table or a form section. */
export function SectionCard({ children }: { readonly children: ReactNode }) {
  return <section className="sp-card rounded-xl p-4">{children}</section>;
}
