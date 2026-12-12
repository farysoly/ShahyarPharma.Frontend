import { problemMessage } from '@shahyar/api';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Badge, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ChangeReasonField } from '../../../shared/form';
import { toIdValue } from '../../../shared/ids';
import { ListPage, useGridLoading, useListQueryState } from '../../../shared/list';
import { CreateButton } from '../../../shared/ui';
import { ProductPicker, usePickerProducts } from '../../../shared/pickers';
import {
  useProcessDefinition,
  useProcessDefinitions,
  useSetProcessDefinitionActive,
  type ProcessStepDefinitionView,
} from '../api';
import { ProcessParametersEditor } from '../components/definitions/ProcessParametersEditor';
import { ProcessStepFormDialog } from '../components/definitions/ProcessStepFormDialog';
import { useDefinitionGridColumns } from '../components/definitions/definitionGridColumns';
import { PROCESS_DEFINITION_STEP_PATH } from '../paths';
import { PRODUCTION_PERMISSIONS } from '../permissions';

function integerFromUnknown(source: unknown, key: string): number | null {
  if (typeof source !== 'object' || source === null) return null;
  if (!Object.hasOwn(source, key)) return null;
  const raw: unknown = Reflect.get(source, key);
  return typeof raw === 'string' ? parseIntegerText(raw) : null;
}

export function ProcessDefinitionsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const selectedId = integerFromUnknown(useParams({ strict: false }), 'stepId');
  const canManage = useCan(PRODUCTION_PERMISSIONS.definitionManage);
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'stepNo' });
  const [productText, setProductText] = useState('');
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [reason, setReason] = useState('');
  const setActive = useSetProcessDefinitionActive();
  const products = usePickerProducts();
  const productId = parseIntegerText(productText.trim());
  const onlyProduct = productText === '' && products.data?.total === 1 ? products.data.items[0] : undefined;
  if (onlyProduct !== undefined) {
    setProductText(toIdValue(onlyProduct.itemId));
    setQuery((q) => ({ ...q, page: 1 }));
  }
  const rows = useProcessDefinitions({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
    ...(productId === null ? {} : { productId }),
  });
  const detail = useProcessDefinition(selectedId);
  const columns = useDefinitionGridColumns(t);
  const selected = detail.data;
  useEffect(() => {
    if (selected === undefined) return;
    setProductText(toIdValue(selected.productId));
  }, [selected]);
  const bump = () => {
    setQuery((q) => ({ ...q, page: 1 }));
  };
  const list = useListQueryState(rows, productText !== '');
  return (
    <>
      <ListPage
        title={t('production.definitions.title')}
        actions={
          <>
            <div className="w-48">
              <ProductPicker
                id="prd-def-product"
                label={t('production.definitions.product')}
                value={productText}
                onChange={(v) => {
                  setProductText(v);
                  bump();
                }}
              />
            </div>
            <Can permission={PRODUCTION_PERMISSIONS.definitionManage}>
              <div className="flex flex-wrap items-center gap-2">
                <CreateButton
                  onClick={() => {
                    setCreating(true);
                  }}
                  disabled={productId === null}
                >
                  {t('production.definitions.new')}
                </CreateButton>
                {productId === null ? (
                  <span className="text-muted-foreground text-sm">
                    {t('production.definitions.selectProductFirst')}
                  </span>
                ) : null}
              </div>
            </Can>
          </>
        }
        {...(rows.isError ? { error: rows.error } : {})}
        isLoading={list.isLoading}
        isEmpty={list.isEmpty}
        isFilteredEmpty={list.isFilteredEmpty}
        onClearFilters={() => {
          setProductText('');
          bump();
        }}
        empty={{
          icon: 'list',
          title: t('production.definitions.empty.title'),
          text: canManage ? t('production.definitions.empty.text') : t('list.empty.askAdmin'),
          ...(canManage
            ? {
                cta:
                  productId === null
                    ? t('production.definitions.selectProductFirst')
                    : t('production.definitions.new'),
                onCta: () => {
                  if (productId === null) {
                    document.getElementById('prd-def-product')?.focus();
                    return;
                  }
                  setCreating(true);
                },
              }
            : {}),
        }}
      >
        <DataGrid<ProcessStepDefinitionView>
          columns={columns}
          rows={rows.data?.items}
          total={list.total}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={useGridLoading(rows)}
          onRowClicked={(r) => {
            void navigate({
              to: PROCESS_DEFINITION_STEP_PATH,
              params: { stepId: toIdValue(r.id) },
            });
          }}
        />
        {selected !== undefined && (
          <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
            <div className="flex flex-wrap items-center gap-2">
              {selected.parameters.some((p) => p.isActive && p.isCritical) ? (
                <>
                  <Badge variant="warning">{t('production.definitions.criticalStep')}</Badge>
                  <span className="text-muted-foreground text-sm">
                    {t('production.definitions.criticalHint')}
                  </span>
                </>
              ) : null}
              <Can permission={PRODUCTION_PERMISSIONS.definitionManage}>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditing(true);
                    }}
                  >
                    {t('production.definitions.edit')}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setToggling(true);
                    }}
                  >
                    {selected.isActive ? t('app.inactive') : t('app.active')}
                  </Button>
                </div>
              </Can>
            </div>
            <ProcessParametersEditor step={selected} />
          </div>
        )}
      </ListPage>
      <ProcessStepFormDialog open={creating} onOpenChange={setCreating} productId={productId} step={null} />
      <ProcessStepFormDialog
        open={editing}
        onOpenChange={setEditing}
        productId={productId}
        step={selected ?? null}
      />
      <Dialog
        open={toggling}
        onOpenChange={(open) => {
          if (!open) {
            setToggling(false);
            setReason('');
          }
        }}
      >
        <DialogContent
          title={selected?.isActive === true ? t('app.inactive') : t('app.active')}
          closeLabel={t('app.close')}
        >
          {setActive.isError && <Alert variant="destructive">{problemMessage(setActive.error)}</Alert>}
          <ChangeReasonField id="prd-def-reason" value={reason} onChange={setReason} required />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setToggling(false);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button
              disabled={setActive.isPending || reason.trim().length < 5 || selected === undefined}
              onClick={() => {
                if (selected === undefined) return;
                setActive.mutate(
                  {
                    id: selected.id,
                    rowVersion: selected.rowVersion,
                    body: { isActive: !selected.isActive, changeReason: reason.trim() },
                  },
                  {
                    onSuccess: () => {
                      setToggling(false);
                      setReason('');
                    },
                  },
                );
              }}
            >
              {t('app.save')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
