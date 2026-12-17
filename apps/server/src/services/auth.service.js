import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { signAuthToken } from '../utils/jwt.js';

function sanitizeUser(userDoc) {
  return {
    id: String(userDoc._id),
    name: userDoc.name,
    email: userDoc.email,
    createdAt: userDoc.createdAt,
  };
}

/**
 * Registers a new user with a hashed password and returns a signed JWT.
 */
export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  const token = signAuthToken(user._id);

  return {
    token,
    user: sanitizeUser(user),
  };
}

/**
 * Authenticates an existing user by email and password.
 */
export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = signAuthToken(user._id);
  return {
    token,
    user: sanitizeUser(user),
  };
}

/**
 * Returns a sanitized profile for the authenticated user.
 */
export function getCurrentUser(userDoc) {
  return {
    user: sanitizeUser(userDoc),
  };
}
