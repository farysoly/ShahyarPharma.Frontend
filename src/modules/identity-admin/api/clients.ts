import { http } from '@shahyar/api';

import type {
  ChangePasswordCommand,
  ChangeReasonBody,
  CreateRoleCommand,
  CreateUserCommand,
  ListUsersParams,
  PagedUsers,
  PermissionView,
  ResetUserPasswordRequest,
  ResetUserPinRequest,
  RoleView,
  SetMyPinCommand,
  SetUserRolesRequest,
  UpdateRoleRequest,
  UserView,
} from './types';

function jsonInit(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers);
  headers.set('Content-Type', 'application/json');
  return { ...init, headers };
}

function usersQuery(params: ListUsersParams): string {
  const q = new URLSearchParams();
  if (params.page !== undefined) q.set('page', String(params.page));
  if (params.pageSize !== undefined) q.set('pageSize', String(params.pageSize));
  if (params.sort !== undefined && params.sort !== '') q.set('sort', params.sort);
  if (params.search !== undefined && params.search !== '') q.set('search', params.search);
  const qs = q.toString();
  return qs === '' ? '/v1/identity-access/users' : `/v1/identity-access/users?${qs}`;
}

/** @api-client identity_access_listUsers */
export const listUsers = (params: ListUsersParams, init?: RequestInit) =>
  http<PagedUsers>(usersQuery(params), init);

/** @api-client identity_access_getUser */
export const getUser = (id: number, init?: RequestInit) =>
  http<UserView>(`/v1/identity-access/users/${String(id)}`, init);

/** @api-client identity_access_createUser */
export const createUser = (body: CreateUserCommand) =>
  http<number>('/v1/identity-access/users', jsonInit({ method: 'POST', body: JSON.stringify(body) }));

/** @api-client identity_access_setUserRoles */
export const setUserRoles = (id: number, body: SetUserRolesRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/identity-access/users/${String(id)}/roles`,
    jsonInit({ ...init, method: 'PUT', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_activateUser */
export const activateUser = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/identity-access/users/${String(id)}/activate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_deactivateUser */
export const deactivateUser = (id: number, body: ChangeReasonBody, init?: RequestInit) =>
  http<unknown>(
    `/v1/identity-access/users/${String(id)}/deactivate`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_resetUserPassword */
export const resetUserPassword = (id: number, body: ResetUserPasswordRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/identity-access/users/${String(id)}/reset-password`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_resetUserPin */
export const resetUserPin = (id: number, body: ResetUserPinRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/identity-access/users/${String(id)}/reset-pin`,
    jsonInit({ ...init, method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_listRoles */
export const listRoles = (init?: RequestInit) => http<readonly RoleView[]>('/v1/identity-access/roles', init);

/** @api-client identity_access_getRole */
export const getRole = (id: number, init?: RequestInit) =>
  http<RoleView>(`/v1/identity-access/roles/${String(id)}`, init);

/** @api-client identity_access_createRole */
export const createRole = (body: CreateRoleCommand) =>
  http<number>('/v1/identity-access/roles', jsonInit({ method: 'POST', body: JSON.stringify(body) }));

/** @api-client identity_access_updateRole */
export const updateRole = (id: number, body: UpdateRoleRequest, init?: RequestInit) =>
  http<unknown>(
    `/v1/identity-access/roles/${String(id)}`,
    jsonInit({ ...init, method: 'PUT', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_listPermissions */
export const listPermissions = (init?: RequestInit) =>
  http<readonly PermissionView[]>('/v1/identity-access/permissions', init);

/** @api-client identity_access_changePassword */
export const changePassword = (body: ChangePasswordCommand) =>
  http<unknown>(
    '/v1/identity-access/me/change-password',
    jsonInit({ method: 'POST', body: JSON.stringify(body) }),
  );

/** @api-client identity_access_setPin */
export const setPin = (body: SetMyPinCommand) =>
  http<unknown>('/v1/identity-access/me/set-pin', jsonInit({ method: 'POST', body: JSON.stringify(body) }));
