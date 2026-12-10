import { useTranslation } from 'react-i18next';

import { useDeactivateSpecTest, type SpecDetailView } from '../../api';
import { ReasonDialog } from '../ReasonDialog';
import { SpecTestFormDialog } from './SpecTestFormDialog';
import type { SpecTestsOverlay } from './useSpecTestsOverlay';

export function SpecTestsDialogs({
  spec,
  overlay,
}: {
  readonly spec: SpecDetailView;
  readonly overlay: SpecTestsOverlay;
}) {
  const { t } = useTranslation();
  const deactivate = useDeactivateSpecTest();
  return (
    <>
      <SpecTestFormDialog
        open={overlay.creating}
        onOpenChange={overlay.setCreating}
        spec={spec}
        test={null}
      />
      {overlay.editing !== null && (
        <SpecTestFormDialog
          open
          onOpenChange={(open) => {
            if (!open) overlay.setEditing(null);
          }}
          spec={spec}
          test={overlay.editing}
        />
      )}
      <ReasonDialog
        open={overlay.deactivating !== null}
        onOpenChange={(open) => {
          if (!open) overlay.setDeactivating(null);
        }}
        title={t('masterData.specTest.deactivate')}
        pending={deactivate.isPending}
        error={deactivate.error}
        onConfirm={(changeReason) => {
          if (overlay.deactivating === null) return;
          deactivate.mutate(
            {
              specId: spec.id,
              testId: overlay.deactivating.id,
              rowVersion: spec.rowVersion,
              body: { changeReason },
            },
            {
              onSuccess: () => {
                overlay.setDeactivating(null);
                overlay.setEditing(null);
              },
            },
          );
        }}
      />
    </>
  );
}
