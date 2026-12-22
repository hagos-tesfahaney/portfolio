const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const experienceService = require('../services/experience.service');

const getAll = asyncHandler(async (_req, res) => {
  const items = await experienceService.listExperiences();
  return sendResponse(res, {
    message: 'Experience entries retrieved successfully.',
    data: items,
  });
});

const getById = asyncHandler(async (req, res) => {
  const item = await experienceService.getExperienceById(req.params.id);
  return sendResponse(res, {
    message: 'Experience entry retrieved successfully.',
    data: item,
  });
});

const create = asyncHandler(async (req, res) => {
  const item = await experienceService.createExperience(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Experience entry created successfully.',
    data: item,
  });
});

const update = asyncHandler(async (req, res) => {
  const item = await experienceService.updateExperience(req.params.id, req.body);
  return sendResponse(res, {
    message: 'Experience entry updated successfully.',
    data: item,
  });
});

const remove = asyncHandler(async (req, res) => {
  await experienceService.deleteExperience(req.params.id);
  return sendResponse(res, {
    message: 'Experience entry deleted successfully.',
  });
});

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
