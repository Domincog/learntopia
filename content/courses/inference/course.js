export default {
  id: 'inference',
  title: 'Statistical Inference',
  tagline: 'How much can one poll or experiment tell you?',
  category: 'data',
  level: 'Intermediate',
  color: 'red',
  cover: 'interval',
  requires: ['statistics', 'probability'],
  description: 'Draw samples of commuters, test a coin for bias and decide whether a checkout change could cover its cost. Use simulations and real trial data to measure uncertainty, compare groups and spot missing evidence.',
  outcomes: [
    'Explain how sample averages vary and why bigger samples vary less',
    'Build and correctly interpret a confidence interval',
    'Carry out a hypothesis test by simulation and say exactly what a p-value means',
    'Tell statistical significance from practical importance, and weigh the two kinds of error',
    'Distinguish random sampling from random assignment and judge a causal comparison',
    'Spot p-hacking and other ways that studies mislead',
  ],
  chapters: [
    {
      title: 'From sample to population',
      lessons: [
        { id: 'sampling-distributions', title: 'The Dance of the Sample Mean', summary: 'Draw sample after sample and watch their averages form a pattern of their own.', minutes: 18 },
        { id: 'confidence-intervals', title: 'A Range You Can Trust', summary: 'Build intervals for averages and polls, then count how often they cover the true value.', minutes: 19 },
      ],
    },
    {
      title: 'Testing a claim',
      lessons: [
        { id: 'hypothesis-tests', title: 'Could It Be Chance?', summary: 'Simulate fair flips and shuffle plant labels. Check which outcomes count towards a p-value.', minutes: 16 },
        { id: 'errors-and-power', title: 'Two Ways to Be Wrong', summary: 'False alarms and missed effects, and why "significant" does not mean "important".', minutes: 16 },
      ],
    },
    {
      title: 'Reading studies',
      lessons: [
        { id: 'experiments', title: 'Which Version Wins?', summary: 'How assigning people to groups by chance helps test cause and effect.', minutes: 18 },
        { id: 'forking-paths', title: 'How to Find Something in Nothing', summary: 'Measure how repeated checks, unreported tests and selective publication affect a claim.', minutes: 17 },
      ],
    },
  ],
};
