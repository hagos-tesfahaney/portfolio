const fs = require('fs/promises');
const path = require('path');
const ApiError = require('../utils/ApiError');
const aboutRepository = require('../repositories/about.repository');
const uploadService = require('./upload.service');

async function getAboutData({ activeOnly = true } = {}) {
  const [profile, focusAreas] = await Promise.all([
    aboutRepository.getProfile(),
    aboutRepository.getFocusAreas({ activeOnly }),
  ]);
  return {
    profile,
    focusAreas,
  };
}

async function updateProfile(data) {
  const updated = await aboutRepository.updateProfile(data);
  if (!updated) {
    throw new ApiError(404, 'About profile is not initialized yet. Run "npm run db:seed".');
  }
  return updated;
}

async function attachCv(file) {
  const current = await aboutRepository.getProfile();
  if (!current) {
    await uploadService.deleteUploadedFile(uploadService.buildPublicUrl(file.filename));
    throw new ApiError(404, 'About profile is not initialized yet. Run "npm run db:seed".');
  }

  const cvUrl = uploadService.buildPublicUrl(file.filename);
  const updated = await aboutRepository.updateProfile({
    cv_url: cvUrl,
    cv_filename: file.originalname,
  });

  if (current.cv_url && current.cv_url.startsWith('/uploads/')) {
    await uploadService.deleteUploadedFile(current.cv_url);
  }

  return updated;
}

async function getCvDownload() {
  const profile = await aboutRepository.getProfile();
  if (!profile || !profile.cv_url) {
    throw new ApiError(404, 'No CV file has been uploaded yet.');
  }

  const filePath = uploadService.resolveUploadedFilePath(profile.cv_url);
  if (!filePath) {
    throw new ApiError(404, 'Uploaded CV file path is invalid.');
  }

  try {
    await fs.access(filePath);
  } catch {
    throw new ApiError(404, 'Uploaded CV file could not be found on the server.');
  }

  const filename = path.basename(profile.cv_filename || filePath);
  return { filePath, filename };
}

async function attachProfileImage(file) {
  const current = await aboutRepository.getProfile();
  if (!current) {
    await uploadService.deleteUploadedFile(uploadService.buildPublicUrl(file.filename));
    throw new ApiError(404, 'About profile is not initialized yet. Run "npm run db:seed".');
  }

  const imageUrl = uploadService.buildPublicUrl(file.filename);
  const updated = await aboutRepository.updateProfile({
    profile_image_url: imageUrl,
  });

  if (current.profile_image_url && current.profile_image_url.startsWith('/uploads/')) {
    await uploadService.deleteUploadedFile(current.profile_image_url);
  }

  return updated;
}

async function createFocusArea(data) {
  return aboutRepository.createFocusArea(data);
}

async function updateFocusArea(id, data) {
  const existing = await aboutRepository.getFocusAreaById(id);
  if (!existing) throw new ApiError(404, 'Focus area not found.');
  return aboutRepository.updateFocusArea(id, data);
}

async function deleteFocusArea(id) {
  const deleted = await aboutRepository.removeFocusArea(id);
  if (!deleted) throw new ApiError(404, 'Focus area not found.');
  return { deleted: true };
}

module.exports = {
  getAboutData,
  updateProfile,
  attachCv,
  getCvDownload,
  attachProfileImage,
  createFocusArea,
  updateFocusArea,
  deleteFocusArea,
};
