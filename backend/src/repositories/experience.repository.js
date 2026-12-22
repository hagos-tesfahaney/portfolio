const { query } = require('../../db/database');

function parseHighlights(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapRow(row) {
  if (!row) return null;
  return {
    ...row,
    is_current: Boolean(row.is_current),
    highlights: parseHighlights(row.highlights),
  };
}

async function findAll() {
  const rows = await query(
    'SELECT * FROM experiences ORDER BY is_current DESC, sort_order ASC, start_date DESC'
  );
  return rows.map(mapRow);
}

async function findById(id) {
  const rows = await query('SELECT * FROM experiences WHERE id = ? LIMIT 1', [id]);
  return mapRow(rows[0]);
}

async function create(data) {
  const result = await query(
    `INSERT INTO experiences (
      role, company, location, employment_type, start_date, end_date,
      is_current, description, highlights, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.role,
      data.company,
      data.location || 'Remote',
      data.employment_type || 'Full-time',
      data.start_date,
      data.is_current ? null : data.end_date || null,
      data.is_current ? 1 : 0,
      data.description,
      JSON.stringify(data.highlights || []),
      data.sort_order ?? 0,
    ]
  );
  return findById(result.insertId);
}

async function update(id, data) {
  const fields = [];
  const params = [];

  for (const field of ['role', 'company', 'location', 'employment_type', 'start_date', 'description', 'sort_order']) {
    if (data[field] !== undefined) {
      fields.push(`${field} = ?`);
      params.push(data[field]);
    }
  }
  if (data.is_current === true) {
    fields.push('end_date = NULL');
  } else if (data.end_date !== undefined) {
    fields.push('end_date = ?');
    params.push(data.end_date || null);
  }
  if (data.is_current !== undefined) {
    fields.push('is_current = ?');
    params.push(data.is_current ? 1 : 0);
  }
  if (data.highlights !== undefined) {
    fields.push('highlights = ?');
    params.push(JSON.stringify(data.highlights));
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  await query(`UPDATE experiences SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  const result = await query('DELETE FROM experiences WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function countAll() {
  const rows = await query('SELECT COUNT(*) AS count FROM experiences');
  return rows[0]?.count || 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  countAll,
};
