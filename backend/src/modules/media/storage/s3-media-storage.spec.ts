import { Readable } from 'node:stream';
import {
  DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { S3MediaStorage } from './s3-media-storage';

const key = '00000000-0000-4000-8000-000000000001.png';
const bucket = 'isolated-test-bucket';

describe('S3 media adapter (mocked SDK transport)', () => {
  let client: S3Client;
  let storage: S3MediaStorage;
  let send: jest.SpyInstance;
  beforeEach(() => {
    // Static fixture credentials and intercepted send: never contacts a provider.
    client = new S3Client({
      region: 'us-east-1',
      credentials: { accessKeyId: 'test-key', secretAccessKey: 'test-secret' },
    });
    send = jest.spyOn(client, 'send').mockResolvedValue({} as never);
    storage = new S3MediaStorage(new ConfigService({ STORAGE_BUCKET: bucket }), client);
  });
  afterEach(() => { storage.onModuleDestroy(); });

  it('uses exclusive writes without public ACLs', async () => {
    const contents = Buffer.from('test only');
    await storage.store(key, contents);
    const command = send.mock.calls[0]?.[0] as PutObjectCommand;
    expect(command).toBeInstanceOf(PutObjectCommand);
    expect(command.input).toMatchObject({
      Bucket: bucket, Key: key, Body: contents,
      IfNoneMatch: '*', ContentType: 'image/png', CacheControl: 'no-store',
    });
    expect(command.input.ACL).toBeUndefined();
  });
  it('propagates a failed conditional write without deleting the existing object', async () => {
    send.mockRejectedValueOnce(Object.assign(new Error('conflict'), { $metadata: { httpStatusCode: 412 } }));
    await expect(storage.store(key, Buffer.from('new'))).rejects.toThrow('conflict');
    expect(send).toHaveBeenCalledTimes(1);
  });
  it('streams the object and deletes only its exact key', async () => {
    const stream = Readable.from([Buffer.from('image')]);
    send.mockResolvedValueOnce({ Body: stream });
    expect(await storage.read(key)).toBe(stream);
    expect(send.mock.calls[0]?.[0]).toBeInstanceOf(GetObjectCommand);
    await storage.delete(key);
    const deletion = send.mock.calls[1]?.[0] as DeleteObjectCommand;
    expect(deletion).toBeInstanceOf(DeleteObjectCommand);
    expect(deletion.input).toEqual({ Bucket: bucket, Key: key });
    stream.destroy();
  });
  it('distinguishes missing objects from authorization failures', async () => {
    send.mockRejectedValueOnce(Object.assign(new Error('missing'), { $metadata: { httpStatusCode: 404 } }));
    expect(await storage.exists(key)).toBe(false);
    expect(send.mock.calls[0]?.[0]).toBeInstanceOf(HeadObjectCommand);
    send.mockRejectedValueOnce(Object.assign(new Error('forbidden'), { $metadata: { httpStatusCode: 403 } }));
    await expect(storage.exists(key)).rejects.toThrow('forbidden');
  });
  it('rejects traversal and unrecognized object keys before sending', async () => {
    await expect(storage.store('../private', Buffer.from('x'))).rejects.toThrow('Invalid internal');
    await expect(storage.read('/private')).rejects.toThrow('Invalid internal');
    await expect(storage.delete('other.png')).rejects.toThrow('Invalid internal');
    await expect(storage.exists('../private')).rejects.toThrow('Invalid internal');
    expect(send).not.toHaveBeenCalled();
  });
});
