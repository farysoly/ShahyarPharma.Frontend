import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { formatDecimal, formatJalaliDate, formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { useLotQcDecisions, useTestResults } from '../../api';
import { QUALITY_CONTROL_PERMISSIONS } from '../../permissions';
import { QcDecisionDialog } from './QcDecisionDialog';

export function QcDecisionPanel({
  lotId,
  lotRowVersion,
  integrity,
}: {
  readonly lotId: number;
  readonly lotRowVersion: string;
  readonly integrity: { readonly version: number; readonly hash: string } | null;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const history = useLotQcDecisions(lotId);
  const results = useTestResults({ lotId, page: 1, pageSize: 1 });
  const noResults = results.isSuccess && !results.isPlaceholderData && results.data.total === 0;
  const [kind, setKind] = useState<string | null>(null);
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <h2 className="font-semibold">{t('qc.decision.title')}</h2>
      {history.isError && <Alert variant="destructive">{problemMessage(history.error)}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Can permission={QUALITY_CONTROL_PERMISSIONS.lotRelease}>
          <div className="grid gap-1">
            <Button
              disabled={results.isPlaceholderData || noResults}
              onClick={() => {
                setKind('RELEASE');
              }}
            >
              {t('qc.decision.release')}
            </Button>
            {results.isError ? (
              <p className="text-sm text-muted-foreground">{t('qc.decision.resultsCheckFailed')}</p>
            ) : null}
            {noResults ? (
              <p className="text-sm text-muted-foreground">{t('qc.decision.needResults')}</p>
            ) : null}
          </div>
        </Can>
        <Can permission={QUALITY_CONTROL_PERMISSIONS.lotReject}>
          <Button
            variant="outline"
            onClick={() => {
              setKind('REJECT');
            }}
          >
            {t('qc.decision.reject')}
          </Button>
        </Can>
      </div>
      <h3 className="font-semibold">{t('qc.decision.history')}</h3>
      <ul className="grid gap-2 text-sm">
        {(history.data ?? []).map((row) => {
          const decisionText = label('qcDecision', row.decision);
          return (
            <li key={row.id} className="flex flex-wrap gap-2 rounded-md border border-border p-2">
              <span>{decisionText === '' ? '—' : decisionText}</span>
              <span>{row.assay === null ? '' : formatDecimal(row.assay)}</span>
              <span>{row.retestDate === null ? '' : formatJalaliDate(row.retestDate)}</span>
              <span>{row.reason ?? ''}</span>
              <span>{row.audit.createdBy?.name ?? '—'}</span>
              <span>{formatJalaliDateTime(row.decidedAtUtc)}</span>
            </li>
          );
        })}
      </ul>
      {kind !== null && (
        <QcDecisionDialog
          open
          onOpenChange={(open) => {
            if (!open) setKind(null);
          }}
          lotId={lotId}
          lotRowVersion={lotRowVersion}
          integrity={integrity}
          decision={kind}
        />
      )}
    </section>
  );
}
