// Number Sense · Lesson 5 · Fractions at Work
import { r } from '../../../kit.js';
import { genAddSame, genAddDifferent, genFractionOf, genMultiply, genDivideUnit, genDivide, genCancel } from '../helpers-fractions.js';

export default {
  id: 'fraction-arithmetic',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Half a litre and a third of a litre',
      text: r`
        You pour $\frac{1}{2}$ a litre of water into an empty jug, then another
        $\frac{1}{3}$ of a litre.

        **How much water is in the jug?** A guess is fine: nothing is marked wrong.
      `,
      options: [
        { text: r`$\frac{2}{5}$ of a litre`, why: 'Adding the tops and adding the bottoms is the natural first idea. But two fifths is less than a half, and the jug held half a litre before the second pour.' },
        { text: r`$\frac{5}{6}$ of a litre`, correct: true },
        { text: r`$\frac{2}{6}$ of a litre` },
        { text: r`$\frac{1}{5}$ of a litre` },
      ],
      shuffle: false,
      explain: r`
        $\frac{5}{6}$ of a litre. The tempting answer is $\frac{2}{5}$: add the
        tops, add the bottoms. But $\frac{2}{5}$ is less than a half, and the jug
        held half a litre before the second pour, so that cannot be right.

        Halves and thirds cannot be added like that. The pictures in this lesson
        show why, and what to do instead.
      `,
    },
    {
      id: 'same-bottom',
      type: 'info',
      title: 'Same-sized parts: count them',
      text: r`
        3 eighths plus 2 eighths is 5 eighths, exactly as 3 cups plus 2 cups is
        5 cups. The bottom number is only the *name* of the parts, and adding
        does not change what the parts are called.
        $$\frac{3}{8} + \frac{2}{8} = \frac{5}{8}$$

        :::key
        Same bottom number: **add the tops, keep the bottom.** Subtracting works
        the same way: $\frac{7}{8} - \frac{2}{8} = \frac{5}{8}$.
        :::

        If the total passes one whole, let it: $\frac{5}{8} + \frac{6}{8} = \frac{11}{8}$,
        which is $1\frac{3}{8}$.
      `,
      figure: {
        type: 'fraction-bar',
        bars: [{ parts: 8, segments: [{ n: 3, color: 'blue', label: '3/8' }, { n: 2, color: 'orange', label: '2/8' }] }],
        alt: 'A bar cut into eight equal parts. The first three are shaded blue and labelled three eighths, the next two are shaded orange and labelled two eighths. Together five of the eight parts are shaded.',
      },
    },
    {
      id: 'add-same',
      type: 'numeric',
      gen: genAddSame,
    },
    {
      id: 'recut-both',
      type: 'interact',
      title: 'Different-sized parts',
      text: r`
        Back to the jug: $\frac{1}{2} + \frac{1}{3}$. A half and a third are parts
        of different sizes, so "1 part and 1 part" is not 2 of anything yet.

        **Use the two sliders to cut both bars into pieces of the same size.**
      `,
      widget: {
        type: 'fraction-bar',
        bars: [
          { id: 'half', parts: 2, filled: 1, recut: 6, color: 'blue', name: 'The half' },
          { id: 'third', parts: 3, filled: 1, recut: 6, color: 'orange', name: 'The third' },
        ],
        alt: 'Two bars of the same length. The first is cut into two parts with one shaded: a half. The second is cut into three parts with one shaded: a third. A slider under each cuts its parts into finer pieces.',
      },
      check: (s) => s.samePieces
        || `The top bar is in pieces of size 1/${s.half.pieces} and the bottom bar in pieces of size 1/${s.third.pieces}. Keep cutting until every piece in both bars is the same size.`,
      solution: { half: { split: 3 }, third: { split: 2 } },
      hints: [
        'Try cutting each half into 3 pieces. How many pieces does that bar have now?',
        'Six pieces in the top bar. Cut the thirds so that the bottom bar has six pieces too.',
      ],
      explain: r`
        With every piece a sixth, the half reads $\frac{3}{6}$ and the third reads
        $\frac{2}{6}$. Pieces of one size can be counted together:
        $$\frac{1}{2} + \frac{1}{3} = \frac{3}{6} + \frac{2}{6} = \frac{5}{6}$$
        Twelfths work as well: $\frac{6}{12} + \frac{4}{12} = \frac{10}{12}$, the
        same amount under another name.
      `,
    },
    {
      id: 'method',
      type: 'info',
      title: 'Rename first, then add',
      text: r`
        That is the whole method for adding or subtracting fractions with
        different bottom numbers:

        1. Find a **common denominator**: a bottom number that both bottoms divide into. Multiplying the two bottoms always gives one; a smaller one keeps the numbers small.
        2. Rename each fraction with it, multiplying top and bottom by the same number.
        3. Add or subtract the tops.

        :::example
        $\frac{3}{4} + \frac{1}{6}$. Both 4 and 6 divide into 12.
        $\frac{3}{4} = \frac{9}{12}$ and $\frac{1}{6} = \frac{2}{12}$, so the
        sum is $\frac{11}{12}$.

        And $\frac{3}{4} - \frac{1}{6} = \frac{9}{12} - \frac{2}{12} = \frac{7}{12}$.
        :::

        A calculator is fine for the multiplying. Choosing what to multiply is the skill.
      `,
      figure: {
        type: 'fraction-bar',
        bars: [{ parts: 12, segments: [{ n: 9, color: 'blue', label: '3/4' }, { n: 2, color: 'orange', label: '1/6' }] }],
        alt: 'A bar cut into twelve equal pieces. The first nine are shaded blue and labelled three quarters. The next two are shaded orange and labelled one sixth. Eleven of the twelve pieces are shaded.',
      },
    },
    {
      id: 'add-different',
      type: 'numeric',
      review: true,
      gen: genAddDifferent,
    },
    {
      id: 'of-amount',
      type: 'info',
      title: 'A fraction of an amount',
      text: r`
        You have ridden $\frac{3}{4}$ of a 20 km route. How far is that?

        Cut the 20 km into 4 equal parts: $20 \div 4 = 5$ km each. Take 3 of
        them: $3 \times 5 = 15$ km. **Divide by the bottom, multiply by the top.**

        In arithmetic, **"of" means multiply**. "3 lots of 20" is
        $3 \times 20$, and in the same way "$\frac{3}{4}$ of 20" is
        $\frac{3}{4} \times 20$. Multiplying first and dividing afterwards gives
        the same result: $3 \times 20 = 60$, and $60 \div 4 = 15$.
      `,
      figure: {
        type: 'fraction-bar', parts: 4, filled: 3, partLabel: '5', name: 'The whole route: 20 km', label: '15 km',
        alt: 'A bar that stands for the 20 kilometre route, cut into four equal parts of 5 kilometres each. Three parts are shaded: 15 kilometres.',
      },
    },
    {
      id: 'fraction-of',
      type: 'numeric',
      review: true,
      gen: genFractionOf,
    },
    {
      id: 'part-of-part',
      type: 'info',
      title: 'A part of a part',
      text: r`
        What is $\frac{2}{3}$ of $\frac{4}{5}$? "Of" still means multiply, so
        this is $\frac{2}{3} \times \frac{4}{5}$.

        Picture a field. $\frac{4}{5}$ of it is planted: 4 of the 5
        [columns]{.blue}. Then $\frac{2}{3}$ of the planted part is watered: 2 of
        the 3 [rows]{.orange}. The outlined block is planted **and** watered.

        The two cuts make $3 \times 5 = 15$ small pieces, all the same size, and
        the block holds $2 \times 4 = 8$ of them: $\frac{8}{15}$ of the field.

        :::key
        To multiply fractions, **multiply the tops** (the pieces in the block)
        and **multiply the bottoms** (the pieces in the whole). No common bottom
        number is needed.
        :::

        The answer is smaller than $\frac{4}{5}$: multiplying by a fraction
        below 1 takes only a part. Move the sliders to test other fractions.
      `,
      figure: {
        type: 'fraction-area', across: [4, 5], down: [2, 3],
        alt: 'A rectangle cut into five columns and three rows, fifteen small pieces. Four columns are shaded and two rows are kept; the block where they overlap is outlined and holds eight pieces.',
      },
    },
    {
      id: 'multiply',
      type: 'numeric',
      review: true,
      gen: genMultiply,
    },
    {
      id: 'how-many-fit',
      type: 'info',
      title: 'Dividing: how many fit?',
      text: r`
        $12 \div 3$ asks: how many 3s fit into 12? Dividing by a fraction asks
        the same question.

        How many glasses of $\frac{1}{4}$ litre can be filled from a 2-litre
        bottle? Each litre holds 4 quarters, so 2 litres hold $2 \times 4 = 8$.
        $$2 \div \frac{1}{4} = 2 \times 4 = 8$$
        Dividing by $\frac{1}{4}$ is the same as multiplying by 4.

        Notice that the answer, 8, is **bigger** than the 2 you started with.
        Dividing by a number below 1 asks how many small things fit, and many do.
      `,
      figure: {
        type: 'fraction-bar', parts: 4, wholes: 2, filled: 8, partLabel: ['1', '2', '3', '4', '5', '6', '7', '8'], name: 'Two litres, in quarter-litre glasses', label: '8 glasses',
        alt: 'Two bars side by side, one for each litre, each cut into four quarters. The eight quarters are numbered 1 to 8: eight glasses.',
      },
    },
    {
      id: 'divide-unit',
      type: 'numeric',
      gen: genDivideUnit,
    },
    {
      id: 'flip',
      type: 'info',
      title: 'Why "flip and multiply" works',
      text: r`
        Bigger glasses now: $\frac{3}{4}$ of a litre each. The 2-litre bottle
        still holds $2 \times 4 = 8$ quarters, and each glass takes 3 of them:
        $8 \div 3 = \frac{8}{3} = 2\frac{2}{3}$ glasses.

        "Times 4, then divide by 3" is multiplying by $\frac{4}{3}$, which is
        $\frac{3}{4}$ turned upside down: its **reciprocal**.
        $$2 \div \frac{3}{4} = 2 \times \frac{4}{3} = \frac{8}{3}$$

        :::key
        To divide by a fraction, multiply by its reciprocal: "flip and multiply".
        Only the fraction you divide **by** is flipped.
        :::

        :::example
        $\frac{1}{2} \div \frac{3}{8} = \frac{1}{2} \times \frac{8}{3} = \frac{8}{6}$, which simplifies to $\frac{4}{3}$.
        :::
      `,
      figure: {
        type: 'fraction-bar',
        bars: [{
          parts: 4, wholes: 2, show: 'none', name: 'Two litres, in glasses of three quarters of a litre',
          segments: [{ n: 3, color: 'blue', label: '1 glass' }, { n: 3, color: 'orange', label: '1 glass' }, { n: 2, color: 'green', label: '2/3 glass' }],
        }],
        alt: 'Two bars side by side, one for each litre, each cut into four quarters. The first three quarters are one glass, the next three are a second glass, and the last two quarters are two thirds of a third glass.',
      },
    },
    {
      id: 'divide',
      type: 'numeric',
      review: true,
      gen: genDivide,
    },
    {
      id: 'cancel',
      type: 'info',
      title: 'Cancelling: simplify before you multiply',
      text: r`
        Multiply $\frac{4}{9} \times \frac{3}{8}$ the long way and you get
        $\frac{12}{72}$, which then has to be simplified all the way down to $\frac{1}{6}$.

        There is a shortcut. The answer's top will be $4 \times 3$ and its bottom
        $9 \times 8$, so any top and any bottom may be divided by the same number
        **before** multiplying:

        - 4 (a top) and 8 (a bottom) both divide by 4, leaving 1 and 2.
        - 3 (a top) and 9 (a bottom) both divide by 3, leaving 1 and 3.

        $$\frac{\cancel{4}^{\,1}}{\cancel{9}_{\,3}} \times \frac{\cancel{3}^{\,1}}{\cancel{8}_{\,2}} = \frac{1 \times 1}{3 \times 2} = \frac{1}{6}$$

        This is **cancelling**: ordinary simplifying, done early while the
        numbers are small. It belongs to multiplying, and to dividing once you
        have flipped. Never cancel across a plus or a minus sign.
      `,
    },
    {
      id: 'cancel-practice',
      type: 'fill',
      gen: genCancel,
    },
    {
      id: 'which-method',
      type: 'bucket',
      title: 'Which rule when?',
      text: 'No working needed. **Which of these calculations need a common bottom number first?**',
      buckets: ['Common bottom number first', 'No common bottom needed'],
      items: [
        { text: r`$\frac{2}{3} + \frac{1}{4}$`, bucket: 0, why: 'Adding counts parts, and parts can only be counted together when they are the same size.' },
        { text: r`$\frac{5}{6} - \frac{1}{2}$`, bucket: 0, why: 'Subtracting also counts parts, so the parts must be the same size first.' },
        { text: r`$\frac{2}{3} \times \frac{1}{4}$`, bucket: 1, why: 'Multiplying is a part of a part: tops times tops, bottoms times bottoms.' },
        { text: r`$\frac{5}{6} \div \frac{1}{2}$`, bucket: 1, why: 'Dividing asks how many fit: flip the second fraction and multiply.' },
        { text: r`$\frac{3}{5}$ of 20`, bucket: 1, why: '"Of" means multiply: divide 20 by 5, then take 3 of the parts.' },
        { text: r`$\frac{3}{8} + \frac{1}{2}$`, bucket: 0, why: 'Eighths and halves are different sizes: rename the half as four eighths first.' },
      ],
      explain: `
        Only adding and subtracting count parts, so only they need the parts to
        be the same size. Multiplying is a part of a part, and dividing is "how
        many fit": neither needs a common bottom number.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: r`
        In your own words: why is $\frac{1}{2} + \frac{1}{3}$ **not**
        $\frac{2}{5}$, and what do you do instead?
      `,
      model: r`
        A half and a third are parts of different sizes, so "1 part plus 1 part"
        is not 2 of anything. Besides, $\frac{2}{5}$ is less than the half you
        started with, so it cannot be the total. First cut both into parts of the
        same size, then count: $\frac{3}{6} + \frac{2}{6} = \frac{5}{6}$.
      `,
    },
  ],
  recap: [
    'Only same-sized parts can be added or subtracted: rename both fractions with a common bottom number, then add or subtract the tops.',
    r`"Of" means multiply. $\frac{3}{4}$ of 20: divide by the bottom, multiply by the top.`,
    'To multiply fractions, multiply the tops and multiply the bottoms: the two cuts make that many small pieces. Cancel first to keep the numbers small.',
    'To divide by a fraction, ask how many fit: multiply by its reciprocal, the fraction turned upside down.',
  ],
  next: 'Next: decimals, which are fractions with 10, 100 or 1,000 at the bottom, written without the bar.',
};
