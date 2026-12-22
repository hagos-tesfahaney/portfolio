const { query } = require('../../db/database');

async function getProfile() {
  const rows = await query('SELECT * FROM about_profile WHERE id = 1 LIMIT 1');
  return rows[0] || null;
}

async function updateProfile(data) {
  const allowed = [
    'greeting',
    'full_name',
    'hero_badge_text',
    'headline_prefix',
    'headline_highlight',
    'short_bio',
    'about_heading',
    'about_summary',
    'extended_bio',
    'cv_url',
    'cv_filename',
    'profile_image_url',
    'location',
    'years_experience',
    'projects_completed',
    'technologies_used',
  ];

  const fields = [];
  const params = [];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }

  if (fields.length === 0) return getProfile();

  await query(`UPDATE about_profile SET ${fields.join(', ')} WHERE id = 1`, params);
  return getProfile();
}

async function getFocusAreas({ activeOnly = false } = {}) {
  const sql = activeOnly
    ? 'SELECT * FROM focus_areas WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM focus_areas ORDER BY sort_order ASC, id ASC';
  const rows = await query(sql);
  return rows.map((row) => ({ ...row, is_active: Boolean(row.is_active) }));
}

async function getFocusAreaById(id) {
  const rows = await query('SELECT * FROM focus_areas WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return null;
  return { ...rows[0], is_active: Boolean(rows[0].is_active) };
}

async function createFocusArea(data) {
  const result = await query(
    `INSERT INTO focus_areas (title, description, icon, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?)`,
    [
      data.title,
      data.description || '',
      data.icon || 'Laptop',
      data.sort_order ?? 0,
      data.is_active === false ? 0 : 1,
    ]
  );
  return getFocusAreaById(result.insertId);
}

async function updateFocusArea(id, data) {
  const fields = [];
  const params = [];

  for (const key of ['title', 'description', 'icon', 'sort_order']) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }
  if (data.is_active !== undefined) {
    fields.push('is_active = ?');
    params.push(data.is_active ? 1 : 0);
  }

  if (fields.length === 0) return getFocusAreaById(id);

  params.push(id);
  await query(`UPDATE focus_areas SET ${fields.join(', ')} WHERE id = ?`, params);
  return getFocusAreaById(id);
}

async function removeFocusArea(id) {
  const result = await query('DELETE FROM focus_areas WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  getProfile,
  updateProfile,
  getFocusAreas,
  getFocusAreaById,
  createFocusArea,
  updateFocusArea,
  removeFocusArea,
};
