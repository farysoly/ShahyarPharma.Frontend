import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '../../../../shared/list';
import type { ProcessParameterDefinitionView, ProcessStepDefinitionView } from '../../api';
import { PRODUCTION_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { ProcessParameterFormDialog } from './ProcessParameterFormDialog';
import { useParameterGridColumns } from './parameterGridColumns';

export function ProcessParametersEditor({ step }: { readonly step: ProcessStepDefinitionView }) {
  const { t } = useTranslation();
  const canAdd = useCan(PRODUCTION_PERMISSIONS.definitionManage);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<ProcessParameterDefinitionView | null>(null);
  const columns = useParameterGridColumns(t);
  const rows = step.parameters;
  const current =
    selected === null ? null : (step.parameters.find((p) => p.id === selected.id) ?? null);
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">{t('production.parameters.title')}</h2>
        <Can permission={PRODUCTION_PERMISSIONS.definitionManage}>
          <Button
            size="sm"
            onClick={() => {
              setCreating(true);
            }}
          >
            {t('production.parameters.new')}
          </Button>
        </Can>
      </div>
      {rows.length === 0 ? (
        <EmptyState
          compact
          icon="list"
          text={t('production.parameters.empty')}
          {...(canAdd
            ? {
                cta: t('production.parameters.new'),
                onCta: () => {
                  setCreating(true);
                },
              }
            : {})}
        />
      ) : (
        <DataGrid<ProcessParameterDefinitionView>
          columns={columns}
          rows={rows}
          total={rows.length}
          query={staticGrid(rows.length)}
          onQueryChange={() => undefined}
          rowId={(r) => String(r.id)}
          onRowClicked={(r) => {
            setSelected(r);
          }}
        />
      )}
      <ProcessParameterFormDialog
        open={creating}
        onOpenChange={setCreating}
        stepId={step.id}
        stepRowVersion={step.rowVersion}
        parameter={null}
      />
      <ProcessParameterFormDialog
        open={current !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        stepId={step.id}
        stepRowVersion={step.rowVersion}
        parameter={current}
      />
    </section>
  );
}
