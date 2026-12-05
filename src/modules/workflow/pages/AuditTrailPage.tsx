import { AuditHistoryDrawer, ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { IntegerField } from '@shahyar/form-fields';
import { parseIntegerText } from '@shahyar/lib';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function AuditTrailPage() {
  const { t } = useTranslation();
  const [entityType, setEntityType] = useState('');
  const [entityIdText, setEntityIdText] = useState('');
  const entityId = parseIntegerText(entityIdText.trim());
  const ready = entityType.trim() !== '' && entityId !== null;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('nav.auditTrail')}</h1>
          <ProvenanceToggle />
        </div>
        <p className="text-sm text-muted-foreground">{t('workflow.audit.intro')}</p>
        <label className="grid gap-1 text-sm">
          <span>{t('workflow.entityType')}</span>
          <input
            className="rounded-md border border-border bg-background px-3 py-2 font-mono"
            dir="ltr"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
            }}
          />
        </label>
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
