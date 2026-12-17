import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { clearDatabase, connectTestDB, getTestApp, teardownTestDB } from './testHelper.js';

const app = getTestApp();

describe('Health & Authentication API', () => {
  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearDatabase();
  });

  after(async () => {
    await teardownTestDB();
  });

  it('GET /api/health reports connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.body.data.db, 'connected');
  });

  it('registers a user, hashes password, and never returns passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Developer',
      email: 'Alice@Example.com',
      password: 'password123',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.email, 'alice@example.com');
    assert.equal(res.body.data.user.passwordHash, undefined);
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Alice Two',
      email: 'alice@example.com',
      password: 'password123',
    });

    assert.equal(dup.status, 409);
    assert.equal(dup.body.success, false);
    assert.equal(dup.body.error.code, 'CONFLICT');
  });

  it('rejects invalid registration input with 400 and field details', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.equal(res.body.error.details.length, 3);
  });

  it('logs in with valid credentials and rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'secret123',
    });

    const ok = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'secret123',
    });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.data.token);

    const bad = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'wrongpassword',
    });
    assert.equal(bad.status, 401);
    assert.equal(bad.body.success, false);
  });

  it('protects /api/auth/me against missing or invalid tokens', async () => {
    const noAuth = await request(app).get('/api/auth/me');
    assert.equal(noAuth.status, 401);

    const badAuth = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badAuth.status, 401);

    const reg = await request(app).post('/api/auth/register').send({
      name: 'Carol',
      email: 'carol@example.com',
      password: 'password123',
    });

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.data.token}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.email, 'carol@example.com');
  });

  it('rejects malformed JSON bodies cleanly with 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken');

    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'INVALID_JSON');
  });
});
