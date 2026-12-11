import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { BackToListLink } from '../../../shared/ui';
import { useFefoProposal, useMaterialRequest, type FefoProposalView } from '../api';
import { AllocationEditor } from '../components/allocation/AllocationEditor';
import { FefoProposalPanel } from '../components/allocation/FefoProposalPanel';
import { RequestHeaderFields } from '../components/allocation/RequestHeaderFields';
import { RequestStatusActions } from '../components/allocation/RequestStatusActions';
import { hasProposalRows } from '../components/allocation/allocationDraft';
import { IssueNotePrintButton } from '../components/requests/IssueNotePrintButton';
import { integerFromUnknown } from '../formText';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function MaterialRequestAllocationPage() {
  const { t } = useTranslation();
  const requestId = integerFromUnknown(useParams({ strict: false }), 'requestId');
  const [appliedProposal, setAppliedProposal] = useState<{
    proposal: FefoProposalView;
    stamp: number;
  } | null>(null);
  const detail = useMaterialRequest(requestId);
  const fefo = useFefoProposal(requestId);
  if (requestId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  return (
    <>
      <div className="grid gap-4">
        <BackToListLink to="/inventory/material-requests">{t('inventory.allocation.back')}</BackToListLink>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('inventory.allocation.title')}</h1>
              <div className="flex flex-wrap items-center gap-2">
                {data.issueNoteId !== null && <IssueNotePrintButton issueNoteId={data.issueNoteId} />}
              </div>
            </div>
            <RequestHeaderFields request={data} />
            <Can permission={INVENTORY_PERMISSIONS.requestManage}>
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                disabled={fefo.isFetching}
                onClick={() => {
                  void fefo.refetch().then((result) => {
                    if (!result.isSuccess || result.data === undefined) {
                      return;
                    }
                    setAppliedProposal((prev) => ({
                      proposal: result.data,
                      stamp: (prev?.stamp ?? 0) + 1,
                    }));
                  });
                }}
              >
                {t('inventory.allocation.propose')}
              </Button>
            </Can>
            {fefo.isError && <Alert variant="destructive">{problemMessage(fefo.error)}</Alert>}
            {appliedProposal !== null && <FefoProposalPanel proposal={appliedProposal.proposal} />}
            {appliedProposal !== null && hasProposalRows(appliedProposal.proposal) && (
              <Alert variant="default">{t('inventory.allocation.proposalApplied')}</Alert>
            )}
            <AllocationEditor
              key={`${data.rowVersion}:${appliedProposal?.stamp ?? 0}`}
              request={data}
              initialProposal={appliedProposal?.proposal ?? null}
              onSaved={() => {
                void detail.refetch().then(() => {
                  setAppliedProposal(null);
                });
              }}
            />
            <RequestStatusActions
              request={data}
              onRecordChanged={() => {
                void detail.refetch().then(() => {
                  setAppliedProposal(null);
                });
              }}
            />
          </>
        )}
      </div>
    </>
  );
}
