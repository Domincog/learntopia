export default {
  id: 'aptitude',
  title: 'Aptitude & Cognitive Tests',
  tagline: 'Calculate mentally, interpret evidence and decide which patterns fit the clues.',
  category: 'logic',
  level: 'Beginner',
  color: 'teal',
  cover: 'aptitude',
  requires: [],
  description:
    'Work through problems you might meet on an aptitude test, from estimating a bill to ' +
    'folding a cube. Use a second method to check your answer and practise choosing a method ' +
    'on mixed questions. Start here if you can add, subtract, multiply and divide whole numbers ' +
    'and read short passages. For a refresher on fractions and percentages, try Number Sense.',
  outcomes: [
    'Calculate with whole numbers and percentages mentally and check the scale of an answer by estimating',
    'Use ratios, units, rates and the correct starting value to solve word problems and read charts',
    'Test a proposed pattern against every term in a number, letter or symbol sequence',
    'Use the exact words and direction of a relationship to check claims, analogies, orders and logical conclusions',
    'Use position, direction and overlap to complete visual patterns and distinguish rotations, reflections and possible cube views',
    'Choose when to return to a question or risk a guess based on the test rules and apply different methods in a mixed set',
  ],
  chapters: [
    {
      title: 'Mental math foundations',
      lessons: [
        {
          id: 'friendly-numbers',
          title: 'Mental Addition & Subtraction',
          summary: 'Split numbers left to right, bridge to friendly tens, round and adjust, and subtract by counting up.',
          minutes: 12,
        },
        {
          id: 'mental-multiply-divide',
          title: 'Mental Multiplication & Division',
          summary: 'Halve and double, multiply by 5, 25 and near-round numbers, chunk divisions, and check divisibility at a glance.',
          minutes: 12,
        },
        {
          id: 'estimation-sanity',
          title: 'Estimation, Rounding & Elimination',
          summary: 'Round cleanly, track whether an estimate is high or low, count trailing zeros, and eliminate options by last digit.',
          minutes: 10,
        },
        {
          id: 'fast-fractions-percents',
          title: 'Benchmark Fractions & Fast Percentages',
          summary: 'Build any percentage from 10%, 5% and 1%, swap percentages using symmetry, and avoid the reversal trap.',
          minutes: 12,
        },
      ],
    },
    {
      title: 'Numerical reasoning & data',
      lessons: [
        {
          id: 'ratios-proportions',
          title: 'Ratios, Proportions & Scaling',
          summary: 'Find the value of one part, scale from a single share, and tell direct proportion from inverse proportion.',
          minutes: 11,
        },
        {
          id: 'rates-averages-mixtures',
          title: 'Speed, Work Rates & Averages',
          summary: 'Convert minutes to fractions of an hour, find missing scores from averages, track relative speed, and combine work rates.',
          minutes: 11,
        },
        {
          id: 'word-problem-translation',
          title: 'Translating Word Problems',
          summary: 'Work backwards from the end, use the sum-and-difference shortcut, track constant age gaps, and sanity-check currency conversions.',
          minutes: 11,
        },
        {
          id: 'tables-charts-data',
          title: 'Reading Tables & Charts Accurately',
          summary: 'Read units and footnotes first, tell percentage points from percentage change, and spot misleading chart axes.',
          minutes: 11,
        },
      ],
    },
    {
      title: 'Sequences & patterns',
      lessons: [
        {
          id: 'arithmetic-difference-series',
          title: 'Number Sequences: Gaps & Second Differences',
          summary: 'Uncover constant gaps, growing differences and sum-of-previous-two rules—even when the gap sits in the middle.',
          minutes: 10,
        },
        {
          id: 'geometric-alternating-series',
          title: 'Multipliers, Powers & Alternating Strands',
          summary: 'Spot constant multipliers, two-step rules, shifted squares and cubes, and interleaved two-strand sequences.',
          minutes: 11,
        },
        {
          id: 'letter-code-series',
          title: 'Letter Sequences, Codes & Symbol Logic',
          summary: 'Navigate the alphabet with the five EJOTY anchors, crack letter-number hybrids, decode shifts, and solve symbol equations.',
          minutes: 9,
        },
      ],
    },
    {
      title: 'Verbal reasoning & deduction',
      lessons: [
        {
          id: 'verbal-tfc',
          title: 'True, False, or Cannot Say',
          summary: 'Separate contradictions from missing information, check words like all and some, and test claims about causes.',
          minutes: 10,
        },
        {
          id: 'analogies-relationships',
          title: 'Verbal Analogies & Odd-One-Out',
          summary: 'Name the link between two words, check its direction and sort words by a stated relationship.',
          minutes: 9,
        },
        {
          id: 'syllogisms-venn',
          title: 'Syllogisms & Circle Diagrams',
          summary: 'Draw what all, no and some allow. Find a case where the facts hold and the conclusion fails.',
          minutes: 12,
        },
        {
          id: 'deduction-ordering-conditionals',
          title: 'Rankings, Seating & If–Then Traps',
          summary: 'Place people in order using the clues and check what follows from an if–then rule.',
          minutes: 11,
        },
      ],
    },
    {
      title: 'Abstract & spatial reasoning',
      lessons: [
        {
          id: 'visual-sequences-rules',
          title: 'Abstract Pattern Sequences',
          summary: 'Break visual puzzles down one attribute at a time—shape, position, rotation, shading and count—even when two rules move together.',
          minutes: 10,
        },
        {
          id: 'progressive-matrices',
          title: 'Raven-Style 3×3 Pattern Matrices',
          summary: 'Test rules across rows. Follow changes in count or position, and work out what happens to shared lines.',
          minutes: 12,
        },
        {
          id: 'rotations-reflections',
          title: '2D Mental Rotation & Mirror Flips',
          summary: 'Separate true rotations from mirror reflections with the landmark walk, and unfold paper-folding hole punches crease by crease.',
          minutes: 13,
        },
        {
          id: 'cube-nets-3d',
          title: '3D Cube Folding & Opposite Faces',
          summary: 'Fold a net, pair opposite faces and trace the order at one corner to rule out impossible views.',
          minutes: 12,
        },
      ],
    },
    {
      title: 'Putting it all together',
      lessons: [
        {
          id: 'test-strategy-mixed',
          title: 'Test Strategy & Mixed Aptitude Practice',
          summary: 'Check the scoring and return rules, then choose a method for each question in a mixed set.',
          minutes: 11,
        },
      ],
    },
  ],
};
