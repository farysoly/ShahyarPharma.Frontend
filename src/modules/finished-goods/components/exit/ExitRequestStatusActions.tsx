import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionExitRequest, type ExitRequestDetail, type SignaturePayload } from '../../api';
import { EXIT_REQUEST_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function ExitRequestStatusActions({
  request,
  onRecordChanged,
}: {
  readonly request: ExitRequestDetail;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionExitRequest();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <TransitionActions
          integrity={request.integrity}
          transitions={request.allowedTransitions ?? []}
          labelFor={(tr) => tr.code}
          pending={transition.isPending}
          onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
            const toStatus = destinationStatus(args.code);
            const reason = args.reason === '' ? null : args.reason;
            await transition.mutateAsync({
              id: request.id,
              rowVersion: request.rowVersion,
              body: {
                toStatus,
                toStatusCode: toStatus,
                changeReason: reason,
                reason,
                signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
              },
            });
          }}
          onRecordChanged={onRecordChanged}
        />
      </div>
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('workflow.history')}</h3>
        <StatusTimeline entityType={EXIT_REQUEST_ENTITY} entityId={request.id} />
      </div>
    </section>
  );
}
