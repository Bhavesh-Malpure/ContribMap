import { cacheIssues, findIssueById } from '../repositories/issueRepository.js';
import {
  createBookmark,
  deleteBookmark,
  listBookmarks,
  updateBookmarkStatus,
} from '../repositories/bookmarkRepository.js';

function parseLabels(labels) {
  if (Array.isArray(labels)) return labels;
  try {
    return JSON.parse(labels || '[]');
  } catch {
    return [];
  }
}

export async function getBookmarks(userId) {
  const rows = await listBookmarks(userId);
  return rows.map((row) => ({
    id: row.id,
    status: row.status,
    createdAt: row.created_at,
    issue: {
      id: row.issue_id,
      githubIssueId: row.github_issue_id,
      title: row.title,
      htmlUrl: row.html_url,
      labels: parseLabels(row.labels),
      difficultyEstimate: row.difficulty_estimate,
      githubUpdatedAt: row.github_updated_at,
      repository: {
        fullName: row.full_name,
        htmlUrl: row.repo_html_url,
        primaryLanguage: row.primary_language,
      },
    },
  }));
}

export async function addBookmark(userId, issuePayload, status) {
  const [cached] = await cacheIssues([
    {
      githubIssueId: issuePayload.githubIssueId,
      title: issuePayload.title,
      bodyExcerpt: issuePayload.bodyExcerpt || '',
      htmlUrl: issuePayload.htmlUrl,
      state: issuePayload.state || 'open',
      labels: issuePayload.labels || [],
      githubUpdatedAt: issuePayload.githubUpdatedAt,
      inferredSkills: issuePayload.inferredSkills || [],
      difficultyEstimate: issuePayload.difficultyEstimate || 'intermediate',
      repository: issuePayload.repository || {
        githubRepoId: issuePayload.githubRepoId || null,
        fullName: issuePayload.repositoryFullName || 'unknown/unknown',
        htmlUrl: issuePayload.repositoryHtmlUrl || issuePayload.htmlUrl,
        primaryLanguage: issuePayload.primaryLanguage || null,
      },
    },
  ]);

  if (!cached.id) {
    const error = new Error('Could not store the issue in MySQL. Create the tables first, then bookmark again.');
    error.status = 503;
    throw error;
  }

  const bookmark = await createBookmark(userId, cached.id, status);
  return { ...bookmark, issueId: cached.id };
}

export async function changeBookmarkStatus(userId, bookmarkId, status) {
  await updateBookmarkStatus(userId, bookmarkId, status);
  return { id: Number(bookmarkId), status };
}

export async function removeBookmark(userId, bookmarkId) {
  await deleteBookmark(userId, bookmarkId);
}

export async function getCachedIssue(id) {
  return findIssueById(id);
}
