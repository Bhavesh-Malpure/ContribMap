import { createUser, findUserByEmail } from '../repositories/userRepository.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signToken } from '../utils/tokens.js';

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    experienceLevel: user.experience_level,
  };
}

function withToken(user) {
  return {
    token: signToken({ sub: user.id, email: user.email, name: user.name }),
    user: publicUser(user),
  };
}

export async function registerUser({ name, email, password }) {
  const existing = await findUserByEmail(email);
  if (existing) {
    const error = new Error('An account with this email already exists.');
    error.status = 409;
    throw error;
  }
  const passwordHash = await hashPassword(password);
  const user = await createUser({ name, email, passwordHash });
  return withToken(user);
}

export async function loginUser({ email, password }) {
  const user = await findUserByEmail(email);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    const error = new Error('Invalid email or password.');
    error.status = 401;
    throw error;
  }
  return withToken(user);
}
