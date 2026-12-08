import { problemMessage } from '@shahyar/api';
import { DecimalField, FormField, ReasonField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent, Input } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { SYSTEM_AUDIT_REASON } from '../../../../shared/form';
import { useUpsertDemandSignal, type DemandSignalView } from '../../api';
import { MonthYearFields } from '../MonthYearFields';

export function DemandSignalDialog({
  open,
  onOpenChange,
  item,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly item: DemandSignalView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <DemandSignalInner item={item} onOpenChange={onOpenChange} /> : null}
    </Dialog>
  );
}

function DemandSignalInner({
  item,
  onOpenChange,
}: {
  readonly item: DemandSignalView | null;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const save = useUpsertDemandSignal();
  const [signalTypeCode, setSignalTypeCode] = useState(item?.signalTypeCode ?? '');
  const [productId, setProductId] = useState(
    item?.productId === null || item?.productId === undefined ? '' : String(item.productId),
  );
  const [categoryCode, setCategoryCode] = useState(item?.categoryCode ?? '');
  const [fromYear, setFromYear] = useState(String(item?.fromYear ?? ''));
  const [fromMonth, setFromMonth] = useState(String(item?.fromMonth ?? ''));
  const [toYear, setToYear] = useState(String(item?.toYear ?? ''));
  const [toMonth, setToMonth] = useState(String(item?.toMonth ?? ''));
  const [percentEffect, setPercentEffect] = useState(item?.percentEffect ?? '');
  const [qtyEffect, setQtyEffect] = useState(item?.qtyEffect ?? '');
  const [confidencePct, setConfidencePct] = useState(item?.confidencePct ?? '');
  const [note, setNote] = useState(item?.note ?? '');
  const [changeReason, setChangeReason] = useState('');
  const submit = () => {
    const fy = parseIntegerText(fromYear);
    const fm = parseIntegerText(fromMonth);
    const ty = parseIntegerText(toYear);
    const tm = parseIntegerText(toMonth);
    if (fy === null || fm === null || ty === null || tm === null || signalTypeCode === '') return;
    const pid = parseIntegerText(productId);
    save.mutate(
      {
        id: item?.id ?? null,
        signalTypeCode,
        productId: pid,
        categoryCode: categoryCode.trim() === '' ? null : categoryCode.trim(),
        fromYear: fy,
        fromMonth: fm,
        toYear: ty,
        toMonth: tm,
        percentEffect: percentEffect === '' ? null : percentEffect,
        qtyEffect: qtyEffect === '' ? null : qtyEffect,
        confidencePct: confidencePct === '' ? null : confidencePct,
        note: note.trim() === '' ? null : note.trim(),
        ifMatch: item?.rowVersion ?? null,
        changeReason: changeReason.trim() === '' ? SYSTEM_AUDIT_REASON : changeReason.trim(),
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  return (
    <DialogContent
      title={item === null ? t('planning.signals.add') : t('planning.signals.edit')}
      closeLabel={t('app.close')}
    >
      {save.isError ? <Alert variant="destructive">{problemMessage(save.error)}</Alert> : null}
      <form
        className="grid gap-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <LookupSelect
          id="pln-sig-type"
          label={t('planning.signals.type')}
          typeCode="demandSignalTypes"
          value={signalTypeCode}
          onChange={setSignalTypeCode}
          required
        />
        <FormField id="pln-sig-pid" label={t('planning.productId')}>
          <Input
            id="pln-sig-pid"
            value={productId}
            onChange={(e) => {
              setProductId(e.target.value);
            }}
          />
        </FormField>
        <FormField id="pln-sig-cat" label={t('planning.categoryCode')}>
          <Input
            id="pln-sig-cat"
            value={categoryCode}
            onChange={(e) => {
              setCategoryCode(e.target.value);
            }}
          />
        </FormField>
        <MonthYearFields
          idPrefix="pln-sig-from"
          yearLabel={t('planning.fromYear')}
          monthFieldLabel={t('planning.fromMonth')}
          year={fromYear}
          month={fromMonth}
          onYearChange={setFromYear}
          onMonthChange={setFromMonth}
          required
        />
        <MonthYearFields
          idPrefix="pln-sig-to"
          yearLabel={t('planning.toYear')}
          monthFieldLabel={t('planning.toMonth')}
          year={toYear}
          month={toMonth}
          onYearChange={setToYear}
          onMonthChange={setToMonth}
          required
        />
        <DecimalField
          id="pln-sig-pct"
          label={t('planning.signals.percent')}
          kind="quantity"
          value={percentEffect}
          onChange={setPercentEffect}
        />
        <DecimalField
          id="pln-sig-qty"
          label={t('planning.signals.qty')}
          kind="quantity"
          value={qtyEffect}
          onChange={setQtyEffect}
        />
        <DecimalField
          id="pln-sig-conf"
          label={t('planning.signals.confidence')}
          kind="quantity"
          value={confidencePct}
          onChange={setConfidencePct}
        />
        <FormField id="pln-sig-note" label={t('planning.notes')}>
          <Input
            id="pln-sig-note"
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
            }}
          />
        </FormField>
        <ReasonField
          id="pln-sig-reason"
          label={t('planning.changeReason')}
          value={changeReason}
          onChange={setChangeReason}
        />
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t('planning.cancel')}
          </Button>
          <Button type="submit" disabled={save.isPending || signalTypeCode === ''}>
            {t('planning.save')}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}
