import { problemMessage } from '@shahyar/api';
import { parseIntegerText, formatInteger } from '@shahyar/lib';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useUpdateMpsLines,
  type MpsLineView,
  type MpsProductView,
  type MpsVersionDetailView,
} from '../../api';
import { EditMpsLineRow } from './EditMpsLineRow';

interface LineState {
  readonly product: MpsProductView;
  readonly cell: MpsLineView;
  firmBatches: string;
  firmChangeReason: string;
  openingStock: string;
}

function flatten(mps: MpsVersionDetailView): LineState[] {
  const rows: LineState[] = [];
  for (const product of mps.products) {
    for (const cell of product.cells) {
      if (cell.lineId === null) continue;
      rows.push({
        product,
        cell,
        firmBatches: formatInteger(cell.firmBatches),
        firmChangeReason: cell.firmChangeReason ?? '',
        openingStock: cell.openingStock,
      });
    }
  }
  return rows;
}

export function EditMpsLinesDialog({
  open,
  onOpenChange,
  mps,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly mps: MpsVersionDetailView;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <EditMpsLinesInner mps={mps} onOpenChange={onOpenChange} /> : null}
    </Dialog>
  );
}

function EditMpsLinesInner({
  mps,
  onOpenChange,
}: {
  readonly mps: MpsVersionDetailView;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const update = useUpdateMpsLines();
  const [rows, setRows] = useState(() => flatten(mps));
  const openingKey = `${formatInteger(mps.periodFromYear)}-${formatInteger(mps.periodFromMonth)}`;
  const invalid = useMemo(
    () =>
      rows.some((row) => {
        const firmNum = parseIntegerText(row.firmBatches);
        if (firmNum === null) return true;
        return firmNum !== row.cell.plannedBatches && row.firmChangeReason.trim() === '';
      }),
    [rows],
  );
  const patch = (index: number, part: Partial<LineState>) => {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, ...part } : row)));
  };
  const submit = () => {
    if (invalid) return;
    update.mutate(
      {
        id: mps.id,
        rowVersion: mps.rowVersion,
        body: {
          lines: rows.map((row) => {
            const isOpening =
              `${formatInteger(row.cell.year)}-${formatInteger(row.cell.month)}` === openingKey;
            const firmNum = parseIntegerText(row.firmBatches);
            const opening = row.openingStock.trim();
            return {
              lineId: row.cell.lineId ?? 0,
              firmBatches: firmNum,
              firmChangeReason: row.firmChangeReason.trim() === '' ? null : row.firmChangeReason.trim(),
              openingStock: isOpening && opening !== '' ? opening : null,
              openingStockIsManual: isOpening && opening !== '' ? true : null,
            };
          }),
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  return (
    <DialogContent title={t('planning.editLines')} closeLabel={t('app.close')}>
      {update.isError && <Alert variant="destructive">{problemMessage(update.error)}</Alert>}
      <form
        className="grid max-h-[70vh] gap-3 overflow-auto"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {rows.map((row, index) => (
          <EditMpsLineRow
            key={row.cell.lineId}
            product={row.product}
            cell={row.cell}
            firmBatches={row.firmBatches}
            firmChangeReason={row.firmChangeReason}
            openingStock={row.openingStock}
            isOpeningMonth={`${formatInteger(row.cell.year)}-${formatInteger(row.cell.month)}` === openingKey}
            onFirmBatches={(value) => {
              patch(index, { firmBatches: value });
            }}
            onFirmChangeReason={(value) => {
              patch(index, { firmChangeReason: value });
            }}
            onOpeningStock={(value) => {
              patch(index, { openingStock: value });
            }}
          />
        ))}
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
          <div className="grid gap-1">
            <Button type="submit" disabled={update.isPending || invalid || mps.isReadOnly}>
              {t('planning.save')}
            </Button>
            {invalid ? <p className="text-muted-foreground text-sm">{t('planning.mps.saveHint')}</p> : null}
          </div>
        </div>
      </form>
    </DialogContent>
  );
}
