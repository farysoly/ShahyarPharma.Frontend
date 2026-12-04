import { QueryClientProvider } from '@tanstack/react-query';
import { createRouter, RouterProvider } from '@tanstack/react-router';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';

import { routeTree } from '../routes';
import { createQueryClient } from './query-client';
import { NotFound, Pending, RouteError } from './route-states';
import { i18n } from '@shahyar/lib';

import { messagesFa } from './messages.fa';

// ShahyarPharma texts on top of the platform messages (@shahyar/lib, D-168).
i18n.addResourceBundle('fa', 'translation', messagesFa, true, true);

const router = createRouter({
  routeTree,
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
