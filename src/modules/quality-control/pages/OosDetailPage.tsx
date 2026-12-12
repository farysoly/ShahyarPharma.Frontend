import { useNavigate, useParams } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { integerFromSearch } from '../../../shared/ids';
import { OosDetailsSheet } from '../components/oos/OosDetailsSheet';

/** Deep link to one OOS (e.g. from the QA release checklist): the details sheet over the OOS list. */
export function OosDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const oosId = integerFromSearch(useParams({ strict: false }), 'oosId');
  if (oosId === null) return <p>{t('app.notFound')}</p>;
  return (
    <>
      <OosDetailsSheet
        id={oosId}
        onClose={() => {
          void navigate({ to: '/quality-control/oos' });
        }}
      />
    </>
  );
}
