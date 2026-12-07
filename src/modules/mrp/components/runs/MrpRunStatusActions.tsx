import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
import { useTransitionMrpRun, type MrpRunDetailView, type SignaturePayload } from '../../api';
import { MRP_PERMISSIONS, MRP_RUN_ENTITY } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function MrpRunStatusActions({
  run,
  onRecordChanged,
}: {
  readonly run: MrpRunDetailView;
  readonly onRecordChanged: () => void;
}) {
  const { t } = useTranslation();
  const transition = useTransitionMrpRun();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
        <Can permission={MRP_PERMISSIONS.runConfirm}>
          <TransitionActions
            integrity={run.integrity}
            transitions={run.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: run.id,
                rowVersion: run.rowVersion,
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
        <h3 className="font-semibold">{t('workflow.history')}</h3>
        <StatusTimeline entityType={MRP_RUN_ENTITY} entityId={run.id} />
      </div>
    </section>
  );
}
