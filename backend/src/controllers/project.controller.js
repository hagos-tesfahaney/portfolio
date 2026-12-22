const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendResponse } = require('../utils/response');
const projectService = require('../services/project.service');
const uploadService = require('../services/upload.service');

const getAll = asyncHandler(async (req, res) => {
  const projects = await projectService.listProjects(req.query);
  return sendResponse(res, {
    message: 'Projects retrieved successfully.',
    data: projects,
  });
});

const getById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id);
  return sendResponse(res, {
    message: 'Project retrieved successfully.',
    data: project,
  });
});

const getBySlug = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectBySlug(req.params.slug);
  return sendResponse(res, {
    message: 'Project retrieved successfully.',
    data: project,
  });
});

const create = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Project created successfully.',
    data: project,
  });
});

const update = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body);
  return sendResponse(res, {
    message: 'Project updated successfully.',
    data: project,
  });
});

const remove = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.id);
  return sendResponse(res, {
    message: 'Project deleted successfully.',
  });
});

const uploadCover = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach an image file under field name "image".');
  }
  const imageUrl = uploadService.buildPublicUrl(req.file.filename);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Project image uploaded successfully.',
    data: { image_url: imageUrl, filename: req.file.filename },
  });
});

module.exports = {
  getAll,
  getById,
  getBySlug,
  create,
  update,
  remove,
  uploadCover,
};
