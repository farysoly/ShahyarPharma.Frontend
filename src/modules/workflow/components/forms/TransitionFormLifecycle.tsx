import { useTranslation } from 'react-i18next';

import { Alert, Button } from '@shahyar/ui';

import {
  useActivateTransition,
  useDeactivateTransition,
  type StatusSetDetailView,
  type TransitionDefinitionView,
} from '../../api';
import { ConfigurationSignatureDialog } from '../ConfigurationSignatureDialog';
import { useConfigurationLifecycle } from './useConfigurationLifecycle';

export function TransitionFormLifecycle({
  set,
  transition,
  rowVersion,
  changeReason,
  onClose,
  onReasonValidationError,
}: {
  readonly set: StatusSetDetailView;
  readonly transition: TransitionDefinitionView;
  readonly rowVersion: string;
  readonly changeReason: string;
  readonly onClose: () => void;
  readonly onReasonValidationError: (messageKey: string) => void;
}) {
  const { t } = useTranslation();
  const activateMutation = useActivateTransition();
  const deactivateMutation = useDeactivateTransition();
  const reason = changeReason.trim();

  const { lifecycleError, signOpen, setSignOpen, meaningCode, busy, runActivate, runDeactivate, onSigned } =
    useConfigurationLifecycle({
      set,
      changeReason,
      onClose,
      onReasonValidationError,
      activate: {
        isPending: activateMutation.isPending,
        mutate: (signature, handlers) => {
          activateMutation.mutate(
            {
              setId: set.id,
              transitionId: transition.id,
              rowVersion,
              body: { changeReason: reason, signature },
            },
            handlers,
          );
        },
      },
      deactivate: {
        isPending: deactivateMutation.isPending,
        mutate: (signature, handlers) => {
          deactivateMutation.mutate(
            {
              setId: set.id,
              transitionId: transition.id,
              rowVersion,
              body: { changeReason: reason, signature },
            },
            handlers,
          );
        },
      },
    });

  const integrity = set.integrity;

  return (
    <>
      {lifecycleError !== null && <Alert variant="destructive">{lifecycleError}</Alert>}
      <div className="flex flex-wrap gap-2 border-t pt-2">
        {transition.isActive ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => {
              runDeactivate(null);
            }}
          >
            {t('workflow.deactivateTransition')}
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => {
              runActivate(null);
            }}
          >
            {t('workflow.activateTransition')}
          </Button>
        )}
      </div>
      {integrity !== undefined && integrity !== null && meaningCode !== undefined && (
        <ConfigurationSignatureDialog
          open={signOpen}
          onOpenChange={setSignOpen}
          integrity={integrity}
          meaningCode={meaningCode}
          onSigned={onSigned}
        />
      )}
    </>
  );
}
