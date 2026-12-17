import dotenv from 'dotenv';

dotenv.config();

/**
 * Loads and validates runtime configuration from environment variables.
 * Fails fast on missing critical configuration when running outside tests.
 */
export function getConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number(process.env.PORT || 5000);
  const mongoUri = process.env.MONGODB_URI || '';
  const jwtSecret = process.env.JWT_SECRET || '';
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

  if (nodeEnv !== 'test') {
    if (!mongoUri) {
      throw new Error('MONGODB_URI environment variable is required');
    }
    if (!jwtSecret) {
      throw new Error('JWT_SECRET environment variable is required');
    }
  }

  return {
    nodeEnv,
    port,
    mongoUri,
    jwtSecret,
    jwtExpiresIn,
    clientOrigin,
  };
}
