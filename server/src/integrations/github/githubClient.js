import { githubConfig, githubHeaders } from '../../config/github.js';
import { GitHubApiError, mapGitHubError } from './githubErrors.js';
import { mapSearchItem } from './issueMapper.js';

export function buildIssueSearchQuery({ skills = [], beginnerOnly = false, language = '' }) {
  const parts = ['is:issue', 'is:open'];
  if (beginnerOnly) {
    parts.push('label:"good first issue"');
  }
  if (language) {
    parts.push(`language:${language}`);
  } else if (skills.length) {
    const skillQuery = skills
      .slice(0, 3)
      .map((skill) => {
        const value = skill.toLowerCase();
        if (['javascript', 'python', 'java', 'go', 'rust', 'php', 'ruby', 'html', 'css', 'typescript'].includes(value)) {
          return `language:${value}`;
        }
        return skill;
      })
      .join(' ');
    parts.push(skillQuery);
  }
  return parts.join(' ');
}

export async function searchGitHubIssues({ q, page = 1, perPage = githubConfig.searchPerPage }) {
  const url = new URL(`${githubConfig.apiBase}/search/issues`);
  url.searchParams.set('q', q);
  url.searchParams.set('sort', 'updated');
  url.searchParams.set('order', 'desc');
  url.searchParams.set('page', String(page));
  url.searchParams.set('per_page', String(perPage));

  const response = await fetch(url, { headers: githubHeaders() });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw mapGitHubError(response, body);
  }

  return {
    total: body.total_count || 0,
    incomplete: Boolean(body.incomplete_results),
    items: (body.items || []).map(mapSearchItem),
  };
}

export async function getGitHubIssue(owner, repo, number) {
  const url = `${githubConfig.apiBase}/repos/${owner}/${repo}/issues/${number}`;
  const response = await fetch(url, { headers: githubHeaders() });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw mapGitHubError(response, body);
  }
  return mapSearchItem({
    ...body,
    repository_url: `${githubConfig.apiBase}/repos/${owner}/${repo}`,
  });
}

export { GitHubApiError };
