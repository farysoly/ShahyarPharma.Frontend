import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { usePermissions } from '@shahyar/gmp';
import { Alert, Spinner } from '@shahyar/ui';

import { useDashBatchPipeline } from '../api';
import { PRODUCTION_PERMISSIONS } from '../../production';
import { BatchPipelineStages } from './BatchPipelineStages';
import { PanelCard } from './DashCard';

export function BatchPipeline() {
  const { t } = useTranslation();
  const allowed = usePermissions().has(PRODUCTION_PERMISSIONS.batchView);
  const query = useDashBatchPipeline(allowed);
  if (!allowed) return null;
  return (
    <PanelCard title={t('dash.pipeline.title')} hint={t('dash.pipeline.sample')}>
      {query.isPending ? (
        <Spinner label={t('app.loading')} />
      ) : query.isError ? (
        <Alert variant="destructive">{problemMessage(query.error)}</Alert>
      ) : (
        <BatchPipelineStages bars={query.data.bars} />
      )}
    </PanelCard>
  );
}
