require('dotenv').config();
const bcrypt = require('bcrypt');
const pool = require('../config/db');

async function seed() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length > 0) {
    console.log('Admin already exists, nothing to do.');
    return;
  }

  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
    ['System Admin', email, hash]
  );
  console.log(`Admin created: ${email}`);
}

seed()
  .catch((err) => console.error('Seed failed:', err.code || err))
  .finally(() => pool.end());