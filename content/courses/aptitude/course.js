export default {
  id: 'aptitude',
  title: 'Aptitude & Cognitive Tests',
  tagline: 'Mental math, patterns, logic, verbal reasoning and spatial puzzles, built from the ground up.',
  category: 'logic',
  level: 'Beginner',
  color: 'teal',
  cover: 'aptitude',
  requires: [],
  description:
    'Aptitude and cognitive ability tests combine fast arithmetic, number patterns, strict reading, ' +
    'visual matrices and 3D folding—and look forbidding until you see the small set of methods underneath. ' +
    'This course starts from scratch: it teaches the mental math shortcuts, background concepts and ' +
    'elimination rules first, then gives you varied hands-on practice across every major test family ' +
    'with fresh permutations for spaced review. Nothing is assumed except basic reading and whole-number counting.',
  outcomes: [
    'Compute additions, subtractions, multiplications, divisions and percentages mentally using clean shortcuts and quick estimates',
    'Solve numerical reasoning questions involving ratios, rates, word problems, tables and charts without falling for trap options',
    'Decode number, letter and symbol sequences using difference tables, ratios, alternating strands and alphabet anchors',
    'Evaluate verbal passages, analogies, syllogisms, rankings and if-then rules using strict proof rather than outside guesses',
    'Solve visual sequences, Raven-style 3×3 matrices, 2D mental rotations and 3D cube-folding puzzles step by step',
    'Combine two-pass pacing, elimination and method recognition across mixed aptitude questions under calm practice',
  ],
  chapters: [
    {
      title: 'Mental math foundations',
      lessons: [
        {
          id: 'friendly-numbers',
          title: 'Mental Addition & Subtraction',
          summary: 'Split numbers left to right, bridge to friendly tens, round and adjust, and subtract by counting up.',
          minutes: 11,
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
          minutes: 11,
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
          minutes: 12,
        },
        {
          id: 'word-problem-translation',
          title: 'Translating Word Problems',
          summary: 'Work backwards from the end, use the sum-and-difference shortcut, track constant age gaps, and sanity-check currency conversions.',
          minutes: 12,
        },
        {
          id: 'tables-charts-data',
          title: 'Reading Tables & Charts Accurately',
          summary: 'Read units and footnotes first, tell percentage points from percentage change, and spot misleading chart axes.',
          minutes: 12,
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
          minutes: 11,
        },
        {
          id: 'geometric-alternating-series',
          title: 'Multipliers, Powers & Alternating Strands',
          summary: 'Spot constant multipliers, two-step rules, shifted squares and cubes, and interleaved two-strand sequences.',
          minutes: 12,
        },
        {
          id: 'letter-code-series',
          title: 'Letter Sequences, Codes & Symbol Logic',
          summary: 'Navigate the alphabet with the five EJOTY anchors, crack letter-number hybrids, decode shifts, and solve symbol equations.',
          minutes: 11,
        },
      ],
    },
    {
      title: 'Verbal reasoning & deduction',
      lessons: [
        {
          id: 'verbal-tfc',
          title: 'True, False, or Cannot Say',
          summary: 'Apply the closed-world rule, track strict quantifiers like all, most and some, and avoid causal leaps.',
          minutes: 11,
        },
        {
          id: 'analogies-relationships',
          title: 'Verbal Analogies & Odd-One-Out',
          summary: 'Build a sharp bridge sentence, preserve direction across eight classic relationship families, and spot word-meaning odd-ones-out.',
          minutes: 11,
        },
        {
          id: 'syllogisms-venn',
          title: 'Syllogisms & Circle Diagrams',
          summary: 'Draw All, No and Some with circles, defeat belief bias, and disprove invalid conclusions with a single counterexample.',
          minutes: 12,
        },
        {
          id: 'deduction-ordering-conditionals',
          title: 'Rankings, Seating & If–Then Traps',
          summary: 'Solve ordering puzzles with slot diagrams, flip-and-negate conditionals cleanly, and sidestep converse and inverse traps.',
          minutes: 12,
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
          minutes: 12,
        },
        {
          id: 'progressive-matrices',
          title: 'Raven-Style 3×3 Pattern Matrices',
          summary: 'Crack 3×3 grids using row progressions, missing-piece distributions, visual addition and overlapping-line cancellation.',
          minutes: 13,
        },
        {
          id: 'rotations-reflections',
          title: '2D Mental Rotation & Mirror Flips',
          summary: 'Separate true rotations from mirror reflections with the landmark walk, and unfold paper-folding hole punches crease by crease.',
          minutes: 11,
        },
        {
          id: 'cube-nets-3d',
          title: '3D Cube Folding & Opposite Faces',
          summary: 'Pair opposite faces with the skip-one and Z rules, and check 3D corner order to rule out impossible cubes.',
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
          summary: 'Use two-pass pacing (quick wins first, flag hard ones) and elimination arithmetic, then tackle an interleaved mixed set spanning every cognitive test family.',
          minutes: 14,
        },
      ],
    },
  ],
};
