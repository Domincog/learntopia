export default {
  id: 'statistics',
  title: 'Data & Statistics',
  tagline: 'Which conclusions do the numbers support?',
  category: 'data',
  level: 'Beginner',
  color: 'pink',
  cover: 'chart',
  description: 'Build a histogram from travel times, estimate kiosk sales from the weather and check whether a poll rules out a tie. See how changing the sample can change the story.',
  outcomes: [
    'Choose between the mean and the median, and explain why',
    'Describe how spread out data is, and read the shape of a histogram',
    'Judge a relationship from a scatter plot without mistaking it for cause and effect',
    'Explain how sample size and selection affect a poll and judge whether a lead is clear',
    'Spot the standard tricks in misleading charts and statistics',
  ],
  chapters: [
    {
      title: 'Describing data',
      lessons: [
        { id: 'center', title: 'The Middle of the Data', summary: 'Mean and median, and what happens when a billionaire walks in.', minutes: 13 },
        { id: 'spread', title: 'How Spread Out?', summary: 'Two data sets, the same average, very different stories.', minutes: 15 },
        { id: 'distributions', title: 'The Shape of Data', summary: 'Histograms, skew, and the bell curve with its limits.', minutes: 18 },
      ],
    },
    {
      title: 'Relationships and samples',
      lessons: [
        { id: 'correlation', title: 'Do They Move Together?', summary: 'Scatter plots, trend lines and the correlation trap.', minutes: 16 },
        { id: 'sampling', title: 'How Much Can a Sample Tell Us?', summary: 'Sample size, selection bias and the margin on a two-way lead.', minutes: 16 },
        { id: 'misleading-data', title: 'Lying with Charts', summary: 'Spot the tricks that make honest numbers deceive.', minutes: 16 },
      ],
    },
  ],
};
