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
import { useTransitionSpec, type SignaturePayload, type SpecDetailView } from '../../api';
import { MASTER_DATA_PERMISSIONS, SPEC_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function SpecStatusActions({
  spec,
  onRecordChanged,
  overlay,
  parts = 'all',
}: {
  readonly spec: SpecDetailView;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionSpec();
  const actions = (
    <Can permission={MASTER_DATA_PERMISSIONS.specApprove}>
      <TransitionActions
        overlay={overlay}
        parts={parts}
        integrity={spec.integrity}
        transitions={spec.allowedTransitions ?? []}
        labelFor={(tr) => label('transition', tr.code)}
        pending={transition.isPending}
        onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
          await transition.mutateAsync({
            id: spec.id,
            rowVersion: spec.rowVersion,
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
      timeline={<StatusTimeline entityType={SPEC_ENTITY} entityId={spec.id} />}
    />
  );
}
