
const bcrypt = require('bcryptjs');
const { pool, closePool } = require('../database');
const env = require('../../config/env');

async function createAdmin() {
  try {
    const passwordHash = await bcrypt.hash(env.adminSeed.password, 12);

    await pool.execute(
      `INSERT INTO admins (name, email, password_hash, role)
       VALUES (?, ?, ?, 'admin')
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         password_hash = VALUES(password_hash),
         role = 'admin'`,
      [
        env.adminSeed.name,
        env.adminSeed.email.toLowerCase(),
        passwordHash
      ]
    );

    console.log('Admin account created or updated successfully.');
    console.log(`Admin email: ${env.adminSeed.email}`);
  } catch (error) {
    console.error('Admin creation failed:', error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}

createAdmin();
