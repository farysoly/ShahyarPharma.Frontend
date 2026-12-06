import { problemMessage } from '@shahyar/api';
import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { FgLotPicker, LotPicker } from '../../../shared/pickers';
import { parseIntegerText } from '@shahyar/lib';
import { Alert, Button, Spinner } from '@shahyar/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useBackwardTrace, useForwardTrace } from '../api';
import { TraceTree } from '../components/trace-tree/TraceTree';

export function TraceabilityPage() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<'backward' | 'forward'>('backward');
  const [idText, setIdText] = useState('');
  const [enabled, setEnabled] = useState(false);
  const parsed = parseIntegerText(idText.trim());
  const backward = useBackwardTrace(parsed, enabled && mode === 'backward');
  const forward = useForwardTrace(parsed, enabled && mode === 'forward');
  const active = mode === 'backward' ? backward : forward;
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('traceability.title')}</h1>
          <ProvenanceToggle />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={mode === 'backward' ? 'default' : 'outline'}
            onClick={() => {
              setMode('backward');
              setEnabled(false);
            }}
          >
            {t('traceability.backward')}
          </Button>
          <Button
            variant={mode === 'forward' ? 'default' : 'outline'}
            onClick={() => {
              setMode('forward');
              setEnabled(false);
            }}
          >
            {t('traceability.forward')}
          </Button>
        </div>
        {mode === 'backward' ? (
          <FgLotPicker
            id="trace-id"
            label={t('traceability.id')}
            required
            value={idText}
            onChange={setIdText}
          />
        ) : (
          <LotPicker
            id="trace-id"
            label={t('traceability.id')}
            required
            value={idText}
            onChange={setIdText}
          />
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={parsed === null}
            onClick={() => {
              setEnabled(true);
            }}
          >
            {t('traceability.show')}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              window.print();
            }}
          >
            {t('traceability.print')}
          </Button>
        </div>
        {active.isPending && enabled && <Spinner label={t('app.loading')} />}
        {active.isError && <Alert variant="destructive">{problemMessage(active.error)}</Alert>}
        {active.data !== undefined && <TraceTree root={active.data} />}
      </div>
    </ProvenanceProvider>
  );
}
