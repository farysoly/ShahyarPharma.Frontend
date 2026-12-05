import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Alert, Dialog, Input, SheetContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useIpqcDecisions, type IpqcDecisionView } from '../api';
import { IpqcDecisionForm } from '../components/decisions/IpqcDecisionForm';
import { useDecisionGridColumns } from '../components/decisions/decisionGridColumns';

export function IpqcDecisionsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: '-id' });
  const [statusCode, setStatusCode] = useState('');
  const [decisionId, setDecisionId] = useState<number | null>(null);
  const list = useIpqcDecisions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(statusCode.trim() === '' ? {} : { statusCode: statusCode.trim() }),
  });
  const columns = useDecisionGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('ipqc.decisions.title')}</h1>
          <ProvenanceToggle />
        </div>
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        <DataGrid<IpqcDecisionView>
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={list.isFetching}
          onRowClicked={(row) => {
            setDecisionId(row.id);
          }}
          toolbar={
            <Input
              aria-label={t('ipqc.decision.status')}
              placeholder={t('ipqc.decision.status')}
              className="w-40 font-mono"
              dir="ltr"
              value={statusCode}
              onChange={(e) => {
                setStatusCode(e.target.value);
                setQuery((q) => ({ ...q, page: 1 }));
              }}
            />
          }
        />
      </div>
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
