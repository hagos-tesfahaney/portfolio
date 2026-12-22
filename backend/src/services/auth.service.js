const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const { generateToken } = require('../utils/generateToken');
const adminRepository = require('../repositories/admin.repository');

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

async function login({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  const admin = await adminRepository.findByEmail(normalizedEmail);
  if (!admin) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await bcrypt.compare(password, admin.password_hash);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  await adminRepository.updateLastLogin(admin.id);

  const token = generateToken({
    sub: admin.id,
    email: admin.email,
    role: admin.role,
  });

  return {
    token,
    user: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  };
}

async function registerAdmin({ name, email, password, role = 'editor' }) {
  const normalizedEmail = normalizeEmail(email);
  const existing = await adminRepository.findByEmail(normalizedEmail);
  if (existing) {
    throw new ApiError(409, 'An admin account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  return adminRepository.create({
    name: String(name || '').trim(),
    email: normalizedEmail,
    passwordHash,
    role,
  });
}

async function getCurrentUser(userId) {
  const admin = await adminRepository.findById(userId);
  if (!admin) {
    throw new ApiError(404, 'Account not found.');
  }
  return admin;
}

async function changePassword(userId, { currentPassword, newPassword }) {
  if (currentPassword === newPassword) {
    throw new ApiError(400, 'New password must be different from your current password.');
  }

  const admin = await adminRepository.findByIdWithPassword(userId);
  if (!admin) {
    throw new ApiError(404, 'Account not found.');
  }

  const matches = await bcrypt.compare(currentPassword, admin.password_hash);
  if (!matches) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  await adminRepository.updatePassword(userId, newHash);
  return { updated: true };
}

module.exports = {
  login,
  registerAdmin,
  getCurrentUser,
  changePassword,
};
