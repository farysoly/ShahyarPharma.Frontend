import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../shared/ids';
import { BackToListLink, StatusChip } from '../../../shared/ui';
import { useBatchReleaseChecklist, useReleaseDecisions, type IntegrityView } from '../api';
import {
  RELEASE_ALREADY_RELEASED_DETAIL,
  ReleaseChecklistPanel,
} from '../components/release/ReleaseChecklistPanel';
import { ReleaseDecisionDialog } from '../components/release/ReleaseDecisionDialog';
import { integerFromUnknown } from '../formText';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../permissions';

type DecisionKind = 'RELEASE' | 'REJECT' | 'REWORK';

function integrityFor(
  map: Readonly<Record<string, IntegrityView>> | null | undefined,
  decision: DecisionKind,
): IntegrityView | null {
  if (map === null || map === undefined) return null;
  return map[decision] ?? null;
}

export function BatchReleasePage() {
  const { t } = useTranslation();
  const batchId = integerFromUnknown(useParams({ strict: false }), 'batchId');
  const checklist = useBatchReleaseChecklist(batchId);
  const history = useReleaseDecisions(batchId);
  const [decision, setDecision] = useState<DecisionKind | null>(null);
  if (batchId === null) return <p>{t('app.notFound')}</p>;
  const data = checklist.data;
  const sigMap = data?.signatureIntegrity ?? null;
  const decided =
    data !== undefined &&
    (data.batchStatusCode === 'REL' || data.batchStatusCode === 'REJ' || data.batchStatusCode === 'RWK');
  const released =
    history.data?.some((row) => row.decision === 'RELEASE') === true ||
    (data !== undefined &&
      data.items.some((item) => item.passed && item.detail === RELEASE_ALREADY_RELEASED_DETAIL));
  return (
    <>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <BackToListLink to="/production/batches/$batchId" params={{ batchId: toIdValue(batchId) }}>
            {t('qa.release.back')}
          </BackToListLink>
        </div>
        <h1 className="text-xl font-bold">{t('qa.release.title')}</h1>
        {checklist.isPending && <Spinner label={t('app.loading')} />}
        {checklist.isError && <Alert variant="destructive">{problemMessage(checklist.error)}</Alert>}
        {data !== undefined && (
          <>
            <p className="flex flex-wrap items-center gap-2">
              {data.batchNumber === null || data.batchNumber.trim() === '' ? (
                t('qa.release.noBatchNumber')
              ) : (
                <span dir="ltr" className="font-mono">
                  {data.batchNumber}
                </span>
              )}
              {data.batchStatusCode !== null && <StatusChip code={data.batchStatusCode} />}
            </p>
            {decided ? (
              <Alert>{t('qa.release.alreadyDecided')}</Alert>
            ) : data.allPassed ? (
              <Alert>{t('qa.release.allPassed')}</Alert>
            ) : (
              <Alert variant="warning">{t('qa.release.blocked')}</Alert>
            )}
            <h2 className="font-semibold">{t('qa.release.checklist')}</h2>
            <ReleaseChecklistPanel items={data.items} released={released} />
            {history.data !== undefined && history.data.length > 0 && (
              <section className="grid gap-2">
                <h2 className="font-semibold">{t('qa.release.history')}</h2>
                <ul className="grid gap-1 text-sm">
                  {history.data.map((row) => (
                    <li key={row.id} className="flex flex-wrap gap-2">
                      <span>
                        {row.decision === 'RELEASE'
                          ? t('qa.release.release')
                          : row.decision === 'REJECT'
                            ? t('qa.release.reject')
                            : t('qa.release.rework')}
                      </span>
                      <span>{formatJalaliDateTime(row.decidedAtUtc)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {!decided && (
              <div className="flex flex-wrap gap-2">
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.batchRelease}>
                  <Button
                    disabled={!data.allPassed}
                    onClick={() => {
                      setDecision('RELEASE');
                    }}
                  >
                    {t('qa.release.release')}
                  </Button>
                </Can>
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.batchReject}>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDecision('REJECT');
                    }}
                  >
                    {t('qa.release.reject')}
                  </Button>
                </Can>
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.batchReject}>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDecision('REWORK');
                    }}
                  >
                    {t('qa.release.rework')}
                  </Button>
                </Can>
              </div>
            )}
            {decision !== null && (
              <ReleaseDecisionDialog
                open
                onOpenChange={(open) => {
                  if (!open) setDecision(null);
                }}
                batchId={batchId}
                decision={decision}
                integrity={integrityFor(sigMap, decision)}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
