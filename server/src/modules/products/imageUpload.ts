import { randomUUID } from 'crypto';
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
