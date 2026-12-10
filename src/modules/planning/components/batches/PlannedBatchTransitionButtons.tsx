import { isApiError } from '@shahyar/api';
import { Can } from '@shahyar/gmp';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { entityLabel, useCodeLabel } from '../../../../shared/labels';
import { TransitionActions, useTransitionOverlay } from '../../../workflow';
import {
  useTransitionPlannedBatch,
  type IntegrityView,
  type SignaturePayload,
  type TransitionTargetView,
  type TransitionView,
} from '../../api';
import { PLANNING_PERMISSIONS } from '../../permissions';
import { toSignatureRequest } from '../../signature';
import { transitionTarget } from '../../transitionTarget';

export function PlannedBatchTransitionButtons({
  id,
  rowVersion,
  integrity,
  transitions,
  transitionTargets,
  onRecordChanged,
  size,
  productCode,
  productName,
}: {
  readonly id: number;
  readonly rowVersion: string;
  readonly integrity?: IntegrityView | null | undefined;
  readonly transitions: readonly TransitionView[];
  readonly transitionTargets?: readonly TransitionTargetView[] | undefined;
  readonly onRecordChanged: () => void;
  readonly size?: 'default' | 'sm' | undefined;
  readonly productCode?: string | null;
  readonly productName?: string | null;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const overlay = useTransitionOverlay();
  const transition = useTransitionPlannedBatch();
  const tokenMissing =
    isApiError(overlay.error) && overlay.error.code === 'planning.mps.batch_code_token_missing';
  const code = productCode?.trim() ?? '';
  const named = entityLabel(productName, productCode);
  return (
    <Can permission={PLANNING_PERMISSIONS.batchFirm}>
      <TransitionActions
        overlay={overlay}
        integrity={integrity}
        transitions={transitions}
        labelFor={(tr) => label('transition', tr.code)}
        pending={transition.isPending}
        size={size}
        errorAction={
          tokenMissing && code !== '' ? (
            <Link to="/master-data/products" search={{ search: code }} className="underline">
              {t('planning.batchTokenComplete', { name: named === '' ? code : named })}
            </Link>
          ) : undefined
        }
        onTransition={async (args: { code: string; reason: string; signature?: SignaturePayload }) => {
          await transition.mutateAsync({
            id,
            rowVersion,
            body: {
              toStatus: transitionTarget(transitionTargets, args.code),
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
