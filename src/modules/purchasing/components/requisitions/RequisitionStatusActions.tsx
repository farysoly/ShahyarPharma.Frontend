import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import {
  useTransitionRequisition,
  type PurchaseRequisitionDetailView,
  type SignaturePayload,
} from '../../api';
import { PURCHASE_REQUISITION_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function RequisitionStatusActions({
  requisition,
  onRecordChanged,
}: {
  readonly requisition: PurchaseRequisitionDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionRequisition();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <TransitionActions
          integrity={requisition.integrity}
          transitions={requisition.allowedTransitions ?? []}
          labelFor={(tr) => tr.code}
          pending={transition.isPending}
          onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
            await transition.mutateAsync({
              id: requisition.id,
              rowVersion: requisition.rowVersion,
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
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('purchasing.history')}</h3>
        <StatusTimeline entityType={PURCHASE_REQUISITION_ENTITY} entityId={requisition.id} />
      </div>
    </section>
  );
}
