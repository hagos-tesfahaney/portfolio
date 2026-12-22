const ApiError = require('../utils/ApiError');
const skillRepository = require('../repositories/skill.repository');

async function listSkills(filters = {}) {
  const normalized = {
    category: filters.category,
    featuredHero:
      filters.featuredHero === 'true'
        ? true
        : filters.featuredHero === 'false'
          ? false
          : undefined,
  };
  return skillRepository.findAll(normalized);
}

async function getSkillById(id) {
  const skill = await skillRepository.findById(id);
  if (!skill) {
    throw new ApiError(404, 'Skill not found.');
  }
  return skill;
}

async function createSkill(data) {
  return skillRepository.create(data);
}

async function updateSkill(id, data) {
  const existing = await skillRepository.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Skill not found.');
  }
  return skillRepository.update(id, data);
}

async function deleteSkill(id) {
  const deleted = await skillRepository.remove(id);
  if (!deleted) {
    throw new ApiError(404, 'Skill not found.');
  }
  return { deleted: true };
}

module.exports = {
  listSkills,
  getSkillById,
  createSkill,
  updateSkill,
  deleteSkill,
};
