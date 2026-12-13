import { buildIssueSearchQuery, searchGitHubIssues } from '../integrations/github/githubClient.js';
import { rankIssues } from './matchingService.js';
import { cacheIssues } from '../repositories/issueRepository.js';
import { readProfile } from './profileService.js';
import { paginated } from '../utils/pagination.js';

export async function discoverIssues(userId, filters) {
  const profile = await safeProfile(userId);
  const skills = filters.skills.length ? filters.skills : profile.skills;
  const query = buildIssueSearchQuery({
    skills,
    beginnerOnly: filters.beginnerOnly,
    language: filters.language,
  });

  const result = await searchGitHubIssues({
    q: query,
    page: filters.page,
    perPage: filters.perPage,
  });

  const cached = await cacheIssues(result.items);
  const ranked = rankIssues(cached, profile, filters.sort);
  return {
    ...paginated(ranked, result.total, filters.page, filters.perPage),
    query,
    incomplete: result.incomplete,
  };
}

export async function getIssueDetails(userId, issue) {
  const profile = await safeProfile(userId);
  const [ranked] = rankIssues([issue], profile, 'best');
  return ranked;
}

async function safeProfile(userId) {
  try {
    return await readProfile(userId);
  } catch {
    return { skills: [], experienceLevel: 'beginner' };
  }
}
