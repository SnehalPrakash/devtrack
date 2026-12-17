import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Comment } from '../src/models/Comment.js';
import { Issue } from '../src/models/Issue.js';
import { Project } from '../src/models/Project.js';
import { User } from '../src/models/User.js';

export const TEST_MONGO_URI =
  process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017/devtrack_test';

export function setupTestEnv() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-jwt-secret-key-12345';
  process.env.JWT_EXPIRES_IN = '1d';
  process.env.CLIENT_ORIGIN = 'http://localhost:5173';
}

export async function connectTestDB() {
  setupTestEnv();
  await connectDB(TEST_MONGO_URI);
}

export async function clearDatabase() {
  await Promise.all([
    Comment.deleteMany({}),
    Issue.deleteMany({}),
    Project.deleteMany({}),
    User.deleteMany({}),
  ]);
}

export async function teardownTestDB() {
  await clearDatabase();
  await disconnectDB();
}

export function getTestApp() {
  setupTestEnv();
  return createApp();
}

export async function registerAndLogin(app, { name, email, password = 'password123' }) {
  const res = await request(app).post('/api/auth/register').send({ name, email, password });
  return {
    status: res.status,
    token: res.body?.data?.token,
    user: res.body?.data?.user,
  };
}
