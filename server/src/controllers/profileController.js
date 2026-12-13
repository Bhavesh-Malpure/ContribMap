import { readProfile, updateProfile } from '../services/profileService.js';

export async function getProfile(req, res, next) {
  try {
    const profile = await readProfile(req.user.id);
    res.json(profile);
  } catch (error) {
    next(error);
  }
}

export async function putProfile(req, res, next) {
  try {
    const profile = await updateProfile(req.user.id, req.validated);
    res.json(profile);
  } catch (error) {
    next(error);
  }
}
