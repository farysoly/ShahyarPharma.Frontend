import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useCreateNextSpecVersion, useSpec } from '../../api';
import { MASTER_DATA_PERMISSIONS, SPEC_ENTITY } from '../../permissions';
import { DataSourceBadge } from '../DataSourceBadge';
import { PlaceholderBadge } from '../PlaceholderBadge';
import { SpecHeaderFields } from './SpecHeaderFields';
import { SpecStatusActions } from './SpecStatusActions';
import { SpecTestsSection } from './SpecTestsSection';

export function SpecDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useSpec(id);
  const nextVersion = useCreateNextSpecVersion();
  const data = detail.data;
  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('masterData.specs.title') : data.itemName}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {nextVersion.isError && <Alert variant="destructive">{problemMessage(nextVersion.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">
                  {t('masterData.version')} {formatInteger(data.version)}
                </Badge>
                <Badge variant="outline">
                  <span dir="ltr" className="font-mono">
                    {data.statusCode}
                  </span>
                </Badge>
                {data.isLocked && <Badge variant="secondary">{t('masterData.spec.lockedBadge')}</Badge>}
                <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
                <DataSourceBadge dataSourceCode={data.dataSourceCode} />
              </div>
              <div className="flex flex-wrap gap-2">
                <ProvenanceToggle />
                <Can permission={MASTER_DATA_PERMISSIONS.specManage}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={nextVersion.isPending}
                    onClick={() => {
                      nextVersion.mutate(data.id);
                    }}
                  >
                    {t('masterData.spec.nextVersion')}
                  </Button>
                </Can>
                <Can permission={MASTER_DATA_PERMISSIONS.auditView}>
                  <AuditHistoryDrawer entityType={SPEC_ENTITY} entityId={data.id} />
                </Can>
              </div>
            </div>
            <ProvenanceHint entityType={SPEC_ENTITY} field="*" />
            <SpecHeaderFields spec={data} />
            <SpecTestsSection spec={data} />
            <SpecStatusActions
              spec={data}
              onRecordChanged={() => {
                void detail.refetch();
              }}
            />
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
