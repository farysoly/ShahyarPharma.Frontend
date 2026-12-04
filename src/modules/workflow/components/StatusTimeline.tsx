import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';

import { useStatusHistory, type StatusHistoryView } from '../api';
import { canViewWorkflowHistory } from '../permissions';
import { statusColorToCss } from '../statusColorCss';

/** Append-only status history for one business entity (wf.StatusHistory). */
export function StatusTimeline({
  entityType,
  entityId,
  statusNames,
  statusColors,
}: {
  readonly entityType: string;
  readonly entityId: number | null;
  readonly statusNames?: Readonly<Record<string, string>>;
  readonly statusColors?: Readonly<Record<string, string>>;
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
  if (query.isPending) {
    return <Spinner label={t('app.loading')} />;
  }
  if (query.isError) {
    return <Alert variant="destructive">{problemMessage(query.error)}</Alert>;
  }
  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">{t('workflow.noHistory')}</p>;
  }

  return (
    <ol className="grid gap-3 border-s-2 border-border ps-4">
      {rows.map((row) => (
        <HistoryRow
          key={row.id}
          row={row}
          {...(statusNames === undefined ? {} : { statusNames })}
          {...(statusColors === undefined ? {} : { statusColors })}
        />
      ))}
    </ol>
  );
}

function HistoryRow({
  row,
  statusNames,
  statusColors,
}: {
  readonly row: StatusHistoryView;
  readonly statusNames?: Readonly<Record<string, string>>;
  readonly statusColors?: Readonly<Record<string, string>>;
}) {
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
        {row.fromCode !== null && row.fromCode !== '' && (
          <WorkflowStatusChip
            code={row.fromCode}
            name={statusNames?.[row.fromCode]}
            color={statusColors?.[row.fromCode]}
          />
        )}
        <span aria-hidden>→</span>
        <WorkflowStatusChip
          code={row.toCode}
          name={statusNames?.[row.toCode]}
          color={statusColors?.[row.toCode]}
        />
        {row.transitionCode !== null && row.transitionCode !== '' && (
          <span className="font-mono text-xs text-muted-foreground">{row.transitionCode}</span>
        )}
      </div>
      {row.reason !== null && row.reason !== '' && <p className="text-muted-foreground">{row.reason}</p>}
    </li>
  );
}

function WorkflowStatusChip({
  code,
  name,
  color,
}: {
  readonly code: string;
  readonly name?: string | undefined;
  readonly color?: string | undefined;
}) {
  const label = name ?? code;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium">
      {color !== undefined && color !== '' && (
        <span
          className="inline-block size-2.5 rounded-full"
          style={{ backgroundColor: statusColorToCss(color) }}
          aria-hidden
        />
      )}
      <span className="font-mono" dir="ltr">
        {code}
      </span>
      {name !== undefined && name !== code && <span className="text-muted-foreground">{label}</span>}
    </span>
  );
}
