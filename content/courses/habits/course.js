// Habits and Motivation: The Science of Follow-Through
//
// What research shows about putting things off, building and breaking habits, self-control, slips and plans,
// told study by study with each study's replication status.
// Part of the "Mind & behaviour" learning path (see content/index.js). Follows the psychology and mental-health
// rules in docs/HEALTH.md. General education, not therapy or personal advice.
export default {
  id: 'habits',
  title: 'Habits and Motivation: The Science of Follow-Through',
  tagline: 'Why we put things off, how habits really form, and what helps after a slip.',
  category: 'people',
  level: 'Beginner',
  color: 'violet',
  cover: 'loop',
  requires: [],
  description: 'Knowing what to do is rarely the hard part. This course is about the gap between meaning to and doing: why people put off things they care about, why "later" always looks easier than "now", how a habit forms and how long it really takes, and why one slip so easily becomes "what does it matter now?". It tells each finding as the study found it, including the famous ones that did not hold up, and it shows what the people who seem to have the most willpower actually do differently. You will not be scored or labelled, and nothing here asks you to try harder. It is about setting things up so that less trying is needed.',
  outcomes: [
    'Explain procrastination as a way of managing a feeling, not a failure of character or time management',
    'Explain why a reward now outweighs a larger one later, and how a commitment made in advance uses that',
    'Describe how a habit forms from a cue, an action and a reward, and how long it takes',
    'Change a surrounding or write an if-then plan so that the first step takes less effort',
    'Explain how apps and feeds are built to keep attention, and which counter-measures have evidence behind them',
    'Explain why one slip so often turns into giving up, and what helps a restart',
    'Say what the marshmallow and "willpower as a muscle" studies showed and what happened when they were repeated',
    'Write a goal and a plan that still work on a bad day',
  ],
  chapters: [
    {
      title: 'The gap between meaning to and doing',
      lessons: [
        { id: 'why-we-delay', title: 'Why We Put Things Off', summary: 'Procrastination is rarely just laziness or bad planning. It is often a quick fix for a feeling, paid for later.', minutes: 16 },
        { id: 'now-and-later', title: 'Now Against Later', summary: 'Why the same reward shrinks when it is a week away, and how people bind their future selves on purpose.', minutes: 17 },
      ],
    },
    {
      title: 'How habits work',
      lessons: [
        { id: 'how-habits-form', title: 'How a Habit Forms', summary: 'Cue, action, reward, repeat: what makes behaviour automatic, and what a study of 96 people found about how long it takes.', minutes: 17 },
        { id: 'make-it-easy', title: 'Make the First Step Small', summary: 'Friction, surroundings and if-then plans: three ways to make starting cost less than not starting.', minutes: 17 },
        { id: 'built-to-hook', title: 'Built to Keep You Scrolling', summary: 'Unpredictable rewards, endless feeds and red dots: how attention is engineered, and what the evidence says helps.', minutes: 17 },
      ],
    },
    {
      title: 'When it goes wrong, and when it goes right',
      lessons: [
        { id: 'after-a-slip', title: 'After a Slip', summary: 'One missed day becomes "what does it matter now?". Where that thought comes from, and what works better than self-blame.', minutes: 15 },
        { id: 'willpower', title: 'What Willpower Is and Is Not', summary: 'Marshmallows, the "muscle" that tires, and what happened when those studies were run again.', minutes: 14 },
        { id: 'goals-and-plans', title: 'Plans That Survive a Bad Day', summary: 'Why plans run late, what daydreams of success leave out, and how to build a plan with a small version for hard days.', minutes: 16 },
      ],
    },
  ],
};
