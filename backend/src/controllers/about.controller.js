const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/response');
const aboutService = require('../services/about.service');

const getAbout = asyncHandler(async (req, res) => {
  const activeOnly = req.query.includeInactive !== 'true';
  const data = await aboutService.getAboutData({ activeOnly });
  return sendResponse(res, {
    message: 'About profile retrieved successfully.',
    data,
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const profile = await aboutService.updateProfile(req.body);
  return sendResponse(res, {
    message: 'Profile updated successfully.',
    data: profile,
  });
});

const uploadCv = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a resume file under field name "cv".');
  }
  const profile = await aboutService.attachCv(req.file);
  return sendResponse(res, {
    statusCode: 201,
    message: 'CV uploaded successfully.',
    data: profile,
  });
});

const downloadCv = asyncHandler(async (_req, res) => {
  const { filePath, filename } = await aboutService.getCvDownload();
  return res.download(filePath, filename);
});

const uploadProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload an image file under field name "image".');
  }
  const profile = await aboutService.attachProfileImage(req.file);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Profile image uploaded successfully.',
    data: profile,
  });
});

const createFocusArea = asyncHandler(async (req, res) => {
  const area = await aboutService.createFocusArea(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Focus area created successfully.',
    data: area,
  });
});

const updateFocusArea = asyncHandler(async (req, res) => {
  const area = await aboutService.updateFocusArea(req.params.id, req.body);
  return sendResponse(res, {
    message: 'Focus area updated successfully.',
    data: area,
  });
});

const deleteFocusArea = asyncHandler(async (req, res) => {
  await aboutService.deleteFocusArea(req.params.id);
  return sendResponse(res, {
    message: 'Focus area deleted successfully.',
  });
});

module.exports = {
  getAbout,
  updateProfile,
  uploadCv,
  downloadCv,
  uploadProfileImage,
  createFocusArea,
  updateFocusArea,
  deleteFocusArea,
};
