import mongoose from 'mongoose';

/**
 * Connects Mongoose to the configured MongoDB instance.
 * @param {string} uri - MongoDB connection string.
 */
export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is required');
  }
  await mongoose.connect(uri);
  return mongoose.connection;
}

/**
 * Closes the active Mongoose connection cleanly.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Maps Mongoose readyState into a human-readable health status.
 */
export function getDBStatus() {
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
