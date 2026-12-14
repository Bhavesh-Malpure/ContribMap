import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateLogin, validateRegister } from '../src/validators/authValidator.js';

describe('auth validators', () => {
  it('rejects short passwords and invalid emails', () => {
    const result = validateRegister({ name: 'A', email: 'bad', password: '123' });
    assert.equal(result.valid, false);
    assert.ok(result.errors.email);
    assert.ok(result.errors.password);
  });

  it('accepts a valid registration payload', () => {
    const result = validateRegister({
      name: 'Nikita',
      email: 'nikita@example.com',
      password: 'password1',
    });
    assert.equal(result.valid, true);
    assert.equal(result.value.email, 'nikita@example.com');
  });

  it('requires login fields', () => {
    const result = validateLogin({ email: '', password: '' });
    assert.equal(result.valid, false);
  });
});
