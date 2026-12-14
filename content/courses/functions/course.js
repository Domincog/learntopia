export default {
  id: 'functions',
  title: 'Algebra II: Functions & Growth',
  tagline: 'Machines that turn numbers into numbers, and the curves they draw.',
  category: 'math',
  level: 'Intermediate',
  color: 'green',
  cover: 'growth',
  requires: ['algebra'],
  description: 'A function is a machine: a number goes in, exactly one comes out. Learn to read functions as rules, tables and graphs, move their graphs around, and meet the two families that describe growth and decay: exponentials and logarithms. Then finish the story of the quadratic.',
  outcomes: [
    'Read and write function notation, and move between a rule, a table and a graph',
    'Shift, stretch and flip a graph by changing its formula',
    'Solve inequalities and show the answers on a number line',
    'Use the rules of exponents, including zero, negative and fractional powers',
    'Model growth and decay with exponential functions, and undo a power with a logarithm',
    'Find the real solutions of a quadratic equation and recognise when there are none',
  ],
  chapters: [
    {
      title: 'Functions',
      lessons: [
        { id: 'function-machines', title: 'Function Machines', summary: 'One input, one output. Rules, tables and graphs are three views of the same machine.', minutes: 16 },
        { id: 'transformations', title: 'Shift, Stretch, Flip', summary: 'Change the formula a little and the whole graph moves. Learn to predict how.', minutes: 17 },
        { id: 'inequalities', title: 'More Than, Less Than', summary: 'Solve an inequality like an equation, with one trap: multiplying or dividing by a negative number.', minutes: 17 },
      ],
    },
    {
      title: 'Powers and growth',
      lessons: [
        { id: 'exponents', title: 'The Rules of Powers', summary: 'Why a nonzero number to the power zero is 1, and how powers can express reciprocals and roots.', minutes: 16 },
        { id: 'exponential-growth', title: 'Doubling and Halving', summary: 'Compare equal additions with equal growth factors, then use a half-life to predict how much remains.', minutes: 15 },
        { id: 'logarithms', title: 'Undoing a Power', summary: 'A logarithm answers one question: which power? It turns multiplying into adding.', minutes: 16 },
      ],
    },
    {
      title: 'Every quadratic',
      lessons: [
        { id: 'quadratic-formula', title: 'The Formula for Any Quadratic', summary: 'Complete the square with a picture, then use letters to derive the quadratic formula.', minutes: 19 },
      ],
    },
  ],
};
