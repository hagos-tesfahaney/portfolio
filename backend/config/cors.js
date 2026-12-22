const cors = require('cors');
const env = require('./env');
const ApiError = require('../src/utils/ApiError');

const corsOptions = {
  origin(origin, callback) {
    // Allow same-origin, server-to-server, and CLI requests with no Origin header
    if (!origin) return callback(null, true);
    if (env.clientOrigins.includes(origin) || env.clientOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(new ApiError(403, `Origin ${origin} is not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

module.exports = cors(corsOptions);
