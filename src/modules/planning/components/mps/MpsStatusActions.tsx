import { Can } from '@shahyar/gmp';

import { useCodeLabel } from '../../../../shared/labels';
import { StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionMps, type MpsVersionDetailView, type SignaturePayload } from '../../api';
import { MPS_VERSION_ENTITY, PLANNING_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';
import { transitionTarget } from '../../transitionTarget';

export function MpsStatusActions({
  mps,
  onRecordChanged,
}: {
  readonly mps: MpsVersionDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionMps();
  return (
    <WorkflowPanel
      actions={
        <Can permission={PLANNING_PERMISSIONS.mpsApprove}>
          <TransitionActions
            integrity={mps.integrity}
            transitions={mps.allowedTransitions ?? []}
            labelFor={(tr) => label('transition', tr.code)}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: mps.id,
                rowVersion: mps.rowVersion,
                body: {
                  toStatus: transitionTarget(mps.transitionTargets, args.code),
                  changeReason: args.reason === '' ? null : args.reason,
                  signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
                },
              });
            }}
            onRecordChanged={onRecordChanged}
          />
        </Can>
      }
      timeline={<StatusTimeline entityType={MPS_VERSION_ENTITY} entityId={mps.id} />}
    />
  );
}
