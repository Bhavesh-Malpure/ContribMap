const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced'];

export function validateProfile(body) {
  const errors = {};
  const name = body.name != null ? String(body.name).trim() : undefined;
  const experienceLevel = String(body.experienceLevel || body.experience_level || '').trim().toLowerCase();
  const skills = Array.isArray(body.skills) ? body.skills.map((skill) => String(skill).trim()).filter(Boolean) : [];

  if (name !== undefined && name.length < 2) errors.name = 'Name must be at least 2 characters.';
  if (!EXPERIENCE_LEVELS.includes(experienceLevel)) {
    errors.experienceLevel = 'Experience level must be beginner, intermediate, or advanced.';
  }
  if (!skills.length) errors.skills = 'Select at least one skill.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    value: { name, experienceLevel, skills },
  };
}

export { EXPERIENCE_LEVELS };
