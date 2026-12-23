import { createReadStream } from 'node:fs';
import { lstat, mkdir, realpath, unlink, writeFile } from 'node:fs/promises';
import type { ReadStream } from 'node:fs';
import path from 'node:path';

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { MediaStorage } from './media-storage';

const STORAGE_KEY_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:jpg|png|webp)$/;

@Injectable()
export class LocalMediaStorage implements MediaStorage {
  private readonly root: string;
  private rootPromise: Promise<string> | undefined;

  constructor(config: ConfigService) {
    this.root = path.resolve(
      process.cwd(),
      config.get<string>('STORAGE_LOCAL_ROOT') ?? '../.local-storage/media',
    );
  }

  async store(key: string, contents: Buffer): Promise<void> {
    const filePath = await this.resolvePath(key);
    try {
      await writeFile(filePath, contents, { flag: 'wx', mode: 0o600 });
    } catch (error) {
      if (isExistingFile(error)) throw error;
      try {
        await unlink(filePath);
      } catch (cleanupError) {
        if (!isMissingFile(cleanupError)) throw cleanupError;
      }
      throw error;
    }
  }

  async read(key: string): Promise<ReadStream> {
    const filePath = await this.resolvePath(key);
    const info = await lstat(filePath);
    if (!info.isFile() || info.isSymbolicLink()) {
      throw new Error('Media object is not a regular file.');
    }
    return createReadStream(filePath);
  }

  async delete(key: string): Promise<void> {
    await unlink(await this.resolvePath(key));
  }

  async exists(key: string): Promise<boolean> {
    try {
      const info = await lstat(await this.resolvePath(key));
      return info.isFile() && !info.isSymbolicLink();
    } catch (error) {
      if (isMissingFile(error)) return false;
      throw error;
    }
  }

  private async resolvePath(key: string): Promise<string> {
    if (!STORAGE_KEY_PATTERN.test(key)) {
      throw new Error('Invalid internal media storage key.');
    }
    const root = await this.ensureRoot();
    const filePath = path.resolve(root, key);
    if (path.dirname(filePath) !== root) {
      throw new Error('Invalid internal media storage key.');
    }
    return filePath;
  }

  private ensureRoot(): Promise<string> {
    if (!this.rootPromise) {
      this.rootPromise = (async () => {
        await mkdir(this.root, { recursive: true, mode: 0o700 });
        const info = await lstat(this.root);
        if (!info.isDirectory() || info.isSymbolicLink()) {
          throw new Error('Local media storage root must be a real directory.');
        }
        const root = await realpath(this.root);
        const publicRoots = [
          path.resolve(process.cwd(), 'public'),
          path.resolve(process.cwd(), '../frontend/public'),
          path.resolve(process.cwd(), 'frontend/public'),
        ];
        for (const publicRoot of publicRoots) {
          let canonicalPublicRoot = publicRoot;
          try {
            canonicalPublicRoot = await realpath(publicRoot);
          } catch (error) {
            if (!isMissingFile(error)) throw error;
          }
          const relative = path.relative(canonicalPublicRoot, root);
          if (relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) {
            throw new Error('Local media storage must not be inside a public directory.');
          }
        }
        return root;
      })();
    }
    return this.rootPromise;
  }
}

function isMissingFile(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}

function isExistingFile(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'EEXIST'
  );
}
