/**
 * Conventional Commits — ROADMAP §6.4.
 * semantic-release maps these to versions: fix → patch, feat → minor,
 * feat!/BREAKING CHANGE → major.
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'perf',
        'refactor',
        'style',
        'docs',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
      ],
    ],
    'subject-case': [0],
    'header-max-length': [2, 'always', 120],
    'body-max-line-length': [0],
  },
};
