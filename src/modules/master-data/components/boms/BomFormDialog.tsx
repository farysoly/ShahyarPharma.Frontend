import { useDialogFormReset } from '@shahyar/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseIntegerText } from '@shahyar/lib';
import { DecimalField, FormErrorAlert, JalaliDateField } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { DataSourceCode } from '../../../../shared/dataSource';
import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { BOM_OUTPUT_TYPE_CODES, ItemPicker, UnitIdSelect } from '../../../../shared/pickers';
import { useCreateBom, useUpdateBom, type BomDetailView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { bomEditFormSchema, bomFormSchema, type BomForm } from './bomFormSchema';

export function BomFormDialog({
  open,
  onOpenChange,
  bom,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly bom: BomDetailView | null;
}) {
  const { t } = useTranslation();
  const create = useCreateBom();
  const update = useUpdateBom();
  const mutation = bom === null ? create : update;
  const defaults = {
    itemId: bom === null ? '' : toIdValue(bom.itemId),
    baseQuantity: bom?.baseQuantity ?? '',
    unitId: bom?.unitId === null || bom?.unitId === undefined ? '' : toIdValue(bom.unitId),
    effectiveFrom: bom?.effectiveFrom ?? '',
    changeReason: SYSTEM_AUDIT_REASON,
  };
  const form = useForm<BomForm>({
    resolver: zodResolver(bom === null ? bomFormSchema : bomEditFormSchema),
    values: defaults,
  });
  useDialogFormReset(open, () => {
    form.reset(defaults);
  });
  const itemId = useWatch({ control: form.control, name: 'itemId' });
  const baseQuantity = useWatch({ control: form.control, name: 'baseQuantity' });
  const unitId = useWatch({ control: form.control, name: 'unitId' });
  const effectiveFrom = useWatch({ control: form.control, name: 'effectiveFrom' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof BomForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const itemId = parseIntegerText(v.itemId);
    const parsedUnitId = parseIntegerText(v.unitId);
    if (itemId === null) return;
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, bomFormSchema.shape, form.setError);
      },
    };
    if (bom === null) {
      create.mutate(
        {
          itemId,
          baseQuantity: emptyToNull(v.baseQuantity),
          unitId: parsedUnitId,
          effectiveFrom: emptyToNull(v.effectiveFrom),
          dataSourceCode: DataSourceCode.Manual,
          isPlaceholder: false,
        },
        done,
      );
      return;
    }
    update.mutate(
      {
        id: bom.id,
        rowVersion: bom.rowVersion,
        body: {
          baseQuantity: emptyToNull(v.baseQuantity),
          unitId: parsedUnitId,
          effectiveFrom: emptyToNull(v.effectiveFrom),
          dataSourceCode: DataSourceCode.Manual,
          isPlaceholder: false,
          changeReason: emptyToNull(v.changeReason),
        },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={bom === null ? t('masterData.bom.create') : t('masterData.bom.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <ItemPicker
            id="md-bom-item"
            label={t('masterData.bom.item')}
            value={itemId}
            onChange={(v) => {
              form.setValue('itemId', v, setValueValidateOpts(form.formState, 'itemId'));
            }}
            onItemChosen={(chosen) => {
              form.setValue('itemId', chosen.itemId, setValueValidateOpts(form.formState, 'itemId'));
              form.setValue('unitId', chosen.baseUnitId, setValueValidateOpts(form.formState, 'unitId'));
            }}
            typeCodes={BOM_OUTPUT_TYPE_CODES}
            required
            error={fieldMessage('itemId', t('masterData.bom.item'), 'select')}
            disabled={bom !== null}
          />
          <DecimalField
            id="md-bom-qty"
            label={t('masterData.bom.baseQuantity')}
            kind="quantity"
            value={baseQuantity}
            onChange={(v) => {
              form.setValue('baseQuantity', v, setValueValidateOpts(form.formState, 'baseQuantity'));
            }}
            error={fieldMessage('baseQuantity', t('masterData.bom.baseQuantity'))}
          />
          <UnitIdSelect
            id="md-bom-unit"
            label={t('masterData.unit')}
            value={unitId}
            onChange={(v) => {
              form.setValue('unitId', v, setValueValidateOpts(form.formState, 'unitId'));
            }}
            error={fieldMessage('unitId', t('masterData.unit'), 'select')}
          />
          <JalaliDateField
            id="md-bom-from"
            label={t('masterData.bom.effectiveFrom')}
            value={effectiveFrom}
            onChange={(v) => {
              form.setValue('effectiveFrom', v, setValueValidateOpts(form.formState, 'effectiveFrom'));
            }}
            error={fieldMessage('effectiveFrom', t('masterData.bom.effectiveFrom'), 'select')}
          />
          {bom !== null && (
            <ChangeReasonField
              id="md-bom-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={fieldMessage('changeReason', t('shared.reason.label'))}
            />
          )}
          <div className={formFooterClass}>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
