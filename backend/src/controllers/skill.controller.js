const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/response');
const skillService = require('../services/skill.service');

const getAll = asyncHandler(async (req, res) => {
  const skills = await skillService.listSkills(req.query);
  return sendResponse(res, {
    message: 'Skills retrieved successfully.',
    data: skills,
  });
});

const getById = asyncHandler(async (req, res) => {
  const skill = await skillService.getSkillById(req.params.id);
  return sendResponse(res, {
    message: 'Skill retrieved successfully.',
    data: skill,
  });
});

const create = asyncHandler(async (req, res) => {
  const skill = await skillService.createSkill(req.body);
  return sendResponse(res, {
    statusCode: 201,
    message: 'Skill created successfully.',
    data: skill,
  });
});

const update = asyncHandler(async (req, res) => {
  const skill = await skillService.updateSkill(req.params.id, req.body);
  return sendResponse(res, {
    message: 'Skill updated successfully.',
    data: skill,
  });
});

const remove = asyncHandler(async (req, res) => {
  await skillService.deleteSkill(req.params.id);
  return sendResponse(res, {
    message: 'Skill deleted successfully.',
  });
});

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
};
