import { createHash, createHmac, randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import multer from 'multer';
import sharp, { Metadata } from 'sharp';
import { RequestHandler } from 'express';

const maximumUploadBytes = 5 * 1024 * 1024;
const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const allowedFormats = new Set(['jpeg', 'png', 'webp', 'avif']);

export const getUploadDirectory = (): string =>
  path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, '../../../uploads'));

export class ImageUploadValidationError extends Error {}

const parseListingImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maximumUploadBytes, files: 10 },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new ImageUploadValidationError('Only JPEG, PNG, WebP, or AVIF images are allowed'));
      return;
    }
    callback(null, true);
  }
}).array('images', 10);

export const listingImageUpload: RequestHandler = (req, res, next) => {
  parseListingImages(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({
        success: false,
        message:
          error.code === 'LIMIT_FILE_SIZE'
            ? 'Each image must be 5 MB or smaller'
            : 'Image upload limits were exceeded'
      });
      return;
    }
    if (error instanceof ImageUploadValidationError) {
      res.status(400).json({ success: false, message: error.message });
      return;
    }
    if (error) {
      next(error);
      return;
    }
    next();
  });
};

export const compressListingImage = async (buffer: Buffer): Promise<Buffer> => {
  let metadata: Metadata;
  try {
    metadata = await sharp(buffer, { limitInputPixels: 30_000_000 }).metadata();
  } catch {
    throw new ImageUploadValidationError('Uploaded file is not a valid supported image');
  }

  if (!metadata.format || !allowedFormats.has(metadata.format)) {
    throw new ImageUploadValidationError('Only JPEG, PNG, WebP, or AVIF images are allowed');
  }

  const image = sharp(buffer, { limitInputPixels: 30_000_000 }).rotate();
  const compressed = await image
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  if (compressed.length > 2 * 1024 * 1024) {
    throw new ImageUploadValidationError('Compressed image exceeds the 2 MB limit');
  }

  return compressed;
};

export const saveListingImage = async (file: Express.Multer.File): Promise<string> => {
  const compressed = await compressListingImage(file.buffer);
  const uploadDirectory = getUploadDirectory();
  await mkdir(uploadDirectory, { recursive: true });
  const filename = `${randomUUID()}.webp`;
  await writeFile(path.join(uploadDirectory, filename), compressed, { flag: 'wx' });
  return `/api/uploads/${filename}`;
};

export interface SignedUploadResponse {
  provider: 'cloudinary' | 'local';
  uploadUrl: string;
  signature: string;
  timestamp: number;
  folder: string;
  publicId: string;
  cloudName?: string;
  apiKey?: string;
}

export const generateSignedUploadParams = (options?: {
  folder?: string;
  publicId?: string;
  timestamp?: number;
}): SignedUploadResponse => {
  const timestamp = options?.timestamp ?? Math.floor(Date.now() / 1000);
  const folder = (options?.folder || 'communimart/listings').replace(/[^a-zA-Z0-9/_-]/g, '');
  const publicId = (options?.publicId || `listing_${randomUUID()}`).replace(/[^a-zA-Z0-9_-]/g, '');

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (cloudName && apiKey && apiSecret) {
    const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = createHash('sha1').update(paramsToSign).digest('hex');

    return {
      provider: 'cloudinary',
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      signature,
      timestamp,
      folder,
      publicId,
      cloudName,
      apiKey
    };
  }

  const signingSecret =
    process.env.JWT_SECRET || 'super_secret_communimart_jwt_key_2025_society_token_secure';
  const signature = createHmac('sha256', signingSecret)
    .update(`${folder}:${publicId}:${timestamp}`)
    .digest('hex');

  return {
    provider: 'local',
    uploadUrl: '/api/products/images',
    signature,
    timestamp,
    folder,
    publicId
  };
};
