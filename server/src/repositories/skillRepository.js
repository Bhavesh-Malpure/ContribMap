import { getPool } from '../config/database.js';

export const FALLBACK_SKILLS = [
  { id: null, name: 'JavaScript', category: 'language' },
  { id: null, name: 'React', category: 'framework' },
  { id: null, name: 'Python', category: 'language' },
  { id: null, name: 'HTML', category: 'language' },
  { id: null, name: 'CSS', category: 'language' },
  { id: null, name: 'SQL', category: 'language' },
  { id: null, name: 'TypeScript', category: 'language' },
  { id: null, name: 'Node.js', category: 'runtime' },
  { id: null, name: 'Java', category: 'language' },
  { id: null, name: 'Go', category: 'language' },
];

export async function listSkills() {
  const [rows] = await getPool().execute(
    'SELECT id, name, category FROM skills ORDER BY name ASC'
  );
  return rows;
}

export async function findSkillsByNames(names) {
  if (!names.length) return [];
  const placeholders = names.map(() => '?').join(', ');
  const [rows] = await getPool().execute(
    `SELECT id, name, category FROM skills WHERE name IN (${placeholders})`,
    names
  );
  return rows;
}

export async function replaceUserSkills(userId, skillIds) {
  const pool = getPool();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute('DELETE FROM user_skills WHERE user_id = ?', [userId]);
    for (const skillId of skillIds) {
      await connection.execute(
        'INSERT INTO user_skills (user_id, skill_id) VALUES (?, ?)',
        [userId, skillId]
      );
    }
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getUserSkills(userId) {
  const [rows] = await getPool().execute(
    `SELECT s.id, s.name, s.category
     FROM user_skills us
     JOIN skills s ON s.id = us.skill_id
     WHERE us.user_id = ?
     ORDER BY s.name ASC`,
    [userId]
  );
  return rows;
}

export async function replaceIssueSkills(issueId, skillIds) {
  const pool = getPool();
  await pool.execute('DELETE FROM issue_skills WHERE issue_id = ?', [issueId]);
  for (const skillId of skillIds) {
    await pool.execute(
      'INSERT INTO issue_skills (issue_id, skill_id) VALUES (?, ?)',
      [issueId, skillId]
    );
  }
}
