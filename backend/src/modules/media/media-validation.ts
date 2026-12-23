import path from 'node:path';

import { ApiException } from '../../common/exceptions/api.exception';
import sharp from 'sharp';

export const DEFAULT_MAX_MEDIA_UPLOAD_BYTES = 5 * 1024 * 1024;
export const DEFAULT_MAX_IMAGE_PIXELS = 40_000_000;

const MIME_EXTENSION: Record<string, 'jpg' | 'png' | 'webp'> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export interface ValidatedImage {
  originalName: string;
  mimeType: string;
  storageExtension: 'jpg' | 'png' | 'webp';
  contents: Buffer;
  sizeBytes: number;
  width: number;
  height: number;
}

export async function validateAndReencodeImage(
  file: { originalname: string; mimetype: string; buffer: Buffer; size: number },
  limits: { maxBytes?: number; maxPixels?: number } = {},
): Promise<ValidatedImage> {
  const maxBytes = limits.maxBytes ?? DEFAULT_MAX_MEDIA_UPLOAD_BYTES;
  const maxPixels = limits.maxPixels ?? DEFAULT_MAX_IMAGE_PIXELS;
  if (!file.buffer.length || file.size <= 0) {
    throw new ApiException(400, 'VALIDATION_ERROR', 'Uploaded file is empty');
  }
  if (file.size > maxBytes || file.buffer.length > maxBytes) {
    throw new ApiException(413, 'REQUEST_TOO_LARGE', 'Uploaded image exceeds the size limit');
  }

  const originalName = normalizeOriginalFilename(file.originalname);
  const ext = MIME_EXTENSION[file.mimetype];
  if (!ext) {
    throw new ApiException(415, 'UNSUPPORTED_MEDIA_TYPE', 'Only JPEG, PNG, and WebP images are supported');
  }

  const signature = detectImageType(file.buffer);
  if (!signature || signature.mimeType !== file.mimetype) {
    throw new ApiException(415, 'UNSUPPORTED_MEDIA_TYPE', 'Image content does not match its declared media type');
  }
  if (!hasMatchingExtension(originalName, ext)) {
    throw new ApiException(415, 'UNSUPPORTED_MEDIA_TYPE', 'Image extension does not match its content');
  }

  try {
    const sourceMetadata = await sharp(file.buffer, {
      failOn: 'error',
      limitInputPixels: maxPixels,
      animated: true,
    }).metadata();
    if ((sourceMetadata.pages ?? 1) > 1) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Animated and multi-page images are not supported');
    }

    const image = sharp(file.buffer, {
      failOn: 'error',
      limitInputPixels: maxPixels,
      animated: false,
    });
    const metadata = await image.metadata();
    if (
      metadata.format !== signature.format ||
      !metadata.width ||
      !metadata.height ||
      metadata.width > 10_000 ||
      metadata.height > 10_000 ||
      metadata.width * metadata.height > maxPixels
    ) {
      throw new ApiException(400, 'VALIDATION_ERROR', 'Image dimensions or encoding are not supported');
    }
    const { data, info } = await image.rotate().toFormat(signature.format).toBuffer({
      resolveWithObject: true,
    });
    if (data.length > maxBytes) {
      throw new ApiException(413, 'REQUEST_TOO_LARGE', 'Re-encoded image exceeds the size limit');
    }
    return {
      originalName,
      mimeType: signature.mimeType,
      storageExtension: ext,
      contents: data,
      sizeBytes: data.length,
      width: info.width,
      height: info.height,
    };
  } catch (error) {
    if (error instanceof ApiException) throw error;
    throw new ApiException(400, 'VALIDATION_ERROR', 'Uploaded file is not a valid decodable image');
  }
}

export function normalizeOriginalFilename(value: string): string {
  if (
    !value ||
    value.length > 255 ||
    /[\\/]/.test(value) ||
    containsControlCharacters(value) ||
    path.win32.basename(value) !== value ||
    path.posix.basename(value) !== value
  ) {
    throw new ApiException(400, 'VALIDATION_ERROR', 'Original filename is invalid');
  }
  const normalized = value.normalize('NFC').trim();
  if (!normalized || normalized === '.' || normalized === '..') {
    throw new ApiException(400, 'VALIDATION_ERROR', 'Original filename is invalid');
  }
  return normalized;
}

function containsControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const code = character.codePointAt(0)!;
    return code <= 0x1f || code === 0x7f;
  });
}

function hasMatchingExtension(name: string, extension: 'jpg' | 'png' | 'webp'): boolean {
  const actual = path.extname(name).slice(1).toLowerCase();
  return extension === 'jpg' ? actual === 'jpg' || actual === 'jpeg' : actual === extension;
}

function detectImageType(buffer: Buffer): {
  mimeType: string;
  format: 'jpeg' | 'png' | 'webp';
} | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { mimeType: 'image/jpeg', format: 'jpeg' };
  }
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return { mimeType: 'image/png', format: 'png' };
  }
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { mimeType: 'image/webp', format: 'webp' };
  }
  return null;
}
