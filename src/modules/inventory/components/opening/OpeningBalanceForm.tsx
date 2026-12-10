import { zodResolver } from '@hookform/resolvers/zod';
import { isApiError, problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { DataSourceCode } from '../../../../shared/dataSource';
import { labelledFieldError, setValueValidateOpts } from '../../../../shared/form';
import { useCodeLabel } from '../../../../shared/labels';
import { useLots, usePostOpeningBalance, type OpeningBalanceLineInput } from '../../api';
import { emptyToNull, optionalInteger, requiredInteger } from '../../formText';
import { toSignatureRequest } from '../../signature';
import { OpeningBalanceLinesEditor } from './OpeningBalanceLinesEditor';
import { emptyOpeningLine, openingFormSchema, type OpeningForm } from './openingFormSchema';

function toLines(form: OpeningForm): OpeningBalanceLineInput[] {
  return form.lines.map((line) => ({
    itemId: requiredInteger(line.itemId),
    supplierLotNo: emptyToNull(line.supplierLotNo),
    lotStatusCode: line.lotStatusCode.trim(),
    qty: line.qty.trim(),
    unitId: requiredInteger(line.unitId),
    mfgDate: emptyToNull(line.mfgDate),
    expiryDate: line.expiryDate.trim(),
    retestDate: emptyToNull(line.retestDate),
    assayPct: emptyToNull(line.assayPct),
    locationId: optionalInteger(line.locationId),
    containerCount: optionalInteger(line.containerCount),
  }));
}

export function OpeningBalanceForm() {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const post = usePostOpeningBalance();
  const lots = useLots({ page: 1, pageSize: 100 });
  const [signOpen, setSignOpen] = useState(false);
  const [pending, setPending] = useState<OpeningForm | null>(null);
  const form = useForm<OpeningForm>({
    resolver: zodResolver(openingFormSchema),
    defaultValues: { reason: '', lines: [emptyOpeningLine()] },
  });
  const reason = useWatch({ control: form.control, name: 'reason' });
  const statusCodes = [...new Set((lots.data?.items ?? []).map((lot) => lot.statusCode))].map((code) => ({
    value: code,
    label: label('status', code),
  }));
  const fieldMessage = (name: string, label: string, kind: 'enter' | 'select' = 'enter') =>
    labelledFieldError(form.formState, name, label, t, kind);
  const alreadyPosted =
    post.isError && isApiError(post.error) && post.error.code === 'inventory.opening.already_posted';
  const submit = form.handleSubmit((v) => {
    setPending(v);
    setSignOpen(true);
  });
  const onSign = async (signature: SignaturePayload) => {
    if (pending === null) return;
    await post.mutateAsync({
      reason: pending.reason.trim(),
      dataSourceCode: DataSourceCode.Manual,
      signature: toSignatureRequest(signature),
      lines: toLines(pending),
    });
    setSignOpen(false);
    setPending(null);
    form.reset({ reason: '', lines: [emptyOpeningLine()] });
  };
  return (
    <FormProvider {...form}>
      <form
        className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        {alreadyPosted && <Alert variant="warning">{t('inventory.opening.alreadyPosted')}</Alert>}
        {post.isError && !alreadyPosted && <Alert variant="destructive">{problemMessage(post.error)}</Alert>}
        <ReasonField
          id="ob-reason"
          label={t('inventory.opening.reason')}
          required
          value={reason}
          onChange={(v) => {
            form.setValue('reason', v, setValueValidateOpts(form.formState, 'reason'));
          }}
          error={fieldMessage('reason', t('inventory.opening.reason'))}
        />
        <OpeningBalanceLinesEditor
          control={form.control}
          fieldMessage={fieldMessage}
          statusOptions={statusCodes}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={post.isPending}>
            {t('inventory.opening.signVerify')}
          </Button>
        </div>
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="VERIFY"
          meaningTitle={label('signMeaning', 'VERIFY')}
          integrity={{ version: 0, hash: '' }}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </form>
    </FormProvider>
  );
}
