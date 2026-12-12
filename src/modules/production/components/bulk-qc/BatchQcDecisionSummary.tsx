import { formatJalaliDateTime } from '@shahyar/lib';
import { useTranslation } from 'react-i18next';

import { DetailProperty, DetailSection, EmptyValue } from '../../../../shared/detail';
import { useCodeLabel } from '../../../../shared/labels';

export function BatchQcDecisionSummary({
  decisionCode,
  decidedByName,
  decidedAtUtc,
}: {
  readonly decisionCode: string;
  readonly decidedByName: string | null | undefined;
  readonly decidedAtUtc: string;
}) {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const result = label('qcDecision', decisionCode);
  const who = decidedByName?.trim() ?? '';
  return (
    <DetailSection title={t('production.qc.latestDecision')}>
      <DetailProperty label={t('production.qc.decisionResult')} empty={result === ''}>
        {result === '' ? <EmptyValue /> : result}
      </DetailProperty>
      <DetailProperty label={t('production.qc.decidedBy')} empty={who === ''}>
        {who === '' ? <EmptyValue /> : who}
      </DetailProperty>
      <DetailProperty label={t('production.qc.decidedAt')}>
        {formatJalaliDateTime(decidedAtUtc)}
      </DetailProperty>
    </DetailSection>
  );
}
