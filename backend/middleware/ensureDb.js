const { connectDB } = require('../config/db');

/**
 * Ensures Mongoose is connected before handling API requests.
 */
async function ensureDb(req, res, next) {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = ensureDb;
