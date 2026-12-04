import { formatInteger } from '@shahyar/lib';
import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCreateIpqcDecision, useIpqcQueue, type IpqcQueueItemView } from '../../api';
import { IPQC_PERMISSIONS } from '../../permissions';
import { useQueueGridColumns } from './queueGridColumns';

export function IpqcQueuePanel({
  point,
  onOpenDecision,
}: {
  readonly point: string;
  readonly onOpenDecision: (id: number) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'number' });
  const [selected, setSelected] = useState<IpqcQueueItemView | null>(null);
  const queue = useIpqcQueue(point, {
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const create = useCreateIpqcDecision();
  const columns = useQueueGridColumns(t);
  const candidate = selected !== null && selected.isCandidate && selected.decisionId === null;
  return (
    <div className="grid gap-3" role="tabpanel">
      {queue.isError && <Alert variant="destructive">{problemMessage(queue.error)}</Alert>}
      {create.isError && <Alert variant="destructive">{problemMessage(create.error)}</Alert>}
      <Can permission={IPQC_PERMISSIONS.decisionDecide}>
        <Button
          className="justify-self-start"
          disabled={!candidate || create.isPending}
          onClick={() => {
            if (selected === null) return;
            create.mutate(
              {
                controlPoint: selected.controlPoint,
                refType: selected.refType,
                refId: selected.refId,
                finding: selected.finding,
              },
              {
                onSuccess: (id) => {
                  onOpenDecision(id);
                },
              },
            );
          }}
        >
          {t('ipqc.queue.openDecision')}
        </Button>
      </Can>
      <DataGrid<IpqcQueueItemView>
        columns={columns}
        rows={queue.data?.items}
        total={queue.data?.total ?? 0}
        query={query}
        onQueryChange={setQuery}
        rowId={(r) => `${r.refType}-${formatInteger(r.refId)}-${formatInteger(r.decisionId ?? 0)}`}
        loading={queue.isFetching}
        onRowClicked={(row) => {
          setSelected(row);
          if (row.decisionId !== null) onOpenDecision(row.decisionId);
        }}
      />
    </div>
  );
}
