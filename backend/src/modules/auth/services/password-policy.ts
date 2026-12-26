const LOCAL_COMMON_PASSWORD_BLOCKLIST = new Set([
  'passwordpassword',
  '123456789012345',
  'qwertyuiopasdfg',
  'letmeinletmein',
  'adminadminadmin',
  'correcthorsebatterystaple',
]);

export class PasswordPolicyError extends Error {}

export function assertPasswordPolicy(password: string): void {
  if (Array.from(password).length < 15) {
    throw new PasswordPolicyError('Password must contain at least 15 characters.');
  }

  if (Buffer.byteLength(password, 'utf8') > 1024) {
    throw new PasswordPolicyError('Password exceeds the maximum supported size.');
  }

  if (
    LOCAL_COMMON_PASSWORD_BLOCKLIST.has(
      password.normalize('NFKC').toLowerCase(),
    )
  ) {
    throw new PasswordPolicyError(
      'Password is on the local common-password blocklist.',
    );
  }
}
