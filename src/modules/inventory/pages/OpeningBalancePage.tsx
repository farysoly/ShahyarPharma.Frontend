import { ProvenanceProvider, ProvenanceToggle } from '@shahyar/compliance';
import { Can } from '@shahyar/gmp';
import { useTranslation } from 'react-i18next';

import { OpeningBalanceForm } from '../components/opening/OpeningBalanceForm';
import { OpeningBalanceList } from '../components/opening/OpeningBalanceList';
import { INVENTORY_PERMISSIONS } from '../permissions';

export function OpeningBalancePage() {
  const { t } = useTranslation();
  return (
    <ProvenanceProvider>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold">{t('inventory.opening.title')}</h1>
          <ProvenanceToggle />
        </div>
        <Can permission={INVENTORY_PERMISSIONS.openingPost}>
          <OpeningBalanceForm />
        </Can>
        <OpeningBalanceList />
      </div>
    </ProvenanceProvider>
  );
}
