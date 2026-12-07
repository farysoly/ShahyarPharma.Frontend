import { formatInteger } from '@shahyar/lib';
import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import { useCreateIpqcDecision, type IpqcQueueItemView } from '../../api';
import { IPQC_PERMISSIONS } from '../../permissions';
import { useQueueGridColumns } from './queueGridColumns';

export function IpqcQueuePanel({
  onOpenDecision,
  query,
  onQueryChange,
  items,
  total,
  loading,
}: {
  readonly onOpenDecision: (id: number) => void;
  readonly query: GridQuery;
  readonly onQueryChange: (query: GridQuery) => void;
  readonly items: readonly IpqcQueueItemView[] | undefined;
  readonly total: number;
  readonly loading: boolean;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<IpqcQueueItemView | null>(null);
  const create = useCreateIpqcDecision();
  const columns = useQueueGridColumns(t);
  const candidate = selected !== null && selected.isCandidate && selected.decisionId === null;
  return (
    <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2" role="tabpanel">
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
      {!loading && (items?.length ?? 0) === 0 ? (
        <EmptyState compact icon="check" text={t('ipqc.queue.empty.text')} />
      ) : (
        <DataGrid<IpqcQueueItemView>
          columns={columns}
          rows={items}
          total={total}
          query={query}
          onQueryChange={onQueryChange}
          rowId={(r) => `${r.refType}-${formatInteger(r.refId)}-${formatInteger(r.decisionId ?? 0)}`}
          loading={loading}
          onRowClicked={(row) => {
            setSelected(row);
            if (row.decisionId !== null) onOpenDecision(row.decisionId);
          }}
        />
      )}
    </div>
  );
}
