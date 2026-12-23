import type { ReadStream } from 'node:fs';

export interface MediaStorage {
  store(key: string, contents: Buffer): Promise<void>;
  read(key: string): Promise<ReadStream>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

export const MEDIA_STORAGE = Symbol('MEDIA_STORAGE');
