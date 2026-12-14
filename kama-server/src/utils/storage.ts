import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { storageConfig } from '../config/env.js';
import { AppError } from './app-error.js';

/**
 * Local image storage for school media (S2-BE-11).
 *
 * The project has a single storage abstraction configured through
 * `STORAGE_PROVIDER`. Only the `local` provider is implemented today; the
 * helper keeps the filesystem details out of the service so an S3 provider can
 * be added without touching request handling.
 */

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

export interface StoreImageInput {
  schoolId: string;
  filename: string;
  mimeType: string;
  data: string;
}

export interface StoredImage {
  url: string;
  storageKey: string;
  sizeBytes: number;
  mimeType: string;
}

const storageRoot = (): string => path.resolve(storageConfig.localDirectory);

const assertLocalProvider = (): void => {
  if (storageConfig.provider !== 'local') {
    throw new AppError(501, 'The configured storage provider is not implemented yet');
  }
};

export const storeImage = async (input: StoreImageInput): Promise<StoredImage> => {
  assertLocalProvider();

  const extension = EXTENSIONS[input.mimeType];

  if (!extension) {
    throw new AppError(400, 'Unsupported image type');
  }

  const buffer = Buffer.from(input.data, 'base64');

  if (buffer.length === 0) {
    throw new AppError(400, 'The uploaded file is empty');
  }

  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    throw new AppError(413, 'Images cannot exceed 5 MB');
  }

  const storageKey = path.posix.join('schools', input.schoolId, `${randomUUID()}.${extension}`);
  const target = path.join(storageRoot(), storageKey);

  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, buffer);

  return {
    url: `/uploads/${storageKey}`,
    storageKey,
    sizeBytes: buffer.length,
    mimeType: input.mimeType,
  };
};

export const removeStoredImage = async (storageKey: string | null): Promise<void> => {
  if (!storageKey) {
    return;
  }

  const target = path.join(storageRoot(), storageKey);
  const relative = path.relative(storageRoot(), target);

  // Never delete outside the configured upload directory.
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return;
  }

  await unlink(target).catch(() => undefined);
};
