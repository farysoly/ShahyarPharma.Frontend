import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { SelectField } from '@shahyar/form-fields';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Input, Spinner } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState, FilterBar, SearchField } from '../../../shared/list';
import {
  useSalesHistory,
  useSalesHistoryImportTemplate,
  type PlanningGetSalesHistoryParams,
  type SalesHistoryMatrixCellView,
  type SalesHistoryMatrixMonthView,
  type SalesHistoryMatrixProductView,
} from '../api';
import { MonthYearFields } from '../components/MonthYearFields';
import { SalesHistoryCellDialog } from '../components/sales-history/SalesHistoryCellDialog';
import { SalesHistoryImportDialog } from '../components/sales-history/SalesHistoryImportDialog';
import { SalesHistoryMatrix } from '../components/sales-history/SalesHistoryMatrix';
import { SalesHistoryPasteDialog } from '../components/sales-history/SalesHistoryPasteDialog';
import { defaultJalaliRange } from '../defaultJalaliRange';
import { PLANNING_PERMISSIONS } from '../permissions';
import { downloadTextFile } from '../salesHistoryCsv';

const initialRange = defaultJalaliRange(24);

export function SalesHistoryPage() {
  const { t } = useTranslation();
  const canManage = useCan(PLANNING_PERMISSIONS.salesManage);
  const [fromYear, setFromYear] = useState(initialRange.fromYear);
  const [fromMonth, setFromMonth] = useState(initialRange.fromMonth);
  const [toYear, setToYear] = useState(initialRange.toYear);
  const [toMonth, setToMonth] = useState(initialRange.toMonth);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [emptyOnly, setEmptyOnly] = useState(false);
  const [product, setProduct] = useState<SalesHistoryMatrixProductView | null>(null);
  const [month, setMonth] = useState<SalesHistoryMatrixMonthView | null>(null);
  const [cell, setCell] = useState<SalesHistoryMatrixCellView | null>(null);
  const [open, setOpen] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const template = useSalesHistoryImportTemplate();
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
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const row of history.data?.products ?? []) {
      if (row.categoryCode !== null && row.categoryCode !== '') set.add(row.categoryCode);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [history.data?.products]);
  const filtered = useMemo(() => {
    if (history.data === undefined) return undefined;
    const q = search.trim();
    const products = history.data.products.filter((row) => {
      const matchesSearch = q === '' || row.productCode.includes(q) || row.productName.includes(q);
      const matchesCategory = category === '' || row.categoryCode === category;
      const matchesEmpty = !emptyOnly || row.cells.every((c) => c.quantity === null || c.quantity === '');
      return matchesSearch && matchesCategory && matchesEmpty;
    });
    return { ...history.data, products };
  }, [category, emptyOnly, history.data, search]);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.salesHistory.title')}</h1>
          <div className="flex flex-wrap gap-2">
            <ProvenanceToggle />
            <Can permission={PLANNING_PERMISSIONS.salesManage}>
              <Button
                variant="outline"
                onClick={() => {
                  setPasteOpen(true);
                }}
              >
                {t('planning.pasteExcel')}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setImportOpen(true);
                }}
              >
                {t('planning.importFile')}
              </Button>
              <Button
                variant="outline"
                disabled={!rangeReady || template.isPending}
                onClick={() => {
                  template.mutate(params, {
                    onSuccess: (file) => {
                      downloadTextFile(file.fileName, file.csvText, 'text/csv;charset=utf-8');
                    },
                  });
                }}
              >
                {t('planning.downloadTemplate')}
              </Button>
            </Can>
          </div>
        </div>
        {template.isError ? <Alert variant="destructive">{problemMessage(template.error)}</Alert> : null}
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
        <FilterBar>
          <SearchField value={search} onChange={setSearch} placeholder={t('planning.searchProduct')} />
          <div className="w-44">
            <SelectField
              id="pln-sh-cat"
              label={t('planning.category')}
              options={[
                { value: '', label: t('planning.allCategories') },
                ...categories.map((code) => ({ value: code, label: code })),
              ]}
              value={category}
              onChange={setCategory}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Input
              type="checkbox"
              className="size-4"
              checked={emptyOnly}
              onChange={(e) => {
                setEmptyOnly(e.target.checked);
              }}
            />
            {t('planning.emptyOnly')}
          </label>
        </FilterBar>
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
        {rangeReady && filtered !== undefined && (
          <SalesHistoryMatrix
            data={filtered}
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
      <SalesHistoryPasteDialog open={pasteOpen} onOpenChange={setPasteOpen} />
      <SalesHistoryImportDialog open={importOpen} onOpenChange={setImportOpen} />
    </ProvenanceProvider>
  );
}
