import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { Can, StatusBadge, type SignaturePayload } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { AuditHistoryDrawer } from '@shahyar/compliance';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';

import { DetailProperty, DetailSection } from '../../../shared/detail';
import { useCodeLabel } from '../../../shared/labels';
import { StatusChip } from '../../../shared/ui';
import {
  useActivateStatusSet,
  useDeactivateStatusSet,
  useStatusSet,
  type StatusDefinitionView,
  type TransitionDefinitionView,
} from '../api';
import { STATUS_SET_ENTITY, WORKFLOW_PERMISSIONS } from '../permissions';
import { findAllowedSetTransition } from '../statusSetTransitions';
import { StatusFormDialog } from './forms/StatusFormDialog';
import { StatusSetFormDialog } from './forms/StatusSetFormDialog';
import { TransitionFormDialog } from './forms/TransitionFormDialog';
import { StatusSetMemberGrids } from './StatusSetMemberGrids';
import { useStatusDefinitionColumns, useTransitionDefinitionColumns } from './statusSetGridColumns';
import { TransitionActions } from './TransitionActions';
import { useTransitionOverlay } from './useTransitionOverlay';

export function StatusSetDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const detail = useStatusSet(id);
  const activate = useActivateStatusSet();
  const deactivate = useDeactivateStatusSet();
  const [editingSet, setEditingSet] = useState(false);
  const [statusForm, setStatusForm] = useState<StatusDefinitionView | null | undefined>(undefined);
  const [transitionForm, setTransitionForm] = useState<TransitionDefinitionView | null | undefined>(
    undefined,
  );
  const overlay = useTransitionOverlay();
  const data = detail.data;
  const statusCols = useStatusDefinitionColumns(t);
  const transitionCols = useTransitionDefinitionColumns(t);
  const blocking = editingSet || statusForm !== undefined || transitionForm !== undefined || overlay.blocking;

  const allowed = data?.allowedTransitions ?? [];

  const labelForSetTransition = (code: string) => {
    if (findAllowedSetTransition(allowed, 'DEACTIVATE')?.code === code) {
      return t('workflow.setTransition.deactivate');
    }
    if (findAllowedSetTransition(allowed, 'ACTIVATE')?.code === code) {
      return t('workflow.setTransition.activate');
    }
    const configured = data?.transitions.find((tr) => tr.code === code);
    return configured?.name ?? code;
  };

  const initialStatus = data?.statuses.find((s) => s.isActive && s.isInitial);

  const onTransition = async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
    if (data === undefined) return;
    if (findAllowedSetTransition(allowed, 'DEACTIVATE')?.code === args.code) {
      await deactivate.mutateAsync({
        id: data.id,
        rowVersion: data.rowVersion,
        body: { changeReason: args.reason || null, signature: args.signature ?? null },
      });
      return;
    }
    if (findAllowedSetTransition(allowed, 'ACTIVATE')?.code === args.code) {
      await activate.mutateAsync({
        id: data.id,
        rowVersion: data.rowVersion,
        changeReason: args.reason || '',
      });
    }
  };

  const setPending = activate.isPending || deactivate.isPending;
  const setTitle =
    data === undefined
      ? t('workflow.title')
      : label('statusSet', data.code) === data.code
        ? `${data.code} — ${data.name}`
        : label('statusSet', data.code);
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
        <SheetContent title={setTitle} closeLabel={t('app.close')}>
          {detail.isPending && <Spinner label={t('app.loading')} />}
          {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
          {data !== undefined && (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge isActive={data.isActive} />
                  {initialStatus !== undefined && (
                    <span className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs">
                      <span className="text-muted-foreground">{t('workflow.isInitial')}:</span>
                      <StatusChip code={initialStatus.code} />
                    </span>
                  )}
                  <span className="text-sm text-muted-foreground">
                    {t('workflow.entityType')}: {label('entityType', data.entityType)}
                  </span>
                </div>
              </div>
              <DetailSection title={t('detail.identity')}>
                <DetailProperty label={t('workflow.version')}>
                  {formatInteger(data.versionNumber)}
                </DetailProperty>
                <DetailProperty label={t('workflow.modifiedAt')}>
                  {formatJalaliDateTime(data.audit.modifiedAtUtc)}
                </DetailProperty>
              </DetailSection>
              <StatusSetMemberGrids
                data={data}
                statusCols={statusCols}
                transitionCols={transitionCols}
                onCreateStatus={() => {
                  setStatusForm(null);
                }}
                onCreateTransition={() => {
                  setTransitionForm(null);
                }}
                onStatusClicked={(s) => {
                  setStatusForm(s);
                }}
                onTransitionClicked={(tr) => {
                  setTransitionForm(tr);
                }}
              />
              <div className="flex flex-wrap gap-2">
                <Can permission={WORKFLOW_PERMISSIONS.statusSetManage}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingSet(true);
                    }}
                  >
                    {t('app.edit')}
                  </Button>
                  <TransitionActions
                    overlay={overlay}
                    parts="buttons"
                    integrity={data.integrity}
                    transitions={data.allowedTransitions ?? []}
                    labelFor={(tr) => labelForSetTransition(tr.code)}
                    pending={setPending}
                    onTransition={onTransition}
                    onRecordChanged={refetch}
                  />
                </Can>
                <Can permission={WORKFLOW_PERMISSIONS.auditView}>
                  <AuditHistoryDrawer entityType={STATUS_SET_ENTITY} entityId={data.id} />
                </Can>
              </div>
            </div>
          )}
        </SheetContent>
      </Dialog>
      {data !== undefined && (
        <StatusSetFormDialog open={editingSet} onOpenChange={setEditingSet} set={data} />
      )}
      {data !== undefined && statusForm !== undefined && (
        <StatusFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setStatusForm(undefined);
          }}
          set={data}
          status={statusForm}
        />
      )}
      {data !== undefined && transitionForm !== undefined && (
        <TransitionFormDialog
          open
          onOpenChange={(open) => {
            if (!open) setTransitionForm(undefined);
          }}
          set={data}
          transition={transitionForm}
        />
      )}
      {data !== undefined && (
        <TransitionActions
          overlay={overlay}
          parts="dialogs"
          integrity={data.integrity}
          transitions={data.allowedTransitions ?? []}
          labelFor={(tr) => labelForSetTransition(tr.code)}
          pending={setPending}
          onTransition={onTransition}
          onRecordChanged={refetch}
        />
      )}
    </>
  );
}
