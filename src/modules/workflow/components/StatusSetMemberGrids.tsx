import { DataGrid, type ColDef, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../shared/list';
import type { StatusDefinitionView, StatusSetDetailView, TransitionDefinitionView } from '../api';
import { WORKFLOW_PERMISSIONS } from '../permissions';

const STATIC_GRID = (total: number): GridQuery => ({
  page: 1,
  pageSize: Math.max(total, 1),
});

export function StatusSetMemberGrids({
  data,
  statusCols,
  transitionCols,
  onCreateStatus,
  onCreateTransition,
  onStatusClicked,
  onTransitionClicked,
}: {
  readonly data: StatusSetDetailView;
  readonly statusCols: ColDef<StatusDefinitionView>[];
  readonly transitionCols: ColDef<TransitionDefinitionView>[];
  readonly onCreateStatus: () => void;
  readonly onCreateTransition: () => void;
  readonly onStatusClicked: (row: StatusDefinitionView) => void;
  readonly onTransitionClicked: (row: TransitionDefinitionView) => void;
}) {
  const { t } = useTranslation();
  const canManage = useCan(WORKFLOW_PERMISSIONS.statusSetManage);
  return (
    <>
      <section className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{t('workflow.statuses')}</h3>
          <Can permission={WORKFLOW_PERMISSIONS.statusSetManage}>
            <Button variant="outline" size="sm" onClick={onCreateStatus}>
              {t('workflow.createStatus')}
            </Button>
          </Can>
        </div>
        {data.statuses.length === 0 ? (
          <EmptyState
            compact
            icon="route"
            text={t('workflow.statuses.empty')}
            {...(canManage ? { cta: t('workflow.createStatus'), onCta: onCreateStatus } : {})}
          />
        ) : (
          <DataGrid<StatusDefinitionView>
            columns={statusCols}
            rows={data.statuses}
            total={data.statuses.length}
            query={STATIC_GRID(data.statuses.length)}
            onQueryChange={() => undefined}
            rowId={(s) => String(s.id)}
            loading={false}
            onRowClicked={onStatusClicked}
          />
        )}
      </section>
      <section className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">{t('workflow.transitions')}</h3>
          <Can permission={WORKFLOW_PERMISSIONS.statusSetManage}>
            <Button variant="outline" size="sm" onClick={onCreateTransition}>
              {t('workflow.createTransition')}
            </Button>
          </Can>
        </div>
        {data.transitions.length === 0 ? (
          <EmptyState
            compact
            icon="route"
            text={t('workflow.transitions.empty')}
            {...(canManage ? { cta: t('workflow.createTransition'), onCta: onCreateTransition } : {})}
          />
        ) : (
          <DataGrid<TransitionDefinitionView>
            columns={transitionCols}
            rows={data.transitions}
            total={data.transitions.length}
            query={STATIC_GRID(data.transitions.length)}
            onQueryChange={() => undefined}
            rowId={(tr) => String(tr.id)}
            loading={false}
            onRowClicked={onTransitionClicked}
          />
        )}
      </section>
    </>
  );
}
