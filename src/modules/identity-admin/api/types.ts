export interface AuditUserView {
  readonly id: number;
  readonly displayName: string;
}

export interface AuditStampView {
  readonly createdAtUtc: string;
  readonly createdBy: AuditUserView | null;
  readonly modifiedAtUtc: string;
  readonly modifiedBy: AuditUserView | null;
}

export interface UserView {
  readonly id: number;
  readonly userName: string;
  readonly displayName: string;
  readonly isActive: boolean;
  readonly mustChangePassword: boolean;
  readonly lockoutEndUtc: string | null;
  readonly lastLoginAtUtc: string | null;
  readonly roleIds: readonly number[];
  readonly audit: AuditStampView;
  readonly rowVersion: string;
}

export interface PagedUsers {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly items: readonly UserView[];
}

export interface RoleView {
  readonly id: number;
  readonly key: string;
  readonly name: string;
  readonly permissions: readonly string[];
  readonly audit: AuditStampView;
  readonly rowVersion: string;
}

export interface PermissionView {
  readonly code: string;
  readonly description: string;
}

export interface ListUsersParams {
  readonly page?: number;
  readonly pageSize?: number;
  readonly sort?: string;
  readonly search?: string;
}

export interface CreateUserCommand {
  readonly userName: string;
  readonly displayName: string;
  readonly temporaryPassword: string;
  readonly roleIds: readonly number[];
}

export interface SetUserRolesRequest {
  readonly roleIds: readonly number[];
  readonly changeReason: string | null;
}

export interface ChangeReasonBody {
  readonly changeReason: string | null;
}

export interface ResetUserPasswordRequest {
  readonly temporaryPassword: string;
  readonly changeReason: string | null;
}

export interface ResetUserPinRequest {
  readonly temporaryPin: string;
  readonly changeReason: string | null;
}

export interface CreateRoleCommand {
  readonly key: string | null;
  readonly name: string;
  readonly permissions: readonly string[];
}

export interface UpdateRoleRequest {
  readonly name: string;
  readonly permissions: readonly string[];
  readonly changeReason: string | null;
}

export interface ChangePasswordCommand {
  readonly currentPassword: string;
  readonly newPassword: string;
}

export interface SetMyPinCommand {
  readonly currentPassword: string;
  readonly currentPin: string | null;
  readonly newPin: string;
}
