import { ProvenanceHint } from '@shahyar/compliance';
import { cn } from '@shahyar/lib';
import type { ReactNode } from 'react';

export function DetailSection({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className="grid gap-2">
      <h3 className="text-xs font-semibold text-muted-foreground">{title}</h3>
      <dl className="grid gap-3 sm:grid-cols-2">{children}</dl>
    </section>
  );
}

export function DetailProperty({
  label,
  field,
  entityType,
  empty = false,
  wide = false,
  children,
}: {
  readonly label: string;
  readonly field?: string;
  readonly entityType?: string;
  readonly empty?: boolean;
  readonly wide?: boolean;
  readonly children: ReactNode;
}) {
  const showHint = entityType !== undefined && field !== undefined;
  return (
    <div className={cn('rounded-lg border bg-muted/20 px-4 py-3', wide && 'sm:col-span-2')}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('mt-1 text-sm', empty ? 'font-normal text-muted-foreground' : 'font-medium')}>
        <div className="flex flex-wrap items-center gap-2">
          {children}
          {showHint ? <ProvenanceHint entityType={entityType} field={field} /> : null}
        </div>
      </dd>
    </div>
  );
}

export function EmptyValue() {
  return <span>—</span>;
}
