import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionMps, type MpsVersionDetailView, type SignaturePayload } from '../../api';
import { MPS_VERSION_ENTITY, PLANNING_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';
import { transitionTarget } from '../../transitionTarget';

export function MpsStatusActions({
  mps,
  onRecordChanged,
}: {
  readonly mps: MpsVersionDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionMps();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <Can permission={PLANNING_PERMISSIONS.mpsApprove}>
          <TransitionActions
            integrity={mps.integrity}
            transitions={mps.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: mps.id,
                rowVersion: mps.rowVersion,
                body: {
                  toStatus: transitionTarget(mps.transitionTargets, args.code),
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
        <h3 className="font-semibold">{t('planning.statusHistory')}</h3>
        <StatusTimeline entityType={MPS_VERSION_ENTITY} entityId={mps.id} />
      </div>
    </section>
  );
}
