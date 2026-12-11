import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../../shared/labels';
import { showSuccessToast } from '../../../../shared/ui';
import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionExitRequest, type ExitRequestDetail, type SignaturePayload } from '../../api';
import { EXIT_REQUEST_ENTITY, FINISHED_GOODS_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function ExitRequestStatusActions({
  request,
  onRecordChanged,
}: {
  readonly request: ExitRequestDetail;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const transition = useTransitionExitRequest();
  return (
    <WorkflowPanel
      actions={
        <Can permission={FINISHED_GOODS_PERMISSIONS.exitApprove}>
          <TransitionActions
            integrity={request.integrity}
            transitions={request.allowedTransitions ?? []}
            labelFor={(tr) => label('transition', tr.code)}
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
              showSuccessToast(t('fg.exitRequests.statusUpdated'));
            }}
            onRecordChanged={onRecordChanged}
          />
        </Can>
      }
      timeline={<StatusTimeline entityType={EXIT_REQUEST_ENTITY} entityId={request.id} />}
    />
  );
}
