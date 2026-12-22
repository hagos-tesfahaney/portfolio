const ApiError = require('../utils/ApiError');
const projectRepository = require('../repositories/project.repository');
const uploadService = require('./upload.service');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function ensureUniqueSlug(baseSlug, excludeId = null) {
  const root = baseSlug || `project-${Date.now()}`;
  let candidate = root;
  let attempt = 1;

  while (attempt <= 20) {
    const existing = await projectRepository.findBySlug(candidate);
    if (!existing || existing.id === excludeId) return candidate;
    attempt += 1;
    candidate = `${root}-${attempt}`;
  }

  return `${root}-${Date.now()}`;
}

async function listProjects(filters = {}) {
  const normalized = {
    ...filters,
    featured:
      filters.featured === 'true'
        ? true
        : filters.featured === 'false'
          ? false
          : undefined,
  };
  return projectRepository.findAll(normalized);
}

async function getProjectById(id) {
  const project = await projectRepository.findById(id);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }
  return project;
}

async function getProjectBySlug(slug) {
  const project = await projectRepository.findBySlug(slug);
  if (!project) {
    throw new ApiError(404, 'Project not found.');
  }
  return project;
}

async function createProject(data) {
  const baseSlug = data.slug ? slugify(data.slug) : slugify(data.title);
  const slug = await ensureUniqueSlug(baseSlug);
  return projectRepository.create({ ...data, slug });
}

async function updateProject(id, data) {
  const existing = await projectRepository.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Project not found.');
  }

  const payload = { ...data };
  if (data.slug !== undefined) {
    const targetSlug = slugify(data.slug || existing.slug);
    payload.slug = await ensureUniqueSlug(targetSlug, id);
  }

  const updated = await projectRepository.update(id, payload);

  // Clean up replaced local upload cover image
  if (
    data.image_url !== undefined &&
    existing.image_url &&
    existing.image_url !== updated?.image_url &&
    existing.image_url.startsWith('/uploads/')
  ) {
    await uploadService.deleteUploadedFile(existing.image_url);
  }

  return updated;
}

async function deleteProject(id) {
  const existing = await projectRepository.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Project not found.');
  }

  await projectRepository.remove(id);
  if (existing.image_url && existing.image_url.startsWith('/uploads/')) {
    await uploadService.deleteUploadedFile(existing.image_url);
  }
  return { deleted: true };
}

module.exports = {
  listProjects,
  getProjectById,
  getProjectBySlug,
  createProject,
  updateProject,
  deleteProject,
};
