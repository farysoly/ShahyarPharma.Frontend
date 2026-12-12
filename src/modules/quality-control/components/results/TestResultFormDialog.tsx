import { zodResolver } from '@hookform/resolvers/zod';
import { DecimalField, FormErrorAlert, FormField, SelectField } from '@shahyar/form-fields';
import { formatDecimal, parseIntegerText } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { DetailProperty } from '../../../../shared/detail';
import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  labelledFieldError,
  setValueValidateOpts,
} from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import { formatTestLabel } from '../../../../shared/labels';
import { useUnitName } from '../../../../shared/pickers';
import { useCreateTestResult, useSampleSpecTests, useUpdateTestResult, type TestResultView } from '../../api';
import { applyFieldErrors } from '../../formErrors';
import {
  DECIMAL_PATTERN,
  emptyToNull,
  INVALID_FORMAT,
  REQUIRED,
} from '../../formText';
import { isDescriptiveSpecLine } from './specLineKind';

const testResultFormFields = z.object({
  specTestId: z.string().trim().min(1, REQUIRED),
  minValue: z.string().nullable(),
  maxValue: z.string().nullable(),
  value: z.string().refine((v) => v.trim() === '' || DECIMAL_PATTERN.test(v.trim()), INVALID_FORMAT),
  textResult: z.string(),
  outcome: z.string(),
  changeReason: z.string(),
});

type TestResultForm = z.infer<typeof testResultFormFields>;

function testResultFormSchema(isEdit: boolean) {
  return testResultFormFields
    .refine(
      (v) =>
        v.specTestId === '' ||
        !isDescriptiveSpecLine(v.minValue, v.maxValue) ||
        v.outcome === 'true' ||
        v.outcome === 'false',
      { path: ['outcome'], error: REQUIRED },
    )
    .refine(
      (v) =>
        v.specTestId === '' ||
        isDescriptiveSpecLine(v.minValue, v.maxValue) ||
        v.value.trim() !== '',
      { path: ['value'], error: REQUIRED },
    )
    .refine((v) => !isEdit || v.changeReason.trim() !== '', {
      path: ['changeReason'],
      error: REQUIRED,
    });
}

function SpecLimitReadout({
  minValue,
  maxValue,
  textLimit,
  unitId,
}: {
  readonly minValue: string | null;
  readonly maxValue: string | null;
  readonly textLimit: string | null;
  readonly unitId: number | null;
}) {
  const { t } = useTranslation();
  const { nameById } = useUnitName();
  const unitName = unitId === null ? '' : nameById(unitId);
  const withUnit = (text: string) => (unitName === '' ? text : `${text} ${unitName}`);
  const numeric = isDescriptiveSpecLine(minValue, maxValue)
    ? null
    : minValue !== null && maxValue !== null
      ? withUnit(
          t('qc.results.allowedRange', {
            min: formatDecimal(minValue),
            max: formatDecimal(maxValue),
          }),
        )
      : minValue !== null
        ? withUnit(t('qc.results.limitAtLeast', { value: formatDecimal(minValue) }))
        : maxValue !== null
          ? withUnit(t('qc.results.limitAtMost', { value: formatDecimal(maxValue) }))
          : null;
  const descriptiveLimit =
    textLimit === null || textLimit.trim() === '' ? null : `${t('qc.results.textLimit')}: ${textLimit}`;
  if (numeric === null && descriptiveLimit === null) return null;
  return (
    <div className="md:col-span-2">
      <DetailProperty label={t('qc.results.specLimit')} wide>
        {numeric === null ? null : <p>{numeric}</p>}
        {descriptiveLimit === null ? null : <p>{descriptiveLimit}</p>}
      </DetailProperty>
    </div>
  );
}

export function TestResultFormDialog({
  open,
  onOpenChange,
  sampleId,
  editing,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly sampleId: number;
  readonly editing: TestResultView | null;
}) {
  const { t } = useTranslation();
  const testLabel = useLookupLabels('tests');
  const tests = useSampleSpecTests(sampleId);
  const create = useCreateTestResult();
  const update = useUpdateTestResult();
  const isEdit = editing !== null;
  const form = useForm<TestResultForm>({
    resolver: zodResolver(testResultFormSchema(isEdit)),
    defaultValues: {
      specTestId: editing === null ? '' : toIdValue(editing.specTestId),
      minValue: editing?.minValue ?? null,
      maxValue: editing?.maxValue ?? null,
      value: editing?.value ?? '',
      textResult: editing?.textResult ?? '',
      outcome: editing?.isPass === true ? 'true' : editing?.isPass === false ? 'false' : '',
      changeReason: '',
    },
  });
  const specTestId = useWatch({ control: form.control, name: 'specTestId' });
  const value = useWatch({ control: form.control, name: 'value' });
  const textResult = useWatch({ control: form.control, name: 'textResult' });
  const outcome = useWatch({ control: form.control, name: 'outcome' });
  const changeReason = useWatch({ control: form.control, name: 'changeReason' });
  const selectedTest = (tests.data ?? []).find((test) => toIdValue(test.specTestId) === specTestId);
  const line =
    selectedTest !== undefined
      ? {
          minValue: selectedTest.minValue,
          maxValue: selectedTest.maxValue,
          textLimit: selectedTest.textLimit,
          unitId: selectedTest.unitId,
        }
      : editing !== null && specTestId === toIdValue(editing.specTestId)
        ? {
            minValue: editing.minValue,
            maxValue: editing.maxValue,
            textLimit: editing.textLimit,
            unitId: editing.specUnitId,
          }
        : null;
  const descriptive = line !== null && isDescriptiveSpecLine(line.minValue, line.maxValue);
  const fieldMessage = (name: keyof TestResultForm, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error;
  const options = (tests.data ?? []).map((test) => ({
    value: toIdValue(test.specTestId),
    label: formatTestLabel(test.testCode, testLabel),
  }));
  const noSpec = tests.isSuccess && options.length === 0;
  const onSubmit = form.handleSubmit((v) => {
    const specId = parseIntegerText(v.specTestId);
    if (specId === null) return;
    const descriptiveRow = isDescriptiveSpecLine(v.minValue, v.maxValue);
    const isPass = descriptiveRow ? v.outcome === 'true' : null;
    const bodyValue = descriptiveRow ? null : emptyToNull(v.value);
    const text = emptyToNull(v.textResult);
    const done = {
      onSuccess: () => {
        onOpenChange(false);
      },
      onError: (err: unknown) => {
        applyFieldErrors(err, testResultFormFields.shape, form.setError);
      },
    };
    if (editing === null) {
      create.mutate(
        {
          sampleId,
          specTestId: specId,
          value: bodyValue,
          textResult: text,
          isPass,
        },
        done,
      );
      return;
    }
    update.mutate(
      {
        id: editing.id,
        rowVersion: editing.rowVersion,
        body: {
          value: bodyValue,
          textResult: text,
          isPass,
          changeReason: emptyToNull(v.changeReason),
        },
      },
      done,
    );
  });
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editing === null ? t('qc.results.create') : t('qc.results.edit')}
        closeLabel={t('app.close')}
      >
        {error !== null && <FormErrorAlert error={error} />}
        {noSpec && <Alert variant="warning">{t('qc.results.noApprovedSpec')}</Alert>}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit();
          }}
        >
          <SelectField
            id="tr-test"
            label={t('qc.results.test')}
            required
            disabled={editing !== null}
            options={options}
            value={specTestId}
            onChange={(next) => {
              const test = (tests.data ?? []).find((row) => toIdValue(row.specTestId) === next);
              form.setValue('specTestId', next, setValueValidateOpts(form.formState, 'specTestId'));
              form.setValue('minValue', test?.minValue ?? null);
              form.setValue('maxValue', test?.maxValue ?? null);
              form.setValue('outcome', '');
            }}
            error={fieldMessage('specTestId', t('qc.results.test'), 'select')}
          />
          {line === null ? null : (
            <SpecLimitReadout
              minValue={line.minValue}
              maxValue={line.maxValue}
              textLimit={line.textLimit}
              unitId={line.unitId}
            />
          )}
          {descriptive ? (
            <SelectField
              id="tr-outcome"
              label={t('qc.results.outcome')}
              required
              options={[
                { value: 'true', label: t('qc.results.pass') },
                { value: 'false', label: t('qc.results.fail') },
              ]}
              value={outcome}
              onChange={(next) => {
                form.setValue('outcome', next, setValueValidateOpts(form.formState, 'outcome'));
              }}
              error={fieldMessage('outcome', t('qc.results.outcome'), 'select')}
            />
          ) : (
            <DecimalField
              id="tr-val"
              label={t('qc.results.value')}
              kind="quantity"
              required={line !== null && !isDescriptiveSpecLine(line.minValue, line.maxValue)}
              value={value}
              onChange={(next) => {
                form.setValue('value', next, setValueValidateOpts(form.formState, 'value'));
              }}
              error={fieldMessage('value', t('qc.results.value'))}
            />
          )}
          <FormField
            id="tr-text"
            label={descriptive ? t('qc.results.observation') : t('qc.results.textResult')}
            error={fieldMessage(
              'textResult',
              descriptive ? t('qc.results.observation') : t('qc.results.textResult'),
            )}
          >
            <Input
              value={textResult}
              onChange={(e) => {
                form.setValue(
                  'textResult',
                  e.target.value,
                  setValueValidateOpts(form.formState, 'textResult'),
                );
              }}
            />
          </FormField>
          {editing !== null && (
            <ChangeReasonField
              id="tr-reason"
              label={t('qc.decision.reason')}
              required
              value={changeReason}
              onChange={(next) => {
                form.setValue('changeReason', next, setValueValidateOpts(form.formState, 'changeReason'));
              }}
              error={fieldMessage('changeReason', t('qc.decision.reason'))}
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
            <Button type="submit" disabled={pending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
