import { isApiError, problemMessage } from '@shahyar/api';
import { SelectField } from '@shahyar/form-fields';
import { Can } from '@shahyar/gmp';
import { Alert } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionOos, type OosView } from '../../api';
import { emptyToNull } from '../../formText';
import { OOS_ENTITY, QUALITY_CONTROL_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function OosStatusActions({
  oos,
  onRecordChanged,
}: {
  readonly oos: OosView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionOos();
  const [result, setResult] = useState(oos.result ?? '');
  const resultRequired =
    transition.isError &&
    isApiError(transition.error) &&
    transition.error.code === 'quality_control.oos.result_required';
  const allowed = oos.allowedTransitions ?? [];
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
            onChange={setResult}
          />
        </>
      }
      {...(allowed.length > 0
        ? {
            actions: (
              <Can permission={QUALITY_CONTROL_PERMISSIONS.oosClose}>
                <TransitionActions
                  integrity={oos.integrity}
                  transitions={allowed}
                  labelFor={(tr) => tr.code}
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
            ),
          }
        : {})}
      timeline={<StatusTimeline entityType={OOS_ENTITY} entityId={oos.id} />}
    />
  );
}
