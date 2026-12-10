import { isApiError, problemMessage } from '@shahyar/api';
import { DecimalField, FormField } from '@shahyar/form-fields';
import { SignatureDialog, type SignaturePayload } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { useCodeLabel } from '../../../../shared/labels';
import { ContainerPicker } from '../../../../shared/pickers';
import { useCreateDispenseRecord } from '../../api';
import { emptyToNull, optionalInteger } from '../../formText';
import { toSignatureRequest } from '../../signature';

export function DispenseFormDialog({
  open,
  onOpenChange,
  allocationId,
  lotId,
  containerId,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly allocationId: number;
  readonly lotId: number;
  readonly containerId: number | null;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const create = useCreateDispenseRecord();
  const [container, setContainer] = useState(containerId === null ? '' : String(containerId));
  const [tare, setTare] = useState('');
  const [gross, setGross] = useState('');
  const [scaleRef, setScaleRef] = useState('');
  const [signOpen, setSignOpen] = useState(false);
  const toleranceMissing =
    create.isError &&
    isApiError(create.error) &&
    create.error.code === 'inventory.dispense.tolerance_not_defined';
  const onSign = async (signature: SignaturePayload) => {
    const created = await create.mutateAsync({
      allocationId,
      containerId: optionalInteger(container),
      tare: tare.trim(),
      gross: gross.trim(),
      scaleRef: emptyToNull(scaleRef),
      signature: toSignatureRequest(signature),
    });
    setSignOpen(false);
    onOpenChange(false);
    return created;
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={t('inventory.dispense.perform')} closeLabel={t('app.close')}>
        {toleranceMissing && <Alert variant="warning">{t('inventory.dispense.toleranceMissing')}</Alert>}
        {create.isError && !toleranceMissing && (
          <Alert variant="destructive">{problemMessage(create.error)}</Alert>
        )}
        <ContainerPicker
          id="dsp-ctr"
          label={t('inventory.dispense.container')}
          lotId={toIdValue(lotId)}
          value={container}
          onChange={setContainer}
        />
        <DecimalField
          id="dsp-tare"
          label={t('inventory.dispense.tare')}
          kind="quantity"
          required
          value={tare}
          onChange={setTare}
        />
        <DecimalField
          id="dsp-gross"
          label={t('inventory.dispense.gross')}
          kind="quantity"
          required
          value={gross}
          onChange={setGross}
        />
        <FormField id="dsp-scale" label={t('inventory.dispense.scaleRef')}>
          <Input
            className="font-mono"
            dir="ltr"
            value={scaleRef}
            onChange={(e) => {
              setScaleRef(e.target.value);
            }}
          />
        </FormField>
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
            disabled={create.isPending || tare.trim() === '' || gross.trim() === ''}
            onClick={() => {
              setSignOpen(true);
            }}
          >
            {t('inventory.dispense.perform')}
          </Button>
        </div>
        <SignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          meaningCode="AUTHOR"
          meaningTitle={label('signMeaning', 'AUTHOR')}
          integrity={{ version: 0, hash: '' }}
          onSign={onSign}
          onRecordChanged={() => undefined}
        />
      </DialogContent>
    </Dialog>
  );
}
