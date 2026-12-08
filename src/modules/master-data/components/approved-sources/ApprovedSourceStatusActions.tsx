import { Can } from '@shahyar/gmp';

import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionApprovedSource, type ApprovedSourceView, type SignaturePayload } from '../../api';
import { APPROVED_SOURCE_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function ApprovedSourceStatusActions({
  source,
  onRecordChanged,
}: {
  readonly source: ApprovedSourceView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionApprovedSource();
  return (
    <WorkflowPanel
      actions={
        <Can permission={MASTER_DATA_PERMISSIONS.aslApprove}>
          <TransitionActions
            integrity={source.integrity}
            transitions={source.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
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
      }
      timeline={<StatusTimeline entityType={APPROVED_SOURCE_ENTITY} entityId={source.id} />}
    />
  );
}
