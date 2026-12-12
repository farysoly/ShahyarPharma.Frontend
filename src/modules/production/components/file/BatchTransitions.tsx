import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { usePickerItemsByIds, useUnitName } from '../../../../shared/pickers';
import { PlannedBatchTransitionButtons } from '../../../planning';
import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionProductionBatch, type ProductionBatchView, type SignaturePayload } from '../../api';
import { PRODUCTION_BATCH_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';
import { STARTABLE_BATCH_STATUS_CODE } from '../../startableBatchStatusCode';
import { useBatchHasIssuedMaterials } from '../../useBatchHasIssuedMaterials';
import { StartBatchButton } from './StartBatchButton';

export function BatchTransitions({
  batch,
  onRecordChanged,
  onStart,
}: {
  readonly batch: ProductionBatchView;
  readonly onRecordChanged: () => void;
  readonly onStart: () => void;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const { nameById } = useUnitName();
  const transition = useTransitionProductionBatch();
  const named = batch.batchSizeUnitNameFa?.trim() ?? '';
  const unitName =
    named !== '' ? named : batch.batchSizeUnitId === null ? '' : nameById(batch.batchSizeUnitId);
  const started = batch.isStarted;
  const showStart = !started && batch.statusCode === STARTABLE_BATCH_STATUS_CODE;
  const issued = useBatchHasIssuedMaterials(batch.plannedBatchId, showStart);
  const showPlannedBatchesLink = !started && !showStart && batch.allowedTransitions.length === 0;
  const productLookup = usePickerItemsByIds([batch.productId], true);
  const product = productLookup[0]?.data;
  return (
    <WorkflowPanel
      actions={
        started ? (
          <TransitionActions
            integrity={batch.integrity}
            transitions={batch.allowedTransitions}
            labelFor={(tr) => label('transition', tr.code)}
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
        ) : (
          <>
            <PlannedBatchTransitionButtons
              id={batch.plannedBatchId}
              rowVersion={batch.rowVersion}
              integrity={batch.integrity}
              transitions={batch.allowedTransitions}
              onRecordChanged={onRecordChanged}
              productCode={product?.code ?? null}
              productName={product?.name ?? null}
            />
            {showStart ? (
              <>
                {issued.checkFailed ? (
                  <p className="text-muted-foreground text-sm">{t('production.batch.issueCheckFailed')}</p>
                ) : null}
                <StartBatchButton
                  plannedBatchId={batch.plannedBatchId}
                  onStart={onStart}
                  batchSizeQuantity={batch.batchSizeQuantity}
                  unitName={unitName}
                />
              </>
            ) : null}
            {showPlannedBatchesLink ? (
              <Link to="/planning/planned-batches" className="underline">
                {t('production.batch.goToPlannedBatches')}
              </Link>
            ) : null}
          </>
        )
      }
      timeline={<StatusTimeline entityType={PRODUCTION_BATCH_ENTITY} entityId={batch.plannedBatchId} />}
    />
  );
}
