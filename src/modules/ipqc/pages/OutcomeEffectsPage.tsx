import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { DataGrid, type GridQuery } from '@shahyar/data-grid';
import { ReasonField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { Alert, Button, Dialog, DialogContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useOutcomeEffects, useSetOutcomeEffectActive, type IpqcOutcomeEffectView } from '../api';
import { OutcomeEffectFormDialog } from '../components/effects/OutcomeEffectFormDialog';
import { useEffectGridColumns } from '../components/effects/effectGridColumns';
import { CHANGE_REASON_MIN_LENGTH, emptyToNull } from '../formText';
import { IPQC_PERMISSIONS } from '../permissions';

export function OutcomeEffectsPage() {
  const { t } = useTranslation();
  const [query, setQuery] = useState<GridQuery>({ page: 1, pageSize: 20, sort: 'controlPoint' });
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<IpqcOutcomeEffectView | null>(null);
  const [editing, setEditing] = useState(false);
  const [deactivate, setDeactivate] = useState<IpqcOutcomeEffectView | null>(null);
  const [reason, setReason] = useState('');
  const list = useOutcomeEffects({
    page: query.page,
    pageSize: query.pageSize,
    ...(query.sort === undefined ? {} : { sort: query.sort }),
  });
  const setActive = useSetOutcomeEffectActive();
  const columns = useEffectGridColumns(t);
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('ipqc.effects.title')}</h1>
          <div className="flex gap-2">
            <ProvenanceToggle />
            <Can permission={IPQC_PERMISSIONS.effectManage}>
              <Button
                onClick={() => {
                  setCreating(true);
                }}
              >
                {t('ipqc.effects.new')}
              </Button>
            </Can>
          </div>
        </div>
        {list.isError && <Alert variant="destructive">{problemMessage(list.error)}</Alert>}
        <DataGrid<IpqcOutcomeEffectView>
          columns={columns}
          rows={list.data?.items}
          total={list.data?.total ?? 0}
          query={query}
          onQueryChange={setQuery}
          rowId={(r) => String(r.id)}
          loading={list.isFetching}
          onRowClicked={(row) => {
            setSelected(row);
          }}
        />
        {selected !== null && (
          <Can permission={IPQC_PERMISSIONS.effectManage}>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setEditing(true);
                }}
              >
                {t('ipqc.effects.edit')}
              </Button>
              {selected.isActive ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeactivate(selected);
                  }}
                >
                  {t('app.inactive')}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    setDeactivate(selected);
                  }}
                >
                  {t('app.active')}
                </Button>
              )}
            </div>
          </Can>
        )}
      </div>
      <OutcomeEffectFormDialog open={creating} onOpenChange={setCreating} effect={null} />
      <OutcomeEffectFormDialog open={editing} onOpenChange={setEditing} effect={selected} />
      <Dialog
        open={deactivate !== null}
        onOpenChange={(open) => {
          if (!open) {
            setDeactivate(null);
            setReason('');
          }
        }}
      >
        <DialogContent
          title={deactivate?.isActive === true ? t('app.inactive') : t('app.active')}
          closeLabel={t('app.close')}
        >
          {setActive.isError && <Alert variant="destructive">{problemMessage(setActive.error)}</Alert>}
          <ReasonField id="ipqc-ef-off" value={reason} onChange={setReason} />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeactivate(null);
              }}
            >
              {t('app.cancel')}
            </Button>
            <Button
              disabled={setActive.isPending || reason.trim().length < CHANGE_REASON_MIN_LENGTH}
              onClick={() => {
                if (deactivate === null) return;
                setActive.mutate(
                  {
                    id: deactivate.id,
                    rowVersion: deactivate.rowVersion,
                    body: { isActive: !deactivate.isActive, changeReason: emptyToNull(reason) },
                  },
                  {
                    onSuccess: () => {
                      setDeactivate(null);
                      setSelected(null);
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
    </ProvenanceProvider>
  );
}
