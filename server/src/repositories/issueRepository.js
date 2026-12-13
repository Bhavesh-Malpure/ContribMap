import { getPool, isDatabaseAvailable } from '../config/database.js';
import { findSkillsByNames, replaceIssueSkills } from './skillRepository.js';
import { env } from '../config/env.js';

export async function upsertRepository(repo) {
  const pool = getPool();

  // Build lookup condition depending on whether we have a numeric repo ID
  const hasRepoId = repo.githubRepoId != null && Number(repo.githubRepoId) > 0;

  const [existing] = hasRepoId
    ? await pool.execute(
        'SELECT id FROM repositories WHERE github_repo_id = ? LIMIT 1',
        [Number(repo.githubRepoId)]
      )
    : await pool.execute(
        'SELECT id FROM repositories WHERE full_name = ? LIMIT 1',
        [repo.fullName]
      );

  if (existing[0]) {
    await pool.execute(
      `UPDATE repositories
       SET full_name = ?, description = ?, html_url = ?, primary_language = ?, stars = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        repo.fullName,
        repo.description || null,
        repo.htmlUrl,
        repo.primaryLanguage || null,
        repo.stars || 0,
        existing[0].id,
      ]
    );
    return existing[0].id;
  }

  const [result] = await pool.execute(
    `INSERT INTO repositories (github_repo_id, full_name, description, html_url, primary_language, stars, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())`,
    [
      hasRepoId ? Number(repo.githubRepoId) : null,
      repo.fullName,
      repo.description || null,
      repo.htmlUrl,
      repo.primaryLanguage || null,
      repo.stars || 0,
    ]
  );
  return result.insertId;
}

export async function upsertIssue(issue, repositoryId) {
  const pool = getPool();
  const labels = JSON.stringify(issue.labels || []);
  const [existing] = await pool.execute(
    'SELECT id FROM issues WHERE github_issue_id = ? LIMIT 1',
    [issue.githubIssueId]
  );
  let issueId;
  if (existing[0]) {
    issueId = existing[0].id;
    await pool.execute(
      `UPDATE issues
       SET repository_id = ?, title = ?, body_excerpt = ?, html_url = ?, state = ?, labels = ?,
           difficulty_estimate = ?, github_updated_at = ?, fetched_at = NOW()
       WHERE id = ?`,
      [
        repositoryId,
        issue.title,
        issue.bodyExcerpt || null,
        issue.htmlUrl,
        issue.state,
        labels,
        issue.difficultyEstimate,
        issue.githubUpdatedAt ? new Date(issue.githubUpdatedAt) : null,
        issueId,
      ]
    );
  } else {
    const [result] = await pool.execute(
      `INSERT INTO issues
        (github_issue_id, repository_id, title, body_excerpt, html_url, state, labels, difficulty_estimate, github_updated_at, fetched_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        issue.githubIssueId,
        repositoryId,
        issue.title,
        issue.bodyExcerpt || null,
        issue.htmlUrl,
        issue.state,
        labels,
        issue.difficultyEstimate,
        issue.githubUpdatedAt ? new Date(issue.githubUpdatedAt) : null,
      ]
    );
    issueId = result.insertId;
  }

  if (issue.inferredSkills?.length) {
    const skillRows = await findSkillsByNames(issue.inferredSkills);
    await replaceIssueSkills(issueId, skillRows.map((row) => row.id));
  }
  return issueId;
}

export async function cacheIssues(issues) {
  if (!isDatabaseAvailable()) return issues;
  const cached = [];
  for (const issue of issues) {
    try {
      const repositoryId = await upsertRepository(issue.repository);
      const id = await upsertIssue(issue, repositoryId);
      cached.push({ ...issue, id });
    } catch (error) {
      console.warn('Could not cache issue', issue.htmlUrl, error.message);
      // Push with id undefined — caller must handle this
      cached.push(issue);
    }
  }
  return cached;
}

export async function findIssueById(id) {
  const [rows] = await getPool().execute(
    `SELECT i.*, r.full_name, r.html_url AS repo_html_url, r.primary_language
     FROM issues i
     JOIN repositories r ON r.id = i.repository_id
     WHERE i.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

export function cacheIsFresh(fetchedAt) {
  if (!fetchedAt) return false;
  const ageMs = Date.now() - new Date(fetchedAt).getTime();
  return ageMs < env.cacheTtlMinutes * 60 * 1000;
}