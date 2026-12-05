// Permission codes (IdentityAccess area) for UI gating only; the server stays authoritative.
export const IDENTITY_PERMISSIONS = {
  usersView: 'IdentityAccess.Users.View',
  usersManage: 'IdentityAccess.Users.Manage',
  rolesView: 'IdentityAccess.Roles.View',
  rolesManage: 'IdentityAccess.Roles.Manage',
} as const;
