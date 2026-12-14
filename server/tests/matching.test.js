import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  beginnerLabelScore,
  difficultyFitScore,
  freshnessScore,
  rankIssues,
  skillOverlapScore,
} from '../src/services/matchingService.js';

describe('matchingService', () => {
  it('awards skill overlap proportionally', () => {
    const result = skillOverlapScore(['JavaScript', 'React'], ['JavaScript', 'Python']);
    assert.equal(result.points, 25);
    assert.deepEqual(result.matched, ['JavaScript']);
  });

  it('does not assume a perfect skill match when issue skills are missing', () => {
    const result = skillOverlapScore(['JavaScript'], []);
    assert.equal(result.points, 0);
    assert.equal(result.uncertain, true);
  });

  it('rewards matching difficulty and beginner labels', () => {
    assert.equal(difficultyFitScore('beginner', 'beginner').points, 20);
    assert.equal(beginnerLabelScore(true).points, 20);
  });

  it('gives more freshness points to recent issues', () => {
    const now = new Date('2026-10-17T00:00:00Z');
    assert.equal(freshnessScore('2026-10-15T00:00:00Z', now).points, 10);
    assert.equal(freshnessScore('2026-06-01T00:00:00Z', now).points, 2);
  });

  it('sorts by best match score', () => {
    const profile = { skills: ['JavaScript'], experienceLevel: 'beginner' };
    const ranked = rankIssues(
      [
        {
          title: 'Old advanced',
          inferredSkills: ['Rust'],
          difficultyEstimate: 'advanced',
          beginnerFriendly: false,
          githubUpdatedAt: '2024-01-01T00:00:00Z',
        },
        {
          title: 'Good first JS',
          inferredSkills: ['JavaScript'],
          difficultyEstimate: 'beginner',
          beginnerFriendly: true,
          githubUpdatedAt: '2026-10-16T00:00:00Z',
        },
      ],
      profile,
      'best'
    );
    assert.equal(ranked[0].title, 'Good first JS');
    assert.ok(ranked[0].score > ranked[1].score);
    assert.ok(ranked[0].matchExplanation.length > 0);
  });
});
