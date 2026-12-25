import type { Readable } from 'node:stream';

export interface MediaStorage {
  readonly provider: 'local' | 's3';
  store(key: string, contents: Buffer): Promise<void>;
  read(key: string): Promise<Readable>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

export const MEDIA_STORAGE = Symbol('MEDIA_STORAGE');
