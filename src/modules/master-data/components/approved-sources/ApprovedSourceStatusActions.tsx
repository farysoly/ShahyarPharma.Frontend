import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionApprovedSource, type ApprovedSourceView, type SignaturePayload } from '../../api';
import { APPROVED_SOURCE_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function ApprovedSourceStatusActions({
  source,
  onRecordChanged,
}: {
  readonly source: ApprovedSourceView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionApprovedSource();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <Can permission={MASTER_DATA_PERMISSIONS.aslApprove}>
          <TransitionActions
            integrity={source.integrity}
            transitions={source.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: source.id,
                rowVersion: source.rowVersion,
                body: {
                  toStatus: destinationStatus(args.code),
                  changeReason: args.reason === '' ? null : args.reason,
                  signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
                },
              });
            }}
            onRecordChanged={onRecordChanged}
          />
        </Can>
      </div>
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('masterData.history')}</h3>
        <StatusTimeline entityType={APPROVED_SOURCE_ENTITY} entityId={source.id} />
      </div>
    </section>
  );
}
