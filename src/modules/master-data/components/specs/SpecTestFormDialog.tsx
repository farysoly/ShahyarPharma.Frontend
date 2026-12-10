import { zodResolver } from '@hookform/resolvers/zod';
import { DecimalField, FormErrorAlert, FormField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { Link } from '@tanstack/react-router';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
  SYSTEM_AUDIT_REASON,
} from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { UnitIdSelect } from '../../../../shared/pickers';
import { useCreateSpecTest, useUpdateSpecTest, type SpecDetailView, type SpecTestView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import { emptyToNull } from '../../formText';
import { specTestEditFormSchema, specTestFormSchema, type SpecTestForm } from './specTestFormSchema';

export function SpecTestFormDialog({
  open,
  onOpenChange,
  spec,
  test,
  onDeactivate,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly spec: SpecDetailView;
  readonly test: SpecTestView | null;
  readonly onDeactivate?: () => void;
}) {
  const { t } = useTranslation();
  const create = useCreateSpecTest();
  const update = useUpdateSpecTest();
  const mutation = test === null ? create : update;
  const form = useForm<SpecTestForm>({
    resolver: zodResolver(test === null ? specTestFormSchema : specTestEditFormSchema),
    values: {
      testCode: test?.testCode ?? '',
      minValue: test?.minValue ?? '',
      maxValue: test?.maxValue ?? '',
      textLimit: test?.textLimit ?? '',
      unitId: test?.unitId === null || test?.unitId === undefined ? '' : toIdValue(test.unitId),
      changeReason: SYSTEM_AUDIT_REASON,
    },
  });
  const testCode = useWatch({ control: form.control, name: 'testCode' });
  const minValue = useWatch({ control: form.control, name: 'minValue' });
  const maxValue = useWatch({ control: form.control, name: 'maxValue' });
  const textLimit = useWatch({ control: form.control, name: 'textLimit' });
  const unitId = useWatch({ control: form.control, name: 'unitId' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const fieldMessage = (name: keyof SpecTestForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const onSubmit = form.handleSubmit((v) => {
    const body = {
      testCode: v.testCode.trim(),
      minValue: emptyToNull(v.minValue),
      maxValue: emptyToNull(v.maxValue),
      textLimit: emptyToNull(v.textLimit),
      unitId: parseIntegerText(v.unitId),
      isPlaceholder: false,
      changeReason: emptyToNull(v.changeReason),
    };
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (error: unknown) => {
        applyFieldErrors(error, specTestFormSchema.shape, form.setError);
      },
    };
    if (test === null) {
      create.mutate({ specId: spec.id, rowVersion: spec.rowVersion, body }, done);
      return;
    }
    update.mutate({ specId: spec.id, testId: test.id, rowVersion: spec.rowVersion, body }, done);
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={test === null ? t('masterData.specTest.create') : t('masterData.specTest.edit')}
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
          <div className="grid gap-1 md:col-span-2">
            <LookupSelect
              id="md-st-test"
              label={t('masterData.specTest.test')}
              typeCode="tests"
              required
              value={testCode}
              onChange={(v) => {
                form.setValue('testCode', v, setValueValidateOpts(form.formState, 'testCode'));
              }}
              error={fieldMessage('testCode', t('masterData.specTest.test'), 'select')}
            />
            <p className="text-xs text-muted-foreground">
              {t('masterData.specTest.catalogHint')}{' '}
              <Link to="/settings/lookups" className="underline">
                {t('masterData.specTest.catalogLink')}
              </Link>
            </p>
          </div>
          <DecimalField
            id="md-st-min"
            label={t('masterData.specTest.min')}
            kind="quantity"
            value={minValue}
            onChange={(v) => {
              form.setValue('minValue', v, setValueValidateOpts(form.formState, 'minValue'));
            }}
            error={fieldMessage('minValue', t('masterData.specTest.min'))}
          />
          <DecimalField
            id="md-st-max"
            label={t('masterData.specTest.max')}
            kind="quantity"
            value={maxValue}
            onChange={(v) => {
              form.setValue('maxValue', v, setValueValidateOpts(form.formState, 'maxValue'));
            }}
            error={fieldMessage('maxValue', t('masterData.specTest.max'))}
          />
          <UnitIdSelect
            id="md-st-unit"
            label={t('masterData.specTest.unit')}
            value={unitId}
            onChange={(v) => {
              form.setValue('unitId', v, setValueValidateOpts(form.formState, 'unitId'));
            }}
            error={fieldMessage('unitId', t('masterData.specTest.unit'), 'select')}
          />
          <FormField
            id="md-st-text"
            label={t('masterData.specTest.textLimit')}
            error={fieldMessage('textLimit', t('masterData.specTest.textLimit'))}
          >
            <Input
              value={textLimit}
              onChange={(e) => {
                form.setValue('textLimit', e.target.value, setValueValidateOpts(form.formState, 'textLimit'));
              }}
            />
          </FormField>
          {test !== null && (
            <ChangeReasonField
              id="md-st-reason"
              value={changeReason}
              onChange={(v) => {
                form.setValue('changeReason', v, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={fieldMessage('changeReason', t('shared.reason.label'))}
            />
          )}
          <div className={`${formFooterClass} flex-wrap items-center`}>
            {onDeactivate !== undefined && (
              <Button type="button" variant="outline" onClick={onDeactivate}>
                {t('masterData.specTest.deactivate')}
              </Button>
            )}
            <div className="ms-auto flex gap-2">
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
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
