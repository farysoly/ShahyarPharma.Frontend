import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can, useCan } from '@shahyar/gmp';
import { formatInteger } from '@shahyar/lib';
import { useLookupLabels } from '@shahyar/reference';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../shared/list';
import { useDeleteDemandSignal, useDemandSignals, type DemandSignalView } from '../api';
import { DemandSignalDialog } from '../components/signals/DemandSignalDialog';
import { monthLabel } from '../monthLabel';
import { PLANNING_PERMISSIONS } from '../permissions';
import { pctDisplay, qtyDisplay } from '../qtyDisplay';

export function DemandSignalsPage() {
  const { t } = useTranslation();
  const canManage = useCan(PLANNING_PERMISSIONS.forecastAdjust);
  const list = useDemandSignals({});
  const remove = useDeleteDemandSignal();
  const typeLabel = useLookupLabels('demandSignalTypes');
  const [open, setOpen] = useState(false);
  const [item, setItem] = useState<DemandSignalView | null>(null);
  const rows = list.data?.items ?? [];
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('planning.signals.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={PLANNING_PERMISSIONS.forecastAdjust}>
              <Button
                onClick={() => {
                  setItem(null);
                  setOpen(true);
                }}
              >
                {t('planning.signals.add')}
              </Button>
            </Can>
          </div>
        </div>
        {list.isPending ? <Spinner label={t('app.loading')} /> : null}
        {list.isError ? <Alert variant="destructive">{problemMessage(list.error)}</Alert> : null}
        {remove.isError ? <Alert variant="destructive">{problemMessage(remove.error)}</Alert> : null}
        {!list.isPending && rows.length === 0 ? (
          <EmptyState
            icon="flag"
            title={t('planning.signals.empty.title')}
            text={t('planning.signals.empty.text')}
            {...(canManage
              ? {
                  cta: t('planning.signals.add'),
                  onCta: () => {
                    setItem(null);
                    setOpen(true);
                  },
                }
              : {})}
          />
        ) : null}
        {rows.length > 0 ? (
          <div className="overflow-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border border-border bg-muted px-2 py-1 text-start">
                    {t('planning.signals.type')}
                  </th>
                  <th className="border border-border bg-muted px-2 py-1 text-start">
                    {t('planning.scope')}
                  </th>
                  <th className="border border-border bg-muted px-2 py-1 text-start">
                    {t('planning.month')}
                  </th>
                  <th className="border border-border bg-muted px-2 py-1 text-start">
                    {t('planning.signals.percent')}
                  </th>
                  <th className="border border-border bg-muted px-2 py-1 text-start">
                    {t('planning.signals.qty')}
                  </th>
                  <th className="border border-border bg-muted px-2 py-1 text-start">
                    {t('planning.actions')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="border border-border px-2 py-1">{typeLabel(row.signalTypeCode)}</td>
                    <td className="border border-border px-2 py-1">
                      {row.productId !== null
                        ? `${t('planning.productId')} ${formatInteger(row.productId)}`
                        : (row.categoryCode ?? t('planning.signals.scopeAll'))}
                    </td>
                    <td className="border border-border px-2 py-1">
                      {monthLabel(t, row.fromYear, row.fromMonth)} – {monthLabel(t, row.toYear, row.toMonth)}
                    </td>
                    <td className="num border border-border px-2 py-1">{pctDisplay(row.percentEffect)}</td>
                    <td className="num border border-border px-2 py-1">{qtyDisplay(row.qtyEffect)}</td>
                    <td className="border border-border px-2 py-1">
                      {canManage ? (
                        <div className="flex flex-wrap gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setItem(row);
                              setOpen(true);
                            }}
                          >
                            {t('planning.signals.edit')}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={remove.isPending}
                            onClick={() => {
                              remove.mutate(row.id);
                            }}
                          >
                            {t('planning.signals.delete')}
                          </Button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
      <DemandSignalDialog open={open} onOpenChange={setOpen} item={item} />
    </ProvenanceProvider>
  );
}
