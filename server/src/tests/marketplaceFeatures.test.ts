import { mkdtemp, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import path from 'path';
import sharp from 'sharp';
import assert from 'node:assert/strict';
import { after, describe, it } from 'node:test';
import {
  createCategorySchema,
  updateCategorySchema
} from '../modules/categories/category.validation';
import { createOfferSchema, offerResponseSchema } from '../modules/offers/offer.validation';
import {
  compressListingImage,
  ImageUploadValidationError,
  saveListingImage
} from '../modules/products/imageUpload';

describe('marketplace feature input validation', () => {
  it('accepts valid offers and rejects invalid amounts and actions', () => {
    const productId = '507f1f77bcf86cd799439011';
    assert.equal(createOfferSchema.safeParse({ productId, amount: 25 }).success, true);
    assert.equal(createOfferSchema.safeParse({ productId, amount: 0 }).success, false);
    assert.equal(
      createOfferSchema.safeParse({ productId, amount: 25, buyer: productId }).success,
      false
    );
    assert.equal(offerResponseSchema.safeParse({ action: 'counter', amount: 20 }).success, true);
    assert.equal(offerResponseSchema.safeParse({ action: 'approve', amount: 20 }).success, false);
  });

  it('requires valid category names and non-empty category updates', () => {
    assert.equal(createCategorySchema.safeParse({ name: 'Books' }).success, true);
    assert.equal(createCategorySchema.safeParse({ name: 'x' }).success, false);
    assert.equal(updateCategorySchema.safeParse({ active: false }).success, true);
    assert.equal(updateCategorySchema.safeParse({}).success, false);
  });
});

describe('listing image processing', () => {
  const originalUploadDir = process.env.UPLOAD_DIR;
  let uploadDirectory: string;

  after(async () => {
    if (originalUploadDir === undefined) delete process.env.UPLOAD_DIR;
    else process.env.UPLOAD_DIR = originalUploadDir;
    if (uploadDirectory) await rm(uploadDirectory, { recursive: true, force: true });
  });

  it('rejects invalid image bytes', async () => {
    await assert.rejects(
      compressListingImage(Buffer.from('not an image')),
      ImageUploadValidationError
    );
  });

  it('converts an image to WebP and saves it under a generated name', async () => {
    const png = await sharp({
      create: { width: 8, height: 8, channels: 3, background: '#ff0000' }
    })
      .png()
      .toBuffer();
    const compressed = await compressListingImage(png);
    assert.equal((await sharp(compressed).metadata()).format, 'webp');

    uploadDirectory = await mkdtemp(path.join(tmpdir(), 'communimart-image-'));
    process.env.UPLOAD_DIR = uploadDirectory;
    const url = await saveListingImage({ buffer: png } as Express.Multer.File);
    assert.match(url, /^\/api\/uploads\/[0-9a-f-]+\.webp$/i);
    const savedImage = await readFile(path.join(uploadDirectory, path.basename(url)));
    assert.equal((await sharp(savedImage).metadata()).format, 'webp');
  });
});
