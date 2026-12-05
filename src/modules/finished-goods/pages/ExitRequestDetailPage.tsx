import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can, StatusBadge } from '@shahyar/gmp';
import { formatDecimal, formatInteger, formatJalaliDate } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useNavigate, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateDeliveryNote, useDeliveryNotes, useExitRequest } from '../api';
import { EditExitRequestDialog } from '../components/exit/EditExitRequestDialog';
import { ExitRequestStatusActions } from '../components/exit/ExitRequestStatusActions';
import { integerFromUnknown } from '../formText';
import { FINISHED_GOODS_PERMISSIONS } from '../permissions';

export function ExitRequestDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const id = integerFromUnknown(useParams({ strict: false }), 'exitRequestId');
  const detail = useExitRequest(id);
  const notes = useDeliveryNotes(id === null ? {} : { exitRequestId: id, page: 1, pageSize: 50 });
  const createDn = useCreateDeliveryNote();
  const [editing, setEditing] = useState(false);
  if (id === null) return <p>{t('app.notFound')}</p>;
  const data = detail.data;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link to="/finished-goods/exit-requests">{t('fg.exitDetail.back')}</Link>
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
              <div className="flex flex-wrap items-center gap-2">
                {data.statusCode === 'DRAFT' && (
                  <Can permission={FINISHED_GOODS_PERMISSIONS.exitManage}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditing(true);
                      }}
                    >
                      {t('fg.exitRequests.edit')}
                    </Button>
                  </Can>
                )}
                <StatusBadge isActive label={data.statusCode} />
              </div>
            </div>
            <p>
              {t('fg.exitRequests.customer')}: {data.customerName ?? ''}{' '}
              <span dir="ltr" className="font-mono">
                #{formatInteger(data.customerId)}
              </span>
            </p>
            <p>
              {t('fg.exitRequests.requestedDate')}: {formatJalaliDate(data.requestedDate)}
            </p>
            <ul className="grid gap-2">
              {data.lines.map((line) => (
                <li key={line.id} className="rounded border p-3 text-sm">
                  <span dir="ltr" className="font-mono">
                    {line.productName ?? formatInteger(line.productId)}
                  </span>
                  <span>
                    {' '}
                    · {t('fg.exitRequests.qtyPackages')}: {formatDecimal(line.qty)}
                  </span>
                  <span>
                    {' '}
                    · {t('fg.exitDetail.allocatedQty')}: {formatDecimal(line.allocatedQty)}
                  </span>
                  <span>
                    {' '}
                    · {t('fg.exitDetail.deliveredQty')}: {formatDecimal(line.deliveredQty)}
                  </span>
                </li>
              ))}
            </ul>
            <Can permission={FINISHED_GOODS_PERMISSIONS.exitApprove}>
              <ExitRequestStatusActions
                request={data}
                onRecordChanged={() => {
                  void detail.refetch();
                }}
              />
            </Can>
            <EditExitRequestDialog open={editing} onOpenChange={setEditing} request={data} />
            <section className="grid gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{t('fg.exitDetail.deliveryNotes')}</h2>
                {data.statusCode !== 'SHIPPED' && (
                  <Can permission={FINISHED_GOODS_PERMISSIONS.deliveryManage}>
                    <Button
                      disabled={createDn.isPending}
                      onClick={() => {
                        createDn.mutate(
                          { exitRequestId: data.id },
                          {
                            onSuccess: (created) => {
                              void navigate({
                                to: '/finished-goods/delivery-notes/$deliveryNoteId',
                                params: { deliveryNoteId: formatInteger(created.id) },
                              });
                            },
                          },
                        );
                      }}
                    >
                      {t('fg.exitDetail.createDeliveryNote')}
                    </Button>
                  </Can>
                )}
              </div>
              {createDn.isError && <Alert variant="destructive">{problemMessage(createDn.error)}</Alert>}
              {notes.isError && <Alert variant="destructive">{problemMessage(notes.error)}</Alert>}
              <ul className="grid gap-1">
                {(notes.data?.items ?? []).map((note) => (
                  <li key={note.id}>
                    <Link
                      to="/finished-goods/delivery-notes/$deliveryNoteId"
                      params={{ deliveryNoteId: formatInteger(note.id) }}
                      className="underline"
                    >
                      <span dir="ltr" className="font-mono">
                        {note.number}
                      </span>{' '}
                      · {note.statusCode}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
