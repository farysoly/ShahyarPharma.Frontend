import { Can } from '@shahyar/gmp';

import { TransitionActions } from '../../../workflow';
import { useTransitionPlannedBatch, type PlannedBatchListItemView, type SignaturePayload } from '../../api';
import { PLANNING_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';
import { transitionTarget } from '../../transitionTarget';

export function PlannedBatchActions({
  row,
  onRecordChanged,
}: {
  readonly row: PlannedBatchListItemView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionPlannedBatch();
  return (
    <Can permission={PLANNING_PERMISSIONS.batchFirm}>
      <TransitionActions
        integrity={row.integrity}
        transitions={row.allowedTransitions ?? []}
        labelFor={(tr) => tr.code}
        pending={transition.isPending}
        onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
          await transition.mutateAsync({
            id: row.id,
            rowVersion: row.rowVersion,
            body: {
              toStatus: transitionTarget(row.transitionTargets, args.code),
              changeReason: args.reason === '' ? null : args.reason,
              signature: args.signature === undefined ? null : toSignatureRequest(args.signature),
            },
          });
        }}
        onRecordChanged={onRecordChanged}
      />
    </Can>
  );
}
