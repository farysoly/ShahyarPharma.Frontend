import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { IntegerField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useProcessDefinition, useProcessDefinitions, type ProcessStepDefinitionView } from '../api';
import { ProcessParametersEditor } from '../components/definitions/ProcessParametersEditor';
import { ProcessStepFormDialog } from '../components/definitions/ProcessStepFormDialog';
import { useDefinitionGridColumns } from '../components/definitions/definitionGridColumns';
import { PRODUCTION_PERMISSIONS } from '../permissions';

export function ProcessDefinitionsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'stepNo' });
  const [productText, setProductText] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const productId = parseIntegerText(productText.trim());
  const list = useProcessDefinitions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(productId === null ? {} : { productId }),
  });
  const detail = useProcessDefinition(selectedId);
  const columns = useDefinitionGridColumns(t);
  const selected = detail.data;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('production.definitions.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={PRODUCTION_PERMISSIONS.definitionManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
                disabled={productId === null}
              >
                {t('production.definitions.new')}
              </Button>
            </Can>
          </div>
        </div>
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        <DataGrid<ProcessStepDefinitionView>
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={list.isFetching}
          onRowClicked={(r) => {
            setSelectedId(r.id);
          }}
          toolbar={
            <div className="w-48">
              <IntegerField
                id="prd-def-product"
                label={t('production.definitions.product')}
                value={productText}
                onChange={(v) => {
                  setProductText(v);
                  setQuery((q) => ({ ...q, page: 1 }));
                }}
              />
            </div>
          }
        />
        {selected !== undefined && (
          <div className="grid gap-3">
            <Can permission={PRODUCTION_PERMISSIONS.definitionManage}>
              <Button
                variant="outline"
                size="sm"
                className="justify-self-start"
                onClick={() => {
                  setEditing(true);
                }}
              >
                {t('production.definitions.edit')}
              </Button>
            </Can>
            <ProcessParametersEditor step={selected} />
          </div>
        )}
      </div>
      <ProcessStepFormDialog open={creating} onOpenChange={setCreating} productId={productId} step={null} />
      <ProcessStepFormDialog
        open={editing}
        onOpenChange={setEditing}
        productId={productId}
        step={selected ?? null}
      />
    </ProvenanceProvider>
  );
}
