export function validateIssueQuery(query) {
  const errors = {};
  const skills = query.skills
    ? String(query.skills)
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
    : [];
  const language = String(query.language || '').trim();
  const sort = ['best', 'newest'].includes(query.sort) ? query.sort : 'best';
  const beginnerOnly = query.beginnerOnly === 'true' || query.beginnerOnly === true;
  const page = Number(query.page || 1);
  const perPage = Number(query.perPage || 20);

  if (page < 1) errors.page = 'Page must be 1 or greater.';
  if (perPage < 1 || perPage > 50) errors.perPage = 'perPage must be between 1 and 50.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { skills, language, sort, beginnerOnly, page, perPage },
  };
}

export function validateBookmark(body) {
  const errors = {};
  const issue = body.issue;
  if (!issue || typeof issue !== 'object') {
    errors.issue = 'Issue payload is required.';
    return { valid: false, errors, value: null };
  }
  if (!issue.title || !issue.htmlUrl) {
    errors.issue = 'Issue title and GitHub URL are required.';
  }
  const status = ['interested', 'in_progress', 'completed'].includes(body.status)
    ? body.status
    : 'interested';
  return { valid: Object.keys(errors).length === 0, errors, value: { issue, status } };
}

export function validateBookmarkStatus(body) {
  const status = String(body.status || '').trim().toLowerCase();
  const allowed = ['interested', 'in_progress', 'completed'];
  if (!allowed.includes(status)) {
    return { valid: false, errors: { status: 'Status must be interested, in_progress, or completed.' } };
  }
  return { valid: true, errors: {}, value: { status } };
}
