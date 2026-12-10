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
import { useTransitionApprovedSource, type ApprovedSourceView, type SignaturePayload } from '../../api';
import { APPROVED_SOURCE_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function ApprovedSourceStatusActions({
  source,
  onRecordChanged,
  overlay,
  parts = 'all',
}: {
  readonly source: ApprovedSourceView;
  readonly onRecordChanged: () => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionApprovedSource();
  const actions = (
    <Can permission={MASTER_DATA_PERMISSIONS.aslApprove}>
      <TransitionActions
        overlay={overlay}
        parts={parts}
        integrity={source.integrity}
        transitions={source.allowedTransitions ?? []}
        labelFor={(tr) => label('transition', tr.code)}
        pending={transition.isPending}
        onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
          await transition.mutateAsync({
            id: source.id,
            rowVersion: source.rowVersion,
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
      timeline={<StatusTimeline entityType={APPROVED_SOURCE_ENTITY} entityId={source.id} />}
    />
  );
}
