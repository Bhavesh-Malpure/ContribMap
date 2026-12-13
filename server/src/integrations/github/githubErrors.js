export class GitHubApiError extends Error {
  constructor(message, status = 502, details = null) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.details = details;
  }
}

export function mapGitHubError(response, body) {
  if (response.status === 403 || response.status === 429) {
    return new GitHubApiError(
      'GitHub rate limit reached. Wait and try again, or add GITHUB_TOKEN.',
      429,
      body
    );
  }
  if (response.status === 422) {
    return new GitHubApiError('GitHub rejected the search query.', 400, body);
  }
  return new GitHubApiError(
    body?.message || 'GitHub API request failed.',
    response.status >= 400 && response.status < 500 ? response.status : 502,
    body
  );
}
