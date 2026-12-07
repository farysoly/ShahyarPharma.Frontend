import { problemMessage } from '@shahyar/api';
import { DecimalField, ReasonField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  useUpsertSalesHistory,
  type SalesHistoryMatrixCellView,
  type SalesHistoryMatrixMonthView,
  type SalesHistoryMatrixProductView,
} from '../../api';
import { monthLabel } from '../../monthLabel';
import { PLANNING_PERMISSIONS } from '../../permissions';

export function SalesHistoryCellDialog({
  open,
  onOpenChange,
  product,
  month,
  cell,
}: {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly product: SalesHistoryMatrixProductView | null;
  readonly month: SalesHistoryMatrixMonthView | null;
  readonly cell: SalesHistoryMatrixCellView | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <SalesHistoryCellInner product={product} month={month} cell={cell} onOpenChange={onOpenChange} />
      ) : null}
    </Dialog>
  );
}

function SalesHistoryCellInner({
  product,
  month,
  cell,
  onOpenChange,
}: {
  readonly product: SalesHistoryMatrixProductView | null;
  readonly month: SalesHistoryMatrixMonthView | null;
  readonly cell: SalesHistoryMatrixCellView | null;
  readonly onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const upsert = useUpsertSalesHistory();
  const [quantity, setQuantity] = useState(cell?.quantity ?? '');
  const [dataSourceCode, setDataSourceCode] = useState(cell?.dataSourceCode ?? '');
  const [changeReason, setChangeReason] = useState('');
  const isEdit = cell !== null && cell.id !== null;
  const title =
    product === null || month === null
      ? t('planning.editCell')
      : `${t('planning.editCell')} - ${product.productName} - ${monthLabel(t, month.year, month.month)}`;
  const submit = () => {
    if (product === null || month === null) return;
    const rowVersion = cell?.rowVersion ?? undefined;
    upsert.mutate(
      {
        ...(rowVersion === undefined ? {} : { rowVersion }),
        body: {
          productId: product.productId,
          year: month.year,
          month: month.month,
          quantity,
          dataSourceCode: dataSourceCode === '' ? null : dataSourceCode,
          ifMatch: rowVersion ?? null,
          changeReason: isEdit && changeReason !== '' ? changeReason : null,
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
    <DialogContent title={title} closeLabel={t('app.close')}>
      <Can permission={PLANNING_PERMISSIONS.salesManage}>
        {upsert.isError && <Alert variant="destructive">{problemMessage(upsert.error)}</Alert>}
        <form
          className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <DecimalField
            id="pln-sh-qty"
            label={t('planning.quantity')}
            kind="quantity"
            value={quantity}
            onChange={setQuantity}
            required
          />
          <LookupSelect
            id="pln-sh-source"
            label={t('planning.dataSource')}
            typeCode="dataSources"
            value={dataSourceCode}
            onChange={setDataSourceCode}
          />
          {isEdit && (
            <ReasonField id="pln-sh-reason" value={changeReason} onChange={setChangeReason} required />
          )}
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
            <Button type="submit" disabled={upsert.isPending}>
              {t('planning.save')}
            </Button>
          </div>
        </form>
      </Can>
    </DialogContent>
  );
}
