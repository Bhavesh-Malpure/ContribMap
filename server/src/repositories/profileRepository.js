import { findUserById, updateUserExperience } from './userRepository.js';
import { getUserSkills, replaceUserSkills, findSkillsByNames } from './skillRepository.js';

export async function getProfile(userId) {
  const user = await findUserById(userId);
  if (!user) return null;
  const skills = await getUserSkills(userId);
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    experienceLevel: user.experience_level,
    createdAt: user.created_at,
    skills: skills.map((skill) => skill.name),
    skillRecords: skills,
  };
}

export async function saveProfile(userId, { name, experienceLevel, skills }) {
  const skillRows = await findSkillsByNames(skills);
  const foundNames = new Set(skillRows.map((row) => row.name.toLowerCase()));
  const missing = skills.filter((skill) => !foundNames.has(skill.toLowerCase()));
  if (missing.length) {
    const error = new Error(`Unknown skills: ${missing.join(', ')}. Seed the skills table first.`);
    error.status = 400;
    throw error;
  }
  await updateUserExperience(userId, experienceLevel, name);
  await replaceUserSkills(userId, skillRows.map((row) => row.id));
  return getProfile(userId);
}
