const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const educationService = require('../services/education.service');

const getAll = asyncHandler(async (_req, res) => {
  const items = await educationService.listEducations();
  return sendResponse(res, {
    message: 'Education entries retrieved successfully.',
    data: items,
  });
});

const getById = asyncHandler(async (req, res) => {
  const item = await educationService.getEducationById(req.params.id);
  return sendResponse(res, {
    message: 'Education entry retrieved successfully.',
    data: item,
  });
});

const create = asyncHandler(async (req, res) => {
  const item = await educationService.createEducation(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Education entry created successfully.',
    data: item,
  });
});

const update = asyncHandler(async (req, res) => {
  const item = await educationService.updateEducation(req.params.id, req.body);
  return sendResponse(res, {
    message: 'Education entry updated successfully.',
    data: item,
  });
});

const remove = asyncHandler(async (req, res) => {
  await educationService.deleteEducation(req.params.id);
  return sendResponse(res, {
    message: 'Education entry deleted successfully.',
  });
});

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
