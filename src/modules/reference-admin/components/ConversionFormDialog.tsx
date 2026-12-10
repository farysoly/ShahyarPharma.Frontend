import { DecimalField, FormErrorAlert } from '@shahyar/form-fields';
import { Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField, formFooterClass, formGridClass, systemAuditReason } from '../../../shared/form';
import { usePickerUnits } from '../../../shared/pickers';
import { useCreateUnitConversion, useUpdateUnitConversion, type UnitConversionView } from '../api';
import { UnitPairFields } from './UnitPairFields';

export function ConversionFormDialog({
  open,
  onOpenChange,
  conversion,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly conversion: UnitConversionView | null;
}) {
  const { t } = useTranslation();
  const units = usePickerUnits();
  const create = useCreateUnitConversion();
  const update = useUpdateUnitConversion();
  const mutation = conversion === null ? create : update;
  const [fromUnitCode, setFromUnitCode] = useState(conversion?.fromUnitCode ?? '');
  const [toUnitCode, setToUnitCode] = useState(conversion?.toUnitCode ?? '');
  const [factor, setFactor] = useState(conversion?.factor ?? '');
  const [changeReason, setChangeReason] = useState('');
  const fromName = units.data?.items.find((u) => u.code === fromUnitCode)?.nameFa ?? fromUnitCode;
  const toName = units.data?.items.find((u) => u.code === toUnitCode)?.nameFa ?? toUnitCode;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setFromUnitCode(conversion?.fromUnitCode ?? '');
          setToUnitCode(conversion?.toUnitCode ?? '');
          setFactor(conversion?.factor ?? '');
          setChangeReason('');
        }
        onOpenChange(next);
      }}
    >
      <DialogContent
        title={conversion === null ? t('ref.conv.create') : t('ref.conv.edit')}
        closeLabel={t('app.close')}
      >
        {mutation.isError && <FormErrorAlert error={mutation.error} />}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const close = () => {
              onOpenChange(false);
            };
            if (conversion === null) {
              create.mutate({ fromUnitCode, toUnitCode, factor: factor.trim() }, { onSuccess: close });
              return;
            }
            update.mutate(
              {
                id: conversion.id,
                rowVersion: conversion.rowVersion,
                body: { factor: factor.trim(), changeReason: systemAuditReason(changeReason) },
              },
              { onSuccess: close },
            );
          }}
        >
          <UnitPairFields
            fromUnitCode={fromUnitCode}
            toUnitCode={toUnitCode}
            onFromChange={setFromUnitCode}
            onToChange={setToUnitCode}
            disabled={conversion !== null}
          />
          <DecimalField
            id="ref-conv-factor"
            label={t('ref.conv.factor')}
            kind="quantity"
            required
            value={factor}
            onChange={setFactor}
          />
          <p className="text-xs text-muted-foreground">{t('ref.conv.factorHint')}</p>
          {fromUnitCode !== '' && toUnitCode !== '' && factor.trim() !== '' && (
            <p className="text-sm">
              {t('ref.conv.preview', { from: fromName, factor: factor.trim(), to: toName })}
            </p>
          )}
          {conversion !== null && (
            <ChangeReasonField
              id="ref-conv-reason"
              value={changeReason}
              onChange={setChangeReason}
              required
            />
          )}
          <div className={formFooterClass}>
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
