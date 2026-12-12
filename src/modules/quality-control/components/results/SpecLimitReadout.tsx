import { formatDecimal } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty } from '../../../../shared/detail';
import { useUnitName } from '../../../../shared/pickers';
import { isDescriptiveSpecLine } from './specLineKind';

export function SpecLimitReadout({
  minValue,
  maxValue,
  textLimit,
  unitId,
}: {
  readonly minValue: string | null;
  readonly maxValue: string | null;
  readonly textLimit: string | null;
  readonly unitId: number | null;
}) {
  const { t } = useTranslation();
  const { nameById } = useUnitName();
  const unitName = unitId === null ? '' : nameById(unitId);
  const withUnit = (text: string) => (unitName === '' ? text : `${text} ${unitName}`);
  const numeric = isDescriptiveSpecLine(minValue, maxValue)
    ? null
    : minValue !== null && maxValue !== null
      ? withUnit(
          t('qc.results.allowedRange', {
            min: formatDecimal(minValue),
            max: formatDecimal(maxValue),
          }),
        )
      : minValue !== null
        ? withUnit(t('qc.results.limitAtLeast', { value: formatDecimal(minValue) }))
        : maxValue !== null
          ? withUnit(t('qc.results.limitAtMost', { value: formatDecimal(maxValue) }))
          : null;
  const descriptiveLimit =
    textLimit === null || textLimit.trim() === '' ? null : `${t('qc.results.textLimit')}: ${textLimit}`;
  if (numeric === null && descriptiveLimit === null) return null;
  return (
    <div className="md:col-span-2">
      <DetailProperty label={t('qc.results.specLimit')} wide>
        {numeric === null ? null : <p>{numeric}</p>}
        {descriptiveLimit === null ? null : <p>{descriptiveLimit}</p>}
      </DetailProperty>
    </div>
  );
}
