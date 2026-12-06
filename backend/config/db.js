const mongoose = require('mongoose');

let connectionPromise = null;

/**
 * Connects to MongoDB Atlas using the MONGODB_URI environment variable.
 * Reuses an in-flight/active connection so serverless cold starts and
 * concurrent requests share the same Mongoose connection pool.
 */
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    console.warn(
      '[Database] MONGODB_URI is not configured with real credentials yet. ' +
        'Update backend/.env with your MongoDB Atlas connection string.'
    );
    return false;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        console.log(`[Database] MongoDB Atlas connected: ${conn.connection.host}`);
        return true;
      })
      .catch((error) => {
        console.error(`[Database] Connection error: ${error.message}`);
        connectionPromise = null;
        return false;
      });
  }

  return connectionPromise;
};

module.exports = connectDB;
