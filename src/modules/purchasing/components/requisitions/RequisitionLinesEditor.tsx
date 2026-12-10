import { DecimalField, JalaliDateField } from '@shahyar/form-fields';
import { useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { FormLineRow, FormLineTable } from '../../../../shared/form';
import { toIdValue } from '../../../../shared/ids';
import {
  ItemPicker,
  SupplierPicker,
  UnitIdSelect,
  usePickerApprovedSourcesLoader,
  usePickerItemLoader,
} from '../../../../shared/pickers';
import { MASTER_DATA_PERMISSIONS } from '../../../master-data';
import { addDaysIso, todayIsoDate } from '../../formText';
import { emptyRequisitionLine, type RequisitionLineForm } from './requisitionFormSchema';

export function RequisitionLinesEditor({
  lines,
  onChange,
  fieldMessage,
}: {
  readonly lines: readonly RequisitionLineForm[];
  readonly onChange: (update: (prev: readonly RequisitionLineForm[]) => RequisitionLineForm[]) => void;
  readonly fieldMessage: (
    index: number,
    name: keyof RequisitionLineForm,
    label: string,
    kind?: 'enter' | 'select',
  ) => string | undefined;
}) {
  const { t } = useTranslation();
  const canReadAsl = useCan(MASTER_DATA_PERMISSIONS.supplierView);
  const loadItem = usePickerItemLoader();
  const loadAsl = usePickerApprovedSourcesLoader();
  const patch = (clientKey: string, name: keyof RequisitionLineForm, value: string) => {
    onChange((prev) =>
      prev.map((line) => (line.clientKey === clientKey ? { ...line, [name]: value } : line)),
    );
  };
  return (
    <FormLineTable
      title={t('purchasing.requisition.lines')}
      addLabel={t('purchasing.requisition.addLine')}
      onAdd={() => {
        onChange((prev) => [...prev, emptyRequisitionLine()]);
      }}
    >
      {lines.map((line, index) => (
        <div
          key={line.clientKey}
          className="grid gap-3 border-b border-border pb-4 last:border-b-0 last:pb-0"
        >
          <FormLineRow>
            <ItemPicker
              id={`pr-item-${String(index)}`}
              label={t('purchasing.requisition.item')}
              required
              value={line.itemId}
              onChange={(v) => {
                patch(line.clientKey, 'itemId', v);
              }}
              onItemChosen={(chosen) => {
                const clientKey = line.clientKey;
                onChange((prev) =>
                  prev.map((row) =>
                    row.clientKey === clientKey
                      ? { ...row, itemId: chosen.itemId, unitId: chosen.baseUnitId }
                      : row,
                  ),
                );
                const itemId = parseIntegerText(chosen.itemId);
                if (itemId === null) return;
                void (async () => {
                  let leadDays = 7;
                  try {
                    const item = await loadItem(itemId);
                    if (item.leadTimeDays !== null && item.leadTimeDays !== undefined) {
                      leadDays = item.leadTimeDays;
                    }
                  } catch {
                    leadDays = 7;
                  }
                  const filledNeedBy = addDaysIso(todayIsoDate(), leadDays);
                  let filledSupplier = '';
                  if (canReadAsl) {
                    try {
                      const sources = await loadAsl(itemId);
                      if (sources.items.length === 1) {
                        const only = sources.items[0];
                        if (only !== undefined) filledSupplier = toIdValue(only.supplierId);
                      }
                    } catch {
                      filledSupplier = '';
                    }
                  }
                  onChange((prev) =>
                    fillLeadAndAsl(prev, clientKey, chosen.itemId, filledNeedBy, filledSupplier),
                  );
                })();
              }}
              error={fieldMessage(index, 'itemId', t('purchasing.requisition.item'), 'select')}
            />
            <DecimalField
              id={`pr-qty-${String(index)}`}
              label={t('purchasing.requisition.qty')}
              kind="quantity"
              required
              value={line.qty}
              onChange={(v) => {
                patch(line.clientKey, 'qty', v);
              }}
              error={fieldMessage(index, 'qty', t('purchasing.requisition.qty'))}
            />
            <UnitIdSelect
              id={`pr-unit-${String(index)}`}
              label={t('purchasing.requisition.unit')}
              required
              value={line.unitId}
              onChange={(v) => {
                patch(line.clientKey, 'unitId', v);
              }}
              error={fieldMessage(index, 'unitId', t('purchasing.requisition.unit'), 'select')}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="shrink-0"
              aria-label={t('purchasing.requisition.removeLine')}
              onClick={() => {
                const clientKey = line.clientKey;
                onChange((prev) => prev.filter((row) => row.clientKey !== clientKey));
              }}
            >
              {t('list.remove')}
            </Button>
          </FormLineRow>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <JalaliDateField
              id={`pr-need-${String(index)}`}
              label={t('purchasing.requisition.needByDate')}
              required
              value={line.needByDate}
              onChange={(v) => {
                patch(line.clientKey, 'needByDate', v);
              }}
              error={fieldMessage(index, 'needByDate', t('purchasing.requisition.needByDate'), 'select')}
            />
            <SupplierPicker
              id={`pr-supplier-${String(index)}`}
              label={t('purchasing.requisition.suggestedSupplier')}
              value={line.suggestedSupplierId}
              onChange={(v) => {
                patch(line.clientKey, 'suggestedSupplierId', v);
              }}
              error={fieldMessage(
                index,
                'suggestedSupplierId',
                t('purchasing.requisition.suggestedSupplier'),
                'select',
              )}
            />
          </div>
        </div>
      ))}
    </FormLineTable>
  );
}

function fillLeadAndAsl(
  prev: readonly RequisitionLineForm[],
  clientKey: string,
  itemId: string,
  needByDate: string,
  suggestedSupplierId: string,
): RequisitionLineForm[] {
  const row = prev.find((entry) => entry.clientKey === clientKey);
  if (row?.itemId !== itemId) return [...prev];
  const nextNeed = row.needByDate.trim() === '' ? needByDate : row.needByDate;
  const nextSupplier =
    row.suggestedSupplierId.trim() === '' && suggestedSupplierId !== ''
      ? suggestedSupplierId
      : row.suggestedSupplierId;
  if (nextNeed === row.needByDate && nextSupplier === row.suggestedSupplierId) return [...prev];
  return prev.map((entry) =>
    entry.clientKey === clientKey
      ? { ...entry, needByDate: nextNeed, suggestedSupplierId: nextSupplier }
      : entry,
  );
}
