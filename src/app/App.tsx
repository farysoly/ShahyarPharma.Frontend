import { QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import { routeTree } from '../routes';
import { parsePlainSearch, stringifyPlainSearch } from '../shared/ids';
import { createQueryClient } from './query-client';
import { NotFound, Pending, RouteError } from './route-states';
import { i18n } from '@shahyar/lib';

import { dashboardMessages } from '../modules/dashboard';
import { finishedGoodsMessages } from '../modules/finished-goods';
import { qualityAssuranceMessages } from '../modules/quality-assurance';
import { traceabilityMessages } from '../modules/traceability';
import { identityAdminI18nKeys } from '../modules/identity-admin';
import { referenceAdminI18nKeys } from '../modules/reference-admin';
import { inventoryI18nKeys } from '../modules/inventory';
import { ipqcMessages } from '../modules/ipqc';
import { masterDataI18nKeys } from '../modules/master-data';
import { mrpFaMessages } from '../modules/mrp';
import { planningFaMessages } from '../modules/planning';
import { productionMessages } from '../modules/production';
import { purchasingFaMessages } from '../modules/purchasing';
import { qualityControlI18nKeys } from '../modules/quality-control';
import { receivingI18nKeys } from '../modules/receiving';
import { formI18nKeys } from '../shared/form';
import { labelMessagesFa } from '../shared/labels';
import { listI18nKeys } from '../shared/list';
import { pickerI18nKeys } from '../shared/pickers';
import { messagesFa } from './messages.fa';

// ShahyarPharma texts on top of the platform messages (@shahyar/lib, D-168).
i18n.addResourceBundle('fa', 'translation', messagesFa, true, true);
i18n.addResourceBundle('fa', 'translation', pickerI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', listI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', formI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', dashboardMessages, true, true);
i18n.addResourceBundle('fa', 'translation', identityAdminI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', referenceAdminI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', masterDataI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', planningFaMessages, true, true);
i18n.addResourceBundle('fa', 'translation', mrpFaMessages, true, true);
i18n.addResourceBundle('fa', 'translation', purchasingFaMessages, true, true);
i18n.addResourceBundle('fa', 'translation', receivingI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', inventoryI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', qualityControlI18nKeys, true, true);
i18n.addResourceBundle('fa', 'translation', productionMessages, true, true);
i18n.addResourceBundle('fa', 'translation', ipqcMessages, true, true);
i18n.addResourceBundle('fa', 'translation', qualityAssuranceMessages, true, true);
i18n.addResourceBundle('fa', 'translation', finishedGoodsMessages, true, true);
i18n.addResourceBundle('fa', 'translation', traceabilityMessages, true, true);
i18n.addResourceBundle('fa', 'translation', labelMessagesFa, true, true);

const router = createRouter({
  routeTree,
  parseSearch: parsePlainSearch,
  stringifySearch: stringifyPlainSearch,
  defaultErrorComponent: RouteError,
  defaultPendingComponent: Pending,
  defaultNotFoundComponent: NotFound,
});

/** Providers (F2/F3): i18n (fa), TanStack Query, TanStack Router. */
export function App() {
  const [queryClient] = useState(createQueryClient);
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </I18nextProvider>
  );
}
