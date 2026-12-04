import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Button, Dialog, SheetContent } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { IpqcDecisionForm } from '../components/decisions/IpqcDecisionForm';
import { IpqcQueuePanel } from '../components/queue/IpqcQueuePanel';
import { IPQC_CONTROL_POINTS } from '../i18n-keys';

export function IpqcQueuePage() {
  const { t } = useTranslation();
  const [point, setPoint] = useState<(typeof IPQC_CONTROL_POINTS)[number]>('P15');
  const [decisionId, setDecisionId] = useState<number | null>(null);
  const labels: Record<(typeof IPQC_CONTROL_POINTS)[number], string> = {
    P15: t('ipqc.queue.p15'),
    P56: t('ipqc.queue.p56'),
    P72: t('ipqc.queue.p72'),
  };
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('ipqc.queue.title')}</h1>
          <ProvenanceToggle />
        </div>
        <div role="tablist" className="flex flex-wrap gap-2">
          {IPQC_CONTROL_POINTS.map((code) => (
            <Button
              key={code}
              type="button"
              role="tab"
              aria-selected={point === code}
              variant={point === code ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setPoint(code);
              }}
            >
              {labels[code]}
            </Button>
          ))}
        </div>
        <IpqcQueuePanel point={point} onOpenDecision={setDecisionId} />
      </div>
      <Dialog
        open={decisionId !== null}
        onOpenChange={(open) => {
          if (!open) setDecisionId(null);
        }}
      >
        <SheetContent title={t('ipqc.decision.title')} closeLabel={t('app.close')}>
          {decisionId !== null && <IpqcDecisionForm decisionId={decisionId} />}
        </SheetContent>
      </Dialog>
    </ProvenanceProvider>
  );
}
