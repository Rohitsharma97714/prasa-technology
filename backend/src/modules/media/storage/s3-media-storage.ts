import { Readable } from 'node:stream';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

import type { MediaStorage } from './media-storage';
import { assertStorageKey } from './storage-key';

// The provider is never exposed as a public bucket URL. All media still passes
// through the existing database-backed visibility and permission checks.
export class S3MediaStorage implements MediaStorage {
  readonly provider = 's3' as const;
  private readonly bucket: string;
  private readonly client: S3Client;

  constructor(config: ConfigService, client?: S3Client) {
    this.bucket = config.getOrThrow<string>('STORAGE_BUCKET');
    this.client = client ?? new S3Client({
      region: config.getOrThrow<string>('STORAGE_REGION'),
      endpoint: config.get<string>('STORAGE_ENDPOINT') || undefined,
      forcePathStyle: config.get<boolean>('STORAGE_FORCE_PATH_STYLE') ?? false,
      credentials: {
        accessKeyId: config.getOrThrow<string>('STORAGE_ACCESS_KEY'),
        secretAccessKey: config.getOrThrow<string>('STORAGE_SECRET_KEY'),
        sessionToken: config.get<string>('STORAGE_SESSION_TOKEN') || undefined,
      },
      ignoreConfiguredEndpointUrls: true,
      maxAttempts: 2,
    });
  }

  async store(key: string, contents: Buffer): Promise<void> {
    assertStorageKey(key);
    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: contents,
      ContentLength: contents.length,
      ContentType: key.endsWith('.jpg') ? 'image/jpeg' : key.endsWith('.png') ? 'image/png' : 'image/webp',
      IfNoneMatch: '*',
      CacheControl: 'no-store',
    }), { abortSignal: AbortSignal.timeout(15_000) });
  }

  async read(key: string): Promise<Readable> {
    assertStorageKey(key);
    try {
      const response = await this.client.send(new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }), { abortSignal: AbortSignal.timeout(15_000) });
      if (!(response.Body instanceof Readable)) {
        throw new Error('Object storage returned an invalid response stream.');
      }
      return response.Body;
    } catch (error) {
      if (isMissingObject(error)) {
        throw Object.assign(new Error('Media object not found.'), { code: 'ENOENT' });
      }
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    assertStorageKey(key);
    await this.client.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    }), { abortSignal: AbortSignal.timeout(15_000) });
  }

  async exists(key: string): Promise<boolean> {
    assertStorageKey(key);
    try {
      await this.client.send(new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }), { abortSignal: AbortSignal.timeout(15_000) });
      return true;
    } catch (error) {
      if (isMissingObject(error)) return false;
      throw error;
    }
  }

  onModuleDestroy(): void {
    this.client.destroy();
  }
}

function isMissingObject(error: unknown): boolean {
  if (typeof error !== 'object' || error === null) return false;
  if ('name' in error && error.name === 'NoSuchKey') return true;
  return '$metadata' in error &&
    typeof error.$metadata === 'object' && error.$metadata !== null &&
    'httpStatusCode' in error.$metadata && error.$metadata.httpStatusCode === 404;
}
