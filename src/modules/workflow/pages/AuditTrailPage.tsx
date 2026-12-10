import { AuditHistoryDrawer, ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { IntegerField, SelectField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useCodeLabel } from '../../../shared/labels';
import { AUDIT_ENTITY_TYPES } from '../auditEntityTypes';

export function AuditTrailPage() {
  const { t } = useTranslation();
  const { label } = useCodeLabel();
  const [entityType, setEntityType] = useState('');
  const [entityIdText, setEntityIdText] = useState('');
  const entityId = parseIntegerText(entityIdText.trim());
  const ready = entityType.trim() !== '' && entityId !== null;
  const typeOptions = useMemo(
    () => AUDIT_ENTITY_TYPES.map((code) => ({ value: code, label: label('entityType', code) })),
    [label],
  );
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('nav.auditTrail')}</h1>
          <ProvenanceToggle />
        </div>
        <p className="text-sm text-muted-foreground">{t('workflow.audit.intro')}</p>
        <SelectField
          id="audit-entity-type"
          label={t('workflow.entityType')}
          options={typeOptions}
          value={entityType}
          onChange={setEntityType}
        />
        <IntegerField
          id="audit-entity-id"
          label={t('workflow.audit.entityId')}
          value={entityIdText}
          onChange={setEntityIdText}
        />
        {ready && <AuditHistoryDrawer entityType={entityType.trim()} entityId={entityId} />}
      </div>
    </ProvenanceProvider>
  );
}
