const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../../config/env');
const ApiError = require('../utils/ApiError');

if (!fs.existsSync(env.upload.dir)) {
  fs.mkdirSync(env.upload.dir, { recursive: true });
}

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const DOC_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const DOC_EXTS = new Set(['.pdf', '.doc', '.docx']);

function safeExtension(originalname) {
  return path.extname(originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, env.upload.dir);
  },
  filename: (_req, file, cb) => {
    const ext = safeExtension(file.originalname);
    const id = crypto.randomBytes(10).toString('hex');
    cb(null, `${Date.now()}-${id}${ext}`);
  },
});

const maxBytes = env.upload.maxFileSizeMb * 1024 * 1024;

const uploadImage = multer({
  storage,
  limits: { fileSize: maxBytes },
  fileFilter: (_req, file, cb) => {
    const ext = safeExtension(file.originalname);
    if (!IMAGE_TYPES.has(file.mimetype) || !IMAGE_EXTS.has(ext)) {
      return cb(new ApiError(400, 'Only JPEG, PNG, WebP, or GIF image files are allowed.'));
    }
    return cb(null, true);
  },
});

const uploadDocument = multer({
  storage,
  limits: { fileSize: maxBytes },
  fileFilter: (_req, file, cb) => {
    const ext = safeExtension(file.originalname);
    if (!DOC_TYPES.has(file.mimetype) || !DOC_EXTS.has(ext)) {
      return cb(new ApiError(400, 'Only PDF, DOC, or DOCX resume files are allowed.'));
    }
    return cb(null, true);
  },
});

module.exports = {
  uploadImage,
  uploadDocument,
};
