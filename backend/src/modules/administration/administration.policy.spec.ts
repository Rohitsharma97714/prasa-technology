import { assertCustomPermissions, assertCustomRole, assertTargetChange } from './administration.policy';

describe('Administration policy', () => {
  it.each(['SUPER_ADMIN', 'ADMIN', 'EDITOR'])('protects system role %s even if its flag is incorrect', (name) => {
    expect(() => assertCustomRole({ name, isSystem: false })).toThrow();
  });

  it('protects additional system flagged roles', () => {
    expect(() => assertCustomRole({ name: 'CUSTOM', isSystem: true })).toThrow();
  });

  it.each(['users.manage', 'roles.manage', 'audit-logs.read', 'enquiries.delete'])('rejects custom assignment of %s', (permission) => {
    expect(() => assertCustomPermissions([permission])).toThrow();
  });

  it('permits ordinary content permissions and prevents sensitive self changes', () => {
    expect(() => assertCustomPermissions(['dashboard.read', 'services.read'])).not.toThrow();
    expect(() => assertTargetChange('a', 'a', true)).toThrow();
    expect(() => assertTargetChange('a', 'a', false)).not.toThrow();
    expect(() => assertTargetChange('a', 'b', true)).not.toThrow();
  });
});
