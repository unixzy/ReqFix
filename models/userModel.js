const pool = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
}

async function createRequester({ fullName, email, passwordHash, userType }) {
  await pool.query(
    "INSERT INTO users (full_name, email, password_hash, role, user_type) VALUES (?, ?, ?, 'requester', ?)",
    [fullName, email, passwordHash, userType]
  );
}

module.exports = { findByEmail, createRequester };