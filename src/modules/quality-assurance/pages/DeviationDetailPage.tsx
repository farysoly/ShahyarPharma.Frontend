import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatInteger, formatJalaliDate, formatJalaliDateTime } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { destinationStatus, TransitionActions } from '../../workflow';
import {
  useAllowMinorRelease,
  useDeviation,
  useDeviationAllowedTransitions,
  useTransitionDeviation,
  type SignaturePayload,
} from '../api';
import { CloseDeviationDialog } from '../components/deviations/CloseDeviationDialog';
import { EditDeviationDialog } from '../components/deviations/EditDeviationDialog';
import { integerFromUnknown } from '../formText';
import { QUALITY_ASSURANCE_PERMISSIONS } from '../permissions';
import { toSignatureRequest } from '../signature';

export function DeviationDetailPage() {
  const { t } = useTranslation();
  const id = integerFromUnknown(useParams({ strict: false }), 'deviationId');
  const detail = useDeviation(id);
  const allowMinor = useAllowMinorRelease();
  const allowed = useDeviationAllowedTransitions(id);
  const transition = useTransitionDeviation();
  const [closing, setClosing] = useState(false);
  const [editing, setEditing] = useState(false);
  if (id === null) return <p>{t('app.notFound')}</p>;
  const data = detail.data;
  const open = data !== undefined && data.statusCode !== 'CLOSED';
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to="/quality-assurance/deviations">{t('qa.deviations.title')}</Link>
          <ProvenanceToggle />
        </div>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">
                <span dir="ltr" className="font-mono">
                  {data.number}
                </span>
              </h1>
              <StatusBadge isActive={open} label={data.statusCode} />
            </div>
            {data.dueDate === null && <Alert variant="warning">{t('qa.deviations.dueDateMissing')}</Alert>}
            <dl className="grid gap-2 text-sm">
              <div className="grid grid-cols-[9rem_1fr] gap-2">
                <dt>{t('qa.deviations.class')}</dt>
                <dd dir="ltr" className="font-mono">
                  {data.classCode}
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-2">
                <dt>{t('qa.deviations.ref')}</dt>
                <dd dir="ltr" className="font-mono">
                  {data.refType} #{formatInteger(data.refId)}
                </dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-2">
                <dt>{t('qa.deviations.dueDate')}</dt>
                <dd>{formatJalaliDate(data.dueDate)}</dd>
              </div>
              <div className="grid grid-cols-[9rem_1fr] gap-2">
                <dt>{t('qa.deviations.description')}</dt>
                <dd>{data.description}</dd>
              </div>
              {data.closedAtUtc !== null && (
                <div className="grid grid-cols-[9rem_1fr] gap-2">
                  <dt>{t('qa.deviations.close')}</dt>
                  <dd>{formatJalaliDateTime(data.closedAtUtc)}</dd>
                </div>
              )}
            </dl>
            {open && (
              <div className="flex flex-wrap gap-2">
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.deviationManage}>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditing(true);
                    }}
                  >
                    {t('app.edit')}
                  </Button>
                </Can>
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.deviationManage}>
                  <TransitionActions
                    integrity={data.integrity}
                    transitions={allowed.data ?? data.allowedTransitions ?? []}
                    labelFor={(tr) => tr.code}
                    pending={transition.isPending}
                    onTransition={async (args: {
                      code: string;
                      reason: string;
                      signature?: SignaturePayload;
                    }) => {
                      await transition.mutateAsync({
                        id: data.id,
                        rowVersion: data.versionNumber,
                        body: {
                          toStatusCode: destinationStatus(args.code),
                          reason: args.reason === '' ? null : args.reason,
                          signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
                          closureSummary: null,
                        },
                      });
                    }}
                    onRecordChanged={() => {
                      void detail.refetch();
                    }}
                  />
                </Can>
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.deviationClose}>
                  <Button
                    onClick={() => {
                      setClosing(true);
                    }}
                  >
                    {t('qa.deviations.close')}
                  </Button>
                </Can>
                <Can permission={QUALITY_ASSURANCE_PERMISSIONS.deviationClose}>
                  <Button
                    variant="outline"
                    disabled={allowMinor.isPending || data.minorReleaseAllowed}
                    onClick={() => {
                      allowMinor.mutate({
                        id: data.id,
                        rowVersion: data.versionNumber,
                        body: { reason: t('qa.deviations.allowMinor') },
                      });
                    }}
                  >
                    {t('qa.deviations.allowMinor')}
                  </Button>
                </Can>
              </div>
            )}
            {allowMinor.isError && <Alert variant="destructive">{problemMessage(allowMinor.error)}</Alert>}
            <CloseDeviationDialog open={closing} onOpenChange={setClosing} deviation={data} />
            <EditDeviationDialog open={editing} onOpenChange={setEditing} deviation={data} />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
