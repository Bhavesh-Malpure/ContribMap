import { getPool } from '../config/database.js';

export async function findUserByEmail(email) {
  const [rows] = await getPool().execute(
    'SELECT id, name, email, password_hash, experience_level, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const [rows] = await getPool().execute(
    'SELECT id, name, email, experience_level, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

export async function createUser({ name, email, passwordHash }) {
  const [result] = await getPool().execute(
    'INSERT INTO users (name, email, password_hash, experience_level) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, 'beginner']
  );
  return findUserById(result.insertId);
}

export async function updateUserExperience(userId, experienceLevel, name) {
  if (name) {
    await getPool().execute(
      'UPDATE users SET experience_level = ?, name = ? WHERE id = ?',
      [experienceLevel, name, userId]
    );
  } else {
    await getPool().execute(
      'UPDATE users SET experience_level = ? WHERE id = ?',
      [experienceLevel, userId]
    );
  }
  return findUserById(userId);
}
