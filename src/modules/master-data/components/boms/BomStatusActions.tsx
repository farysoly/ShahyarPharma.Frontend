import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { destinationStatus, StatusTimeline, TransitionActions } from '../../../workflow';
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
  const { t } = useTranslation();
  const transition = useTransitionBom();
  return (
    <section className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
      <div className="flex flex-wrap gap-2">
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
      </div>
      <div className="grid gap-2">
        <h3 className="font-semibold">{t('masterData.bom.statusHistory')}</h3>
        <StatusTimeline entityType={BOM_ENTITY} entityId={bom.id} />
      </div>
    </section>
  );
}
