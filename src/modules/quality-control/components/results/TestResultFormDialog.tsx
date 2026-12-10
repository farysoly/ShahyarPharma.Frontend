import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField, SelectField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../../shared/form';
import { useCreateTestResult, useSampleSpecTests, useUpdateTestResult, type TestResultView } from '../../api';
import { emptyToNull } from '../../formText';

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
  const tests = useSampleSpecTests(sampleId);
  const create = useCreateTestResult();
  const update = useUpdateTestResult();
  const [specTestId, setSpecTestId] = useState(editing === null ? '' : String(editing.specTestId));
  const [value, setValue] = useState(editing?.value ?? '');
  const [textResult, setTextResult] = useState(editing?.textResult ?? '');
  const [changeReason, setChangeReason] = useState('');
  const pending = create.isPending || update.isPending;
  const error = create.error ?? update.error;
  const options = (tests.data ?? []).map((test) => ({
    value: String(test.specTestId),
    label: test.testCode,
  }));
  const noSpec = tests.isSuccess && options.length === 0;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={editing === null ? t('qc.results.create') : t('qc.results.edit')}
        closeLabel={t('app.close')}
      >
        {error !== null && <Alert variant="destructive">{problemMessage(error)}</Alert>}
        {noSpec && <Alert variant="warning">{t('qc.results.noApprovedSpec')}</Alert>}
        <SelectField
          id="tr-test"
          label={t('qc.results.test')}
          required
          disabled={editing !== null}
          options={options}
          value={specTestId}
          onChange={setSpecTestId}
        />
        <DecimalField
          id="tr-val"
          label={t('qc.results.value')}
          kind="quantity"
          value={value}
          onChange={setValue}
        />
        <FormField id="tr-text" label={t('qc.results.textResult')}>
          <Input
            value={textResult}
            onChange={(e) => {
              setTextResult(e.target.value);
            }}
          />
        </FormField>
        {editing !== null && (
          <ChangeReasonField
            id="tr-reason"
            label={t('qc.decision.reason')}
            required
            value={changeReason}
            onChange={setChangeReason}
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
          <Button
            type="button"
            disabled={pending || (editing === null && parseIntegerText(specTestId) === null)}
            onClick={() => {
              const specId = parseIntegerText(specTestId);
              if (editing === null) {
                if (specId === null) return;
                create.mutate(
                  {
                    sampleId,
                    specTestId: specId,
                    value: emptyToNull(value),
                    textResult: emptyToNull(textResult),
                  },
                  {
                    onSuccess: () => {
                      onOpenChange(false);
                    },
                  },
                );
                return;
              }
              update.mutate(
                {
                  id: editing.id,
                  rowVersion: editing.rowVersion,
                  body: {
                    value: emptyToNull(value),
                    textResult: emptyToNull(textResult),
                    changeReason: emptyToNull(changeReason),
                  },
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                  },
                },
              );
            }}
          >
            {t('app.save')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
