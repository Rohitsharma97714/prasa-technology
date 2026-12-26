import { randomBytes } from 'node:crypto';

import sharp from 'sharp';

import { validateAndReencodeImage } from './media-validation';

function webpChunk(tag: string, data: Buffer): Buffer {
  const header = Buffer.alloc(8);
  header.write(tag, 0, 4, 'ascii');
  header.writeUInt32LE(data.length, 4);
  return Buffer.concat([header, data, data.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0)]);
}

function uint24(value: number): Buffer {
  const bytes = Buffer.alloc(3);
  bytes.writeUIntLE(value, 0, 3);
  return bytes;
}

async function image(
  format: 'png' | 'jpeg' | 'webp',
  filename: string,
  mimeType: string,
) {
  const contents = await sharp({
    create: {
      width: 2,
      height: 2,
      channels: 3,
      background: { r: 12, g: 34, b: 56 },
    },
  })
    .toFormat(format)
    .toBuffer();
  return {
    originalname: filename,
    mimetype: mimeType,
    buffer: contents,
    size: contents.length,
  };
}

describe('media image validation', () => {
  it.each([
    ['png', 'pixel.png', 'image/png'],
    ['jpeg', 'pixel.jpg', 'image/jpeg'],
    ['webp', 'pixel.webp', 'image/webp'],
  ] as const)('accepts and re-encodes a valid %s image', async (format, filename, mimeType) => {
    const original = await image(format, filename, mimeType);
    const validated = await validateAndReencodeImage(original);
    expect(validated.mimeType).toBe(mimeType);
    expect(validated.width).toBe(2);
    expect(validated.height).toBe(2);
    const output = await sharp(validated.contents).metadata();
    expect(output.format).toBe(format);
    expect(output.exif).toBeUndefined();
    expect(validated.sizeBytes).toBe(validated.contents.length);
  });

  it('strips embedded EXIF metadata while decoding and encoding an image', async () => {
    const contents = await sharp({
      create: {
        width: 2,
        height: 2,
        channels: 3,
        background: { r: 12, g: 34, b: 56 },
      },
    })
      .png()
      .withMetadata({ exif: { IFD0: { Artist: 'test fixture' } } })
      .toBuffer();
    expect((await sharp(contents).metadata()).exif).toBeDefined();

    const validated = await validateAndReencodeImage({
      originalname: 'metadata.png',
      mimetype: 'image/png',
      buffer: contents,
      size: contents.length,
    });
    expect((await sharp(validated.contents).metadata()).exif).toBeUndefined();
  });

  it('rejects a re-encoded image that exceeds the configured byte limit', async () => {
    const pixels = randomBytes(64 * 64 * 3);
    const contents = await sharp(pixels, {
      raw: { width: 64, height: 64, channels: 3 },
    })
      .jpeg({ quality: 1 })
      .toBuffer();
    expect(contents.length).toBeLessThan(5 * 1024 * 1024);

    await expect(
      validateAndReencodeImage(
        {
          originalname: 'compressed.jpg',
          mimetype: 'image/jpeg',
          buffer: contents,
          size: contents.length,
        },
        { maxBytes: contents.length },
      ),
    ).rejects.toMatchObject({ status: 413 });
  });

  it('rejects animated WebP rather than storing a single extracted frame', async () => {
    const still = await sharp({
      create: {
        width: 2,
        height: 2,
        channels: 3,
        background: { r: 12, g: 34, b: 56 },
      },
    })
      .webp()
      .toBuffer();
    const imageChunks: Buffer[] = [];
    for (let offset = 12; offset < still.length;) {
      const length = still.readUInt32LE(offset + 4);
      const tag = still.toString('ascii', offset, offset + 4);
      if (['ALPH', 'VP8 ', 'VP8L'].includes(tag)) {
        imageChunks.push(
          webpChunk(tag, still.subarray(offset + 8, offset + 8 + length)),
        );
      }
      offset += 8 + length + (length % 2);
    }

    const extendedHeader = Buffer.alloc(10);
    extendedHeader[0] = 2;
    uint24(1).copy(extendedHeader, 4);
    uint24(1).copy(extendedHeader, 7);
    const animationControl = Buffer.alloc(6);
    const frame = Buffer.concat([
      uint24(0),
      uint24(0),
      uint24(1),
      uint24(1),
      uint24(100),
      Buffer.from([0]),
      ...imageChunks,
    ]);
    const body = Buffer.concat([
      webpChunk('VP8X', extendedHeader),
      webpChunk('ANIM', animationControl),
      webpChunk('ANMF', frame),
      webpChunk('ANMF', frame),
    ]);
    const header = Buffer.alloc(12);
    header.write('RIFF', 0);
    header.writeUInt32LE(body.length + 4, 4);
    header.write('WEBP', 8);
    const animated = Buffer.concat([header, body]);
    expect((await sharp(animated, { animated: true }).metadata()).pages).toBe(2);

    await expect(
      validateAndReencodeImage({
        originalname: 'animated.webp',
        mimetype: 'image/webp',
        buffer: animated,
        size: animated.length,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('rejects MIME/signature mismatch, unsupported SVG, malformed data, and empty files', async () => {
    const png = await image('png', 'pixel.png', 'image/png');
    await expect(
      validateAndReencodeImage({ ...png, mimetype: 'image/jpeg' }),
    ).rejects.toMatchObject({ status: 415 });
    await expect(
      validateAndReencodeImage({
        ...png,
        originalname: 'vector.svg',
        mimetype: 'image/svg+xml',
      }),
    ).rejects.toMatchObject({ status: 415 });
    await expect(
      validateAndReencodeImage({
        ...png,
        buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        size: 8,
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      validateAndReencodeImage({ ...png, buffer: Buffer.alloc(0), size: 0 }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('rejects size, pixel, extension and unsafe filename violations', async () => {
    const png = await image('png', 'pixel.png', 'image/png');
    await expect(
      validateAndReencodeImage(png, { maxBytes: png.size - 1 }),
    ).rejects.toMatchObject({ status: 413 });
    await expect(
      validateAndReencodeImage(png, { maxPixels: 1 }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      validateAndReencodeImage({ ...png, originalname: 'pixel.jpg' }),
    ).rejects.toMatchObject({ status: 415 });
    await expect(
      validateAndReencodeImage({ ...png, originalname: '..\\outside.png' }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
