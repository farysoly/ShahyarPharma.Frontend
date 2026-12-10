import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import type { UseQueryResult } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { formatInteger } from '@shahyar/lib';
import { Spinner } from '@shahyar/ui';

interface CountCardProps {
  readonly label: string;
  readonly query: UseQueryResult<number>;
  readonly to: string;
  readonly tone: 'info' | 'warning' | 'danger' | 'success' | 'violet' | 'muted';
}

export function CountCard({ label, query, to, tone }: CountCardProps) {
  const { t } = useTranslation();
  return (
    <Link to={to} className="sp-card block h-full rounded-xl p-4 transition-shadow hover:shadow-md">
      <div className="text-[12px] text-muted-foreground">{label}</div>
      {query.isPending ? (
        <div className="mt-2">
          <Spinner label={t('app.loading')} />
        </div>
      ) : query.isError ? (
        <p className="mt-2 text-[12px] text-destructive">{problemMessage(query.error)}</p>
      ) : (
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-[26px] font-bold tracking-tight">{formatInteger(query.data)}</span>
          <span className={`size-2 rounded-full nav-tone-${tone}`} />
        </div>
      )}
    </Link>
  );
}

export function PanelCard({
  title,
  hint,
  children,
}: {
  readonly title: string;
  readonly hint?: string;
  readonly children: ReactNode;
}) {
  return (
    <section className="sp-card h-full rounded-xl p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-[14px] font-semibold">{title}</h2>
        {hint !== undefined && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </section>
  );
}
