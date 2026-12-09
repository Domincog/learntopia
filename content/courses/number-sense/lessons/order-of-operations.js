// Number Sense · Lesson 2 · Which Step First?
import { r } from '../../../kit.js';

/** A 7-by-13 rectangle of tiles with a cut the learner can slide: 7 × 13 = 7 × (left) + 7 × (right). */
const ROWS = 7;
const COLS = 13;
const splitRectangle = {
  type: 'geo',
  x: [-1.2, COLS + 0.6], y: [-0.8, ROWS + 1.5], grid: true, height: 330,
  points: {
    A: { x: 0, y: 0, hidden: true },
    B: { x: COLS, y: 0, hidden: true },
    C: { x: COLS, y: ROWS, hidden: true },
    D: { x: 0, y: ROWS, hidden: true },
    S: { x: 6, y: ROWS, drag: true, color: 'orange', label: false, constrain: (p) => ({ x: Math.min(COLS - 1, Math.max(1, Math.round(p.x))), y: ROWS }) },
    T: { derive: (P) => ({ x: P.S.x, y: 0 }), hidden: true },
    L: { derive: (P) => ({ x: P.S.x / 2, y: ROWS + 0.75 }), hidden: true },
    R: { derive: (P) => ({ x: (P.S.x + COLS) / 2, y: ROWS + 0.75 }), hidden: true },
  },
  shapes: [
    { kind: 'polygon', pts: ['A', 'T', 'S', 'D'], color: 'blue' },
    { kind: 'polygon', pts: ['T', 'B', 'C', 'S'], color: 'green' },
    { kind: 'segment', pts: ['S', 'T'], color: 'ink', dashed: true },
    { kind: 'text', at: 'L', text: (g) => String(g.P.S.x) },
    { kind: 'text', at: 'R', text: (g) => String(COLS - g.P.S.x) },
    { kind: 'text', at: [-0.6, ROWS / 2], text: String(ROWS) },
  ],
  readouts: [
    { label: 'left piece', color: 'blue', value: (g) => `${ROWS} × ${g.P.S.x} = ${ROWS * g.P.S.x}` },
    { label: 'right piece', color: 'green', value: (g) => `${ROWS} × ${COLS - g.P.S.x} = ${ROWS * (COLS - g.P.S.x)}` },
    { label: 'together', value: (g) => `${ROWS * g.P.S.x} + ${ROWS * (COLS - g.P.S.x)} = ${ROWS * COLS}` },
  ],
  alt: 'A rectangle of tiles, 7 rows by 13 columns, cut by a vertical line into a left piece and a right piece. An orange point on the top edge moves the cut. Readouts give the number of tiles in each piece and their total, which is always 91.',
};

export default {
  id: 'order-of-operations',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Two calculators, two answers',
      text: r`
        Type **2 + 3 × 4 =** into two calculators. Many basic pocket calculators show **20**. Most phone calculators show **14**.

        **Which answer would a spreadsheet, a bank and a mathematician all give?**
      `,
      shuffle: false,
      options: [
        { text: '14', correct: true },
        { text: '20' },
        { text: 'Either: both are correct' },
      ],
      explain: r`
        14. Everyone who writes calculations down has agreed to multiply before adding: $3 \times 4 = 12,$ then $2 + 12 = 14.$

        The basic calculator is not broken. It works out each step the moment you press a key, so it has already added 2 and 3 before it sees the "× 4". This lesson is about that agreement: why it exists, and how to stay in charge of it. A calculator is welcome throughout, as long as you know which kind you are holding.
      `,
    },
    {
      id: 'teach-why',
      type: 'info',
      title: 'Why there has to be an agreement',
      text: r`
        A booking costs a fee of 2, plus 3 seats at 4 each. Written down: $2 + 3 \times 4.$

        The seats cost $3 \times 4 = 12,$ and with the fee that makes 14. Nobody would add the fee to the number of seats first. But a written calculation cannot explain itself, so everyone follows one rule:

        :::key
        **Multiply and divide before you add and subtract.**
        :::

        It is this way round because "so many lots of something" turn up everywhere: prices, wages, tiles. Three more:

        :::example
        $20 - 3 \times 4 = 20 - 12 = 8$

        $10 + 6 \div 2 = 10 + 3 = 13$

        $2 \times 5 + 3 \times 4 = 10 + 12 = 22$
        :::
      `,
    },
    {
      id: 'times-first',
      type: 'numeric',
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['plus-times', 'times-plus-times', 'minus-times', 'plus-divide']);
        if (kind === 'plus-times') {
          const a = rng.int(2, 9);
          const b = rng.int(2, 9);
          const c = rng.int(2, 9);
          return {
            text: r`Work it out: $$ ${a} + ${b} \times ${c} $$`,
            answer: a + b * c,
            wrong: [[(a + b) * c, r`That adds first. The multiplication comes first, wherever it stands: start with $${b} \times ${c}.$`]],
            hints: ['Which part is a multiplication? Do that part first.', r`$${b} \times ${c} = ${b * c}.$ Now add the ${a}.`],
            explain: r`Multiply first: $${b} \times ${c} = ${b * c}.$ Then add: $${a} + ${b * c} = ${a + b * c}.$`,
          };
        }
        if (kind === 'times-plus-times') {
          const a = rng.int(2, 6);
          const b = rng.int(2, 9);
          const c = rng.int(2, 6);
          const d = rng.int(2, 9);
          return {
            text: r`Work it out: $$ ${a} \times ${b} + ${c} \times ${d} $$`,
            answer: a * b + c * d,
            wrong: [[(a * b + c) * d, r`That works straight along the line. Both multiplications come before the addition: $${a} \times ${b}$ and $${c} \times ${d}.$`]],
            hints: ['There are two multiplications. Work out each one before you add.', r`$${a} \times ${b} = ${a * b}$ and $${c} \times ${d} = ${c * d}.$`],
            explain: r`Multiply first, twice: $${a} \times ${b} = ${a * b}$ and $${c} \times ${d} = ${c * d}.$ Then add: $${a * b} + ${c * d} = ${a * b + c * d}.$`,
          };
        }
        if (kind === 'minus-times') {
          const b = rng.int(2, 5);
          const c = rng.int(2, 6);
          const a = b * c + rng.int(2, 12);
          return {
            text: r`Work it out: $$ ${a} - ${b} \times ${c} $$`,
            answer: a - b * c,
            wrong: [[(a - b) * c, r`That subtracts first. The multiplication comes first, wherever it stands: start with $${b} \times ${c}.$`]],
            hints: ['Which part is a multiplication? Do that part first.', r`$${b} \times ${c} = ${b * c}.$ Now take that away from ${a}.`],
            explain: r`Multiply first: $${b} \times ${c} = ${b * c}.$ Then subtract: $${a} - ${b * c} = ${a - b * c}.$`,
          };
        }
        const c = rng.int(2, 6);
        const q = rng.int(2, 9);
        const b = c * q;
        const a = c * rng.int(1, 4);
        return {
          text: r`Work it out: $$ ${a} + ${b} \div ${c} $$`,
          answer: a + q,
          wrong: [[(a + b) / c, r`That adds first. The division comes first, wherever it stands: start with $${b} \div ${c}.$`]],
          hints: ['Which part is a division? Do that part first.', r`$${b} \div ${c} = ${q}.$ Now add the ${a}.`],
          explain: r`Divide first: $${b} \div ${c} = ${q}.$ Then add: $${a} + ${q} = ${a + q}.$`,
        };
      },
    },
    {
      id: 'teach-brackets',
      type: 'info',
      title: 'Brackets: do this first',
      text: r`
        Sometimes the adding really should come first. Three friends each pay 12 for a ticket and 3 for a drink. Each of them pays $12 + 3,$ and there are 3 of them.

        **Brackets** (also called parentheses) wrap the part to work out first:

        $$ 3 \times (12 + 3) = 3 \times 15 = 45 $$

        Without the brackets, $3 \times 12 + 3$ would be $36 + 3 = 39$: three tickets and only one drink.

        :::key
        1. Brackets first.
        2. Then multiply and divide.
        3. Then add and subtract.
        :::
      `,
    },
    {
      id: 'brackets-check',
      type: 'fill',
      plain: true,
      text: 'The same numbers, with and without brackets. **Work out both.**',
      template: r`
        $18 - 2 \times 5 =$ [[8]]

        $(18 - 2) \times 5 =$ [[80]]
      `,
      hints: [
        'In the first line there are no brackets, so the multiplication goes first.',
        r`First line: $2 \times 5 = 10,$ then $18 - 10.$ Second line: $18 - 2 = 16,$ then $16 \times 5.$`,
      ],
      explain: r`Without brackets the multiplication goes first: $18 - 10 = 8.$ With brackets the subtraction goes first: $16 \times 5 = 80.$ The brackets changed the answer tenfold.`,
    },
    {
      id: 'teach-ltr',
      type: 'info',
      title: 'On the same level, left to right',
      text: r`
        Multiplying and dividing are partners on one level. Adding and subtracting are partners on another. When a calculation has only partners in it, work **from left to right**:

        $$ 12 - 5 + 2 = 7 + 2 = 9 $$

        $$ 24 \div 4 \times 2 = 6 \times 2 = 12 $$

        :::warn
        If you learned a word such as BODMAS or PEMDAS at school, do not read too much into the order of its letters. Adding does not come before subtracting, and multiplying does not come before dividing. Doing $5 + 2$ first in the top line gives 5, which is wrong.
        :::
      `,
    },
    {
      id: 'ltr-check',
      type: 'numeric',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['sub-add', 'div-mul', 'sub-sub']);
        if (kind === 'sub-add') {
          const b = rng.int(3, 9);
          const c = rng.int(2, 8);
          const a = b + c + rng.int(2, 9);
          return {
            text: r`Work it out: $$ ${a} - ${b} + ${c} $$`,
            answer: a - b + c,
            wrong: [[a - (b + c), r`That does $${b} + ${c}$ first. Adding does not outrank subtracting: start from the left with $${a} - ${b}.$`]],
            hints: ['Adding and subtracting are on the same level. Which one stands further left?', r`Start with $${a} - ${b} = ${a - b}.$`],
            explain: r`Left to right: $${a} - ${b} = ${a - b},$ then $${a - b} + ${c} = ${a - b + c}.$`,
          };
        }
        if (kind === 'div-mul') {
          const b = rng.int(2, 5);
          const c = rng.int(2, 5);
          const q = rng.int(2, 6);
          const a = b * c * q;
          return {
            text: r`Work it out: $$ ${a} \div ${b} \times ${c} $$`,
            answer: (a / b) * c,
            wrong: [[q, r`That does $${b} \times ${c}$ first. Multiplying does not outrank dividing: start from the left with $${a} \div ${b}.$`]],
            hints: ['Multiplying and dividing are on the same level. Which one stands further left?', r`Start with $${a} \div ${b} = ${a / b}.$`],
            explain: r`Left to right: $${a} \div ${b} = ${a / b},$ then $${a / b} \times ${c} = ${(a / b) * c}.$`,
          };
        }
        const c = rng.int(2, 6);
        const b = c + rng.int(2, 8);
        const a = b + c + rng.int(1, 9);
        return {
          text: r`Work it out: $$ ${a} - ${b} - ${c} $$`,
          answer: a - b - c,
          wrong: [[a - (b - c), r`That does $${b} - ${c}$ first. Start from the left with $${a} - ${b},$ then take away the ${c} as well.`]],
          hints: ['Two subtractions: work from the left.', r`Start with $${a} - ${b} = ${a - b}.$`],
          explain: r`Left to right: $${a} - ${b} = ${a - b},$ then $${a - b} - ${c} = ${a - b - c}.$`,
        };
      },
    },
    {
      id: 'teach-notation',
      type: 'info',
      title: 'Four operations, several ways to write them',
      text: r`
        Each operation has a name for its result, and multiplying and dividing can be written in more than one way.

        | Operation | Written | The result is the |
        |---|---|---|
        | add | $12 + 4$ | **sum** |
        | subtract | $12 - 4$ | **difference** |
        | multiply | $12 \times 4$ or $12 \cdot 4$ | **product** |
        | divide | $12 \div 4$ or $12 / 4$ or $\dfrac{12}{4}$ | **quotient** |

        The raised dot means "times", just as × does, and a keyboard uses an asterisk: 12 * 4. The slash and the bar in $\frac{12}{4}$ are both read "divided by". A long bar also works like brackets: finish the top, finish the bottom, then divide.

        $$ \frac{12 + 4}{4} = \frac{16}{4} = 4 $$
      `,
    },
    {
      id: 'words-match',
      type: 'match',
      text: 'Match each description with its value.',
      pairs: [
        ['the sum of 12 and 3', '15'],
        ['the difference of 12 and 3', '9'],
        ['the product of 12 and 3', '36'],
        ['the quotient of 12 and 3', '4'],
        [r`$\dfrac{12 + 3}{3}$`, '5'],
      ],
      explain: r`Sum: $12 + 3 = 15.$ Difference: $12 - 3 = 9.$ Product: $12 \times 3 = 36.$ Quotient: $12 \div 3 = 4.$ And the bar acts as brackets: $(12 + 3) \div 3 = 15 \div 3 = 5.$`,
    },
    {
      id: 'teach-any-order',
      type: 'info',
      title: 'Any order you like, for + and ×',
      text: r`
        4 rows of 6 chairs and 6 rows of 4 chairs are the same 24 chairs. **Move the slider between 4 rows and 6 rows** to see it.

        **Adding and multiplying give the same result in any order:** $4 \times 6 = 6 \times 4$ and $19 + 6 = 6 + 19.$

        So you may pick the easy route: $25 \times 7 \times 4 = 25 \times 4 \times 7 = 100 \times 7 = 700.$

        Subtracting and dividing are different: $8 - 3$ is not $3 - 8,$ and $8 \div 2$ is not $2 \div 8.$
      `,
      figure: {
        type: 'dot-rectangles', n: 24, rows: 4, maxRows: 8, collect: false,
        alt: '24 dots arranged in equal rows. A slider changes the number of rows: 4 rows of 6 and 6 rows of 4 use exactly the same dots.',
      },
    },
    {
      id: 'any-order-check',
      type: 'multi',
      review: true,
      columns: 1,
      text: 'Which of these swaps are **safe**: certain to leave the answer unchanged?',
      options: [
        { text: r`$19 + 6$ becomes $6 + 19$`, correct: true },
        { text: r`$5 \times 12$ becomes $12 \times 5$`, correct: true },
        { text: r`$4 \times 9 \times 25$ becomes $4 \times 25 \times 9$`, correct: true },
        { text: r`$20 - 5$ becomes $5 - 20$`, why: 'Taking 5 from 20 leaves 15. Taking 20 from 5 is a different calculation, with a different answer.' },
        { text: r`$20 \div 5$ becomes $5 \div 20$`, why: '20 shared among 5 gives 4 each. 5 shared among 20 gives each only a small part of one.' },
      ],
      explain: 'Additions can be reordered, and so can multiplications. Subtraction and division care which number comes first.',
    },
    {
      id: 'teach-split',
      type: 'info',
      title: 'Split a multiplication',
      text: r`
        7 rows of 13 tiles: how many tiles? Cut the rectangle into two pieces that are easy to work out.

        **Drag the orange point** to move the cut. Wherever it goes, the two pieces add up to the same total. The cut at 10 is the handy one:

        $$ 7 \times 13 = 7 \times 10 + 7 \times 3 $$

        $$ = 70 + 21 = 91 $$

        A number just below a round one splits with a subtraction: $7 \times 98$ is $7 \times 100$ with a strip of $7 \times 2$ cut off, so $700 - 14 = 686.$
      `,
      figure: splitRectangle,
    },
    {
      id: 'split-practice',
      type: 'numeric',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['below', 'above', 'tens']);
        const k = rng.int(3, 9);
        if (kind === 'below') {
          const d = rng.int(1, 3);
          const m = 100 - d;
          return {
            text: r`Split it into easy pieces and work it out in your head: $$ ${k} \times ${m} $$`,
            answer: k * m,
            wrong: [
              [100 * k + k * d, r`$${k} \times ${m}$ must be less than $${k} \times 100.$ Take the strip of $${k} \times ${d}$ off; do not add it.`],
              [100 * k - d, r`The strip cut off has ${k} rows of ${d}: that is $${k} \times ${d} = ${k * d},$ not ${d}.`],
            ],
            hints: [`${m} is 100 take away ${d}.`, r`$${k} \times 100 = ${100 * k}$ and $${k} \times ${d} = ${k * d}.$`],
            explain: r`$${k} \times ${m} = ${k} \times 100 - ${k} \times ${d} = ${100 * k} - ${k * d} = ${k * m}.$`,
          };
        }
        if (kind === 'above') {
          const d = rng.int(2, 4);
          const m = 100 + d;
          return {
            text: r`Split it into easy pieces and work it out in your head: $$ ${k} \times ${m} $$`,
            answer: k * m,
            wrong: [[100 * k + d, r`Both pieces have ${k} rows. The small piece is $${k} \times ${d} = ${k * d},$ not ${d}.`]],
            hints: [`${m} is 100 and ${d} more.`, r`$${k} \times 100 = ${100 * k}$ and $${k} \times ${d} = ${k * d}.$`],
            explain: r`$${k} \times ${m} = ${k} \times 100 + ${k} \times ${d} = ${100 * k} + ${k * d} = ${k * m}.$`,
          };
        }
        const t = rng.int(2, 6);
        const u = rng.int(2, 4);
        const m = 10 * t + u;
        return {
          text: r`Split it into easy pieces and work it out in your head: $$ ${k} \times ${m} $$`,
          answer: k * m,
          wrong: [[10 * t * k + u, r`Both pieces have ${k} rows. The small piece is $${k} \times ${u} = ${k * u},$ not ${u}.`]],
          hints: [`${m} is ${10 * t} and ${u} more.`, r`$${k} \times ${10 * t} = ${10 * t * k}$ and $${k} \times ${u} = ${k * u}.$`],
          explain: r`$${k} \times ${m} = ${k} \times ${10 * t} + ${k} \times ${u} = ${10 * t * k} + ${k * u} = ${k * m}.$`,
        };
      },
    },
    {
      id: 'teach-undo',
      type: 'info',
      title: 'Every operation can be undone',
      text: r`
        Adding and subtracting undo each other. So do multiplying and dividing.

        | Do | Undo |
        |---|---|
        | $37 + 15 = 52$ | $52 - 15 = 37$ |
        | $8 \times 6 = 48$ | $48 \div 6 = 8$ |

        That gives you a way to check an answer. Is $91 \div 7 = 13$ right? Multiply back: $7 \times 13 = 91.$ Yes.

        It is also how to work backwards. A parcel costs 30 **after** a delivery charge of 4 was added, so before the charge it cost $30 - 4 = 26.$ When two things were done, undo the last one first, the way shoes come off before socks.
      `,
    },
    {
      id: 'undo-machine',
      type: 'interact',
      title: 'Work backwards',
      text: `
        Someone thinks of a number, **multiplies it by 3**, then **adds 4**, and ends up with 19.

        **Undo the two steps, one move at a time, to find the number they started with.**
      `,
      widget: { type: 'op-machine', mode: 'undo', ops: ['*3', '+4'], input: 5, symbol: '?' },
      check: (s) => {
        if (s.solved) return true;
        if (!s.done) return 'Keep going: make one move for each step that was done.';
        if (s.moves[0] === '/3') return 'You divided first. Adding 4 was the last thing done to the number, so it is the first thing to undo.';
        if (s.moves.includes('+4') || s.moves.includes('*3')) return 'One of your moves repeats a step instead of undoing it. Subtracting undoes adding; dividing undoes multiplying.';
        return 'Look at the test under the machine: your number does not come out as 19. Press Reset and try different moves.';
      },
      solution: { moves: ['-4', '/3'] },
      hints: [
        'What was the very last thing done to the number? Undo that first.',
        'The last step added 4, so start with "− 4". That takes 19 back to 15.',
      ],
      explain: r`The last step was "add 4", so undo it first: $19 - 4 = 15.$ Then undo "multiply by 3": $15 \div 3 = 5.$ Check it forwards: $5 \times 3 = 15,$ and $15 + 4 = 19.$`,
    },
    {
      id: 'mixed',
      type: 'numeric',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['add-times-bracket', 'bracket-times-minus', 'minus-bracket-divide', 'times-minus-times', 'two-brackets']);
        const lead = 'Brackets, then × and ÷, then + and −. Work it out:';
        if (kind === 'add-times-bracket') {
          const a = rng.int(2, 9);
          const b = rng.int(2, 6);
          const d = rng.int(1, 5);
          const c = d + rng.int(2, 6);
          const m = c - d;
          return {
            text: r`${lead} $$ ${a} + ${b} \times (${c} - ${d}) $$`,
            answer: a + b * m,
            wrong: [[(a + b) * m, r`After the brackets, the multiplication comes before the addition: $${b} \times ${m}$ first.`]],
            hints: [r`Start inside the brackets: $${c} - ${d}.$`, r`That leaves $${a} + ${b} \times ${m}.$ Which part comes next?`],
            explain: r`Brackets: $${c} - ${d} = ${m}.$ Multiply: $${b} \times ${m} = ${b * m}.$ Add: $${a} + ${b * m} = ${a + b * m}.$`,
          };
        }
        if (kind === 'bracket-times-minus') {
          const a = rng.int(2, 8);
          const b = rng.int(2, 8);
          const c = rng.int(2, 5);
          const d = rng.int(1, 7);                          // (a + b) × c is at least 8, so nothing goes below zero
          const wrong = a + b * c - d;
          return {
            text: r`${lead} $$ (${a} + ${b}) \times ${c} - ${d} $$`,
            answer: (a + b) * c - d,
            wrong: wrong >= 0 ? [[wrong, r`That skips the brackets. Work out $${a} + ${b}$ first, then multiply.`]] : [],
            hints: [r`Start inside the brackets: $${a} + ${b}.$`, r`That leaves $${a + b} \times ${c} - ${d}.$ Which part comes next?`],
            explain: r`Brackets: $${a} + ${b} = ${a + b}.$ Multiply: $${a + b} \times ${c} = ${(a + b) * c}.$ Subtract: $${(a + b) * c} - ${d} = ${(a + b) * c - d}.$`,
          };
        }
        if (kind === 'minus-bracket-divide') {
          const d = rng.int(2, 5);
          const q = rng.int(2, 5);
          const b = rng.int(1, d * q - 1);
          const c = d * q - b;
          const a = q + rng.int(3, 15);
          return {
            text: r`${lead} $$ ${a} - (${b} + ${c}) \div ${d} $$`,
            answer: a - q,
            wrong: [],
            hints: [r`Start inside the brackets: $${b} + ${c}.$`, r`That leaves $${a} - ${b + c} \div ${d}.$ The division comes before the subtraction.`],
            explain: r`Brackets: $${b} + ${c} = ${b + c}.$ Divide: $${b + c} \div ${d} = ${q}.$ Subtract: $${a} - ${q} = ${a - q}.$`,
          };
        }
        if (kind === 'times-minus-times') {
          const c = rng.int(2, 5);
          const d = rng.int(2, 5);
          const a = rng.int(3, 9);
          let b = rng.int(3, 9);
          while (a * b <= c * d) b += 1;
          return {
            text: r`${lead} $$ ${a} \times ${b} - ${c} \times ${d} $$`,
            answer: a * b - c * d,
            wrong: [[(a * b - c) * d, r`That works straight along the line. Both multiplications come before the subtraction.`]],
            hints: ['There are two multiplications. Work out each one before you subtract.', r`$${a} \times ${b} = ${a * b}$ and $${c} \times ${d} = ${c * d}.$`],
            explain: r`Multiply, twice: $${a} \times ${b} = ${a * b}$ and $${c} \times ${d} = ${c * d}.$ Subtract: $${a * b} - ${c * d} = ${a * b - c * d}.$`,
          };
        }
        const b = rng.int(1, 6);
        const a = b + rng.int(2, 6);
        const c = rng.int(1, 6);
        const d = rng.int(1, 6);
        const flat = a - b * c + d;
        return {
          text: r`${lead} $$ (${a} - ${b}) \times (${c} + ${d}) $$`,
          answer: (a - b) * (c + d),
          wrong: flat >= 0 && flat !== (a - b) * (c + d) ? [[flat, 'That skips the brackets. Work out each bracket first, then multiply the two results.']] : [],
          hints: ['Two pairs of brackets: work out each one first.', r`$${a} - ${b} = ${a - b}$ and $${c} + ${d} = ${c + d}.$`],
          explain: r`Brackets: $${a} - ${b} = ${a - b}$ and $${c} + ${d} = ${c + d}.$ Multiply: $${a - b} \times ${c + d} = ${(a - b) * (c + d)}.$`,
        };
      },
    },
    {
      id: 'place-brackets',
      type: 'choice',
      stretch: true,
      columns: 1,
      title: 'Put the brackets in',
      text: r`
        As it stands, this line is false:

        $$ 4 + 6 \times 5 - 3 = 47 $$

        **One pair of brackets makes it true. Where does it go?**
      `,
      options: [
        { text: r`$(4 + 6) \times 5 - 3$`, correct: true },
        { text: r`$4 + 6 \times (5 - 3)$`, why: r`$5 - 3 = 2,$ then $6 \times 2 = 12,$ then $4 + 12 = 16.$` },
        { text: r`$4 + (6 \times 5) - 3$`, why: r`The multiplication already comes first, so these brackets change nothing: $4 + 30 - 3 = 31.$` },
        { text: r`$(4 + 6 \times 5) - 3$`, why: r`Inside the brackets the multiplication still goes first: $4 + 30 = 34,$ then $34 - 3 = 31.$` },
      ],
      hints: ['Without brackets the line gives 31. To reach 47, something has to be added before it is multiplied.'],
      explain: r`$(4 + 6) \times 5 - 3 = 10 \times 5 - 3 = 50 - 3 = 47.$ Brackets earn their place only where they change which step is done first.`,
    },
  ],
  recap: [
    'Brackets first, then multiplying and dividing, then adding and subtracting.',
    'On the same level, work from left to right.',
    'Adding and multiplying can be done in any order. Subtracting and dividing cannot.',
    r`Split a hard multiplication into easy pieces: $7 \times 98 = 7 \times 100 - 7 \times 2.$`,
    'Each operation undoes its partner: adding and subtracting, multiplying and dividing.',
  ],
  next: 'Next: what is 3 − 8? Numbers below zero, and what a minus sign does to each operation.',
};
