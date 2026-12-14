import { discoverIssues, getIssueDetails } from '../services/issueService.js';
import { getGitHubIssue } from '../integrations/github/githubClient.js';
import { getCachedIssue } from '../services/bookmarkService.js';

export async function getIssues(req, res, next) {
  try {
    const result = await discoverIssues(req.user.id, req.validated);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getIssue(req, res, next) {
  try {
    const { id, owner, repo, number } = req.params;
    if (owner && repo && number) {
      const issue = await getGitHubIssue(owner, repo, number);
      const ranked = await getIssueDetails(req.user.id, issue);
      return res.json(ranked);
    }
    const cached = await getCachedIssue(id);
    if (!cached) {
      return res.status(404).json({ message: 'Issue not found in cache. Search again from Discover.' });
    }
    const issue = {
      id: cached.id,
      githubIssueId: cached.github_issue_id,
      title: cached.title,
      bodyExcerpt: cached.body_excerpt,
      htmlUrl: cached.html_url,
      labels: typeof cached.labels === 'string' ? JSON.parse(cached.labels) : cached.labels,
      githubUpdatedAt: cached.github_updated_at,
      difficultyEstimate: cached.difficulty_estimate,
      inferredSkills: [],
      beginnerFriendly: String(cached.labels || '').toLowerCase().includes('good first'),
      repository: {
        fullName: cached.full_name,
        htmlUrl: cached.repo_html_url,
        primaryLanguage: cached.primary_language,
      },
    };
    const ranked = await getIssueDetails(req.user.id, issue);
    return res.json(ranked);
  } catch (error) {
    next(error);
  }
}
