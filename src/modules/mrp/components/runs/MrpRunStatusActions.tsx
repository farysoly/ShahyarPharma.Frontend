import { Can } from '@shahyar/gmp';

import { useCodeLabel } from '../../../../shared/labels';
import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionMrpRun, type MrpRunDetailView, type SignaturePayload } from '../../api';
import { MRP_PERMISSIONS, MRP_RUN_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function MrpRunStatusActions({
  run,
  onRecordChanged,
}: {
  readonly run: MrpRunDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionMrpRun();
  return (
    <WorkflowPanel
      actions={
        <Can permission={MRP_PERMISSIONS.runConfirm}>
          <TransitionActions
            integrity={run.integrity}
            transitions={run.allowedTransitions ?? []}
            labelFor={(tr) => label('transition', tr.code)}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: run.id,
                rowVersion: run.rowVersion,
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
      timeline={<StatusTimeline entityType={MRP_RUN_ENTITY} entityId={run.id} />}
    />
  );
}
