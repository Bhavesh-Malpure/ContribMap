const BEGINNER_LABELS = [
  'good first issue',
  'good-first-issue',
  'help wanted',
  'help-wanted',
  'beginner',
  'first-timers-only',
];

const SKILL_ALIASES = {
  javascript: ['javascript', 'js', 'node', 'nodejs', 'typescript', 'ts'],
  react:      ['react', 'reactjs', 'react.js'],
  python:     ['python', 'py', 'django', 'flask'],
  html:       ['html', 'html5'],
  css:        ['css', 'css3', 'scss', 'sass'],
  sql:        ['sql', 'mysql', 'postgres', 'postgresql', 'sqlite'],
  java:       ['java'],
  go:         ['go', 'golang'],
  rust:       ['rust'],
  php:        ['php'],
  ruby:       ['ruby', 'rails'],
  'c++':      ['c++', 'cpp'],
  csharp:     ['c#', 'csharp', 'dotnet'],
};

export function inferSkills({ title = '', body = '', labels = [], language = '', topics = [] }) {
  const haystack = [title, body, language, ...(topics || []), ...(labels || [])]
    .join(' ')
    .toLowerCase();

  const matched = [];
  for (const [skill, aliases] of Object.entries(SKILL_ALIASES)) {
    if (aliases.some((alias) => haystack.includes(alias))) {
      matched.push(normalizeSkillName(skill));
    }
  }
  return [...new Set(matched)];
}

export function normalizeSkillName(name) {
  const map = {
    javascript: 'JavaScript',
    react:      'React',
    python:     'Python',
    html:       'HTML',
    css:        'CSS',
    sql:        'SQL',
    java:       'Java',
    go:         'Go',
    rust:       'Rust',
    php:        'PHP',
    ruby:       'Ruby',
    'c++':      'C++',
    csharp:     'C#',
  };
  return map[name.toLowerCase()] || name;
}

export function estimateDifficulty(labels = []) {
  const names = labels.map((label) => String(label).toLowerCase());
  if (names.some((name) => BEGINNER_LABELS.includes(name) || name.includes('good first'))) {
    return 'beginner';
  }
  if (names.some((name) => name.includes('advanced') || name.includes('hard'))) {
    return 'advanced';
  }
  return 'intermediate';
}

export function hasBeginnerLabel(labels = []) {
  return labels.some((label) => {
    const name = String(label).toLowerCase();
    return BEGINNER_LABELS.includes(name) || name.includes('good first') || name.includes('help wanted');
  });
}

export function mapSearchItem(item) {
  const repositoryUrl = item.repository_url || '';
  const fullName = repositoryUrl.replace('https://api.github.com/repos/', '');
  const labels = (item.labels || [])
    .map((label) => (typeof label === 'string' ? label : label.name))
    .filter(Boolean);
  const body     = item.body || '';
  const language = item.repository?.language || '';

  // FIX: use item.repository.id (GitHub's numeric repo ID) instead of
  // parsing the repository_url path, which ends in the repo name not the ID.
  const githubRepoId =
    item.repository?.id
      ? Number(item.repository.id)
      : null;

  return {
    githubIssueId:      item.id,
    githubIssueNumber:  item.number,
    title:              item.title,
    bodyExcerpt:        body.slice(0, 400),
    htmlUrl:            item.html_url,
    state:              item.state,
    labels,
    githubUpdatedAt:    item.updated_at,
    comments:           item.comments || 0,
    repository: {
      githubRepoId,
      fullName,
      htmlUrl:         `https://github.com/${fullName}`,
      primaryLanguage: language || null,
    },
    inferredSkills:    inferSkills({ title: item.title, body, labels, language }),
    difficultyEstimate: estimateDifficulty(labels),
    beginnerFriendly:   hasBeginnerLabel(labels),
  };
}