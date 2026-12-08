import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionProductionBatch, type ProductionBatchView, type SignaturePayload } from '../../api';
import { PRODUCTION_BATCH_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function BatchTransitions({
  batch,
  onRecordChanged,
}: {
  readonly batch: ProductionBatchView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionProductionBatch();
  return (
    <WorkflowPanel
      actions={
        <TransitionActions
          integrity={batch.integrity}
          transitions={batch.allowedTransitions}
          labelFor={(tr) => {
            const key = `production.transition.${tr.code}`;
            const label = t(key);
            return label === key ? tr.code : label;
          }}
          pending={transition.isPending}
          onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
            await transition.mutateAsync({
              id: batch.plannedBatchId,
              rowVersion: batch.rowVersion,
              body: {
                toStatus: destinationStatus(args.code),
                changeReason: args.reason === '' ? null : args.reason,
                signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
              },
            });
          }}
          onRecordChanged={onRecordChanged}
        />
      }
      timeline={<StatusTimeline entityType={PRODUCTION_BATCH_ENTITY} entityId={batch.plannedBatchId} />}
    />
  );
}
