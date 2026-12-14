export default {
  id: 'getting-started',
  title: 'Welcome to Learntopia',
  tagline: 'Try a lesson, find reviews and keep a backup of your progress.',
  category: 'meta',
  level: 'Beginner',
  color: 'orange',
  cover: 'guide',
  starter: true,
  description:
    'Balance a scale, try spacing out reviews and find a course to start. Then see how to ' +
    'track your progress and move it to another device.',
  outcomes: [
    'Use lessons, interactive figures, hints and read-aloud without worrying about mistakes',
    'Explain how spaced review and mixing topics (interleaving) help knowledge last',
    'Find your way around Home, Courses, Review, Puzzles, Progress and Settings',
    'Keep your progress safe with automatic Dropbox sync, a one-time sync link or a backup file',
  ],
  chapters: [
    {
      title: 'Your first two lessons',
      lessons: [
        {
          id: 'how-learning-works-here',
          title: 'How Learntopia Helps You Learn',
          summary: 'Try interactive lessons, see how spaced review and mixing work, and meet Puzzles.',
          minutes: 7,
        },
        {
          id: 'habits-progress-and-saving',
          title: 'Streaks, Progress & Saving Your Work',
          summary: 'Daily goals, rest days, achievements, settings, Dropbox sync and manual backups.',
          minutes: 7,
        },
      ],
    },
  ],
};
