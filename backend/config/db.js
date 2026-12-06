const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the MONGODB_URI environment variable.
 * Keeps the server running if connection fails during initial setup so
 * /api/health and error responses clearly inform the developer.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.includes('<username>') || mongoUri.includes('<password>')) {
    console.warn(
      '[Database] MONGODB_URI is not configured with real credentials yet. ' +
        'Update backend/.env with your MongoDB Atlas connection string.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log(`[Database] MongoDB Atlas connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`[Database] Connection error: ${error.message}`);
    return false;
  }
};

module.exports = connectDB;
