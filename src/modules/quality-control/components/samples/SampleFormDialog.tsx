import { isApiError, problemMessage } from '@shahyar/api';
import { Link } from '@tanstack/react-router';
import { DecimalField, FormField } from '@shahyar/form-fields';
import { formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { usePickerUnits, useUnitName } from '../../../../shared/pickers';
import { useLotContainers } from '../../../inventory';
import { useCreateSample } from '../../api';
import { sampleQtyError } from './sampleFormSchema';

export function SampleFormDialog({
  open,
  onOpenChange,
  lotId,
  unitId,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly lotId: number;
  readonly unitId: number;
}) {
  const { t } = useTranslation();
  const { nameById } = useUnitName();
  const units = usePickerUnits();
  const create = useCreateSample();
  const containers = useLotContainers(lotId);
  const [qty, setQty] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  const countable = units.data?.items.find((unit) => unit.id === unitId)?.decimalPlaces === 0;
  const qtyErrorKey = sampleQtyError(qty, countable);
  const qtyError = qtyErrorKey === undefined ? undefined : t(qtyErrorKey);
  const seriesMissing =
    create.isError && isApiError(create.error) && create.error.code === 'reference.number_series.not_found';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('qc.samples.create')} closeLabel={t('app.close')}>
        {seriesMissing && (
          <Alert variant="warning">
            {t('qc.samples.seriesMissing')}{' '}
            <Link to="/settings/number-series" className="underline">
              {t('ref.series.openPage')}
            </Link>
          </Alert>
        )}
        {create.isError && !seriesMissing && (
          <Alert variant="destructive">{problemMessage(create.error)}</Alert>
        )}
        {countable ? (
          <FormField id="smp-qty" label={t('qc.samples.qty')} required error={qtyError}>
            <Input
              id="smp-qty"
              inputMode="numeric"
              step={1}
              min={1}
              dir="ltr"
              className="text-end"
              aria-invalid={qtyError !== undefined}
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
              }}
            />
          </FormField>
        ) : (
          <DecimalField
            id="smp-qty"
            label={t('qc.samples.qty')}
            kind="quantity"
            required
            value={qty}
            onChange={setQty}
            error={qtyError}
          />
        )}
        <p className="text-sm">
          {t('qc.samples.unit')}: {nameById(unitId)}
        </p>
        <fieldset className="grid gap-1">
          <legend className="text-sm">{t('qc.samples.containers')}</legend>
          {(containers.data ?? []).map((ctr) => {
            const checked = selected.includes(ctr.no);
            return (
              <label key={ctr.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    setSelected((nos) => (checked ? nos.filter((n) => n !== ctr.no) : [...nos, ctr.no]));
                  }}
                />
                <span dir="ltr" className="font-mono">
                  {formatInteger(ctr.no)}
                </span>
              </label>
            );
          })}
        </fieldset>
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
            disabled={create.isPending || qty.trim() === '' || qtyError !== undefined}
            onClick={() => {
              if (sampleQtyError(qty, countable) !== undefined) return;
              create.mutate(
                {
                  lotId,
                  refType: null,
                  refId: null,
                  qty: qty.trim(),
                  unitId,
                  containerNos: selected,
                  stage: null,
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                    setQty('');
                    setSelected([]);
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
