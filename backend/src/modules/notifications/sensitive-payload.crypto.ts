import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export interface EncryptedPayload {
  v: 1;
  iv: string;
  tag: string;
  ciphertext: string;
  context: string;
}

export function validatePayloadEncryptionKey(value: string | undefined): Buffer {
  if (!value) throw new Error('RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY is required.');
  const key = Buffer.from(value, 'base64');
  if (key.length !== 32) {
    throw new Error('RESET_TOKEN_PAYLOAD_ENCRYPTION_KEY must be a base64-encoded 32-byte key.');
  }
  return key;
}

export function encryptSensitivePayload(
  key: Buffer,
  plaintext: string,
  context: string,
): EncryptedPayload {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(context, 'utf8'));
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  return {
    v: 1,
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    ciphertext: encrypted.toString('base64'),
    context,
  };
}

export function decryptSensitivePayload(
  key: Buffer,
  payload: EncryptedPayload,
): string {
  if (
    payload.v !== 1 ||
    typeof payload.iv !== 'string' ||
    typeof payload.tag !== 'string' ||
    typeof payload.ciphertext !== 'string' ||
    typeof payload.context !== 'string'
  ) {
    throw new Error('Invalid encrypted payload.');
  }
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(payload.iv, 'base64'));
  decipher.setAAD(Buffer.from(payload.context, 'utf8'));
  decipher.setAuthTag(Buffer.from(payload.tag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}
