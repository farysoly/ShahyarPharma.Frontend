import { problemMessage } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { integerFromSearch, toIdValue } from '../../../shared/ids';
import { queryIsLoading, useEntityStatusSet } from '../../../shared/pickers';
import { BackToListLink } from '../../../shared/ui';
import { useFefoProposal, useMaterialRequest, type FefoProposalView } from '../api';
import { AllocationEditor } from '../components/allocation/AllocationEditor';
import { FefoProposalPanel } from '../components/allocation/FefoProposalPanel';
import { RequestHeaderFields } from '../components/allocation/RequestHeaderFields';
import { RequestStatusActions } from '../components/allocation/RequestStatusActions';
import { hasProposalRows } from '../components/allocation/allocationDraft';
import { IssueNotePrintButton } from '../components/requests/IssueNotePrintButton';
import { INVENTORY_PERMISSIONS, MATERIAL_REQUEST_ENTITY } from '../permissions';

export function MaterialRequestAllocationPage() {
  const { t } = useTranslation();
  const requestId = integerFromSearch(useParams({ strict: false }), 'requestId');
  const [appliedProposal, setAppliedProposal] = useState<{
    proposal: FefoProposalView;
    stamp: number;
  } | null>(null);
  const detail = useMaterialRequest(requestId);
  const propose = useFefoProposal();
  const { statuses } = useEntityStatusSet(MATERIAL_REQUEST_ENTITY);
  if (requestId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  const status = data === undefined ? undefined : statuses.find((row) => row.code === data.statusCode);
  const canAllocate = status !== undefined && status.isInitial && !status.isTerminal;
  const canOpenDispense =
    data !== undefined &&
    status !== undefined &&
    !status.isInitial &&
    !status.isTerminal &&
    data.lines.some((line) => line.allocations.length > 0);
  return (
    <>
      <div className="grid gap-4">
        <BackToListLink to="/inventory/material-requests">{t('inventory.allocation.back')}</BackToListLink>
        {queryIsLoading(detail) && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('inventory.allocation.title')}</h1>
              <div className="flex flex-wrap items-center gap-2">
                {canOpenDispense ? (
                  <Button asChild variant="outline" className="w-fit">
                    <Link to="/inventory/dispensing" search={{ id: data.id }}>
                      {t('inventory.allocation.goToDispense')}
                    </Link>
                  </Button>
                ) : null}
                {data.issueNoteId !== null && <IssueNotePrintButton issueNoteId={data.issueNoteId} />}
              </div>
            </div>
            <RequestHeaderFields request={data} />
            {canAllocate ? (
              <Can permission={INVENTORY_PERMISSIONS.requestManage}>
                <Button
                  type="button"
                  variant="outline"
                  className="w-fit"
                  disabled={propose.isPending}
                  onClick={() => {
                    propose.mutate(data.id, {
                      onSuccess: (proposal) => {
                        setAppliedProposal((prev) => ({
                          proposal,
                          stamp: (prev?.stamp ?? 0) + 1,
                        }));
                      },
                    });
                  }}
                >
                  {t('inventory.allocation.propose')}
                </Button>
              </Can>
            ) : null}
            {propose.isError && <Alert variant="destructive">{problemMessage(propose.error)}</Alert>}
            {appliedProposal !== null && <FefoProposalPanel proposal={appliedProposal.proposal} />}
            {appliedProposal !== null && hasProposalRows(appliedProposal.proposal) && (
              <Alert variant="default">{t('inventory.allocation.proposalApplied')}</Alert>
            )}
            <AllocationEditor
              key={`${data.rowVersion}:${toIdValue(appliedProposal?.stamp ?? 0)}`}
              request={data}
              initialProposal={appliedProposal?.proposal ?? null}
              fefoLines={appliedProposal?.proposal.lines ?? null}
              isDraft={canAllocate}
              onSaved={() => {
                setAppliedProposal(null);
              }}
            />
            <RequestStatusActions
              request={data}
              onRecordChanged={() => {
                setAppliedProposal(null);
              }}
            />
          </>
        )}
      </div>
    </>
  );
}
