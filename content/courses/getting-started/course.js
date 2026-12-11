export default {
  id: 'getting-started',
  title: 'Welcome to Learntopia',
  tagline: 'A 10-minute interactive tour of how Learntopia works and how to make it yours.',
  category: 'meta',
  level: 'Beginner',
  color: 'orange',
  cover: 'guide',
  starter: true,
  description:
    'New to Learntopia? Spend ten minutes trying it out from the inside. You will play with ' +
    'interactive examples, see how spaced review and mixing topics help ideas stick, explore ' +
    'streaks and achievements, and learn simple ways to sync with Dropbox or keep a manual backup.',
  outcomes: [
    'Use lessons, interactive figures, hints and read-aloud without worrying about mistakes',
    'Explain how spaced review and mixing topics (interleaving) help knowledge last',
    'Find your way around Home, Courses, Review, Puzzles, Progress and Settings',
    'Keep your progress safe with automatic Dropbox sync, a one-time sync link or a backup file',
  ],
  chapters: [
    {
      title: 'Your 10-minute tour',
      lessons: [
        {
          id: 'how-learning-works-here',
          title: 'How Learntopia Helps You Learn',
          summary: 'Try interactive lessons, see how spaced review and mixing work, and meet Puzzles.',
          minutes: 6,
        },
        {
          id: 'habits-progress-and-saving',
          title: 'Streaks, Progress & Saving Your Work',
          summary: 'Daily goals, rest days, achievements, settings, Dropbox sync and manual backups.',
          minutes: 5,
        },
      ],
    },
  ],
};
