export default {
  id: 'number-sense',
  title: 'Number Sense',
  tagline: 'Fractions, decimals, percentages and negative numbers, from the ground up.',
  category: 'math',
  level: 'Beginner',
  color: 'violet',
  cover: 'numbers',
  requires: [],
  description:
    'Most of what goes wrong with numbers goes wrong here: a fraction that will not add, a ' +
    'percentage that will not undo, a minus sign in the wrong place. This course starts from ' +
    'counting and builds every one of those ideas with pictures you can move, until a price ' +
    'cut, a recipe, a headline statistic and a very large number all read plainly. It asks ' +
    'for nothing but whole-number arithmetic, and a calculator is welcome.',
  outcomes: [
    'Read, round and estimate with numbers of any size',
    'Work confidently with negative numbers and the order of operations',
    'Compare, add, multiply and divide fractions, and say why the rules work',
    'Move freely between fractions, decimals and percentages',
    'Find a percentage of an amount, a percentage change, and the amount before a change',
    'Use ratios, rates, powers and square roots in everyday problems',
  ],
  chapters: [
    {
      title: 'Whole numbers and below',
      lessons: [
        { id: 'big-numbers', title: 'Millions and Billions', summary: 'What each digit is worth, how to round, and how to tell a big number from a huge one.', minutes: 11 },
        { id: 'order-of-operations', title: 'Which Step First?', summary: 'Brackets, then multiplying and dividing, then adding and subtracting: and why it saves work.', minutes: 11 },
        { id: 'below-zero', title: 'Below Zero', summary: 'Negative numbers on the number line, and what a minus sign does to each operation.', minutes: 12 },
      ],
    },
    {
      title: 'Parts of a whole',
      lessons: [
        { id: 'fractions', title: 'Parts of a Whole', summary: 'What a fraction says, when two fractions are the same amount, and which of two is bigger.', minutes: 12 },
        { id: 'fraction-arithmetic', title: 'Fractions at Work', summary: 'Add, subtract, multiply and divide fractions, with a picture behind every rule.', minutes: 13 },
        { id: 'decimals', title: 'Tenths and Hundredths', summary: 'Decimals are fractions in disguise: read them, compare them and compute with them.', minutes: 12 },
      ],
    },
    {
      title: 'Comparing and scaling',
      lessons: [
        { id: 'percentages', title: 'Per Cent', summary: 'Out of a hundred: turn fractions and decimals into percentages and find a percentage of anything.', minutes: 12 },
        { id: 'percentage-change', title: 'Up and Down by Per Cent', summary: 'Rises, cuts, multipliers, and why 10% up then 10% down does not bring you back.', minutes: 13 },
        { id: 'ratios-rates', title: 'Ratios and Rates', summary: 'Share in a ratio, scale a recipe, and compare anything "per" anything.', minutes: 12 },
        { id: 'powers-roots', title: 'Powers and Roots', summary: 'Squares, doubling, powers of ten and square roots: short ways to write long multiplications.', minutes: 12 },
      ],
    },
  ],
};
