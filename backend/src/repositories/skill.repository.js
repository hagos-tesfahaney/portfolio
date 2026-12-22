const { query } = require('../../db/database');

function mapSkill(row) {
  if (!row) return null;
  return {
    ...row,
    is_featured_hero: Boolean(row.is_featured_hero),
  };
}

async function findAll({ category, featuredHero } = {}) {
  const conditions = [];
  const params = [];

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (featuredHero !== undefined) {
    conditions.push('is_featured_hero = ?');
    params.push(featuredHero ? 1 : 0);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await query(
    `SELECT * FROM skills ${where} ORDER BY sort_order ASC, name ASC`,
    params
  );
  return rows.map(mapSkill);
}

async function findById(id) {
  const rows = await query('SELECT * FROM skills WHERE id = ? LIMIT 1', [id]);
  return mapSkill(rows[0]);
}

async function create(data) {
  const result = await query(
    `INSERT INTO skills (name, category, description, proficiency, icon, is_featured_hero, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.category,
      data.description || '',
      data.proficiency ?? 80,
      data.icon || 'Code2',
      data.is_featured_hero ? 1 : 0,
      data.sort_order ?? 0,
    ]
  );
  return findById(result.insertId);
}

async function update(id, data) {
  const fields = [];
  const params = [];

  for (const field of ['name', 'category', 'description', 'proficiency', 'icon', 'sort_order']) {
    if (data[field] !== undefined) {
      fields.push(`${field} = ?`);
      params.push(data[field]);
    }
  }
  if (data.is_featured_hero !== undefined) {
    fields.push('is_featured_hero = ?');
    params.push(data.is_featured_hero ? 1 : 0);
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  await query(`UPDATE skills SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  const result = await query('DELETE FROM skills WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function countAll() {
  const rows = await query('SELECT COUNT(*) AS count FROM skills');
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
