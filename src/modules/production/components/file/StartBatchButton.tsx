import { Can } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { formatQtyWithUnit } from '../../../../shared/qty';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { useBatchHasIssuedMaterials } from '../../useBatchHasIssuedMaterials';

export function StartBatchButton({
  onStart,
  plannedBatchId,
  batchSizeQuantity,
  unitName,
}: {
  readonly onStart: () => void;
  readonly plannedBatchId: number;
  readonly batchSizeQuantity: string | null;
  readonly unitName: string;
}) {
  const { t } = useTranslation();
  const issued = useBatchHasIssuedMaterials(plannedBatchId);
  const blocked = !issued.checkFailed && (!issued.ready || !issued.hasIssued);
  const planned = batchSizeQuantity?.trim() ?? '';
  return (
    <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
      <div className="grid gap-1">
        <Button type="button" disabled={blocked} onClick={onStart}>
          {t('production.batches.start')}
        </Button>
        {planned === '' ? null : (
          <p className="text-muted-foreground text-sm">
            {t('production.batches.plannedSize')}: {formatQtyWithUnit(planned, unitName)}
          </p>
        )}
        {issued.ready && !issued.checkFailed && !issued.hasIssued ? (
          <p className="text-muted-foreground text-sm">{t('production.batches.startNeedsIssue')}</p>
        ) : null}
      </div>
    </Can>
  );
}
