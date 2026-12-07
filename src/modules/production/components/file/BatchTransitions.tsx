import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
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
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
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
      </div>
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('workflow.history')}</h3>
        <StatusTimeline entityType={PRODUCTION_BATCH_ENTITY} entityId={batch.plannedBatchId} />
      </div>
    </section>
  );
}
