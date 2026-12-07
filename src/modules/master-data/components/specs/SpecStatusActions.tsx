import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionSpec, type SignaturePayload, type SpecDetailView } from '../../api';
import { MASTER_DATA_PERMISSIONS, SPEC_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function SpecStatusActions({
  spec,
  onRecordChanged,
}: {
  readonly spec: SpecDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionSpec();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <Can permission={MASTER_DATA_PERMISSIONS.specApprove}>
          <TransitionActions
            integrity={spec.integrity}
            transitions={spec.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: spec.id,
                rowVersion: spec.rowVersion,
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
        <StatusTimeline entityType={SPEC_ENTITY} entityId={spec.id} />
      </div>
    </section>
  );
}
