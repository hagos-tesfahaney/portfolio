const ApiError = require('../utils/ApiError');
const experienceRepository = require('../repositories/experience.repository');

async function listExperiences() {
  return experienceRepository.findAll();
}

async function getExperienceById(id) {
  const item = await experienceRepository.findById(id);
  if (!item) throw new ApiError(404, 'Experience record not found.');
  return item;
}

async function createExperience(data) {
  return experienceRepository.create(data);
}

async function updateExperience(id, data) {
  const existing = await experienceRepository.findById(id);
  if (!existing) throw new ApiError(404, 'Experience record not found.');
  return experienceRepository.update(id, data);
}

async function deleteExperience(id) {
  const deleted = await experienceRepository.remove(id);
  if (!deleted) throw new ApiError(404, 'Experience record not found.');
  return { deleted: true };
}

module.exports = {
  listExperiences,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience,
};
