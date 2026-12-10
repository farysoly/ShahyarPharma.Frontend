import { problemMessage } from '@shahyar/api';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime, parseIntegerText } from '@shahyar/lib';
import { Alert, Badge, Button, Spinner } from '@shahyar/ui';
import { useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { entityLabel } from '../../../shared/labels';
import { BackToListLink, StatusChip } from '../../../shared/ui';
import { useTransitionOverlay } from '../../workflow';
import { useBom, useCreateNextBomVersion } from '../api';
import { BomExplosionPanel } from '../components/boms/BomExplosionPanel';
import { BomFormDialog } from '../components/boms/BomFormDialog';
import { BomHeaderFields } from '../components/boms/BomHeaderFields';
import { BomLinesSection } from '../components/boms/BomLinesSection';
import { BomStatusActions } from '../components/boms/BomStatusActions';
import { BOM_ENTITY, MASTER_DATA_PERMISSIONS } from '../permissions';

function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = (source as Record<string, unknown>)[key];
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}

export function BomDetailPage() {
  const { t } = useTranslation();
  const bomId = integerFromUnknown(useParams({ strict: false }), 'bomId');
  const detail = useBom(bomId);
  const overlay = useTransitionOverlay();
  const [editing, setEditing] = useState(false);
  const nextVersion = useCreateNextBomVersion();
  if (bomId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  const refetch = () => {
    void detail.refetch();
  };
  return (
    <>
      <div className="grid gap-6">
        <BackToListLink to="/master-data/boms">{t('masterData.backToList')}</BackToListLink>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {nextVersion.isError && <Alert variant="destructive">{problemMessage(nextVersion.error)}</Alert>}
        {data !== undefined && (
          <>
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="grid gap-2">
                <p className="text-xs font-semibold text-muted-foreground">{t('masterData.boms.title')}</p>
                <h1 className="text-xl font-bold">{entityLabel(data.itemName, data.itemCode)}</h1>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">
                    {t('masterData.version')} {formatInteger(data.version)}
                  </Badge>
                  <StatusChip code={data.statusCode} />
                  {data.isLocked && <Badge variant="secondary">{t('masterData.bom.lockedBadge')}</Badge>}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(true);
                    }}
                  >
                    {t('app.edit')}
                  </Button>
                </Can>
                <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={nextVersion.isPending}
                    onClick={() => {
                      nextVersion.mutate(data.id);
                    }}
                  >
                    {t('masterData.bom.nextVersion')}
                  </Button>
                </Can>
                <Can permission={MASTER_DATA_PERMISSIONS.auditView}>
                  <AuditHistoryDrawer entityType={BOM_ENTITY} entityId={data.id} />
                </Can>
              </div>
            </header>
            <BomHeaderFields bom={data} />
            <BomLinesSection bom={data} />
            <BomStatusActions bom={data} overlay={overlay} parts="buttons" onRecordChanged={refetch} />
            <BomExplosionPanel bom={data} />
            <p className="text-xs text-muted-foreground">
              {t('masterData.modifiedAt')}: {formatJalaliDateTime(data.audit.modifiedAtUtc) || '—'}
            </p>
            <BomFormDialog open={editing} onOpenChange={setEditing} bom={data} />
          </>
        )}
      </div>
      {data !== undefined && (
        <BomStatusActions bom={data} overlay={overlay} parts="dialogs" onRecordChanged={refetch} />
      )}
    </>
  );
}
