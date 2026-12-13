import { getProfile, saveProfile } from '../repositories/profileRepository.js';
import { listSkills, FALLBACK_SKILLS } from '../repositories/skillRepository.js';
import { isDatabaseAvailable } from '../config/database.js';

export async function readProfile(userId) {
  const profile = await getProfile(userId);
  if (!profile) {
    const error = new Error('Profile not found.');
    error.status = 404;
    throw error;
  }
  return profile;
}

export async function updateProfile(userId, payload) {
  return saveProfile(userId, payload);
}

export async function readSkills() {
  if (!isDatabaseAvailable()) {
    return FALLBACK_SKILLS;
  }
  try {
    const skills = await listSkills();
    return skills.length ? skills : FALLBACK_SKILLS;
  } catch {
    return FALLBACK_SKILLS;
  }
}
