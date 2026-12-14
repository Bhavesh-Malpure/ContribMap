import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateProfile } from '../src/validators/profileValidator.js';

describe('profile validator', () => {
  it('requires a known experience level and at least one skill', () => {
    const result = validateProfile({ experienceLevel: 'expert', skills: [] });
    assert.equal(result.valid, false);
    assert.ok(result.errors.experienceLevel);
    assert.ok(result.errors.skills);
  });

  it('accepts a valid profile', () => {
    const result = validateProfile({
      name: 'Nikita',
      experienceLevel: 'beginner',
      skills: ['JavaScript', 'React'],
    });
    assert.equal(result.valid, true);
  });
});
