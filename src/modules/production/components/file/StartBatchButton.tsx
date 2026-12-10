import { Can } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { useBatchHasIssuedMaterials } from '../../useBatchHasIssuedMaterials';

export function StartBatchButton({
  onStart,
  plannedBatchId,
}: {
  readonly onStart: () => void;
  readonly plannedBatchId: number;
}) {
  const { t } = useTranslation();
  const issued = useBatchHasIssuedMaterials(plannedBatchId);
  const blocked = !issued.checkFailed && (!issued.ready || !issued.hasIssued);
  return (
    <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
      <div className="grid gap-1">
        <Button type="button" disabled={blocked} onClick={onStart}>
          {t('production.batches.start')}
        </Button>
        {issued.ready && !issued.checkFailed && !issued.hasIssued ? (
          <p className="text-muted-foreground text-sm">{t('production.batches.startNeedsIssue')}</p>
        ) : null}
      </div>
    </Can>
  );
}
