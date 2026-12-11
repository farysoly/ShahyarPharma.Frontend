import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';

import { useCodeLabel } from '../../../shared/labels';
import { StatusChip } from '../../../shared/ui';
import { useStatusHistory, type StatusHistoryView } from '../api';
import { canViewWorkflowHistory } from '../permissions';

/** Append-only status history for one business entity (wf.StatusHistory). */
export function StatusTimeline({
  entityType,
  entityId,
}: {
  readonly entityType: string;
  readonly entityId: number | null;
}) {
  const { t } = useTranslation();
  const permissions = usePermissions();
  const allowed = canViewWorkflowHistory(permissions, entityType);
  const query = useStatusHistory(
    entityType,
    entityId,
    { page: 1, pageSize: 50, sort: '-occurredAtUtc' },
    allowed,
  );
  const rows = useMemo(() => query.data?.items ?? [], [query.data?.items]);

  if (!allowed) {
    return null;
  }
  if (query.isPending || (query.isFetching && rows.length === 0)) {
    return <Spinner label={t('app.loading')} />;
  }
  if (query.isError) {
    return <Alert variant="destructive">{problemMessage(query.error)}</Alert>;
  }
  if (query.isSuccess && !query.isFetching && rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('workflow.noHistory')}</p>;
  }

  return (
    <ol className="grid gap-3 border-s-2 border-border ps-4">
      {rows.map((row) => (
        <HistoryRow key={row.id} row={row} />
      ))}
    </ol>
  );
}

function HistoryRow({ row }: { readonly row: StatusHistoryView }) {
  const { label } = useCodeLabel();
  return (
    <li className="grid gap-1 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <time className="text-muted-foreground" dateTime={row.occurredAtUtc}>
          {formatJalaliDateTime(row.occurredAtUtc)}
        </time>
        {row.userName !== null && row.userName !== '' && (
          <span className="text-muted-foreground">{row.userName}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {row.fromCode !== null && row.fromCode !== '' && <StatusChip code={row.fromCode} />}
        <span aria-hidden>→</span>
        <StatusChip code={row.toCode} />
        {row.transitionCode !== null && row.transitionCode !== '' && (
          <span className="text-xs text-muted-foreground">{label('transition', row.transitionCode)}</span>
        )}
      </div>
      {row.reason !== null && row.reason !== '' && <p className="text-muted-foreground">{row.reason}</p>}
    </li>
  );
}
