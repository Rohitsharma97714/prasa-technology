import {
  decryptSensitivePayload,
  encryptSensitivePayload,
  validatePayloadEncryptionKey,
} from './sensitive-payload.crypto';

describe('Sensitive payload encryption', () => {
  it('requires an exact 32-byte base64 key', () => {
    expect(() => validatePayloadEncryptionKey(undefined)).toThrow();
    expect(() => validatePayloadEncryptionKey('short')).toThrow();
    expect(validatePayloadEncryptionKey(Buffer.alloc(32).toString('base64'))).toHaveLength(32);
  });

  it('uses a fresh nonce and authenticated associated context', () => {
    const key = Buffer.alloc(32, 7);
    const first = encryptSensitivePayload(key, 'http://localhost/reset?token=one', 'job:1');
    const second = encryptSensitivePayload(key, 'http://localhost/reset?token=one', 'job:1');
    expect(first.iv).not.toBe(second.iv);
    expect(decryptSensitivePayload(key, first)).toContain('token=one');
    expect(() =>
      decryptSensitivePayload(key, { ...first, context: 'job:other' }),
    ).toThrow();
  });
});
