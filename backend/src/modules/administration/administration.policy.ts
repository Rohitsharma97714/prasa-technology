import { ApiException } from '../../common/exceptions/api.exception';

export const SYSTEM_ROLES = new Set(['SUPER_ADMIN', 'ADMIN', 'EDITOR']);
export const RESTRICTED_PERMISSIONS = new Set([
  'users.manage', 'roles.manage', 'audit-logs.read', 'enquiries.delete',
]);

export function assertCustomRole(role: { name: string; isSystem: boolean }) {
  if (role.isSystem || SYSTEM_ROLES.has(role.name)) {
    throw new ApiException(409, 'SYSTEM_ROLE_IMMUTABLE', 'System roles cannot be modified');
  }
}

export function assertCustomPermissions(codes: string[]) {
  if (codes.some((code) => RESTRICTED_PERMISSIONS.has(code))) {
    throw new ApiException(403, 'RESTRICTED_PERMISSION', 'Restricted permissions cannot be assigned to custom roles');
  }
}

export function assertTargetChange(actorId: string, targetId: string, sensitive: boolean) {
  if (sensitive && actorId === targetId) {
    throw new ApiException(409, 'SELF_ACCOUNT_CHANGE', 'Use another authorized Super Admin for this account change');
  }
}
