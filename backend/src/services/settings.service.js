const settingsRepository = require('../repositories/settings.repository');
const projectRepository = require('../repositories/project.repository');
const skillRepository = require('../repositories/skill.repository');
const experienceRepository = require('../repositories/experience.repository');
const contactRepository = require('../repositories/contact.repository');

async function getSettings() {
  return settingsRepository.getAll();
}

async function updateSettings(entries) {
  return settingsRepository.upsertMany(entries);
}

async function getDashboardStats() {
  const [projects, skills, experiences, unreadMessages] = await Promise.all([
    projectRepository.countAll(),
    skillRepository.countAll(),
    experienceRepository.countAll(),
    contactRepository.countUnread(),
  ]);

  return { projects, skills, experiences, unreadMessages };
}

module.exports = {
  getSettings,
  updateSettings,
  getDashboardStats,
};
