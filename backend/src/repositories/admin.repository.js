const { query } = require('../../db/database');

async function findByEmail(email) {
  const rows = await query(
    'SELECT id, name, email, password_hash, role, last_login_at, created_at FROM admins WHERE email = ? LIMIT 1',
    [email.toLowerCase()]
  );
  return rows[0] || null;
}

async function findById(id) {
  const rows = await query(
    'SELECT id, name, email, role, last_login_at, created_at FROM admins WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function findByIdWithPassword(id) {
  const rows = await query(
    'SELECT id, name, email, password_hash, role FROM admins WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function create({ name, email, passwordHash, role = 'editor' }) {
  const result = await query(
    'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email.toLowerCase(), passwordHash, role]
  );
  return findById(result.insertId);
}

async function updateLastLogin(id) {
  await query('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [id]);
}

async function updatePassword(id, passwordHash) {
  await query('UPDATE admins SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

module.exports = {
  findByEmail,
  findById,
  findByIdWithPassword,
  create,
  updateLastLogin,
  updatePassword,
};
