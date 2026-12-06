import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import type { GridQuery } from '@shahyar/data-grid';
import { Button, Dialog, SheetContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ListPage, useListQueryState } from '../../../shared/list';
import { useIpqcQueue } from '../api';
import { IpqcDecisionForm } from '../components/decisions/IpqcDecisionForm';
import { IpqcQueuePanel } from '../components/queue/IpqcQueuePanel';
import { IPQC_CONTROL_POINTS } from '../i18n-keys';

export function IpqcQueuePage() {
  const { t } = useTranslation();
  const [point, setPoint] = useState<(typeof IPQC_CONTROL_POINTS)[number]>('P15');
  const [decisionId, setDecisionId] = useState<number | null>(null);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'number' });
  const queue = useIpqcQueue(point, {
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const list = useListQueryState(queue, false);
  const labels: Record<(typeof IPQC_CONTROL_POINTS)[number], string> = {
    P15: t('ipqc.queue.p15'),
    P56: t('ipqc.queue.p56'),
    P72: t('ipqc.queue.p72'),
  };
  return (
    <ProvenanceProvider>
      <ListPage
        title={t('ipqc.queue.title')}
        actions={
          <>
            <ProvenanceToggle />
            <div role="tablist" className="flex flex-wrap gap-2">
              {IPQC_CONTROL_POINTS.map((code) => (
                <Button
                  key={code}
                  type="button"
                  role="tab"
                  aria-selected={point === code}
                  variant={point === code ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setPoint(code);
                    setQuery((q) => ({ ...q, page: 1 }));
                  }}
                >
                  {labels[code]}
                </Button>
              ))}
            </div>
          </>
        }
        {...(queue.isError ? { error: queue.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => undefined}
        empty={{
          icon: 'check',
          title: t('ipqc.queue.empty.title'),
          text: t('ipqc.queue.empty.text'),
        }}
      >
        <IpqcQueuePanel
          key={point}
          onOpenDecision={setDecisionId}
          query={query}
          onQueryChange={setQuery}
          items={queue.data?.items}
          total={list.total}
          loading={queue.isFetching}
        />
      </ListPage>
      <Dialog
        open={decisionId !== null}
        onOpenChange={(open) => {
          if (!open) setDecisionId(null);
        }}
      >
        <SheetContent title={t('ipqc.decision.title')} closeLabel={t('app.close')}>
          {decisionId !== null && <IpqcDecisionForm decisionId={decisionId} />}
        </SheetContent>
      </Dialog>
    </ProvenanceProvider>
  );
}
