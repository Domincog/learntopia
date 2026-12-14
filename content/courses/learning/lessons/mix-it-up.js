// How to Learn Anything · Lesson 3 · Mix It Up

export default {
  id: 'mix-it-up',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Tidy practice or messy practice?',
      text: `
        Two students learn four new kinds of maths problem and do the same 16 practice questions.

        - **Blake** does them in blocks: all the type A questions, then all the Bs, then Cs, then Ds.
        - **Mika** gets the same questions shuffled together.

        **Who does better on a surprise test one week later?**
      `,
      shuffle: false,
      options: [
        { text: 'Blake (practised in blocks)' },
        { text: 'Mika (practised a shuffled mix)', correct: true },
        { text: 'About the same: they did identical questions' },
      ],
      explain: `
        The evidence favours Mika’s plan. In one maths study (Rohrer & Taylor, 2007),
        students who practised a shuffled mix scored **63%** a week later. Those who practised
        in blocks scored **20%**.
      `,
    },
    {
      id: 'data',
      type: 'info',
      title: 'Two different results',
      text: `
        During practice, the group doing one kind of problem at a time got more right. A week later, on an unlabelled test, the group that had practised a mixture did better.

        If you had judged by practice scores alone, you would have picked the wrong method for this test.
      `,
      figure: {
        type: 'bars', yMax: 100, yStep: 20, unit: '%', yLabel: 'questions correct',
        categories: ['During practice', 'Test a week later'],
        series: [
          { name: 'Blocked (AAAA BBBB …)', color: 'gray', values: [89, 20] },
          { name: 'Mixed (shuffled)', color: 'green', values: [60, 63] },
        ],
        alt: 'Bar chart. During practice: blocked 89 percent, mixed 60 percent. On the test a week later: blocked 20 percent, mixed 63 percent.',
        caption: 'Results from Rohrer & Taylor (2007).',
      },
    },
    {
      id: 'feel-blocked',
      type: 'numeric',
      title: 'Feel the difference',
      text: `
        Here is "blocked" practice. This problem, like the two before it in your imaginary worksheet, is solved by **multiplying**.

        *A recipe needs 3 eggs per cake. How many eggs for 7 cakes?*
      `,
      answer: 21,
      unit: 'eggs',
      explain: 'Seven cakes each need three eggs. The heading supplied the method, so you only had to calculate 7 × 3.',
    },
    {
      id: 'feel-mixed',
      type: 'bucket',
      text: 'Now a shuffled set. Nobody tells you the method. **Which operation does each problem need?**',
      buckets: ['Add', 'Subtract', 'Multiply', 'Divide'],
      items: [
        { text: 'A 15 cm ribbon is joined to a 28 cm ribbon. Total length?', bucket: 0 },
        { text: 'You had 40 stickers and gave away 12. How many are left?', bucket: 1 },
        { text: '6 rows of chairs with 9 chairs in each row. How many chairs?', bucket: 2 },
        { text: '24 biscuits are shared equally among 6 children. How many each?', bucket: 3 },
        { text: 'A bus has 31 passengers; 8 get off. How many remain?', bucket: 1 },
        { text: 'Tickets cost 7 coins each. What do 5 tickets cost?', bucket: 2 },
      ],
      explain: 'The ribbon lengths combine, the biscuits split into groups and the chairs form equal rows. Those details tell you how the quantities fit together.',
    },
    {
      id: 'teach-mixing',
      type: 'info',
      title: 'Blocked and mixed',
      text: `
        | Practice | Order | What you must do |
        |---|---|---|
        | **Blocked** | AAABBB | Repeat one method at a time |
        | **Mixed** | ABBABA | Choose a method and use it |

        A heading like “Multiplication” has already made one decision for you. A shuffled worksheet without headings makes you **decide what kind of problem** each one is.

        This is called **interleaving**. Start by practising each new method with an example. Once you can use both, mix problems that are easy to confuse.
      `,
    },
    {
      id: 'what-trains',
      type: 'choice',
      review: true,
      text: 'Two worksheets use the same questions. One groups them under “Area” and “Perimeter”. The other shuffles them without headings. What extra decision does the shuffled version require?',
      options: [
        { text: 'Whether to measure a surface or an edge', correct: true },
        { text: 'How to multiply the lengths of two sides', why: 'Both sheets can require multiplication.' },
        { text: 'How to add up the sides of a shape', why: 'Both sheets include perimeter questions.' },
        { text: 'Whether to write down the calculation', why: 'Neither ordering determines how much working to show.' },
      ],
      explain: 'A carpet covers a surface. A strip of trim runs round the edge. Without the headings you have to use clues in the request to choose which measurement fits.',
    },
    {
      id: 'desirable',
      type: 'info',
      title: 'Desirable difficulties',
      text: `
        A harder task can help when the extra work is part of what you want to learn. Choosing between two similar methods is an example. Robert Bjork calls challenges like this *desirable difficulties*.

        Not every difficulty is desirable. If you have never seen either method, a worked example may help more than a shuffled test. If you cannot read the scale on a diagram, enlarge it. The aim is to practise the idea.
      `,
    },
    {
      id: 'sort-difficulty',
      type: 'bucket',
      review: true,
      text: 'You’ve seen an example of each method. Which challenges make you work on the ideas themselves, and which distract from them?',
      buckets: ['Desirable', 'Just difficult'],
      items: [
        { text: 'Leaving a gap before you review', bucket: 0 },
        { text: 'Testing yourself instead of re-reading', bucket: 0 },
        { text: 'Mixing different kinds of problem', bucket: 0 },
        { text: 'Making a prediction, then checking the explanation', bucket: 0 },
        { text: 'Studying with a video playing next to you', bucket: 1, why: 'Distraction takes effort away from the material instead of pointing more effort at it.' },
        { text: 'Studying when you are exhausted', bucket: 1, why: 'Tiredness can make it harder to concentrate on the problem.' },
        { text: 'Notes too messy to read', bucket: 1, why: 'The struggle here is with the handwriting, not with the ideas.' },
      ],
      explain: 'The test: does the difficulty make you **retrieve, compare or work out** the material itself? If so, it is probably helping.',
    },
    {
      id: 'schedule',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [a, b, c] = rng.pick([
          ['fractions', 'percentages', 'ratios'],
          ['past tense', 'future tense', 'conditionals'],
          ['forehands', 'backhands', 'serves'],
          ['major scales', 'minor scales', 'arpeggios'],
        ]);
        const mixed = rng.pick(['B A C C A B A C B B C A', 'C B B A C A B C A C A B', 'A C B A B C C B A A C B']);
        return {
          text: `You know the basics of **A** (${a}), **B** (${b}) and **C** (${c}). Which set mixes equal numbers of all three without a fixed rotation?`,
          options: [
            { text: 'A A A A B B B B C C C C', why: 'Tidy blocks feel smooth, but you never practise telling the three apart.' },
            { text: mixed, correct: true },
            { text: 'A B C A B C A B C A B C', why: 'Each appears four times. But repeating ABC lets the order tell you what comes next.' },
            { text: 'B A C A A B C B A C A A', why: 'Count the letters. This mix gives six turns to A and only three each to B and C.' },
          ],
        };
      },
      explain: 'Check two things. Each letter occurs four times, and knowing the previous letter does not tell you which one comes next. In practice, leave the letters off so the problem itself has to guide the choice.',
    },
    {
      id: 'illusion',
      type: 'choice',
      text: 'In a study of painters’ styles, most people recognised new pictures more accurately after mixed practice. Seeing the same painter’s work several times in a row felt easier. What would someone who judged by ease alone say?',
      options: [
        { text: 'Blocks had worked at least as well', correct: true },
        { text: 'Mixing had worked better for them', why: 'That follows the test scores. The question asks what the easier session suggested.' },
        { text: 'The two methods were too hard to compare', why: 'The question tells you which session felt easier.' },
      ],
      explain: 'Judging by ease favours blocks. In the study most people judged blocks as good or better, even though more of them had done better with mixed practice (Kornell & Bjork, 2008).',
    },
    {
      id: 'recall-number',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const canUse = rng.bool();
        const score = canUse ? rng.int(9, 10) : rng.int(2, 3);
        const mixed = rng.int(2, 3);
        return {
          text: `A class has tried two methods. When told which method to use, Jo gets **${score} out of 10** right. With similar questions shuffled and the method names removed, Jo gets **${mixed} out of 10** right. What should the tutor check first?`,
          options: [
            { text: 'Can Jo carry out each method with a worked example?', correct: !canUse,
              why: canUse ? 'Jo already succeeds when told which method to use. Where do the errors start?' : undefined },
            { text: 'Can Jo tell which method the problem calls for?', correct: canUse,
              why: !canUse ? 'Jo struggles even when the method is named. Start there.' : undefined },
            { text: 'Can Jo finish the same mixed set in less time?', why: 'We have evidence about errors. Nothing here suggests a time limit was the problem.' },
          ],
          explain: canUse
            ? 'Jo can use the methods when prompted. Give two unsolved examples and ask which clue points to each method before doing any calculations.'
            : 'Even the labelled problems are giving Jo trouble. Work through one together, then let Jo try a similar one with a step left out. Once both methods make sense, mix them again.',
        };
      },
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A class gets lower practice scores after similar problems are mixed. Which conclusions fit that evidence?',
      options: [
        { text: 'The class might still do better on a later test', correct: true },
        { text: 'Choosing a method adds a demand that a labelled block can remove', correct: true },
        { text: 'The lower score proves more learning took place', why: 'Confusion can also lower a score. Test again later.' },
        { text: 'Returning to a worked example would undo the benefit', why: 'A learner who lacks a first step may need an example before trying a mix.' },
      ],
      explain: 'Use a later test with unfamiliar problems and no method labels. It can distinguish a useful challenge from a gap in the teaching.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'Name two kinds of problem you confuse. How would you tell whether you need more work on the methods themselves or on choosing between them?',
      model: 'I can find an area when the sheet says “Area” and a perimeter when it says “Perimeter”. I mix them up on job estimates. I’ll practise deciding whether each job needs flooring or trim, then do the calculation and check the units.',
    },
  ],
  recap: [
    'Practise a new method with support. Then mix it with another method you might confuse it with.',
    'Mixed practice trains the missing skill: recognising **which** method a problem needs.',
    'A challenge helps when it makes you practise the skill you need.',
    'How smooth practice feels is not a measure of how much you are learning.',
  ],
  next: 'Next: how to tell what you really know from what merely feels familiar.',
};
