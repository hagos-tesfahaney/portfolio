const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const parseOrigins = (value) =>
  (value || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const normalizeApiPrefix = (value) => {
  const raw = (value || '/api').trim();
  const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
  return withLeading.replace(/\/+$/, '') || '/api';
};

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const jwtSecret = process.env.JWT_SECRET || 'dev_only_secret_change_in_production';

if (isProduction && jwtSecret === 'dev_only_secret_change_in_production') {
  throw new Error('JWT_SECRET must be set to a strong unique secret in production.');
}

const env = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT) || 5000,
  apiPrefix: normalizeApiPrefix(process.env.API_PREFIX),
  clientOrigins: parseOrigins(process.env.CLIENT_ORIGIN),

  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME || 'hagos_portfolio',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
    allowPublicKeyRetrieval:
      process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL !== undefined
        ? process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true'
        : !isProduction,
  },

  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  adminSeed: {
    name: process.env.ADMIN_NAME || 'Hagos Tesfahaney',
    email: process.env.ADMIN_EMAIL || 'admin@hagos.dev',
    password: process.env.ADMIN_PASSWORD || 'ChangeMe123!',
  },

  upload: {
    dir: path.resolve(__dirname, '../', process.env.UPLOAD_DIR || 'uploads'),
    maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 5,
  },

  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.MAIL_FROM || 'Hagos Portfolio <no-reply@hagos.dev>',
    notifyTo: process.env.MAIL_NOTIFY_TO || '',
  },
};

module.exports = env;
