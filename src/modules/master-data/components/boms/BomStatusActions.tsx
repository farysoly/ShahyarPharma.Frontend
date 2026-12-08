import { Can } from '@shahyar/gmp';

import { destinationStatus, StatusTimeline, TransitionActions, WorkflowPanel } from '../../../workflow';
import { useTransitionBom, type BomDetailView, type SignaturePayload } from '../../api';
import { BOM_ENTITY, MASTER_DATA_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';

export function BomStatusActions({
  bom,
  onRecordChanged,
}: {
  readonly bom: BomDetailView;
  readonly onRecordChanged: () => void;
}) {
  const transition = useTransitionBom();
  return (
    <WorkflowPanel
      actions={
        <Can permission={MASTER_DATA_PERMISSIONS.bomManage}>
          <TransitionActions
            integrity={bom.integrity}
            transitions={bom.allowedTransitions ?? []}
            labelFor={(tr) => tr.code}
            pending={transition.isPending}
            onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
              await transition.mutateAsync({
                id: bom.id,
                rowVersion: bom.rowVersion,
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
      }
      timeline={<StatusTimeline entityType={BOM_ENTITY} entityId={bom.id} />}
    />
  );
}
