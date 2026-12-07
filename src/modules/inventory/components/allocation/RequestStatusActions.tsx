import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionMaterialRequest, type MaterialRequestView } from '../../api';
import { MATERIAL_REQUEST_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function RequestStatusActions({
  request,
  onRecordChanged,
}: {
  readonly request: MaterialRequestView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionMaterialRequest();
  const allowed = request.allowedTransitions;
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      {allowed.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <TransitionActions
            integrity={request.integrity}
            transitions={allowed}
            labelFor={(tr) => tr.code}
            pending={transition.isPending}
            onTransition={async (args) => {
              await transition.mutateAsync({
                id: request.id,
                rowVersion: request.rowVersion,
                body: {
                  toStatus: destinationStatus(args.code),
                  changeReason: args.reason === '' ? null : args.reason,
                  signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
                },
              });
            }}
            onRecordChanged={onRecordChanged}
          />
        </div>
      )}
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('workflow.history')}</h3>
        <StatusTimeline entityType={MATERIAL_REQUEST_ENTITY} entityId={request.id} />
      </div>
    </section>
  );
}
