import { PasswordService } from './password.service';
import { PasswordPolicyError } from './password-policy';

describe('PasswordService', () => {
  const service = new PasswordService();

  it('hashes using Argon2id and verifies long passphrases', async () => {
    const password = `${'a'.repeat(62)}  `;
    const hash = await service.hash(password);

    expect(hash).toMatch(/^\$argon2id\$/);
    await expect(service.verify(password, hash)).resolves.toBe(true);
    await expect(service.verify(`${password}x`, hash)).resolves.toBe(false);
    expect(service.needsUpgrade(hash)).toBe(false);
  });

  it('supports Unicode and rejects weak, common, and oversized passwords', async () => {
    const unicodePassword = 'correct horse battery 🛠️';
    await expect(service.hash(unicodePassword)).resolves.toMatch(/^\$argon2id\$/);

    expect(() => service.assertPolicy('short')).toThrow(PasswordPolicyError);
    expect(() =>
      service.assertPolicy('PasswordPassword'),
    ).toThrow(PasswordPolicyError);
    expect(() =>
      service.assertPolicy('x'.repeat(1025)),
    ).toThrow(PasswordPolicyError);
  });

  it('performs dummy verification when no stored hash is provided', async () => {
    await expect(service.verify('not-a-valid-password')).resolves.toBe(false);
  });
});
