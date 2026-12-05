import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { JalaliDateField } from '@shahyar/form-fields';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useAllocateDeliveryNote,
  useDeliveryNote,
  useExitRequest,
  type AllocateDeliveryNoteResult,
} from '../api';
import { DeliveryNoteLinesEditor } from '../components/delivery/DeliveryNoteLinesEditor';
import { DeliveryNotePrintButton } from '../components/delivery/DeliveryNotePrintButton';
import { FefoProposalPanel } from '../components/delivery/FefoProposalPanel';
import { PostDeliveryNoteDialog } from '../components/delivery/PostDeliveryNoteDialog';
import { integerFromUnknown, todayIsoDate } from '../formText';
import { FINISHED_GOODS_PERMISSIONS } from '../permissions';

export function DeliveryNotePage() {
  const { t } = useTranslation();
  const id = integerFromUnknown(useParams({ strict: false }), 'deliveryNoteId');
  const detail = useDeliveryNote(id);
  const data = detail.data;
  const request = useExitRequest(data?.exitRequestId ?? null);
  const allocate = useAllocateDeliveryNote();
  const [dispatchDate, setDispatchDate] = useState(todayIsoDate);
  const [proposal, setProposal] = useState<AllocateDeliveryNoteResult | undefined>(undefined);
  const [posting, setPosting] = useState(false);
  if (id === null) return <p>{t('app.notFound')}</p>;
  const activeLines = data?.lines.filter((line) => !line.isCancelled) ?? [];
  const canEdit = data?.verifiedAtUtc === null && data.statusCode !== 'POSTED';
  const canPost = canEdit && activeLines.length > 0;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        {data !== undefined && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              to="/finished-goods/exit-requests/$exitRequestId"
              params={{ exitRequestId: formatInteger(data.exitRequestId) }}
            >
              {t('fg.delivery.back')}
            </Link>
            <ProvenanceToggle />
          </div>
        )}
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
              <div className="flex flex-wrap items-center gap-2">
                <DeliveryNotePrintButton deliveryNoteId={data.id} />
                <StatusBadge isActive label={data.statusCode} />
              </div>
            </div>
            <p>
              {t('fg.exitRequests.number')}: {data.exitRequestNumber ?? formatInteger(data.exitRequestId)}
            </p>
            <p>
              {t('fg.exitRequests.customer')}: {data.customerName ?? ''}{' '}
              <span dir="ltr" className="font-mono">
                #{formatInteger(data.customerId)}
              </span>
            </p>
            {data.dispatchedDate !== null && (
              <p>
                {t('fg.delivery.dispatchedDate')}: {formatJalaliDate(data.dispatchedDate)}
              </p>
            )}
            <ul className="grid gap-1 text-sm">
              {activeLines.map((line) => (
                <li key={line.id} className="flex flex-wrap gap-2">
                  <span dir="ltr" className="font-mono">
                    {line.fgLotNumber}
                  </span>
                  <span>{formatDecimal(line.qty)}</span>
                  <span>{formatJalaliDate(line.expiryDate)}</span>
                  <span>{line.isFefo ? t('fg.delivery.isFefo') : line.nonFefoReasonCode}</span>
                  {line.remainingShelfLifeDays !== null && (
                    <span>{formatInteger(line.remainingShelfLifeDays)}</span>
                  )}
                </li>
              ))}
            </ul>
            {canEdit && (
              <>
                <Can permission={FINISHED_GOODS_PERMISSIONS.deliveryManage}>
                  <div className="flex flex-wrap items-end gap-2">
                    <JalaliDateField
                      id="dn-dispatch-date"
                      label={t('fg.delivery.dispatchedDate')}
                      value={dispatchDate}
                      onChange={setDispatchDate}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={allocate.isPending}
                      onClick={() => {
                        allocate.mutate(
                          { id: data.id, body: { exitRequestLineId: null, dispatchDate } },
                          { onSuccess: setProposal },
                        );
                      }}
                    >
                      {t('fg.delivery.propose')}
                    </Button>
                  </div>
                </Can>
                {allocate.isError && <Alert variant="destructive">{problemMessage(allocate.error)}</Alert>}
                {proposal !== undefined && <FefoProposalPanel proposal={proposal} />}
                <DeliveryNoteLinesEditor
                  note={data}
                  request={request.data}
                  proposal={proposal}
                  dispatchDate={dispatchDate}
                  onSaved={() => {
                    void detail.refetch();
                  }}
                />
              </>
            )}
            {canPost && (
              <Can permission={FINISHED_GOODS_PERMISSIONS.deliveryVerify}>
                <Button
                  type="button"
                  onClick={() => {
                    setPosting(true);
                  }}
                >
                  {t('fg.delivery.post')}
                </Button>
              </Can>
            )}
            <PostDeliveryNoteDialog open={posting} onOpenChange={setPosting} note={data} />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
