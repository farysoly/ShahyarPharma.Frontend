import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField, ReasonField } from '@shahyar/form-fields';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateUnitConversion, useUpdateUnitConversion, type UnitConversionView } from '../api';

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
  const create = useCreateUnitConversion();
  const update = useUpdateUnitConversion();
  const mutation = conversion === null ? create : update;
  const [fromUnitCode, setFromUnitCode] = useState(conversion?.fromUnitCode ?? '');
  const [toUnitCode, setToUnitCode] = useState(conversion?.toUnitCode ?? '');
  const [factor, setFactor] = useState(conversion?.factor ?? '');
  const [changeReason, setChangeReason] = useState('');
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
        {mutation.isError && <Alert variant="destructive">{problemMessage(mutation.error)}</Alert>}
        <form
          className="grid gap-3"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const close = () => {
              onOpenChange(false);
            };
            if (conversion === null) {
              create.mutate(
                {
                  fromUnitCode: fromUnitCode.trim().toUpperCase(),
                  toUnitCode: toUnitCode.trim().toUpperCase(),
                  factor: factor.trim(),
                },
                { onSuccess: close },
              );
              return;
            }
            update.mutate(
              {
                id: conversion.id,
                rowVersion: conversion.rowVersion,
                body: { factor: factor.trim(), changeReason: changeReason.trim() },
              },
              { onSuccess: close },
            );
          }}
        >
          <FormField id="ref-conv-from" label={t('ref.conv.from')} required>
            <Input
              id="ref-conv-from"
              dir="ltr"
              className="font-mono"
              disabled={conversion !== null}
              value={fromUnitCode}
              onChange={(e) => {
                setFromUnitCode(e.target.value);
              }}
            />
          </FormField>
          <FormField id="ref-conv-to" label={t('ref.conv.to')} required>
            <Input
              id="ref-conv-to"
              dir="ltr"
              className="font-mono"
              disabled={conversion !== null}
              value={toUnitCode}
              onChange={(e) => {
                setToUnitCode(e.target.value);
              }}
            />
          </FormField>
          <DecimalField
            id="ref-conv-factor"
            label={t('ref.conv.factor')}
            kind="quantity"
            required
            value={factor}
            onChange={setFactor}
          />
          <p className="text-xs text-muted-foreground">{t('ref.conv.factorHint')}</p>
          {conversion !== null && (
            <ReasonField id="ref-conv-reason" value={changeReason} onChange={setChangeReason} required />
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={mutation.isPending}>
              {t('app.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
