import { ProvenanceProvider } from '@shahyar/compliance';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { OosDetailsSheet } from '../components/oos/OosDetailsSheet';
import { integerFromUnknown } from '../formText';

/** Deep link to one OOS (e.g. from the QA release checklist): the details sheet over the OOS list. */
export function OosDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const oosId = integerFromUnknown(useParams({ strict: false }), 'oosId');
  if (oosId === null) return <p>{t('app.notFound')}</p>;
  return (
    <ProvenanceProvider>
      <OosDetailsSheet
        id={oosId}
        onClose={() => {
          void navigate({ to: '/quality-control/oos' });
        }}
      />
    </ProvenanceProvider>
  );
}
