import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getCsrfToken, http, setCsrfToken } from '@shahyar/api';

export interface SetupStatusView {
  readonly needsSetup: boolean;
}

export interface CreateFirstAdminCommand {
  readonly userName: string;
  readonly displayName: string;
  readonly temporaryPassword: string;
}

const SETUP_STATUS_KEY = ['setup', 'status'] as const;

function jsonInit(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  return { ...init, headers };
}

/** @api-client identity_access_getSetupStatus */
export const getSetupStatus = (init?: RequestInit) => http<SetupStatusView>('/v1/setup/status', init);

/** @api-client identity_access_createFirstAdmin */
export const createFirstAdmin = (body: CreateFirstAdminCommand) =>
  http<number>('/v1/setup/admin', jsonInit({ method: 'POST', body: JSON.stringify(body) }));

/** @api-hook identity_access_getSetupStatus */
export function useSetupStatus() {
  return useQuery({
    queryKey: SETUP_STATUS_KEY,
    queryFn: ({ signal }) => getSetupStatus({ signal }),
    retry: false,
    staleTime: 0,
  });
}

/** @api-hook identity_access_createFirstAdmin */
export function useCreateFirstAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateFirstAdminCommand) => {
      if (getCsrfToken() === null) {
        const csrf = await http<{ csrfToken?: string }>('/v1/identity-access/auth/csrf');
        setCsrfToken(csrf.csrfToken ?? null);
      }
      return createFirstAdmin(body);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: SETUP_STATUS_KEY });
    },
  });
}
