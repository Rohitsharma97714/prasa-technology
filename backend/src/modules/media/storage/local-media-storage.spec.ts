import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import { ConfigService } from '@nestjs/config';

import { LocalMediaStorage } from './local-media-storage';

describe('LocalMediaStorage', () => {
  let directory: string;
  let storage: LocalMediaStorage;

  beforeEach(async () => {
    directory = await mkdtemp(path.join(os.tmpdir(), 'prasa-media-unit-'));
    storage = new LocalMediaStorage(
      new ConfigService({ STORAGE_LOCAL_ROOT: directory }),
    );
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it('stores, reads, checks and deletes only generated storage keys', async () => {
    const key = '8a36f8c3-4dcc-4a8f-9f31-03a5e384fd68.png';
    const contents = Buffer.from('re-encoded test bytes');
    await storage.store(key, contents);
    expect(await storage.exists(key)).toBe(true);
    expect(await readFile(path.join(directory, key))).toEqual(contents);
    const stream = await storage.read(key);
    const chunks: Buffer[] = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    expect(Buffer.concat(chunks)).toEqual(contents);
    await expect(storage.read('../secret')).rejects.toThrow();
    await storage.delete(key);
    expect(await storage.exists(key)).toBe(false);
  });

  it('rejects traversal, absolute, drive-letter, and UNC storage keys', async () => {
    for (const key of [
      '../secret',
      'C:\\Windows\\win.ini',
      '\\\\server\\share\\secret',
      '/etc/passwd',
    ]) {
      await expect(storage.store(key, Buffer.from('blocked'))).rejects.toThrow();
      await expect(storage.read(key)).rejects.toThrow();
      await expect(storage.delete(key)).rejects.toThrow();
    }
  });

  it('rejects key collisions without replacing an existing object', async () => {
    const key = '8a36f8c3-4dcc-4a8f-9f31-03a5e384fd68.webp';
    await storage.store(key, Buffer.from('first'));
    await expect(storage.store(key, Buffer.from('second'))).rejects.toMatchObject({
      code: 'EEXIST',
    });
    expect(await readFile(path.join(directory, key))).toEqual(Buffer.from('first'));
  });
});
