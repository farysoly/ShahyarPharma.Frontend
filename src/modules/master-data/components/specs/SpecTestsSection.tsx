import { DataGrid } from '@shahyar/data-grid';
import { Can, useCan } from '@shahyar/gmp';
import { Alert, Button } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { EmptyState } from '../../../../shared/list';
import type { SpecDetailView, SpecTestView } from '../../api';
import { MASTER_DATA_PERMISSIONS } from '../../permissions';
import { staticGrid } from '../../staticGrid';
import { useSpecTestGridColumns } from './specTestGridColumns';
import type { SpecTestsOverlay } from './useSpecTestsOverlay';

export function SpecTestsSection({
  spec,
  overlay,
}: {
  readonly spec: SpecDetailView;
  readonly overlay: SpecTestsOverlay;
}) {
  const { t } = useTranslation();
  const canAdd = useCan(MASTER_DATA_PERMISSIONS.specManage);
  const rows = spec.tests;
  const columns = useSpecTestGridColumns(t);
  return (
    <section className="grid gap-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-1">
          <h3 className="text-xs font-semibold text-muted-foreground">{t('masterData.spec.tests')}</h3>
          <p className="max-w-xl text-xs text-muted-foreground">{t('masterData.spec.tests.hint')}</p>
        </div>
        <Can permission={MASTER_DATA_PERMISSIONS.specManage}>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={spec.isLocked}
              onClick={() => {
                overlay.setCreating(true);
              }}
            >
              {t('masterData.specTest.create')}
            </Button>
            {overlay.editing !== null && overlay.editing.isActive && (
              <Button
                variant="outline"
                size="sm"
                disabled={spec.isLocked}
                onClick={() => {
                  overlay.setDeactivating(overlay.editing);
                }}
              >
                {t('masterData.specTest.deactivate')}
              </Button>
            )}
          </div>
        </Can>
      </div>
      {spec.isLocked && <Alert variant="warning">{t('masterData.spec.lockedNotice')}</Alert>}
      <div className="overflow-hidden rounded-xl border bg-card">
        {rows.length === 0 ? (
          <EmptyState
            icon="beaker"
            title={t('masterData.spec.tests.empty.title')}
            text={t('masterData.spec.tests.empty.text')}
            {...(canAdd && !spec.isLocked
              ? {
                  cta: t('masterData.specTest.create'),
                  onCta: () => {
                    overlay.setCreating(true);
                  },
                }
              : {})}
          />
        ) : (
          <>
            <DataGrid<SpecTestView>
              columns={columns}
              rows={rows}
              total={rows.length}
              query={staticGrid(rows.length)}
              onQueryChange={() => undefined}
              rowId={(r) => toIdValue(r.id)}
              loading={false}
              onRowClicked={(r) => {
                overlay.setEditing(r);
              }}
            />
            <p className="border-t px-4 py-2 text-xs text-muted-foreground">
              {t('masterData.spec.tests.clickToEdit')}
            </p>
          </>
        )}
      </div>
    </section>
  );
}
