const { query } = require('../../db/database');

function yearFromDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-\d{2}-\d{2}$/.exec(dateStr.trim());
  return match ? Number(match[1]) : null;
}

async function findAll() {
  return query(
    "SELECT * FROM educations ORDER BY sort_order ASC, COALESCE(start_date, CONCAT(start_year, '-01-01')) DESC"
  );
}

async function findById(id) {
  const rows = await query('SELECT * FROM educations WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function create(data) {
  const startDate = data.start_date || null;
  const endDate = data.end_date || null;
  const startYear = data.start_year ?? yearFromDate(startDate);
  const endYear = data.end_year !== undefined ? data.end_year : yearFromDate(endDate);

  const result = await query(
    `INSERT INTO educations (
      degree, institution, location, field_of_study, start_date, end_date, start_year, end_year,
      grade, description, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.degree,
      data.institution,
      data.location || '',
      data.field_of_study || '',
      startDate,
      endDate,
      startYear,
      endYear ?? null,
      data.grade || null,
      data.description || null,
      data.sort_order ?? 0,
    ]
  );
  return findById(result.insertId);
}

async function update(id, data) {
  const payload = { ...data };
  if (payload.start_date !== undefined && payload.start_year === undefined) {
    const derived = yearFromDate(payload.start_date);
    if (derived !== null) payload.start_year = derived;
  }
  if (payload.end_date !== undefined && payload.end_year === undefined) {
    payload.end_year = payload.end_date ? yearFromDate(payload.end_date) : null;
  }

  const fields = [];
  const params = [];

  for (const field of [
    'degree',
    'institution',
    'location',
    'field_of_study',
    'start_date',
    'end_date',
    'start_year',
    'end_year',
    'grade',
    'description',
    'sort_order',
  ]) {
    if (payload[field] !== undefined) {
      fields.push(`${field} = ?`);
      params.push(payload[field] === '' ? null : payload[field]);
    }
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  await query(`UPDATE educations SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  const result = await query('DELETE FROM educations WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
