import { useCodeLabel } from '../../../../shared/labels';
import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionLot, type LotDetailView } from '../../api';
import { LOT_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function LotStatusActions({
  lot,
  onRecordChanged,
}: {
  readonly lot: LotDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { label } = useCodeLabel();
  const transition = useTransitionLot();
  const allowed = lot.allowedTransitions ?? [];
  return (
    <WorkflowPanel
      {...(allowed.length > 0
        ? {
            actions: (
              <TransitionActions
                integrity={lot.integrity}
                transitions={allowed}
                labelFor={(tr) => label('transition', tr.code)}
                pending={transition.isPending}
                onTransition={async (args) => {
                  await transition.mutateAsync({
                    id: lot.id,
                    rowVersion: lot.rowVersion,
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
      timeline={<StatusTimeline entityType={LOT_ENTITY} entityId={lot.id} />}
    />
  );
}
