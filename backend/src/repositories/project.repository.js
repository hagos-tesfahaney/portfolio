const { query } = require('../../db/database');

function parseJsonArray(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mapProject(row) {
  if (!row) return null;
  return {
    ...row,
    tech_stack: parseJsonArray(row.tech_stack),
    highlights: parseJsonArray(row.highlights),
    is_featured: Boolean(row.is_featured),
  };
}

async function findAll({ category, featured, status, search } = {}) {
  const conditions = [];
  const params = [];

  if (category && category !== 'All') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (featured !== undefined) {
    conditions.push('is_featured = ?');
    params.push(featured ? 1 : 0);
  }
  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(title LIKE ? OR short_description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await query(
    `SELECT * FROM projects ${where} ORDER BY is_featured DESC, sort_order ASC, created_at DESC`,
    params
  );
  return rows.map(mapProject);
}

async function findById(id) {
  const rows = await query('SELECT * FROM projects WHERE id = ? LIMIT 1', [id]);
  return mapProject(rows[0]);
}

async function findBySlug(slug) {
  const rows = await query('SELECT * FROM projects WHERE slug = ? LIMIT 1', [slug]);
  return mapProject(rows[0]);
}

async function create(data) {
  const result = await query(
    `INSERT INTO projects (
      title, slug, short_description, full_description, category, tech_stack,
      image_url, live_url, github_url, highlights, is_featured, status, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.slug,
      data.short_description,
      data.full_description,
      data.category,
      JSON.stringify(data.tech_stack || []),
      data.image_url || null,
      data.live_url || null,
      data.github_url || null,
      JSON.stringify(data.highlights || []),
      data.is_featured ? 1 : 0,
      data.status || 'completed',
      data.sort_order ?? 0,
    ]
  );
  return findById(result.insertId);
}

async function update(id, data) {
  const fields = [];
  const params = [];

  const scalarFields = [
    'title',
    'slug',
    'short_description',
    'full_description',
    'category',
    'image_url',
    'live_url',
    'github_url',
    'status',
    'sort_order',
  ];

  for (const field of scalarFields) {
    if (data[field] !== undefined) {
      fields.push(`${field} = ?`);
      params.push(data[field] === '' ? null : data[field]);
    }
  }

  if (data.tech_stack !== undefined) {
    fields.push('tech_stack = ?');
    params.push(JSON.stringify(data.tech_stack));
  }
  if (data.highlights !== undefined) {
    fields.push('highlights = ?');
    params.push(JSON.stringify(data.highlights));
  }
  if (data.is_featured !== undefined) {
    fields.push('is_featured = ?');
    params.push(data.is_featured ? 1 : 0);
  }

  if (fields.length === 0) return findById(id);

  params.push(id);
  await query(`UPDATE projects SET ${fields.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function remove(id) {
  const result = await query('DELETE FROM projects WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function countAll() {
  const rows = await query('SELECT COUNT(*) AS count FROM projects');
  return rows[0]?.count || 0;
}

module.exports = {
  findAll,
  findById,
  findBySlug,
  create,
  update,
  remove,
  countAll,
};
