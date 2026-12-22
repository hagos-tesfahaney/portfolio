const fs = require('fs/promises');
const path = require('path');
const env = require('../../config/env');

function buildPublicUrl(filename) {
  return `/uploads/${filename}`;
}

function resolveUploadedFilePath(publicUrl) {
  if (!publicUrl || typeof publicUrl !== 'string' || !publicUrl.startsWith('/uploads/')) {
    return null;
  }

  const baseDir = path.resolve(env.upload.dir);
  const filename = path.basename(publicUrl);
  const fullPath = path.resolve(baseDir, filename);

  // Strict directory-boundary check against path traversal
  if (!fullPath.startsWith(baseDir + path.sep)) return null;
  return fullPath;
}

async function deleteUploadedFile(publicUrl) {
  const fullPath = resolveUploadedFilePath(publicUrl);
  if (!fullPath) return false;

  try {
    await fs.unlink(fullPath);
    return true;
  } catch (err) {
    if (err.code === 'ENOENT') return false;
    throw err;
  }
}

module.exports = {
  buildPublicUrl,
  resolveUploadedFilePath,
  deleteUploadedFile,
};
