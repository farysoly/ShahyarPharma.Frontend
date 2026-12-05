import { zodResolver } from '@hookform/resolvers/zod';
import { problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { useCan } from '@shahyar/gmp';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { useCreateBomLine, useUpdateBomLine, type BomDetailView, type BomLineView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { isMasked } from '../../masked';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { BomLineFormFields } from './BomLineFormFields';
import {
  bomLineEditFormSchema,
  bomLineFormSchema,
  bomLineFormSchemaWithAssay,
  type BomLineForm,
} from './bomLineFormSchema';

export function BomLineFormDialog({
  open,
  onOpenChange,
  bom,
  line,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly bom: BomDetailView;
  readonly line: BomLineView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateBomLine();
  const update = useUpdateBomLine();
  const mutation = line === null ? create : update;
  const canSeeFormula = useCan(MASTER_DATA_PERMISSIONS.formulaView);
  const masked = line !== null && isMasked(line);
  const blocked = masked && !canSeeFormula;
  const form = useForm<BomLineForm>({
    resolver: zodResolver(line === null ? bomLineFormSchemaWithAssay : bomLineEditFormSchema),
    values: {
      lineNo: line === null ? '' : formatInteger(line.lineNo),
      componentItemId: line === null ? '' : formatInteger(line.componentItemId),
      quantity: masked ? '' : (line?.quantity ?? ''),
      unitId: line?.unitId === null || line?.unitId === undefined ? '' : formatInteger(line.unitId),
      qtyBasisCode: line?.qtyBasisCode ?? '',
      categoryCode: line?.categoryCode ?? '',
      lineRoleCode: line?.lineRoleCode ?? '',
      packLevelCode: line?.packLevelCode ?? '',
      overagePct: masked ? '' : (line?.overagePct ?? ''),
      wastePct: masked ? '' : (line?.wastePct ?? ''),
      isAssayAdjusted: line?.isAssayAdjusted ?? false,
      referenceAssayPct: masked ? '' : (line?.referenceAssayPct ?? ''),
      isPlaceholder: line?.isPlaceholder ?? false,
      changeReason: '',
    },
  });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof BomLineForm) => {
    const m = form.formState.errors[name]?.message;
    return m === undefined ? undefined : t(m);
  };
  const onSubmit = form.handleSubmit((v) => {
    if (blocked) return;
    const lineNo = parseIntegerText(v.lineNo);
    const componentItemId = parseIntegerText(v.componentItemId);
    if (lineNo === null || componentItemId === null) return;
    const body = {
      lineNo,
      componentItemId,
      quantity: masked ? line.quantity : emptyToNull(v.quantity),
      unitId: parseIntegerText(v.unitId),
      qtyBasisCode: emptyToNull(v.qtyBasisCode),
      categoryCode: emptyToNull(v.categoryCode),
      lineRoleCode: emptyToNull(v.lineRoleCode),
      packLevelCode: emptyToNull(v.packLevelCode),
      overagePct: masked ? line.overagePct : emptyToNull(v.overagePct),
      wastePct: masked ? line.wastePct : emptyToNull(v.wastePct),
      isAssayAdjusted: v.isAssayAdjusted,
      referenceAssayPct: v.isAssayAdjusted ? emptyToNull(v.referenceAssayPct) : null,
      isPlaceholder: v.isPlaceholder,
      changeReason: emptyToNull(v.changeReason),
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, bomLineFormSchema.shape, form.setError);
      },
    };
    if (line === null) {
      create.mutate({ bomId: bom.id, rowVersion: bom.rowVersion, body }, done);
      return;
    }
    update.mutate({ bomId: bom.id, lineId: line.id, rowVersion: bom.rowVersion, body }, done);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={line === null ? t('masterData.bomLine.create') : t('masterData.bomLine.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        {blocked && <Alert variant="warning">{t('masterData.bomLine.maskedEditBlocked')}</Alert>}
        {masked && !blocked && <Alert variant="warning">{t('masterData.masked')}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <BomLineFormFields form={form} fieldMessage={fieldMessage} quantityDisabled={masked} />
          {line !== null && (
            <ReasonField
              id="md-bl-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, { shouldValidate: true });
              }}
              error={fieldMessage('changeReason')}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending || blocked}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
