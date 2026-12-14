const WEIGHTS = {
  skillOverlap: 50,
  difficultyFit: 20,
  beginnerLabels: 20,
  freshness: 10,
};

const EXPERIENCE_RANK = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export { WEIGHTS };

export function skillOverlapScore(userSkills = [], issueSkills = []) {
  if (!issueSkills.length) {
    return { points: 0, matched: [], known: 0, uncertain: true };
  }
  const userSet = new Set(userSkills.map(normalize));
  const matched = issueSkills.filter((skill) => userSet.has(normalize(skill)));
  const ratio = matched.length / issueSkills.length;
  return {
    points: Math.round(ratio * WEIGHTS.skillOverlap),
    matched,
    known: issueSkills.length,
    uncertain: false,
  };
}

export function difficultyFitScore(userExperience = 'beginner', issueDifficulty = 'intermediate') {
  const userRank = EXPERIENCE_RANK[userExperience] || 1;
  const issueRank = EXPERIENCE_RANK[issueDifficulty] || 2;
  const distance = Math.abs(userRank - issueRank);
  const points = distance === 0 ? WEIGHTS.difficultyFit : distance === 1 ? 10 : 0;
  return { points, userExperience, issueDifficulty, distance };
}

export function beginnerLabelScore(beginnerFriendly) {
  return { points: beginnerFriendly ? WEIGHTS.beginnerLabels : 0, beginnerFriendly: Boolean(beginnerFriendly) };
}

export function freshnessScore(updatedAt, now = new Date()) {
  if (!updatedAt) {
    return { points: 0, days: null };
  }
  const then = new Date(updatedAt);
  const days = Math.max(0, (now - then) / (1000 * 60 * 60 * 24));
  let points = 0;
  if (days <= 7) points = 10;
  else if (days <= 30) points = 7;
  else if (days <= 90) points = 4;
  else if (days <= 180) points = 2;
  return { points, days: Math.round(days) };
}

export function explainMatch({ skill, difficulty, beginner, freshness }) {
  const lines = [];
  if (skill.uncertain) {
    lines.push('Issue skill metadata is incomplete, so skill overlap was not assumed.');
  } else if (skill.matched.length) {
    lines.push(`Matches ${skill.matched.length} of ${skill.known} detected skills.`);
  } else {
    lines.push('No direct skill overlap was detected.');
  }
  if (difficulty.distance === 0) {
    lines.push(`Difficulty estimate (${difficulty.issueDifficulty}) fits your experience.`);
  } else if (difficulty.points > 0) {
    lines.push('Difficulty is close to your selected experience level.');
  }
  if (beginner.beginnerFriendly) {
    lines.push('Has a beginner-friendly label such as good first issue or help wanted.');
  }
  if (freshness.points >= 7) {
    lines.push('Updated recently.');
  } else if (freshness.days != null) {
    lines.push(`Last updated about ${freshness.days} days ago.`);
  }
  return lines;
}

export function scoreIssue(issue, profile) {
  const skill = skillOverlapScore(profile.skills || [], issue.inferredSkills || []);
  const difficulty = difficultyFitScore(profile.experienceLevel, issue.difficultyEstimate);
  const beginner = beginnerLabelScore(issue.beginnerFriendly);
  const freshness = freshnessScore(issue.githubUpdatedAt);
  const total = Math.min(
    100,
    skill.points + difficulty.points + beginner.points + freshness.points
  );

  return {
    score: total,
    breakdown: { skill, difficulty, beginner, freshness },
    matchExplanation: explainMatch({ skill, difficulty, beginner, freshness }),
  };
}

export function rankIssues(issues, profile, sort = 'best') {
  const scored = issues.map((issue) => {
    const match = scoreIssue(issue, profile);
    return { ...issue, ...match };
  });
  if (sort === 'newest') {
    scored.sort((a, b) => new Date(b.githubUpdatedAt) - new Date(a.githubUpdatedAt));
  } else {
    scored.sort((a, b) => b.score - a.score);
  }
  return scored;
}

function normalize(value) {
  return String(value).trim().toLowerCase();
}
