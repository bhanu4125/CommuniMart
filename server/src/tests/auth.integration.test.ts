import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert';
import http from 'node:http';
import bcrypt from 'bcryptjs';
import app from '../app';
import { User } from '../models/User';
import { RefreshSession } from '../models/RefreshSession';
import { signToken } from '../utils/jwt';

describe('Auth & RBAC HTTP Integration Tests', () => {
  let server: http.Server;
  let baseUrl: string;

  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const originalFindById = User.findById;
  const originalSessionCreate = RefreshSession.create;

  before(async () => {
    server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, resolve));
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Failed to bind test HTTP server');
    }
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(() => {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    User.findById = originalFindById;
    RefreshSession.create = originalSessionCreate;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  });

  it('rejects weak registration payloads with 400 and registers valid resident with 201', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'bad', password: 'short' })
    });
    assert.strictEqual(badRes.status, 400);

    const createdUser = {
      _id: '507f1f77bcf86cd799439011',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      phone: '+919876543210',
      block: 'Tower A',
      flatNumber: 'A-402',
      role: 'resident',
      tokenVersion: 0,
      verificationStatus: 'pending'
    };

    (User as any).findOne = async () => null;
    (User as any).create = async () => createdUser;
    (User as any).findById = () => ({
      select: async () => createdUser
    });
    (RefreshSession as any).create = async () => ({});

    const okRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Priya Sharma',
        email: 'priya@example.com',
        password: 'StrongPassword123',
        phone: '+919876543210',
        block: 'Tower A',
        flatNumber: 'A-402'
      })
    });

    assert.strictEqual(okRes.status, 201);
    const data = (await okRes.json()) as { success: boolean; token: string; user: any };
    assert.strictEqual(data.success, true);
    assert.ok(data.token);
    assert.strictEqual(data.user.email, 'priya@example.com');
    assert.ok(okRes.headers.get('set-cookie')?.includes('token='));
  });

  it('authenticates resident login and rejects invalid passwords with 401', async () => {
    const hash = await bcrypt.hash('ResidentPass123', 4);
    const residentDoc = {
      _id: '507f1f77bcf86cd799439012',
      name: 'Karan Mehra',
      email: 'karan@example.com',
      role: 'resident',
      tokenVersion: 0,
      isSuspended: false,
      comparePassword: (pw: string) => bcrypt.compare(pw, hash)
    };

    (User as any).findOne = async () => residentDoc;
    (User as any).findById = () => ({
      select: async () => residentDoc
    });
    (RefreshSession as any).create = async () => ({});

    const wrongRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'karan@example.com', password: 'WrongPassword123' })
    });
    assert.strictEqual(wrongRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'karan@example.com', password: 'ResidentPass123' })
    });
    assert.strictEqual(okRes.status, 200);
    const body = (await okRes.json()) as { success: boolean; token: string };
    assert.strictEqual(body.success, true);
    assert.ok(body.token);
  });

  it('enforces authentication and RBAC guards on /api/auth/me and /api/admin/dashboard', async () => {
    const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.strictEqual(unauthRes.status, 401);

    const residentUser = {
      _id: '507f1f77bcf86cd799439013',
      name: 'Resident User',
      role: 'resident',
      tokenVersion: 0,
      isSuspended: false,
      toObject() {
        return { _id: this._id, name: this.name, role: this.role };
      }
    };

    (User as any).findById = () => ({
      select: async () => residentUser
    });

    const token = signToken(residentUser._id, 0);
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(meRes.status, 200);

    const adminDenied = await fetch(`${baseUrl}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(adminDenied.status, 403);
  });
});
