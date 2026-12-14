import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateBookmark, validateBookmarkStatus } from '../src/validators/issueValidator.js';

describe('bookmark validators', () => {
  it('requires issue title and GitHub URL', () => {
    const result = validateBookmark({ issue: { title: 'X' } });
    assert.equal(result.valid, false);
  });

  it('defaults status to interested', () => {
    const result = validateBookmark({
      issue: { title: 'Fix bug', htmlUrl: 'https://github.com/a/b/issues/1' },
    });
    assert.equal(result.valid, true);
    assert.equal(result.value.status, 'interested');
  });

  it('only allows the three personal statuses', () => {
    assert.equal(validateBookmarkStatus({ status: 'applied' }).valid, false);
    assert.equal(validateBookmarkStatus({ status: 'in_progress' }).valid, true);
  });
});
