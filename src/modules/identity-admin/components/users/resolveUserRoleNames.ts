import { toIdValue } from '../../../../shared/ids';

import type { RoleView } from '../../api';

/** Role labels for a user: compare ids as Latin digit strings (grid JSON vs RoleView.id). */
export function resolveUserRoleNames(
  roleIds: readonly number[] | undefined,
  roles: readonly RoleView[],
): string[] {
  return (roleIds ?? [])
    .map((rid) => roles.find((r) => toIdValue(r.id) === String(rid))?.name)
    .filter((name): name is string => name !== undefined);
}
