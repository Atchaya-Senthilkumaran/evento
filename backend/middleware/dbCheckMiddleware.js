const mongoose = require('mongoose');

/**
 * Returns a fast 503 response if MongoDB Atlas is not connected yet,
 * instead of letting Mongoose buffer queries until timeout.
 */
const requireDbConnection = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message:
        'Database is not connected. Please configure a valid MONGODB_URI in backend/.env and restart the server.',
    });
  }
  return next();
};

module.exports = requireDbConnection;
