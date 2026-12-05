import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { http } from '@shahyar/api';

import { identityIfMatch } from '../http-helpers';
import {
  activateUser,
  changePassword,
  createRole,
  createUser,
  deactivateUser,
  getRole,
  getUser,
  listPermissions,
  listRoles,
  listUsers,
  resetUserPassword,
  resetUserPin,
  setPin,
  setUserRoles,
  updateRole,
} from './clients';
import type {
  ChangePasswordCommand,
  CreateRoleCommand,
  CreateUserCommand,
  ListUsersParams,
  ResetUserPasswordRequest,
  ResetUserPinRequest,
  SetMyPinCommand,
  UpdateRoleRequest,
} from './types';
import {
  IDENTITY_PERMISSIONS_CATALOG_KEY,
  IDENTITY_ROLES_KEY,
  IDENTITY_USERS_KEY,
  ME_KEY,
} from '../queryKeys';

interface MeSession {
  readonly user?: {
    readonly id: number;
    readonly userName: string;
    readonly displayName: string;
    readonly mustChangePassword: boolean;
    readonly lastLoginAtUtc: string | null;
    readonly pinSet: boolean;
    readonly pinMustChange: boolean;
    readonly pinExpiresAtUtc: string | null;
    readonly pinLockoutEndUtc: string | null;
  };
  readonly csrfToken?: string;
}

/** @ui-hook — same cache as the shell GET me (identity_access_getMe); no second client. */
export function useMeSession() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: ({ signal }) => http<MeSession>('/v1/identity-access/me', { signal }),
    retry: false,
    staleTime: 60_000,
  });
}

function useInvalidateIdentity() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: IDENTITY_USERS_KEY });
    void queryClient.invalidateQueries({ queryKey: IDENTITY_ROLES_KEY });
    void queryClient.invalidateQueries({ queryKey: IDENTITY_PERMISSIONS_CATALOG_KEY });
    void queryClient.invalidateQueries({ queryKey: ME_KEY });
  };
}

/** @api-hook identity_access_listUsers */
export function useUsers(params: ListUsersParams) {
  return useQuery({
    queryKey: [...IDENTITY_USERS_KEY, 'list', params],
    queryFn: ({ signal }) => listUsers(params, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** @api-hook identity_access_getUser */
export function useUser(id: number | null) {
  return useQuery({
    queryKey: [...IDENTITY_USERS_KEY, 'one', id],
    queryFn: ({ signal }) => getUser(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook identity_access_createUser */
export function useCreateUser() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (body: CreateUserCommand) => createUser(body),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_setUserRoles */
export function useSetUserRoles() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; roleIds: readonly number[]; changeReason: string }) =>
      setUserRoles(v.id, { roleIds: v.roleIds, changeReason: v.changeReason }, identityIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_activateUser */
export function useActivateUser() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; changeReason: string }) =>
      activateUser(v.id, { changeReason: v.changeReason }, identityIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_deactivateUser */
export function useDeactivateUser() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; changeReason: string }) =>
      deactivateUser(v.id, { changeReason: v.changeReason }, identityIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_resetUserPassword */
export function useResetUserPassword() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ResetUserPasswordRequest }) =>
      resetUserPassword(v.id, v.body, identityIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_resetUserPin */
export function useResetUserPin() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: ResetUserPinRequest }) =>
      resetUserPin(v.id, v.body, identityIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_listRoles */
export function useRoles() {
  return useQuery({
    queryKey: [...IDENTITY_ROLES_KEY, 'list'],
    queryFn: ({ signal }) => listRoles({ signal }),
  });
}

/** @api-hook identity_access_getRole */
export function useRole(id: number | null) {
  return useQuery({
    queryKey: [...IDENTITY_ROLES_KEY, 'one', id],
    queryFn: ({ signal }) => getRole(id ?? 0, { signal }),
    enabled: id !== null,
    staleTime: 0,
  });
}

/** @api-hook identity_access_createRole */
export function useCreateRole() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (body: CreateRoleCommand) => createRole(body),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_updateRole */
export function useUpdateRole() {
  const invalidate = useInvalidateIdentity();
  return useMutation({
    mutationFn: (v: { id: number; rowVersion: string; body: UpdateRoleRequest }) =>
      updateRole(v.id, v.body, identityIfMatch(v.rowVersion)),
    onSettled: invalidate,
  });
}

/** @api-hook identity_access_listPermissions */
export function usePermissionCatalog() {
  return useQuery({
    queryKey: IDENTITY_PERMISSIONS_CATALOG_KEY,
    queryFn: ({ signal }) => listPermissions({ signal }),
    staleTime: 5 * 60_000,
  });
}

/** @api-hook identity_access_changePassword */
export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ChangePasswordCommand) => changePassword(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ME_KEY });
    },
  });
}

/** @api-hook identity_access_setPin */
export function useSetPin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SetMyPinCommand) => setPin(body),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ME_KEY });
    },
  });
}
