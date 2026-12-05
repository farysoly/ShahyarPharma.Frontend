import { problemMessage } from '@shahyar/api';
import {
  AuditHistoryDrawer,
  ProvenanceHint,
  ProvenanceProvider,
  ProvenanceToggle,
} from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { formatInteger, parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { Link, useParams } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useBom, useCreateNextBomVersion } from '../api';
import { BomExplosionPanel } from '../components/boms/BomExplosionPanel';
import { BomFormDialog } from '../components/boms/BomFormDialog';
import { BomHeaderFields } from '../components/boms/BomHeaderFields';
import { BomLinesSection } from '../components/boms/BomLinesSection';
import { BomStatusActions } from '../components/boms/BomStatusActions';
import { DataSourceBadge } from '../components/DataSourceBadge';
import { PlaceholderBadge } from '../components/PlaceholderBadge';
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
  const [editing, setEditing] = useState(false);
  const nextVersion = useCreateNextBomVersion();
  if (bomId === null) {
    return <p>{t('app.notFound')}</p>;
  }
  const data = detail.data;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <Link to="/master-data/boms">{t('masterData.backToList')}</Link>
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-bold">
                {t('masterData.boms.title')} —{' '}
                {data.itemCode === null || data.itemCode === ''
                  ? data.itemName
                  : `${data.itemCode} — ${data.itemName}`}{' '}
                — {t('masterData.version')} {formatInteger(data.version)}
              </h1>
              <div className="flex flex-wrap items-center gap-2">
                <span dir="ltr" className="font-mono">
                  {data.statusCode}
                </span>
                <PlaceholderBadge isPlaceholder={data.isPlaceholder} />
                <DataSourceBadge dataSourceCode={data.dataSourceCode} />
                <ProvenanceToggle />
              </div>
            </div>
            <ProvenanceHint entityType={BOM_ENTITY} field="*" />
            <BomHeaderFields bom={data} />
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
            <BomLinesSection bom={data} />
            {nextVersion.isError && <Alert variant="destructive">{problemMessage(nextVersion.error)}</Alert>}
            <Can permission={MASTER_DATA_PERMISSIONS.bomApprove}>
              <BomStatusActions
                bom={data}
                onRecordChanged={() => {
                  void detail.refetch();
                }}
              />
            </Can>
            <BomExplosionPanel bom={data} />
            <BomFormDialog open={editing} onOpenChange={setEditing} bom={data} />
          </>
        )}
      </div>
    </ProvenanceProvider>
  );
}
