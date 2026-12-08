import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { problemMessage } from '@shahyar/api';
import { Can, StatusBadge, type SignaturePayload } from '@shahyar/gmp';
import { formatInteger, formatJalaliDateTime } from '@shahyar/lib';
import { AuditHistoryDrawer, ProvenanceHint, ProvenanceToggle } from '@shahyar/compliance';
import { Alert, Button, Dialog, SheetContent, Spinner } from '@shahyar/ui';

import { DetailProperty, DetailSection } from '../../../shared/detail';
import {
  useActivateStatusSet,
  useDeactivateStatusSet,
  useStatusSet,
  type StatusDefinitionView,
  type TransitionDefinitionView,
} from '../api';
import { STATUS_SET_ENTITY, WORKFLOW_PERMISSIONS } from '../permissions';
import { findAllowedSetTransition } from '../statusSetTransitions';
import { statusColorToCss } from '../statusColorCss';
import { StatusSetMemberGrids } from './StatusSetMemberGrids';
import { useStatusDefinitionColumns, useTransitionDefinitionColumns } from './statusSetGridColumns';
import { StatusFormDialog } from './forms/StatusFormDialog';
import { StatusSetFormDialog } from './forms/StatusSetFormDialog';
import { TransitionFormDialog } from './forms/TransitionFormDialog';
import { TransitionActions } from './TransitionActions';

export function StatusSetDetailsSheet({
  id,
  onClose,
}: {
  readonly id: number | null;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const detail = useStatusSet(id);
  const activate = useActivateStatusSet();
  const deactivate = useDeactivateStatusSet();
  const [editingSet, setEditingSet] = useState(false);
  const [statusForm, setStatusForm] = useState<StatusDefinitionView | null | undefined>(undefined);
  const [transitionForm, setTransitionForm] = useState<TransitionDefinitionView | null | undefined>(
    undefined,
  );
  const data = detail.data;
  const statusCols = useStatusDefinitionColumns(t);
  const transitionCols = useTransitionDefinitionColumns(t);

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

  return (
    <Dialog
      open={id !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        title={data === undefined ? t('workflow.title') : `${data.code} — ${data.name}`}
        closeLabel={t('app.close')}
      >
        {detail.isPending && <Spinner label={t('app.loading')} />}
        {detail.isError && <Alert variant="destructive">{problemMessage(detail.error)}</Alert>}
        {data !== undefined && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge isActive={data.isActive} />
              {initialStatus !== undefined && (
                <span className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: statusColorToCss(initialStatus.color) }}
                    aria-hidden
                  />
                  <span className="text-muted-foreground">{t('workflow.isInitial')}:</span>
                  <span className="font-mono" dir="ltr">
                    {initialStatus.code}
                  </span>
                  <span>{initialStatus.name}</span>
                </span>
              )}
              <span className="text-sm text-muted-foreground">
                {t('workflow.entityType')}: <span dir="ltr">{data.entityType}</span>
              </span>
              <ProvenanceToggle />
            </div>
            <ProvenanceHint entityType={STATUS_SET_ENTITY} field="*" />
            <DetailSection title={t('detail.identity')}>
              <DetailProperty
                label={t('workflow.version')}
                field="versionNumber"
                entityType={STATUS_SET_ENTITY}
              >
                {formatInteger(data.versionNumber)}
              </DetailProperty>
              <DetailProperty label={t('workflow.modifiedAt')} field="audit" entityType={STATUS_SET_ENTITY}>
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
                  integrity={data.integrity}
                  transitions={data.allowedTransitions ?? []}
                  labelFor={(tr) => labelForSetTransition(tr.code)}
                  pending={setPending}
                  onTransition={onTransition}
                  onRecordChanged={() => {
                    void detail.refetch();
                  }}
                />
              </Can>
              <Can permission={WORKFLOW_PERMISSIONS.auditView}>
                <AuditHistoryDrawer entityType={STATUS_SET_ENTITY} entityId={data.id} />
              </Can>
            </div>
            <StatusSetFormDialog open={editingSet} onOpenChange={setEditingSet} set={data} />
            {statusForm !== undefined && (
              <StatusFormDialog
                open
                onOpenChange={(open) => {
                  if (!open) setStatusForm(undefined);
                }}
                set={data}
                status={statusForm}
              />
            )}
            {transitionForm !== undefined && (
              <TransitionFormDialog
                open
                onOpenChange={(open) => {
                  if (!open) setTransitionForm(undefined);
                }}
                set={data}
                transition={transitionForm}
              />
            )}
          </div>
        )}
      </SheetContent>
    </Dialog>
  );
}
