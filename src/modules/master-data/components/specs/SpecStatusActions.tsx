import { Can } from '@shahyar/gmp';

import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionSpec, type SignaturePayload, type SpecDetailView } from '../../api';
import { MASTER_DATA_PERMISSIONS, SPEC_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function SpecStatusActions({
  spec,
  onRecordChanged,
}: {
  readonly spec: SpecDetailView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionSpec();
  return (
    <WorkflowPanel
      actions={
        <Can permission={MASTER_DATA_PERMISSIONS.specApprove}>
          <TransitionActions
            integrity={spec.integrity}
            transitions={spec.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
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
      }
      timeline={<StatusTimeline entityType={SPEC_ENTITY} entityId={spec.id} />}
    />
  );
}
