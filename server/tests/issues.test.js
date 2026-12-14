import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildIssueSearchQuery } from '../src/integrations/github/githubClient.js';
import { mapSearchItem } from '../src/integrations/github/issueMapper.js';
import { validateIssueQuery } from '../src/validators/issueValidator.js';

describe('issue search helpers', () => {
  it('builds an open-issue GitHub query', () => {
    const q = buildIssueSearchQuery({ skills: ['JavaScript'], beginnerOnly: true });
    assert.match(q, /is:issue/);
    assert.match(q, /is:open/);
    assert.match(q, /good first issue/);
  });

  it('maps GitHub search items into app issues', () => {
    const mapped = mapSearchItem({
      id: 1,
      number: 12,
      title: 'Fix CSS on login page',
      body: 'Update styles for beginners',
      html_url: 'https://github.com/org/repo/issues/12',
      state: 'open',
      updated_at: '2026-10-01T00:00:00Z',
      labels: [{ name: 'good first issue' }],
      repository_url: 'https://api.github.com/repos/org/repo',
      comments: 2,
    });
    assert.equal(mapped.repository.fullName, 'org/repo');
    assert.equal(mapped.beginnerFriendly, true);
    assert.equal(mapped.difficultyEstimate, 'beginner');
    assert.ok(mapped.inferredSkills.includes('CSS'));
  });

  it('defaults sort to best match', () => {
    const result = validateIssueQuery({ skills: 'JavaScript,React' });
    assert.equal(result.value.sort, 'best');
    assert.deepEqual(result.value.skills, ['JavaScript', 'React']);
  });
});
