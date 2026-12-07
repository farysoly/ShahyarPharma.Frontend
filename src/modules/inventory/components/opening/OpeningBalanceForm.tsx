import { zodResolver } from '@hookform/resolvers/zod';
import { isApiError, problemMessage } from '@shahyar/api';
import { ReasonField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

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
  const post = usePostOpeningBalance();
  const lots = useLots({ page: 1, pageSize: 100 });
  const [signOpen, setSignOpen] = useState(false);
  const [pending, setPending] = useState<OpeningForm | null>(null);
  const form = useForm<OpeningForm>({
    resolver: zodResolver(openingFormSchema),
    defaultValues: { reason: '', dataSourceCode: '', lines: [emptyOpeningLine()] },
  });
  const reason = useWatch({ control: form.control, name: 'reason' });
  const dataSourceCode = useWatch({ control: form.control, name: 'dataSourceCode' });
  const statusCodes = [...new Set((lots.data?.items ?? []).map((lot) => lot.statusCode))].map((code) => ({
    value: code,
    label: code,
  }));
  const fieldMessage = (name: string) => {
    const parts = name.split('.');
    let current: unknown = form.formState.errors;
    for (const part of parts) {
      if (current === undefined || current === null || typeof current !== 'object') return undefined;
      current = (current as Record<string, unknown>)[part];
    }
    if (current !== undefined && current !== null && typeof current === 'object' && 'message' in current) {
      const message = (current as { message?: unknown }).message;
      return typeof message === 'string' ? t(message) : undefined;
    }
    return undefined;
  };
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
      dataSourceCode: emptyToNull(pending.dataSourceCode),
      signature: toSignatureRequest(signature),
      lines: toLines(pending),
    });
    setSignOpen(false);
    setPending(null);
    form.reset({ reason: '', dataSourceCode: '', lines: [emptyOpeningLine()] });
  };
  return (
    <form
      className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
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
          form.setValue('reason', v, { shouldValidate: true });
        }}
        error={fieldMessage('reason')}
      />
      <LookupSelect
        id="ob-source"
        label={t('inventory.opening.dataSource')}
        typeCode="dataSources"
        value={dataSourceCode}
        onChange={(v) => {
          form.setValue('dataSourceCode', v, { shouldValidate: true });
        }}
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
        integrity={{ version: 0, hash: '' }}
        onSign={onSign}
        onRecordChanged={() => undefined}
      />
    </form>
  );
}
