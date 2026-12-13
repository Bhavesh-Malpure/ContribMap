import { loginUser, registerUser } from '../services/authService.js';

export async function register(req, res, next) {
  try {
    const result = await registerUser(req.validated);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await loginUser(req.validated);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
