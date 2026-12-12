import { env } from './env.js';

export const githubConfig = {
  apiBase: env.github.apiBase.replace(/\/$/, ''),
  token: env.github.token,
  userAgent: env.github.userAgent,
  searchPerPage: 20,
  maxPages: 1,
};

export function githubHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': githubConfig.userAgent,
  };
  if (githubConfig.token) {
    headers.Authorization = `Bearer ${githubConfig.token}`;
  }
  return headers;
}
