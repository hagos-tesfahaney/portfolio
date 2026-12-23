const rateLimit = require('express-rate-limit');
const env = require('../../config/env');

const makeLimiter = ({ windowMs, max, message, skipSuccessfulRequests = false }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    // Avoid blocking local development/testing bursts; enforce strictly in production
    skip: () => !env.isProduction,
    message: {
      success: false,
      message,
    },
  });

const apiLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: 'Too many requests from this IP. Please try again later.',
});

const authLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts. Please try again in 15 minutes.',
});

const contactLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000,
  max: 15,
  message: 'Too many messages sent from this IP. Please try again later.',
});

module.exports = {
  apiLimiter,
  authLimiter,
  contactLimiter,
};
