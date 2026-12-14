// How to Learn Anything · Lesson 6 · The Narrow Doorway

export default {
  id: 'narrow-doorway',
  steps: [
    {
      id: 'span',
      type: 'interact',
      graded: false,
      title: 'How much can you hold?',
      text: `
        A quick test of your own memory. You will see a row of digits for a few seconds.
        Then they vanish, and you type them back in order.

        **Play all four rounds.** Each one is longer than the last.
      `,
      widget: { type: 'memory-span', lengths: [4, 6, 8, 10], alt: 'A memory test: digits are shown briefly, then typed back from memory.' },
      check: (s) => s.done || 'Play all four rounds to see your results.',
      solution: { done: true, results: [{ correct: true }, { correct: true }, { correct: false, right: 5 }, { correct: false, right: 4 }] },
      explain: `
        Holding the digits in order while you type them uses **working memory**.
        Many adults start to miss digits around **seven**. Your result can vary from one try to the next.
      `,
    },
    {
      id: 'workspace',
      type: 'info',
      title: 'A very small workspace',
      text: `
        **Working memory** holds information while you use it. When you add 8 and 7 and carry a 1 to the next column, what keeps that 1 available?

        People can often repeat about seven spoken digits in order. In experiments that limit rehearsal and grouping, estimates are closer to **four** separate items (Cowan, 2001). A different task can give a different result.

        You can write the 1 above the next column. You can also draw on knowledge you already have. Try the next two rows of letters.
      `,
    },
    {
      id: 'chunks',
      type: 'interact',
      graded: false,
      title: 'Two rows of letters',
      text: `
        Two more rounds. Each has **twelve letters**, and you get the same six seconds for both.
      `,
      widget: {
        type: 'memory-span',
        rounds: [
          { show: 'QXJZKVWPRMTB', label: 'Twelve letters', seconds: 6 },
          { show: 'TREE MOON FISH', label: 'Twelve more letters', seconds: 6 },
        ],
        alt: 'A memory test with two rounds of twelve letters each.',
      },
      check: (s) => s.done || 'Play both rounds to see your results.',
      solution: { done: true, results: [{ correct: false, right: 4 }, { correct: true }] },
      explain: 'Did you remember the same number of letters both times? Compare the two rows. What did you recognise in the second one?',
    },
    {
      id: 'teach-chunks',
      type: 'info',
      title: 'Chunks',
      text: `
        If you know the words *TREE MOON FISH*, you can remember three words and use their spelling to recover all twelve letters. A familiar unit like one of those words is a **chunk**.

        :::example
        Read **314 159**. If 314 and 159 are both familiar codes to you, that’s **2 chunks**. If you recognise only 314 and have to remember 1, 5 and 9 separately, that’s **four items**.
        :::

        Spaces show where a group begins. Knowing the group as a unit is what can save work.
      `,
      figure: {
        type: 'svg', viewBox: '0 0 360 150', maxWidth: 400,
        alt: 'Top row: the twelve letters Q X J Z K V W P R M T B, each in its own small box, twelve separate letters. Bottom row: three larger boxes holding the words TREE, MOON and FISH, three familiar words.',
        content:
          'QXJZKVWPRMTB'.split('').map((c, i) =>
            `<rect class="fill-gray-soft stroke-ink" stroke-width="1.5" x="${6 + i * 29}" y="10" width="26" height="34" rx="6"/>` +
            `<text class="fig-label" x="${19 + i * 29}" y="33" text-anchor="middle">${c}</text>`).join('') +
          '<text class="fig-label text-muted" x="180" y="64" text-anchor="middle">12 separate letters</text>' +
          ['TREE', 'MOON', 'FISH'].map((w, i) =>
            `<rect class="fill-orange-soft stroke-ink" stroke-width="2.5" x="${22 + i * 110}" y="82" width="96" height="38" rx="10"/>` +
            `<text class="fig-label" x="${70 + i * 110}" y="107" text-anchor="middle">${w}</text>`).join('') +
          '<text class="fig-label text-muted" x="180" y="142" text-anchor="middle">12 letters, 3 familiar words</text>',
      },
    },
    {
      id: 'chess',
      type: 'choice',
      mode: 'predict',
      text: 'In a memory study, an experienced chess player could reconstruct more of a position from a real game than a beginner could after a brief look. What would you expect if the pieces were placed **at random**?',
      shuffle: false,
      options: [
        { text: 'The advantage stays about the same' },
        { text: 'The advantage becomes much smaller', correct: true },
        { text: 'The advantage grows with the disorder' },
      ],
      explain: 'The gap shrank on random boards (Chase & Simon, 1973). In a real position a player can recognise a pattern, like a king sheltered by a row of pawns. Scattering the pieces breaks up many of those patterns.',
    },
    {
      id: 'count-chunks',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const [n, size] = rng.pick([[8, 4], [9, 3], [10, 5], [12, 3], [12, 4], [10, 2]]);
        // Distinct leading digits keep a code from appearing in both roles.
        const groups = rng.shuffle([...'0123456789']).slice(0, n / size).map((first) => {
          let code = first;
          while (code.length < size) code += rng.int(0, 9);
          return code;
        });
        const unfamiliar = rng.int(0, groups.length - 1);
        const known = groups.length - 1;
        const answer = known + size;
        return {
          text: `A clerk reads **${groups.join(' ')}**. Each familiar code counts as one item. The code **${groups[unfamiliar]}** is new, so the clerk remembers each of its digits separately. All the others are familiar. How many items in total?`,
          answer,
          unit: 'items',
          wrong: [
            [n, 'That counts every digit separately. Which codes can the clerk recognise as a unit?'],
            [groups.length, 'That counts the printed groups. The new code takes more than one item.'],
            [size, 'That counts the unfamiliar digits. Add the familiar codes too.'],
          ],
          hints: ['Count the familiar codes first. Then count the digits in the new one.'],
          explain: `The clerk recognises ${known} ${known === 1 ? 'code' : 'codes'} at a glance. For ${groups[unfamiliar]} the clerk needs ${size} separate digits. That makes ${known} + ${size} = **${answer} items**. Learning that last code could bring the count down to ${groups.length}.`,
        };
      },
    },
    {
      id: 'overload',
      type: 'info',
      title: 'Why new things feel overwhelming',
      text: `
        Imagine following the steps of a calculation. By the time you work out which number to divide by, you have forgotten the total. You can do each step on its own. Keeping track of all the steps at once is the problem.

        That is one example of **cognitive overload**. It is not a sign that you lack talent. Writing the total down would free you to think about the next decision.
      `,
    },
    {
      id: 'worked',
      type: 'choice',
      mode: 'predict',
      text: `
        Two groups of beginners are learning a new kind of algebra problem.

        - **Group A** solves eight practice problems.
        - **Group B** studies four *worked solutions*, each followed by one similar problem to solve.

        **Which group does better on a test afterwards?**
      `,
      shuffle: false,
      options: [
        { text: 'Group A: they solved twice as many problems' },
        { text: 'Group B: fewer problems, but with worked solutions', correct: true },
        { text: 'About the same' },
      ],
      explain: `
        Group B. In the experiments this question is modelled on (Sweller & Cooper, 1985), students
        who studied worked examples needed less time to learn, and afterwards solved similar
        problems faster and with fewer mistakes.
      `,
    },
    {
      id: 'teach-worked',
      type: 'info',
      title: 'Examples first, then let go',
      text: `
        A worked example lets a beginner follow a method without having to invent each step. Studying examples can make the next problem easier to solve. This is the **worked-example effect** (Kirschner, Sweller & Clark, 2006).

        For example, to split a bill of 36 among three people, first find the cost per person, 36 ÷ 3 = 12. Check that 3 × 12 gives 36 again.

        Now **fade** the help. Ask for the check on a second bill, then for the entire calculation on a third. As you gain experience, solving the problem yourself becomes more useful (Kalyuga and colleagues, 2003).
      `,
      figure: {
        type: 'svg', viewBox: '0 0 360 150', maxWidth: 400,
        alt: 'Three stages of fading help. Stage 1, study: all three steps of a solution are shown to you. Stage 2, finish: two steps are shown and you do the last one. Stage 3, solve: you do all three steps yourself.',
        content:
          [['1. Study', [0, 0, 0]], ['2. Finish', [0, 0, 1]], ['3. Solve', [1, 1, 1]]].map(([title, rows], c) =>
            `<text class="fig-label" x="${62 + c * 118}" y="22" text-anchor="middle">${title}</text>` +
            rows.map((you, k) =>
              `<rect class="${you ? 'fill-orange-soft' : 'fill-blue-soft'} stroke-ink" stroke-width="2" x="${10 + c * 118}" y="${34 + k * 38}" width="104" height="30" rx="8"/>` +
              `<text class="fig-label" x="${62 + c * 118}" y="${55 + k * 38}" text-anchor="middle">${you ? 'you' : 'shown'}</text>`).join('')).join(''),
        caption: 'Each column is one problem with three steps. The help fades from left to right.',
      },
    },
    {
      id: 'fit-together',
      type: 'choice',
      review: true,
      text: 'Mira can explain a three-step worked solution but freezes when all three lines are blank. What would gradually reduce the help?',
      options: [
        { text: 'Leave the last step blank on a new problem', correct: true },
        { text: 'Repeat the example with all the steps on display', why: 'That keeps the amount of support unchanged.' },
        { text: 'Give a harder problem with an empty answer box', why: 'She already struggles when all the steps are missing.' },
        { text: 'Time how fast she can copy the whole solution', why: 'Copying faster does not practise supplying a step.' },
      ],
      explain: 'Mira still has the first two steps to guide her. Once she can finish a few examples, remove another step and eventually ask for the whole solution.',
    },
    {
      id: 'teach-load',
      type: 'info',
      title: 'Lighten the load',
      text: `
        When you feel overloaded, there are two things to do: move something **out of your
        head**, or let **less in at once**.

        | Move | Why it helps |
        |---|---|
        | Shrink the step | Only one new thing comes in at a time |
        | Write things down | Paper is spare working memory |
        | Practise the basics until automatic | Familiar steps need less attention |
        | Keep words and picture side by side | You can check the label as you read |
        | Cut out competing words | Song lyrics fight the words you are reading |
      `,
    },
    {
      id: 'load-sort',
      type: 'bucket',
      review: true,
      text: 'Which of these **lighten** the load on working memory while you study, and which **add** to it?',
      buckets: ['Lightens the load', 'Adds to the load'],
      items: [
        { text: 'Writing intermediate results down as you go', bucket: 0 },
        { text: 'Taking in one new idea at a time', bucket: 0 },
        { text: 'Labels placed right on the diagram', bucket: 0 },
        { text: 'Practising basic steps until they are automatic', bucket: 0 },
        { text: 'A diagram on one page and its explanation on another', bucket: 1, why: 'Holding one in mind while you hunt for the other uses up slots. Keep things that belong together side by side.' },
        { text: 'Songs with lyrics playing while you read', bucket: 1, why: 'The words in the song compete with the words on the page for the same part of working memory.' },
        { text: 'Three new methods in one sitting', bucket: 1 },
        { text: 'Doing a long calculation entirely in your head', bucket: 1 },
      ],
      explain: 'Everything in the first group either moves something out of your head or makes sure that only one new thing is in it.',
    },
    {
      id: 'swamped',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const thing = rng.pick([
          'equations with fractions',
          'chord changes on the guitar',
          'your first programming language',
          'the past tenses in Spanish',
        ]);
        return {
          text: `You are learning **${thing}** and lose track at the same step in each example. **What would help you find the gap?**`,
          options: [
            { text: 'Try just that step alongside a worked example', correct: true },
            { text: 'Do a longer set without looking at the solutions', why: 'You need a way to check what goes wrong at that step.' },
            { text: 'Read the entire chapter again at the same pace', why: 'Try pausing where you first get stuck. What changed between those two lines?' },
            { text: 'Learn the final answers for the examples by heart', why: 'You could remember the result without knowing how to reach it.' },
          ],
        };
      },
      explain: 'A difficulty is *desirable* only if you can get past it with effort. When you are swamped, make the step smaller until you can.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'An experienced musician remembers a familiar tune after hearing it once. When the same notes are shuffled, she remembers far fewer. Which explanations fit the difference?',
      options: [
        { text: 'The tune contains patterns she already knows', correct: true },
        { text: 'The shuffle makes her hold more separate items', correct: true },
        { text: 'The shuffled tune contains a larger number of notes', why: 'Only the order changed. Count the notes before and after.' },
        { text: 'The first performance increased her general memory capacity', why: 'A general increase would not explain why she does worse with the shuffled notes.' },
      ],
      explain: 'A familiar phrase can bring the next few notes to mind together. Shuffling breaks those phrases up. Her knowledge of the tune gives her fewer separate details to keep track of.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'Find a task where you lose track halfway through. What would you write down or leave in view? Which decision would you still make yourself?',
      model: 'When comparing prices per kilogram, I forget the first price while I work out the second one. I’ll write down both prices with their units, then decide which is lower.',
    },
  ],
  recap: [
    'Working memory holds a few items at a time. What counts as one item depends on what you recognise.',
    'If you lose track, write down intermediate results and work through the first step that caused trouble.',
    'Study a worked solution, complete a missing step on a new problem, then try a whole one.',
  ],
  next: 'Next: what happens when you ask that small workspace to do two things at once.',
};
