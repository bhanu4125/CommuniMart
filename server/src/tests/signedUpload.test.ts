import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert';
import { createHash } from 'crypto';
import { generateSignedUploadParams } from '../modules/products/imageUpload';

describe('Signed Media Upload Endpoint & Signature Helper', () => {
  const origName = process.env.CLOUDINARY_CLOUD_NAME;
  const origKey = process.env.CLOUDINARY_API_KEY;
  const origSecret = process.env.CLOUDINARY_API_SECRET;

  afterEach(() => {
    if (origName === undefined) delete process.env.CLOUDINARY_CLOUD_NAME;
    else process.env.CLOUDINARY_CLOUD_NAME = origName;
    if (origKey === undefined) delete process.env.CLOUDINARY_API_KEY;
    else process.env.CLOUDINARY_API_KEY = origKey;
    if (origSecret === undefined) delete process.env.CLOUDINARY_API_SECRET;
    else process.env.CLOUDINARY_API_SECRET = origSecret;
  });

  it('generates deterministic Cloudinary SHA-1 signature when credentials exist', () => {
    process.env.CLOUDINARY_CLOUD_NAME = 'communimart-demo';
    process.env.CLOUDINARY_API_KEY = 'key_12345';
    process.env.CLOUDINARY_API_SECRET = 'secret_abc';

    const signed = generateSignedUploadParams({
      folder: 'communimart/listings',
      publicId: 'loaf_01',
      timestamp: 1700000000
    });

    const expected = createHash('sha1')
      .update('folder=communimart/listings&public_id=loaf_01&timestamp=1700000000secret_abc')
      .digest('hex');

    assert.strictEqual(signed.provider, 'cloudinary');
    assert.strictEqual(signed.signature, expected);
    assert.strictEqual(
      signed.uploadUrl,
      'https://api.cloudinary.com/v1_1/communimart-demo/image/upload'
    );
  });

  it('falls back to local HMAC signed descriptor when Cloudinary is not configured', () => {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    const signed = generateSignedUploadParams({ timestamp: 1700000000 });
    assert.strictEqual(signed.provider, 'local');
    assert.strictEqual(signed.uploadUrl, '/api/products/images');
    assert.strictEqual(signed.signature.length, 64);
  });
});
