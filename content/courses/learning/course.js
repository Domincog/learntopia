export default {
  id: 'learning',
  title: 'How to Learn Anything',
  tagline: 'Try different ways to study and check what you remember.',
  category: 'meta',
  level: 'Beginner',
  color: 'orange',
  cover: 'memory',
  description:
    'What do you remember a week after studying? Compare re-reading with testing yourself, ' +
    'try a memory experiment and measure what happens when you switch tasks. ' +
    'Use the results to plan your own study routine.',
  outcomes: [
    'Explain one reason recall can fail and plan when to revisit an idea',
    'Use retrieval practice instead of re-reading',
    'Mix topics so you learn to choose the right tool',
    'Judge what you really know, not what merely feels familiar',
    'Turn facts into understanding by asking why',
    'Work with the limits of working memory and attention instead of against them',
    'Plan a small study habit and adjust it when a session goes badly',
  ],
  chapters: [
    {
      title: 'Memory, the user manual',
      lessons: [
        { id: 'forgetting-curve', title: 'Why We Forget', summary: 'Compare two review schedules and decide when to try a difficult item again.', minutes: 12 },
        { id: 'retrieval', title: 'Pull, Don’t Push', summary: 'Compare re-reading with a closed-book attempt and a check.', minutes: 11 },
        { id: 'mix-it-up', title: 'Mix It Up', summary: 'Decide when it helps to mix different kinds of problem.', minutes: 10 },
        { id: 'know-what-you-know', title: 'Know What You Know', summary: 'Compare how sure you feel with how often you are right.', minutes: 13 },
      ],
    },
    {
      title: 'Understanding, attention and habit',
      lessons: [
        { id: 'ask-why', title: 'Ask Why', summary: 'Give a reason, test it against an example and check for missing steps.', minutes: 11 },
        { id: 'narrow-doorway', title: 'The Narrow Doorway', summary: 'Try remembering a row of digits, then see how grouping them changes the task.', minutes: 12 },
        { id: 'one-thing', title: 'One Thing at a Time', summary: 'Measure what switching tasks costs you, and why rest is part of the work.', minutes: 11 },
        { id: 'build-your-system', title: 'Build Your System', summary: 'Build a plan around a deadline, a daily cue and a way to check progress.', minutes: 14 },
      ],
    },
  ],
};
