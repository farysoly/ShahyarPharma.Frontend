import { problemMessage } from '@shahyar/api';
import { DecimalField } from '@shahyar/form-fields';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DataSourceCode } from '../../../../shared/dataSource';
import {
  ChangeReasonField,
  formFooterClass,
  formGridClass,
  systemAuditReason,
} from '../../../../shared/form';
import { entityLabel } from '../../../../shared/labels';
import {
  useSetStockoutOverride,
  useUpsertSalesHistory,
  type SalesHistoryMatrixCellView,
  type SalesHistoryMatrixMonthView,
  type SalesHistoryMatrixProductView,
} from '../../api';
import { monthLabel } from '../../monthLabel';
import { PLANNING_PERMISSIONS } from '../../permissions';
import { qtyDisplay } from '../../qtyDisplay';
import { unitLabel } from '../../unitLabel';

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
  const canManage = useCan(PLANNING_PERMISSIONS.salesManage);
  const upsert = useUpsertSalesHistory();
  const stockout = useSetStockoutOverride();
  const [quantity, setQuantity] = useState(cell?.quantity ?? '');
  const [changeReason, setChangeReason] = useState('');
  const readOnly = cell?.isReadOnly === true;
  const unit = product === null ? '' : unitLabel(product.unitNameFa, product.unitCode);
  const title =
    product === null || month === null
      ? t('planning.editCell')
      : `${t('planning.editCell')} - ${entityLabel(product.productName, product.productCode)} - ${monthLabel(t, month.year, month.month)}`;
  const submit = () => {
    if (product === null || month === null || readOnly) return;
    const rowVersion = cell?.rowVersion ?? undefined;
    upsert.mutate(
      {
        ...(rowVersion === undefined ? {} : { rowVersion }),
        body: {
          productId: product.productId,
          year: month.year,
          month: month.month,
          quantity,
          dataSourceCode: DataSourceCode.Manual,
          ifMatch: rowVersion ?? null,
          changeReason: systemAuditReason(changeReason),
        },
      },
      {
        onSuccess: () => {
          onOpenChange(false);
        },
      },
    );
  };
  const setStockout = (isStockout: boolean) => {
    if (product === null || month === null) return;
    stockout.mutate({
      productId: product.productId,
      year: month.year,
      month: month.month,
      isStockout,
      note: null,
      changeReason: systemAuditReason(changeReason),
    });
  };
  return (
    <DialogContent title={title} closeLabel={t('app.close')}>
      <Can permission={PLANNING_PERMISSIONS.salesManage}>
        {upsert.isError && <Alert variant="destructive">{problemMessage(upsert.error)}</Alert>}
        {stockout.isError && <Alert variant="destructive">{problemMessage(stockout.error)}</Alert>}
        {readOnly ? <Alert>{t('planning.shipmentReadOnly')}</Alert> : null}
        {cell?.hasConflict === true ? (
          <Alert>
            {t('planning.conflict')}: {t('planning.source.shipment')} {qtyDisplay(cell.shipmentQty)}
          </Alert>
        ) : null}
        <form
          className={formGridClass}
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <DecimalField
            id="pln-sh-qty"
            label={unit === '' ? t('planning.quantity') : t('planning.quantityInUnit', { unit })}
            kind="quantity"
            value={quantity}
            onChange={setQuantity}
            required
            disabled={readOnly}
          />
          {cell?.isCensored === true || stockout.isSuccess ? (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!canManage || stockout.isPending}
                onClick={() => {
                  setStockout(true);
                }}
              >
                {t('planning.stockoutConfirm')}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!canManage || stockout.isPending}
                onClick={() => {
                  setStockout(false);
                }}
              >
                {t('planning.stockoutReject')}
              </Button>
            </div>
          ) : null}
          {!readOnly && (
            <ChangeReasonField
              id="pln-sh-reason"
              value={changeReason}
              onChange={setChangeReason}
              disabled={readOnly}
            />
          )}
          <div className={formFooterClass}>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
              }}
            >
              {t('planning.cancel')}
            </Button>
            <Button type="submit" disabled={upsert.isPending || readOnly}>
              {t('planning.save')}
            </Button>
          </div>
        </form>
      </Can>
    </DialogContent>
  );
}
