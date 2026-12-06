const mongoose = require('mongoose');
const connectDB = require('../config/db');

/**
 * Ensures MongoDB Atlas is connected before running database queries.
 * Awaits connection on serverless cold starts and returns a fast 503 if unavailable.
 */
const requireDbConnection = async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    await connectDB();
  }

  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        'Database is not connected. Please configure a valid MONGODB_URI in environment variables.',
    });
  }

  return next();
};

module.exports = requireDbConnection;
