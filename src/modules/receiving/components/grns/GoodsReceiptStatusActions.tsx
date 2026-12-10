import { useCodeLabel } from '../../../../shared/labels';
import {
  destinationStatus,
  StatusTimeline,
  TransitionActions,
  WorkflowPanel,
  type OverlayParts,
  type TransitionOverlayState,
} from '../../../workflow';
import { useTransitionGrn, type GoodsReceiptDetailView } from '../../api';
import { GOODS_RECEIPT_ENTITY } from '../../permissions';

export function GoodsReceiptStatusActions({
  grn,
  onRecordChanged,
  overlay,
  parts = 'all',
}: {
  readonly grn: GoodsReceiptDetailView;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionGrn();
  const actions = (
    <TransitionActions
      overlay={overlay}
      parts={parts}
      integrity={grn.integrity}
      transitions={grn.allowedTransitions ?? []}
      labelFor={(tr) => label('transition', tr.code)}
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
  );
  if (parts === 'dialogs') return actions;
  return (
    <WorkflowPanel
      actions={actions}
      timeline={<StatusTimeline entityType={GOODS_RECEIPT_ENTITY} entityId={grn.id} />}
    />
  );
}
