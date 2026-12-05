import { formatInteger } from '@shahyar/lib';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { ReleasePreconditionView } from '../../api';

function blockingHref(item: ReleasePreconditionView): string | null {
  if (item.blockingRefId === null) return null;
  if (item.blockingRefType === 'QualityAssurance.Deviation') {
    return `/quality-assurance/deviations/${formatInteger(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'QualityControl.Oos') {
    return `/quality-control/oos/${formatInteger(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'Planning.PlannedBatch') {
    return `/production/batches/${formatInteger(item.blockingRefId)}`;
  }
  if (item.blockingRefType === 'Inventory.Lot') {
    return `/inventory/lots/${formatInteger(item.blockingRefId)}`;
  }
  return null;
}

export function ReleaseChecklistPanel({ items }: { readonly items: readonly ReleasePreconditionView[] }) {
  const { t } = useTranslation();
  return (
    <ul className="grid gap-2">
      {items.map((item) => {
        const tone = !item.isEvaluated ? 'text-amber-700' : item.passed ? 'text-green-700' : 'text-red-700';
        const state = !item.isEvaluated
          ? t('qa.release.unevaluated')
          : item.passed
            ? t('qa.release.passed')
            : t('qa.release.failed');
        const href = blockingHref(item);
        return (
          <li key={item.code} className={`rounded border p-3 text-sm ${tone}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="ltr" className="font-mono font-semibold">
                {item.code}
              </span>
              <span>{state}</span>
            </div>
            <p>{item.name}</p>
            {item.detail !== null && item.detail !== '' && <p>{item.detail}</p>}
            {item.blockingRefType !== null && (
              <p>
                {t('qa.release.blocking')}:{' '}
                {href === null ? (
                  <span dir="ltr" className="font-mono">
                    {item.blockingRefType} #{formatInteger(item.blockingRefId ?? 0)}
                  </span>
                ) : (
                  <Link to={href} className="underline">
                    <span dir="ltr" className="font-mono">
                      {item.blockingRefType} #{formatInteger(item.blockingRefId ?? 0)}
                    </span>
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
