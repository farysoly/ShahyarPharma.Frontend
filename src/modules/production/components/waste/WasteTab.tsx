import { problemMessage } from '@shahyar/api';
import { DataGrid } from '@shahyar/data-grid';
import { DecimalField, FormField, SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { formatDecimal, formatInteger, formatJalaliDateTime, parseIntegerText } from '@shahyar/lib';
import { LookupSelect } from '@shahyar/reference';
import { Alert, Button, Input } from '@shahyar/ui';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import { useCreateWaste, useProcessRecords, useWaste, type WasteRecordView } from '../../api';
import { emptyToNull } from '../../formText';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';

export function WasteTab({ batchId }: { readonly batchId: number }) {
  const { t } = useTranslation();
  const waste = useWaste(batchId);
  const records = useProcessRecords(batchId);
  const create = useCreateWaste();
  const [stepId, setStepId] = useState('');
  const [wasteTypeCode, setWasteTypeCode] = useState('');
  const [qty, setQty] = useState('');
  const [unitId, setUnitId] = useState('');
  const [note, setNote] = useState('');
  const columns = useMemo(
    () => [
      {
        field: 'stepId' as const,
        headerName: t('production.records.step'),
        valueFormatter: (p: { data?: WasteRecordView | undefined }) =>
          p.data?.stepId === null || p.data === undefined ? '' : formatInteger(p.data.stepId),
      },
      {
        field: 'wasteTypeCode' as const,
        headerName: t('production.waste.type'),
        cellClass: 'font-mono',
      },
      {
        field: 'qty' as const,
        headerName: t('production.waste.qty'),
        valueFormatter: (p: { data?: WasteRecordView | undefined }) =>
          p.data === undefined ? '' : `${formatDecimal(p.data.qty)} (${formatInteger(p.data.unitId)})`,
      },
      {
        field: 'recordedAtUtc' as const,
        headerName: t('production.waste.time'),
        valueFormatter: (p: { data?: WasteRecordView | undefined }) =>
          formatJalaliDateTime(p.data?.recordedAtUtc),
      },
      { field: 'note' as const, headerName: t('production.waste.note') },
    ],
    [t],
  );
  const rows = waste.data ?? [];
  const unit = parseIntegerText(unitId);
  return (
    <section className="grid gap-4">
      {waste.isError && <Alert variant="destructive">{problemMessage(waste.error)}</Alert>}
      {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
      {!waste.isFetching && rows.length === 0 ? (
        <EmptyState compact icon="factory" text={t('production.waste.empty')} />
      ) : (
        <DataGrid<WasteRecordView>
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          loading={waste.isFetching}
        />
      )}
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
        <h2 className="font-semibold">{t('production.waste.new')}</h2>
        <SelectField
          id="prd-w-step"
          label={t('production.records.step')}
          options={(records.data ?? []).map((r) => ({
            value: formatInteger(r.stepId),
            label: `${formatInteger(r.stepNo)} — ${r.stepName}`,
          }))}
          value={stepId}
          onChange={setStepId}
        />
        <LookupSelect
          id="prd-w-type"
          label={t('production.waste.type')}
          typeCode="wasteTypes"
          value={wasteTypeCode}
          onChange={setWasteTypeCode}
          required
        />
        <DecimalField
          id="prd-w-qty"
          label={t('production.waste.qty')}
          kind="quantity"
          required
          value={qty}
          onChange={setQty}
        />
        <FormField id="prd-w-unit" label={t('production.waste.unit')} required>
          <Input
            className="font-mono"
            dir="ltr"
            value={unitId}
            onChange={(e) => {
              setUnitId(e.target.value);
            }}
          />
        </FormField>
        <FormField id="prd-w-note" label={t('production.waste.note')}>
          <Input
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
            }}
          />
        </FormField>
        <Can permission={PRODUCTION_PERMISSIONS.batchExecute}>
          <Button
            className="justify-self-start"
            disabled={create.isPending || wasteTypeCode.trim() === '' || qty.trim() === '' || unit === null}
            onClick={() => {
              if (unit === null) return;
              create.mutate(
                {
                  batchId,
                  body: {
                    stepId: parseIntegerText(stepId),
                    wasteTypeCode,
                    qty: qty.trim(),
                    unitId: unit,
                    note: emptyToNull(note),
                  },
                },
                {
                  onSuccess: () => {
                    setQty('');
                    setNote('');
                  },
                },
              );
            }}
          >
            {t('production.waste.new')}
          </Button>
        </Can>
      </div>
    </section>
  );
}
