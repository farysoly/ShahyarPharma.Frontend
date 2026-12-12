import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { Can, SignatureDialog, useCan } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { EmptyState, useGridLoading } from '../../../../shared/list';
import { useIsCurrentUser } from '../../../app-shell';
import {
  useProcessDefinitions,
  useProcessRecords,
  useVerifyProcessRecord,
  type IntegrityView,
  type ProcessRecordView,
  type SignaturePayload,
} from '../../api';
import { PROCESS_DEFINITIONS_PATH } from '../../paths';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';
import { staticGrid } from '../../staticGrid';
import { ProcessRecordDetailDialog } from './ProcessRecordDetailDialog';
import { ProcessRecordFormDialog } from './ProcessRecordFormDialog';
import { useProcessRecordGridColumns } from './processRecordGridColumns';

export function ProcessRecordsTab({
  batchId,
  productId,
  integrity,
  isStarted,
}: {
  readonly batchId: number;
  readonly productId: number;
  readonly integrity: IntegrityView | null;
  readonly isStarted: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const canAdd = useCan(PRODUCTION_PERMISSIONS.batchExecute);
  const records = useProcessRecords(batchId);
  const gridLoading = useGridLoading(records);
  const defs = useProcessDefinitions({ productId, isActive: true, page: 1, pageSize: 1 });
  const stepsEmpty = defs.data?.total === 0;
  const verify = useVerifyProcessRecord();
  const columns = useProcessRecordGridColumns(t);
  const [creating, setCreating] = useState(false);
  const [verifyRow, setVerifyRow] = useState<ProcessRecordView | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);
  const verifyingSelf = useIsCurrentUser(verifyRow?.operatorId);
  const rows = records.data ?? [];
  const pending = rows.find((r) => r.isStepCritical && r.checkedById === null) ?? null;
  const runVerify = async (signature: SignaturePayload) => {
    if (verifyRow === null) return;
    await verify.mutateAsync({
      recordId: verifyRow.id,
      rowVersion: verifyRow.rowVersion,
      body: { signature: toSignatureRequest(signature) },
    });
    setVerifyRow(null);
  };
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      {records.isError && <Alert variant="destructive">{problemMessage(records.error)}</Alert>}
      {verify.isError && <Alert variant="destructive">{problemMessage(verify.error)}</Alert>}
      {!isStarted ? (
        <p className="text-sm text-muted-foreground">{t('production.records.startRequired')}</p>
      ) : null}
      {isStarted && stepsEmpty ? (
        <Link to={PROCESS_DEFINITIONS_PATH} className="underline">
          {t('production.records.defineSteps')}
        </Link>
      ) : null}
      {isStarted ? (
        <div className="flex flex-wrap gap-2">
          {stepsEmpty ? null : (
            <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
              <Button
                type="button"
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('production.records.new')}
              </Button>
            </Can>
          )}
          <Can permission={PRODUCTION_PERMISSIONS.batchVerify}>
            <Button
              type="button"
              variant="outline"
              disabled={pending === null}
              onClick={() => {
                setVerifyRow(pending);
              }}
            >
              {t('production.records.verify')}
            </Button>
          </Can>
        </div>
      ) : null}
      {!records.isFetching && rows.length === 0 ? (
        <EmptyState
          compact
          icon="factory"
          text={t('production.records.empty')}
          {...(canAdd && isStarted && !stepsEmpty
            ? {
                cta: t('production.records.new'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {})}
        />
      ) : (
        <DataGrid<ProcessRecordView>
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) => `${String(r.id)}:${String(r.versionNumber)}`}
          loading={gridLoading}
          onRowClicked={(row) => {
            setDetailId(row.id);
          }}
        />
      )}
      <ProcessRecordDetailDialog
        open={detailId !== null}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        recordId={detailId}
      />
      <ProcessRecordFormDialog
        open={creating}
        onOpenChange={setCreating}
        batchId={batchId}
        productId={productId}
        integrity={integrity}
        isStarted={isStarted}
      />
      {verifyRow !== null && verifyingSelf ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setVerifyRow(null);
          }}
        >
          <DialogContent title={t('production.records.verify')} closeLabel={t('app.close')}>
            <Alert variant="warning">{t('production.records.secondPersonHint')}</Alert>
          </DialogContent>
        </Dialog>
      ) : verifyRow?.integrity !== null && verifyRow !== null ? (
        <SignatureDialog
          open
          onOpenChange={(open) => {
            if (!open) setVerifyRow(null);
          }}
          meaningCode="VERIFY"
          meaningTitle={label('signMeaning', 'VERIFY')}
          integrity={verifyRow.integrity}
          onSign={runVerify}
          onRecordChanged={() => undefined}
        />
      ) : null}
    </section>
  );
}
