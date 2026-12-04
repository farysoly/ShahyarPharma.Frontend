import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useCreateNextSpecVersion, useSpec } from '../../api';
import { MASTER_DATA_PERMISSIONS, SPEC_ENTITY } from '../../permissions';
import { DataSourceBadge } from '../DataSourceBadge';
import { PlaceholderBadge } from '../PlaceholderBadge';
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
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span dir="ltr" className="font-mono">
                {data.statusCode}
              </span>
              <span>
                {t('masterData.version')} {formatInteger(data.version)}
              </span>
              <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
              <DataSourceBadge dataSourceCode={data.dataSourceCode} />
              <ProvenanceToggle />
            </div>
            <ProvenanceHint entityType={SPEC_ENTITY} field="*" />
            <dl className="grid gap-2 text-sm">
              <div className="grid grid-cols-[8rem_1fr] gap-2">
                <dt className="text-muted-foreground">{t('masterData.spec.item')}</dt>
                <dd>
                  {data.itemCode === null || data.itemCode === ''
                    ? data.itemName
                    : `${data.itemCode} — ${data.itemName}`}
                </dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-2">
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
