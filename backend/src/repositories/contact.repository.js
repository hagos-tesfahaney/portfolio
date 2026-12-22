const { query } = require('../../db/database');

async function findAll({ status } = {}) {
  const hasFilter = status && status !== 'all';
  const rows = await query(
    hasFilter
      ? 'SELECT * FROM contact_messages WHERE status = ? ORDER BY created_at DESC'
      : 'SELECT * FROM contact_messages ORDER BY created_at DESC',
    hasFilter ? [status] : []
  );
  return rows;
}

async function findById(id) {
  const rows = await query('SELECT * FROM contact_messages WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function create({ name, email, subject, message, ipAddress = null }) {
  const result = await query(
    `INSERT INTO contact_messages (name, email, subject, message, ip_address)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, subject, message, ipAddress]
  );
  return findById(result.insertId);
}

async function updateStatus(id, status) {
  await query('UPDATE contact_messages SET status = ? WHERE id = ?', [status, id]);
  return findById(id);
}

async function remove(id) {
  const result = await query('DELETE FROM contact_messages WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function countUnread() {
  const rows = await query(
    "SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'unread'"
  );
  return rows[0]?.count || 0;
}

module.exports = {
  findAll,
  findById,
  create,
  updateStatus,
  remove,
  countUnread,
};
