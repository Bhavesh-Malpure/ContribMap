import { getPool } from '../config/database.js';

export async function listBookmarks(userId) {
  const [rows] = await getPool().execute(
    `SELECT b.id, b.status, b.created_at, i.id AS issue_id, i.github_issue_id, i.title, i.html_url,
            i.labels, i.difficulty_estimate, i.github_updated_at, r.full_name, r.html_url AS repo_html_url,
            r.primary_language
     FROM bookmarks b
     JOIN issues i ON i.id = b.issue_id
     JOIN repositories r ON r.id = i.repository_id
     WHERE b.user_id = ?
     ORDER BY b.created_at DESC`,
    [userId]
  );
  return rows;
}

export async function findBookmark(userId, issueId) {
  const [rows] = await getPool().execute(
    'SELECT id, status FROM bookmarks WHERE user_id = ? AND issue_id = ? LIMIT 1',
    [userId, issueId]
  );
  return rows[0] || null;
}

export async function createBookmark(userId, issueId, status = 'interested') {
  try {
    const [result] = await getPool().execute(
      'INSERT INTO bookmarks (user_id, issue_id, status) VALUES (?, ?, ?)',
      [userId, issueId, status]
    );
    return { id: result.insertId, status };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      const dup = new Error('This issue is already bookmarked.');
      dup.status = 409;
      throw dup;
    }
    throw error;
  }
}

export async function updateBookmarkStatus(userId, bookmarkId, status) {
  const [result] = await getPool().execute(
    'UPDATE bookmarks SET status = ? WHERE id = ? AND user_id = ?',
    [status, bookmarkId, userId]
  );
  if (!result.affectedRows) {
    const error = new Error('Bookmark not found.');
    error.status = 404;
    throw error;
  }
}

export async function deleteBookmark(userId, bookmarkId) {
  const [result] = await getPool().execute(
    'DELETE FROM bookmarks WHERE id = ? AND user_id = ?',
    [bookmarkId, userId]
  );
  if (!result.affectedRows) {
    const error = new Error('Bookmark not found.');
    error.status = 404;
    throw error;
  }
}
