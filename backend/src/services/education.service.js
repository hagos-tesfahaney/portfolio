const ApiError = require('../utils/ApiError');
const educationRepository = require('../repositories/education.repository');

async function listEducations() {
  return educationRepository.findAll();
}

async function getEducationById(id) {
  const item = await educationRepository.findById(id);
  if (!item) throw new ApiError(404, 'Education record not found.');
  return item;
}

async function createEducation(data) {
  return educationRepository.create(data);
}

async function updateEducation(id, data) {
  const existing = await educationRepository.findById(id);
  if (!existing) throw new ApiError(404, 'Education record not found.');
  return educationRepository.update(id, data);
}

async function deleteEducation(id) {
  const deleted = await educationRepository.remove(id);
  if (!deleted) throw new ApiError(404, 'Education record not found.');
  return { deleted: true };
}

module.exports = {
  listEducations,
  getEducationById,
  createEducation,
  updateEducation,
  deleteEducation,
};
