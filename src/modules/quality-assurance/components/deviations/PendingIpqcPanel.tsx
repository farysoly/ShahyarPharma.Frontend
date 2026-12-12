import { isApiError, problemMessage } from '@shahyar/api';
import { Link } from '@tanstack/react-router';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatRefKind, useCodeLabel } from '../../../../shared/labels';
import { controlPointCaption } from '../../../ipqc';
import { useCreateDeviationFromIpqc, usePendingIpqc, type IpqcPendingDeviationItem } from '../../api';

export function PendingIpqcPanel() {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const pending = usePendingIpqc();
  const create = useCreateDeviationFromIpqc();
  const [classCode, setClassCode] = useState('MAJOR');
  const [activeId, setActiveId] = useState<number | null>(null);
  const seriesMissing =
    create.isError && isApiError(create.error) && create.error.code === 'reference.number_series.not_found';
  const rows = pending.data ?? [];
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {pending.isError && <Alert variant="destructive">{problemMessage(pending.error)}</Alert>}
      {seriesMissing && (
        <Alert variant="warning">
          {t('qa.deviations.seriesMissing')}{' '}
          <Link to="/settings/number-series" className="underline">
            {t('ref.series.openPage')}
          </Link>
        </Alert>
      )}
      {create.isError && !seriesMissing && (
        <Alert variant="destructive">{problemMessage(create.error)}</Alert>
      )}
      <LookupSelect
        id="qa-pending-class"
        label={t('qa.deviations.class')}
        typeCode="deviationClasses"
        value={classCode}
        onChange={setClassCode}
        required
      />
      {rows.length === 0 && !pending.isFetching ? <p>{t('qa.deviations.pendingEmpty')}</p> : null}
      <ul className="grid gap-2">
        {rows.map((row: IpqcPendingDeviationItem) => (
          <li
            key={row.ipqcDecisionId}
            className="flex flex-wrap items-center justify-between gap-2 rounded border p-3"
          >
            <div className="grid gap-1 text-sm">
              <span>
                <span dir="ltr" className="font-mono">
                  {row.number}
                </span>
                {' · '}
                {controlPointCaption(t, row.controlPoint)}
              </span>
              <span>{formatRefKind(label('refKind', row.refType), row.refNumber)}</span>
              <span>{row.finding}</span>
            </div>
            <Button
              type="button"
              disabled={create.isPending || classCode === ''}
              onClick={() => {
                setActiveId(row.ipqcDecisionId);
                create.mutate({
                  ipqcDecisionId: row.ipqcDecisionId,
                  body: {
                    classCode,
                    refType: row.refType,
                    refId: row.refId,
                    description: row.finding,
                    immediateAction: null,
                    registeredDate: null,
                  },
                });
              }}
            >
              {activeId === row.ipqcDecisionId && create.isPending
                ? t('app.loading')
                : t('qa.deviations.fromIpqc')}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
