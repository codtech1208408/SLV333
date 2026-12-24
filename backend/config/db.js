const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const DB_STATES = {
  0: 'Disconnected',
  1: 'Connected',
  2: 'Connecting',
  3: 'Disconnecting',
};

let cached = global.mongoose;
if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

/**
 * Returns the human-readable Mongoose connection state.
 * @returns {'Disconnected'|'Connected'|'Connecting'|'Disconnecting'}
 */
function getDbStatus() {
  return DB_STATES[mongoose.connection.readyState] || 'Disconnected';
}

/**
 * Connects to MongoDB or AWS DocumentDB using a cached singleton connection.
 * Supports standard MongoDB (AWS EC2 / Atlas) and AWS DocumentDB with TLS CA bundle.
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not set.');
  }

  if (!cached.promise) {
    const isProduction = process.env.NODE_ENV === 'production';
    const isDocumentDb =
      process.env.DATABASE_PROVIDER === 'AWS_DOCUMENTDB' ||
      mongoUri.includes('docdb.amazonaws.com');

    const options = {
      bufferCommands: true,
      serverSelectionTimeoutMS: 10000,
      autoIndex: !isProduction,
    };

    if (isDocumentDb) {
      const caPath = path.resolve(
        process.env.AWS_DOCUMENTDB_CA_FILE || path.join(process.cwd(), 'certs', 'global-bundle.pem')
      );
      if (!fs.existsSync(caPath)) {
        throw new Error(`AWS DocumentDB TLS CA file not found at: ${caPath}`);
      }
      options.tls = true;
      options.tlsCAFile = caPath;
      options.retryWrites = false;
    }

    cached.promise = mongoose
      .connect(mongoUri, options)
      .then((mongooseInstance) => mongooseInstance)
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = {
  connectDB,
  getDbStatus,
};
