import { readSkills } from '../services/profileService.js';

export async function getSkills(req, res, next) {
  try {
    const skills = await readSkills();
    res.json({ items: skills });
  } catch (error) {
    next(error);
  }
}
