import { Can } from '@shahyar/gmp';

import { useCodeLabel } from '../../../../shared/labels';
import {
  destinationStatus,
  StatusTimeline,
  TransitionActions,
  WorkflowPanel,
  type OverlayParts,
  type TransitionOverlayState,
} from '../../../workflow';
import { useTransitionBom, type BomDetailView, type SignaturePayload } from '../../api';
import { BOM_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function BomStatusActions({
  bom,
  onRecordChanged,
  overlay,
  parts = 'all',
}: {
  readonly bom: BomDetailView;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionBom();
  const actions = (
    <Can permission={MASTER_DATA_PERMISSIONS.bomApprove}>
      <TransitionActions
        overlay={overlay}
        parts={parts}
        size="default"
        integrity={bom.integrity}
        transitions={bom.allowedTransitions ?? []}
        labelFor={(tr) => label('transition', tr.code)}
        pending={transition.isPending}
        onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
          await transition.mutateAsync({
            id: bom.id,
            rowVersion: bom.rowVersion,
            body: {
              toStatus: destinationStatus(args.code),
              changeReason: args.reason === '' ? null : args.reason,
              signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
            },
          });
        }}
        onRecordChanged={onRecordChanged}
      />
    </Can>
  );
  if (parts === 'dialogs') return actions;
  return (
    <WorkflowPanel
      actions={actions}
      timeline={<StatusTimeline entityType={BOM_ENTITY} entityId={bom.id} />}
    />
  );
}
