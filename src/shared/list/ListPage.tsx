import { problemMessage } from '@shahyar/api';
import { Alert, Spinner } from '@shahyar/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from './EmptyState';
import type { PageIconName } from './FilledIcon';
import { NoResults } from './NoResults';

export interface ListEmptyCopy {
  readonly icon: PageIconName;
  readonly title: string;
  readonly text: string;
  readonly cta?: string;
  readonly onCta?: () => void;
  readonly ctaTo?: string;
}

export function ListPage({
  title,
  actions,
  error,
  isLoading,
  isEmpty,
  empty,
  isFilteredEmpty,
  onClearFilters,
  filters,
  children,
}: {
  readonly title: string;
  readonly actions?: ReactNode;
  readonly error?: unknown;
  readonly isLoading: boolean;
  readonly isEmpty: boolean;
  readonly empty: ListEmptyCopy;
  readonly isFilteredEmpty: boolean;
  readonly onClearFilters: () => void;
  readonly filters?: ReactNode;
  readonly children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">{title}</h1>
        {actions !== undefined ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      {error !== undefined ? <Alert variant="destructive">{problemMessage(error)}</Alert> : null}
      {isLoading ? <Spinner label={t('app.loading')} /> : null}
      {!isLoading && isEmpty ? (
        <EmptyState
          icon={empty.icon}
          title={empty.title}
          text={empty.text}
          {...(empty.cta === undefined ? {} : { cta: empty.cta })}
          {...(empty.onCta === undefined ? {} : { onCta: empty.onCta })}
          {...(empty.ctaTo === undefined ? {} : { ctaTo: empty.ctaTo })}
        />
      ) : null}
      {!isLoading && !isEmpty ? (
        <>
          {filters}
          {isFilteredEmpty ? <NoResults onClear={onClearFilters} /> : children}
        </>
      ) : null}
    </div>
  );
}
