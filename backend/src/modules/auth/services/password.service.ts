import { randomBytes } from 'node:crypto';

import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';

import { assertPasswordPolicy } from './password-policy';

export const ARGON2ID_OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
  hashLength: 32,
} as const;

@Injectable()
export class PasswordService {
  private readonly dummyHash = argon2.hash(
    randomBytes(32),
    ARGON2ID_OPTIONS,
  );

  assertPolicy(password: string): void {
    assertPasswordPolicy(password);
  }

  hash(password: string): Promise<string> {
    this.assertPolicy(password);
    return argon2.hash(password, ARGON2ID_OPTIONS);
  }

  async verify(password: string, encodedHash?: string): Promise<boolean> {
    if (Buffer.byteLength(password, 'utf8') > 1024) {
      await argon2.verify(await this.dummyHash, 'invalid-password');
      return false;
    }

    const hash = encodedHash ?? (await this.dummyHash);
    try {
      const matches = await argon2.verify(hash, password);
      return Boolean(encodedHash && matches);
    } catch {
      if (encodedHash) {
        await argon2.verify(await this.dummyHash, password);
      }
      return false;
    }
  }

  needsUpgrade(encodedHash: string): boolean {
    return argon2.needsRehash(encodedHash, ARGON2ID_OPTIONS);
  }
}
