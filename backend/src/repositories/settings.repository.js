const { pool, query } = require('../../db/database');

async function getAll() {
  const rows = await query(
    'SELECT setting_key, setting_value, setting_group, updated_at FROM site_settings ORDER BY setting_group ASC, setting_key ASC'
  );
  const map = {};
  for (const row of rows) {
    map[row.setting_key] = row.setting_value;
  }
  return { map, items: rows };
}

async function upsertMany(entries) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    for (const [key, rawValue] of Object.entries(entries)) {
      const value = rawValue === null || rawValue === undefined ? '' : String(rawValue);
      await connection.execute(
        `INSERT INTO site_settings (setting_key, setting_value)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value]
      );
    }
    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }

  return getAll();
}

module.exports = {
  getAll,
  upsertMany,
};
