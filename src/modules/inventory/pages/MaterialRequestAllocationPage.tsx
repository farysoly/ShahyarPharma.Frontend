import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useFefoProposal, useMaterialRequest } from '../api';
import { AllocationEditor } from '../components/allocation/AllocationEditor';
import { FefoProposalPanel } from '../components/allocation/FefoProposalPanel';
import { RequestHeaderFields } from '../components/allocation/RequestHeaderFields';
import { RequestStatusActions } from '../components/allocation/RequestStatusActions';
import { IssueNotePrintButton } from '../components/requests/IssueNotePrintButton';
import { integerFromUnknown } from '../formText';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function MaterialRequestAllocationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const requestId = integerFromUnknown(useParams({ strict: false }), 'requestId');
  const [propose, setPropose] = useState(false);
  const detail = useMaterialRequest(requestId);
  const fefo = useFefoProposal(requestId, propose);
  if (requestId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <Button
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => {
            void navigate({ to: '/inventory/material-requests' } as never);
          }}
        >
          {t('inventory.allocation.back')}
        </Button>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">{t('inventory.allocation.title')}</h1>
              <div className="flex flex-wrap items-center gap-2">
                {data.issueNoteId !== null && <IssueNotePrintButton issueNoteId={data.issueNoteId} />}
                <ProvenanceToggle />
              </div>
            </div>
            <RequestHeaderFields request={data} />
            <Can permission={INVENTORY_PERMISSIONS.requestManage}>
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                onClick={() => {
                  setPropose(true);
                }}
              >
                {t('inventory.allocation.propose')}
              </Button>
            </Can>
            {fefo.isError && <Alert variant="destructive">{problemMessage(fefo.error)}</Alert>}
            {fefo.data !== undefined && <FefoProposalPanel proposal={fefo.data} />}
            <AllocationEditor
              request={data}
              proposal={fefo.data}
              onSaved={() => {
                void detail.refetch();
              }}
            />
            <RequestStatusActions
              request={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
