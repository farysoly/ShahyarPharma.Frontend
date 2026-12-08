import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionGrn, type GoodsReceiptDetailView } from '../../api';
import { GOODS_RECEIPT_ENTITY } from '../../permissions';

export function GoodsReceiptStatusActions({
  grn,
  onRecordChanged,
}: {
  readonly grn: GoodsReceiptDetailView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionGrn();
  return (
    <WorkflowPanel
      actions={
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
      }
      timeline={<StatusTimeline entityType={GOODS_RECEIPT_ENTITY} entityId={grn.id} />}
    />
  );
}
