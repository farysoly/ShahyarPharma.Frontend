import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionGrn, type GoodsReceiptDetailView } from '../../api';
import { GOODS_RECEIPT_ENTITY } from '../../permissions';

export function GoodsReceiptStatusActions({
  grn,
  onRecordChanged,
}: {
  readonly grn: GoodsReceiptDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionGrn();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <TransitionActions
          integrity={grn.integrity}
          transitions={grn.allowedTransitions ?? []}
          labelFor={(tr) => tr.code}
          pending={transition.isPending}
          onTransition={async (args) => {
            await transition.mutateAsync({
              id: grn.id,
              rowVersion: grn.rowVersion,
              body: {
                toStatus: destinationStatus(args.code),
                changeReason: args.reason === '' ? null : args.reason,
              },
            });
          }}
          onRecordChanged={onRecordChanged}
        />
      </div>
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('workflow.history')}</h3>
        <StatusTimeline entityType={GOODS_RECEIPT_ENTITY} entityId={grn.id} />
      </div>
    </section>
  );
}
