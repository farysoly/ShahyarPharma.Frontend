import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { entityLabel } from '../../../../shared/labels';
import { StatusChip } from '../../../../shared/ui';
import { useTransitionOverlay } from '../../../workflow';
import { useCreateNextSpecVersion, useSpec } from '../../api';
import { MASTER_DATA_PERMISSIONS, SPEC_ENTITY } from '../../permissions';
import { SpecHeaderFields } from './SpecHeaderFields';
import { SpecStatusActions } from './SpecStatusActions';
import { SpecTestsDialogs } from './SpecTestsDialogs';
import { SpecTestsSection } from './SpecTestsSection';
import { useSpecTestsOverlay } from './useSpecTestsOverlay';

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
  const testsOverlay = useSpecTestsOverlay();
  const overlay = useTransitionOverlay();
  const data = detail.data;
  const blocking = testsOverlay.blocking || overlay.blocking;
  const refetch = () => {
    void detail.refetch();
  };
  return (
    <>
      <Dialog
        open={id !== null && !blocking}
        onOpenChange={(open) => {
          if (!open && !blocking) onClose();
        }}
      >
        <SheetContent
          title={data === undefined ? t('masterData.specs.title') : entityLabel(data.itemName, data.itemCode)}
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
                  <StatusChip code={data.statusCode} />
                  {data.isLocked && <Badge variant="secondary">{t('masterData.spec.lockedBadge')}</Badge>}
                </div>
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
              </div>
              <SpecHeaderFields spec={data} />
              <SpecTestsSection spec={data} overlay={testsOverlay} />
              <SpecStatusActions spec={data} overlay={overlay} parts="buttons" onRecordChanged={refetch} />
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && <SpecTestsDialogs spec={data} overlay={testsOverlay} />}
      {data !== undefined && (
        <SpecStatusActions spec={data} overlay={overlay} parts="dialogs" onRecordChanged={refetch} />
      )}
    </>
  );
}
