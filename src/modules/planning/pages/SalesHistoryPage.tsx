import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Spinner } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../shared/list';
import {
  useSalesHistory,
  type PlanningGetSalesHistoryParams,
  type SalesHistoryMatrixCellView,
  type SalesHistoryMatrixMonthView,
  type SalesHistoryMatrixProductView,
} from '../api';
import { MonthYearFields } from '../components/MonthYearFields';
import { SalesHistoryCellDialog } from '../components/sales-history/SalesHistoryCellDialog';
import { SalesHistoryMatrix } from '../components/sales-history/SalesHistoryMatrix';
import { PLANNING_PERMISSIONS } from '../permissions';

export function SalesHistoryPage() {
  const { t } = useTranslation();
  const canManage = useCan(PLANNING_PERMISSIONS.salesManage);
  const [fromYear, setFromYear] = useState('');
  const [fromMonth, setFromMonth] = useState('');
  const [toYear, setToYear] = useState('');
  const [toMonth, setToMonth] = useState('');
  const [product, setProduct] = useState<SalesHistoryMatrixProductView | null>(null);
  const [month, setMonth] = useState<SalesHistoryMatrixMonthView | null>(null);
  const [cell, setCell] = useState<SalesHistoryMatrixCellView | null>(null);
  const [open, setOpen] = useState(false);
  const params = useMemo((): PlanningGetSalesHistoryParams => {
    const fy = parseIntegerText(fromYear);
    const fm = parseIntegerText(fromMonth);
    const ty = parseIntegerText(toYear);
    const tm = parseIntegerText(toMonth);
    if (fy === null || fm === null || ty === null || tm === null) return {};
    return { fromYear: fy, fromMonth: fm, toYear: ty, toMonth: tm };
  }, [fromMonth, fromYear, toMonth, toYear]);
  const rangeReady =
    params.fromYear !== undefined &&
    params.fromMonth !== undefined &&
    params.toYear !== undefined &&
    params.toMonth !== undefined;
  const history = useSalesHistory(params, { enabled: rangeReady });
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.salesHistory.title')}</h1>
          <ProvenanceToggle />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <MonthYearFields
            idPrefix="pln-sh-from"
            yearLabel={t('planning.fromYear')}
            monthFieldLabel={t('planning.fromMonth')}
            year={fromYear}
            month={fromMonth}
            onYearChange={setFromYear}
            onMonthChange={setFromMonth}
          />
          <MonthYearFields
            idPrefix="pln-sh-to"
            yearLabel={t('planning.toYear')}
            monthFieldLabel={t('planning.toMonth')}
            year={toYear}
            month={toMonth}
            onYearChange={setToYear}
            onMonthChange={setToMonth}
          />
        </div>
        {!rangeReady ? (
          <EmptyState
            icon="chart"
            title={t('planning.salesHistory.empty.title')}
            text={t('planning.salesHistory.empty.text')}
          />
        ) : null}
        {rangeReady && history.isPending ? <Spinner label={t('app.loading')} /> : null}
        {rangeReady && history.isError ? (
          <Alert variant="destructive">{problemMessage(history.error)}</Alert>
        ) : null}
        {rangeReady && history.data !== undefined && (
          <SalesHistoryMatrix
            data={history.data}
            onEditCell={(p, m, c) => {
              if (!canManage) return;
              setProduct(p);
              setMonth(m);
              setCell(c);
              setOpen(true);
            }}
          />
        )}
      </div>
      <SalesHistoryCellDialog
        open={open}
        onOpenChange={setOpen}
        product={product}
        month={month}
        cell={cell}
      />
    </ProvenanceProvider>
  );
}
