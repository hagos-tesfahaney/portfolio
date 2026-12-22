const env = require('../../config/env');
const ApiError = require('../utils/ApiError');

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Handle MySQL errors cleanly
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'A record with that unique value already exists.';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    statusCode = 400;
    message = 'Referenced record does not exist.';
  } else if (err.code === 'ER_BAD_DB_ERROR') {
    statusCode = 503;
    message = 'Configured MySQL database does not exist. Run "npm run db:migrate" first.';
  } else if (err.code === 'ER_NO_SUCH_TABLE' || err.code === 'ER_BAD_FIELD_ERROR') {
    statusCode = 503;
    message = 'Database schema is out of date. Run "npm run db:migrate" and "npm run db:seed".';
  } else if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    statusCode = 503;
    message = 'MySQL access denied. Check DB_USER and DB_PASSWORD in backend/.env.';
  } else if (
    err.code === 'ECONNREFUSED' ||
    err.code === 'ETIMEDOUT' ||
    err.code === 'ECONNRESET' ||
    err.code === 'ENOTFOUND'
  ) {
    statusCode = 503;
    message = 'Database connection is unavailable. Ensure MySQL is running and configured.';
  }

  // Handle JWT errors cleanly if any slip outside authenticate middleware
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired. Please sign in again.';
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  }

  // Handle Multer upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? `File exceeds the maximum allowed size (${env.upload.maxFileSizeMb} MB).`
      : err.message;
  }

  // Handle malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload.';
  }

  // Mask unexpected internal error details in production
  if (!(err instanceof ApiError) && statusCode >= 500 && env.isProduction) {
    message = 'An unexpected server error occurred.';
    details = null;
  }

  if (!env.isTest && statusCode >= 500) {
    console.error(`[ERROR] ${statusCode} - ${err.stack || err.message}`);
  }

  const response = {
    success: false,
    message,
  };

  if (details) {
    response.errors = details;
  }

  if (!env.isProduction && statusCode >= 500 && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = errorHandler;
