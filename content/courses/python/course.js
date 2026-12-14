export default {
  id: 'python',
  title: 'Thinking in Code',
  tagline: 'Learn to program by reading, predicting and writing real code.',
  category: 'cs',
  level: 'Beginner',
  color: 'yellow',
  cover: 'code',
  description: 'Start with a four-line program and predict what it prints. Then write programs to price tickets, count letters and fix errors. The editor runs a small subset of Python in your browser. No installation or programming experience is needed.',
  outcomes: [
    'Trace what a program does, one line at a time',
    'Store and update values with variables',
    'Make decisions and repeat work with if, while and for',
    'Package logic into functions, and organise data with lists and dictionaries',
    'Find bugs with a method instead of guesswork',
  ],
  chapters: [
    {
      title: 'First programs',
      lessons: [
        { id: 'variables', title: 'Names for Values', summary: 'Variables: how a program remembers, one line at a time.', minutes: 18 },
        { id: 'decisions', title: 'Forks in the Road', summary: 'Comparisons, if, elif and else: programs that choose.', minutes: 23 },
        { id: 'loops', title: 'Again, and Again', summary: 'Count passes, keep a running total and fix a loop that never stops.', minutes: 19 },
      ],
    },
    {
      title: 'Building blocks',
      lessons: [
        { id: 'functions', title: 'Your Own Commands', summary: 'Wrap up an idea, give it a name, and get an answer back.', minutes: 20 },
        { id: 'lists', title: 'Many Things at Once', summary: 'Find the largest score, count selected items and see when two names share one list.', minutes: 19 },
        { id: 'dictionaries', title: 'Look It Up', summary: 'Dictionaries: find a value by its name, and count anything.', minutes: 19 },
        { id: 'debugging', title: 'When It Goes Wrong', summary: 'Find bugs like a detective, not a gambler.', minutes: 18 },
      ],
    },
  ],
};
