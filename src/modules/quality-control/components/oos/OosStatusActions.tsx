import { isApiError, problemMessage } from '@shahyar/api';
import { SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { Alert } from '@shahyar/ui';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import {
  destinationStatus,
  StatusTimeline,
  TransitionActions,
  WorkflowPanel,
  type OverlayParts,
  type TransitionOverlayState,
} from '../../../workflow';
import { useTransitionOos, type OosView } from '../../api';
import { emptyToNull } from '../../formText';
import { OOS_ENTITY, QUALITY_CONTROL_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function OosStatusActions({
  oos,
  onRecordChanged,
  result,
  onResultChange,
  overlay,
  parts = 'all',
}: {
  readonly oos: OosView;
  readonly onRecordChanged: () => void;
  readonly result: string;
  readonly onResultChange: (value: string) => void;
  readonly overlay?: TransitionOverlayState;
  readonly parts?: OverlayParts;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const transition = useTransitionOos();
  const resultRequired =
    transition.isError &&
    isApiError(transition.error) &&
    transition.error.code === 'quality_control.oos.result_required';
  const allowed = oos.allowedTransitions ?? [];
  const actions =
    allowed.length > 0 ? (
      <Can permission={QUALITY_CONTROL_PERMISSIONS.oosClose}>
        <TransitionActions
          overlay={overlay}
          parts={parts}
          integrity={oos.integrity}
          transitions={allowed}
          labelFor={(tr) => label('transition', tr.code)}
          pending={transition.isPending}
          onTransition={async (args) => {
            await transition.mutateAsync({
              id: oos.id,
              rowVersion: oos.rowVersion,
              body: {
                toStatus: destinationStatus(args.code),
                result: emptyToNull(result),
                changeReason: args.reason === '' ? null : args.reason,
                signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
              },
            });
          }}
          onRecordChanged={onRecordChanged}
        />
      </Can>
    ) : null;
  if (parts === 'dialogs') return actions;
  return (
    <WorkflowPanel
      extras={
        <>
          {resultRequired && <Alert variant="warning">{t('qc.oos.result')}</Alert>}
          {transition.isError && !resultRequired && (
            <Alert variant="destructive">{problemMessage(transition.error)}</Alert>
          )}
          <SelectField
            id="oos-result"
            label={t('qc.oos.result')}
            options={[
              { value: 'INVALID', label: t('qc.oos.resultInvalid') },
              { value: 'CONFIRMED', label: t('qc.oos.resultConfirmed') },
            ]}
            value={result}
            onChange={onResultChange}
          />
        </>
      }
      {...(actions !== null ? { actions } : {})}
      timeline={<StatusTimeline entityType={OOS_ENTITY} entityId={oos.id} />}
    />
  );
}
