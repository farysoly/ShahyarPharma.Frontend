import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { entityLabel, useCodeLabel } from '../../../../shared/labels';
import type { ReleasePreconditionView } from '../../api';

/** Matches QualityAssurance.ReleasePreconditionCodes.AlreadyReleased (Detail token, not a row code). */
export const RELEASE_ALREADY_RELEASED_DETAIL = 'ALREADY_RELEASED';

function blockingHref(item: ReleasePreconditionView): string | null {
  if (item.blockingRefId === null) return null;
  if (item.blockingRefType === 'QualityAssurance.Deviation') {
    return `/quality-assurance/deviations/${toIdValue(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'QualityControl.Oos') {
    return `/quality-control/oos/${toIdValue(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'Planning.PlannedBatch') {
    return `/production/batches/${toIdValue(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'Inventory.Lot') {
    return `/inventory/lots/${toIdValue(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'FinishedGoods.Lot') {
    return `/finished-goods/lots/${toIdValue(item.blockingRefId)}`;
  }
  return null;
}

function isAlreadyReleasedDetail(detail: string | null | undefined): boolean {
  return detail === RELEASE_ALREADY_RELEASED_DETAIL;
}

export function ReleaseChecklistPanel({
  items,
  released = false,
}: {
  readonly items: readonly ReleasePreconditionView[];
  readonly released?: boolean;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  return (
    <ul className="grid gap-2">
      {items.map((item) => {
        const rowReleased = released || (item.passed && isAlreadyReleasedDetail(item.detail));
        const tone = rowReleased
          ? 'text-green-700'
          : !item.isEvaluated
            ? 'text-amber-700'
            : item.passed
              ? 'text-green-700'
              : 'text-red-700';
        const state = rowReleased
          ? t('qa.release.released')
          : !item.isEvaluated
            ? t('qa.release.unevaluated')
            : item.passed
              ? t('qa.release.passed')
              : t('qa.release.failed');
        const href = rowReleased ? null : blockingHref(item);
        const showDetail =
          !rowReleased &&
          item.detail !== null &&
          item.detail !== '' &&
          !isAlreadyReleasedDetail(item.detail);
        return (
          <li key={item.code} className={`rounded border p-3 text-sm ${tone}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{label('checklist', item.code)}</span>
              <span>{state}</span>
            </div>
            {showDetail && <p>{item.detail}</p>}
            {!rowReleased && item.blockingRefType !== null && (
              <p>
                {t('qa.release.blocking')}:{' '}
                {href === null ? (
                  entityLabel(label('entityType', item.blockingRefType))
                ) : (
                  <Link to={href} className="underline">
                    {entityLabel(label('entityType', item.blockingRefType))}
                  </Link>
                )}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
