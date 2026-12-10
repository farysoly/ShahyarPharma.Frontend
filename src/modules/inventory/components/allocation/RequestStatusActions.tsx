import { useCodeLabel } from '../../../../shared/labels';
import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionMaterialRequest, type MaterialRequestView } from '../../api';
import { MATERIAL_REQUEST_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function RequestStatusActions({
  request,
  onRecordChanged,
}: {
  readonly request: MaterialRequestView;
  readonly onRecordChanged: () => void;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionMaterialRequest();
  const allowed = request.allowedTransitions;
  return (
    <WorkflowPanel
      {...(allowed.length > 0
        ? {
            actions: (
              <TransitionActions
                integrity={request.integrity}
                transitions={allowed}
                labelFor={(tr) => label('transition', tr.code)}
                pending={transition.isPending}
                onTransition={async (args) => {
                  await transition.mutateAsync({
                    id: request.id,
                    rowVersion: request.rowVersion,
                    body: {
                      toStatus: destinationStatus(args.code),
                      changeReason: args.reason === '' ? null : args.reason,
                      signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
                    },
                  });
                }}
                onRecordChanged={onRecordChanged}
              />
            ),
          }
        : {})}
      timeline={<StatusTimeline entityType={MATERIAL_REQUEST_ENTITY} entityId={request.id} />}
    />
  );
}
