import jwt from 'jsonwebtoken';
import { getConfig } from '../config/env.js';

/**
 * Signs a JWT containing the authenticated user's ID.
 * @param {string} userId
 */
export function signAuthToken(userId) {
  const { jwtSecret, jwtExpiresIn } = getConfig();
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign({ sub: String(userId) }, jwtSecret, { expiresIn: jwtExpiresIn });
}

/**
 * Verifies a JWT and returns its decoded payload.
 * @param {string} token
 */
export function verifyAuthToken(token) {
  const { jwtSecret } = getConfig();
  if (!jwtSecret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.verify(token, jwtSecret);
}
