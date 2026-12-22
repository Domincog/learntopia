// Number Sense · Lesson 10 · Powers and Roots
import { r } from '../../../kit.js';
import { withCommas, tex, written, SQUARES } from '../helpers-whole.js';

/** A list of [wrong value, message] without the right answer and without repeats (the first message wins). */
const distinct = (wrong, answer) => wrong.filter(([v], i) => v !== answer && wrong.findIndex(([w]) => w === v) === i);

export default {
  id: 'powers-roots',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Fold it 42 times',
      columns: 1,
      text: `
        A sheet of office paper is about a tenth of a millimetre thick. Fold it in half and the stack is two sheets thick. Fold it again and it is four.

        Nobody can really fold a sheet more than a handful of times. But suppose you could. **How tall would the stack be after 42 folds?**
      `,
      shuffle: false,
      options: [
        { text: 'About as thick as a big book' },
        { text: 'About as tall as a house' },
        { text: 'About as tall as a mountain' },
        { text: 'It would reach the Moon', correct: true },
      ],
      explain: `
        It would reach past the Moon. Every fold doubles the stack, and 42 doublings turn one sheet into about 4.4 trillion layers. At a tenth of a millimetre each, that is about 440,000 km. The Moon is about 384,000 km away.

        Multiplying again and again grows faster than intuition expects. This lesson gives you a short way to write it, and a way to run it backwards.
      `,
    },
    {
      id: 'doubling',
      type: 'interact',
      graded: false,
      title: 'Double, and double again',
      text: `
        Start with one tile. Each step of the slider **doubles** everything on the table: the orange tiles are the new copy.

        **How many doublings does it take to pass 1,000 tiles?** Slide until you get there.
      `,
      widget: { type: 'power-blocks', mode: 'double', n: 1, range: [0, 10], power: false, unit: 'tiles' },
      check: (s) => s.value > 1000 || `${withCommas(s.value)} ${s.value === 1 ? 'tile' : 'tiles'} so far. Keep doubling.`,
      solution: { n: 10 },
      explain: r`
        Ten doublings: $2 \times 2 \times 2 \times 2 \times 2 \times 2 \times 2 \times 2 \times 2 \times 2 = 1{,}024.$

        The first few doublings look harmless: 2, 4, 8, 16. Then the numbers run away. Ten more doublings would pass a million.
      `,
    },
    {
      id: 'teach-notation',
      type: 'info',
      title: 'A short way to write it',
      text: r`
        Writing ten 2s in a row is tiresome, so there is a shorthand: $2^{10},$ read "2 to the power 10".

        $$ 2^5 = \underbrace{2 \times 2 \times 2 \times 2 \times 2}_{\text{five 2s}} = 32 $$

        The big number is the **base**: the number being multiplied. The small raised number is the **power**, also called the **exponent**: how many copies of the base are multiplied together.

        :::warn
        $2^5$ is not $2 \times 5.$ Five 2s multiplied make 32; five 2s added make 10.
        :::

        Every ten doublings multiply by about a thousand: $2^{10}$ is about a thousand, $2^{20}$ about a million, $2^{30}$ about a billion. A calculator is fine for the multiplying, in this lesson as in the others.
      `,
    },
    {
      id: 'power-value',
      type: 'numeric',
      review: true,
      plain: true,
      gen: (rng) => {
        const [b, e] = rng.pick([[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [10, 3]]);
        const value = b ** e;
        const wrong = [[b * e, r`That is $${b} \times ${e}.$ The small number says how many ${b}s to multiply together, not what to multiply by.`]];
        if (e ** b !== value && e ** b !== b * e) wrong.push([e ** b, `The base, ${b}, is the number that gets multiplied. The power, ${e}, says how many copies of it there are.`]);
        return {
          text: r`What is the value of this power? $$ ${b}^{${e}} $$`,
          answer: value,
          wrong: wrong.filter(([v]) => v !== value),
          hints: [`It is ${e} copies of ${b}, multiplied together.`, r`$${written(b, e)}$`],
          explain: r`$${b}^{${e}} = ${written(b, e)} = ${tex(value)}.$`,
        };
      },
    },
    {
      id: 'teach-squares',
      type: 'info',
      title: 'Squares and cubes',
      text: r`
        Two powers have names of their own, and the pictures show why.

        - A square with 4 tiles along each side holds $4 \times 4 = 4^2 = 16$ tiles. $4^2$ is read "**4 squared**".
        - A cube with 4 small cubes along each edge holds $4 \times 4 \times 4 = 4^3 = 64$ of them. $4^3$ is read "**4 cubed**".

        **Move the slider, and switch between the square and the cube.** This is also why areas are measured in square metres, m², and volumes in cubic metres, m³.
      `,
      figure: {
        type: 'power-blocks', mode: 'square', n: 4, modes: ['square', 'cube'],
        alt: 'A square of tiles, 4 by 4, with the line 4 × 4 = 4 squared = 16 underneath. A slider changes the side, and two buttons switch between the square and a cube made of small cubes.',
      },
    },
    {
      id: 'squares-check',
      type: 'fill',
      plain: true,
      text: 'A square, a cube, and one in words. **Fill in the three answers.**',
      template: r`
        A square room measures 5 m by 5 m. Its area is $5^2 =$ [[25]] square metres.

        A crate is 3 boxes long, 3 wide and 3 high. It holds $3^3 =$ [[27]] boxes.

        "Ten squared" is [[100]].
      `,
      hints: [
        r`$5^2$ is $5 \times 5,$ not $5 \times 2.$`,
        r`$3^3$ is $3 \times 3 \times 3$: first $3 \times 3 = 9,$ then $9 \times 3.$`,
      ],
      explain: r`$5^2 = 5 \times 5 = 25.$ $3^3 = 3 \times 3 \times 3 = 27.$ Ten squared is $10 \times 10 = 100.$`,
    },
    {
      id: 'teach-ten',
      type: 'info',
      title: 'Powers of ten: count the zeros',
      text: r`
        With base 10, every extra copy adds one more zero.

        | Power | Multiplied out | Value | Name |
        |:-:|---|---:|---|
        | $10^1$ | $10$ | 10 | ten |
        | $10^2$ | $10 \times 10$ | 100 | hundred |
        | $10^3$ | $10 \times 10 \times 10$ | 1,000 | thousand |
        | $10^6$ | six 10s | 1,000,000 | million |
        | $10^9$ | nine 10s | 1,000,000,000 | billion |

        **The power counts the zeros.** And multiplying by $10^3$ is multiplying by 10 three times, so every digit moves three places to the left: $7 \times 10^3 = 7{,}000.$
      `,
    },
    {
      id: 'ten-check',
      type: 'fill',
      plain: true,
      text: 'The power counts the zeros. **Complete the three lines.**',
      template: r`
        $10^4 =$ [[10,000;10000]]

        A million is 10 to the power [[6]].

        $10^{12}$ is a 1 followed by [[12]] zeros. Its name is one [[million|billion|*trillion]].
      `,
      hints: [
        r`$10^4$ is a 1 followed by four zeros.`,
        'A million is 1,000,000. Count its zeros. And lesson 1 gave the names: million has 6 zeros, billion 9, trillion 12.',
      ],
      explain: r`$10^4 = 10{,}000.$ A million has six zeros, so it is $10^6.$ And $10^{12}$ is a 1 followed by twelve zeros: a trillion, which is a thousand billions.`,
    },
    {
      id: 'teach-sci',
      type: 'info',
      title: 'Scientific notation: big numbers made short',
      text: r`
        A very large number can be written as a number between 1 and 10, times a power of ten. This is **scientific notation**.

        :::example
        $2.4 \times 10^{18}$ means: multiply 2.4 by 10, eighteen times. The first "times 10" makes 24. Each of the other seventeen adds a zero. So it is **24 followed by 17 zeros**.

        Going the other way: the Sun is about 150,000,000 km away. Put a decimal point after the first digit, 1.5, and count the places it would have to move back: 8. So the distance is $1.5 \times 10^8$ km.
        :::

        The power tells you the size at a glance, and a bigger power always beats a bigger front number: $2 \times 10^9$ is far more than $9 \times 10^6.$ A calculator may show $2.4 \times 10^{18}$ as "2.4E18".
      `,
    },
    {
      id: 'sci-notation',
      type: 'numeric',
      review: true,
      plain: true,   // the ordinary number, not the question typed back as 2.4*10^6
      gen: (rng) => {
        const tenths = rng.pick([12, 15, 24, 36, 45, 63, 72, 91, 20, 50, 80]);   // the front number, in tenths
        const p = rng.int(3, 7);
        const whole = tenths % 10 === 0;
        const front = whole ? String(tenths / 10) : `${Math.floor(tenths / 10)}.${tenths % 10}`;
        const value = tenths * 10 ** (p - 1);
        const wrong = whole
          ? [[value / 10, `Count again: ${p} "times 10"s put ${p} zeros after the ${front}.`], [value * 10, `Count again: ${p} "times 10"s put ${p} zeros after the ${front}, and no more.`]]
          : [
            [value * 10, `The power counts the moves, not the zeros. The first "times 10" turns ${front} into ${tenths}, so only ${p - 1} zeros follow.`],
            [value / 10, `One move short. ${p} "times 10"s turn ${front} into ${tenths} followed by ${p - 1} zeros.`],
          ];
        return {
          text: r`Write $${front} \times 10^{${p}}$ as an ordinary number.`,
          answer: value,
          display: withCommas(value),
          wrong,
          hints: [
            `Multiplying by 10 moves every digit one place to the left. Do that ${p} times.`,
            whole ? `Each of the ${p} moves adds a zero after the ${front}.` : `The first move turns ${front} into ${tenths}. Each of the other ${p - 1} moves adds a zero.`,
          ],
          explain: whole
            ? r`Each "times 10" adds a zero, and there are ${p} of them: $${front} \times 10^{${p}} = ${tex(value)}.$`
            : r`The first "times 10" turns ${front} into ${tenths}. The other ${p - 1} each add a zero: $${front} \times 10^{${p}} = ${tex(value)}.$`,
        };
      },
    },
    {
      id: 'teach-small',
      type: 'info',
      title: 'Stepping down: zero and negative powers',
      text: r`
        Read this table from left to right. Each step takes 1 off the power and **divides the value by 10**.

        | $10^2$ | $10^1$ | $10^0$ | $10^{-1}$ | $10^{-2}$ | $10^{-3}$ |
        |:-:|:-:|:-:|:-:|:-:|:-:|
        | 100 | 10 | 1 | 0.1 | 0.01 | 0.001 |

        Nothing stops the pattern at $10^1.$ One more step gives $10^0 = 1,$ and after that come a tenth, a hundredth and a thousandth.

        :::key
        A negative power does not make a negative number. It makes a **small** one: $10^{-3}$ is one thousandth, and $5 \times 10^{-3} = 0.005.$
        :::
      `,
    },
    {
      id: 'small-match',
      type: 'match',
      text: 'Match each power of ten with its value.',
      pairs: [
        [r`$10^{2}$`, '100'],
        [r`$10^{0}$`, '1'],
        [r`$10^{-1}$`, '0.1'],
        [r`$10^{-3}$`, '0.001'],
        [r`$3 \times 10^{-2}$`, '0.03'],
      ],
      explain: r`Each step down in the power divides by 10. $10^0$ is 1, not 0. Negative powers give small numbers above zero: $10^{-1}$ is a tenth, $10^{-3}$ is a thousandth, and $3 \times 10^{-2}$ is 3 hundredths.`,
    },
    {
      id: 'teach-roots',
      type: 'info',
      title: 'Square roots: a square run backwards',
      text: r`
        A square of 49 tiles has 7 tiles along each side. Going from the area back to the side is taking the **square root**. Its sign is $\sqrt{\phantom{0}}$:

        $$ \sqrt{49} = 7 \quad\text{because}\quad 7^2 = 49 $$

        Squaring and taking the square root undo each other. The numbers with a whole-number root are the **perfect squares**. From $1^2$ to $10^2$ they are:

        **1, 4, 9, 16, 25, 36, 49, 64, 81, 100**

        A square root is not a half: $\sqrt{16}$ is 4, not 8.
      `,
      figure: {
        type: 'power-blocks', mode: 'square', n: 7, static: true,
        alt: 'A square of 49 tiles with 7 tiles along each side, and the line 7 × 7 = 7 squared = 49.',
      },
    },
    {
      id: 'between',
      type: 'interact',
      graded: false,
      title: 'Between two whole numbers',
      text: `
        Most numbers are not perfect squares. Here are **50 tiles**.

        **Find the biggest square that these tiles can fill completely.**
      `,
      widget: { type: 'power-blocks', mode: 'square', n: 4, total: 50, range: [1, 10] },
      check: (s) => {
        if (s.n === 7) return true;
        if (s.missing > 0) return `A side of ${s.n} needs ${s.n * s.n} tiles, and there are only 50. Try a smaller square.`;
        return `That square is full, but ${s.left} tiles are left over. Could a bigger square be filled?`;
      },
      solution: { n: 7 },
      explain: r`
        $7 \times 7 = 49$ uses all the tiles but one, and $8 \times 8 = 64$ would need 14 more. So a square made of exactly 50 tiles would have a side **between 7 and 8**: $\sqrt{50}$ is a little more than 7.

        A calculator gives $\sqrt{50} \approx 7.07.$ Trapping a root between two whole numbers first tells you whether to believe it.
      `,
    },
    {
      id: 'roots',
      type: 'fill',
      review: true,
      plain: true,
      gen: (rng) => {
        const n = rng.int(2, 10);
        const a = rng.int(2, 9);
        const N = rng.int(a * a + 1, (a + 1) * (a + 1) - 1);
        return {
          text: 'Find the first square root exactly. Estimate the second one without a calculator.',
          template: r`
            $\sqrt{${n * n}} =$ [[${n}]]

            $\sqrt{${N}}$ lies between the whole numbers [[${a}]] and [[${a + 1}]] (smaller one first).
          `,
          hints: [
            `Which number, multiplied by itself, gives ${n * n}?`,
            `Here are the first ten square numbers. Which two sit on either side of ${N}?\n\n${SQUARES.join(', ')}.`,
          ],
          explain: r`$${n} \times ${n} = ${n * n},$ so $\sqrt{${n * n}} = ${n}.$ And ${N} lies between $${a}^2 = ${a * a}$ and $${a + 1}^2 = ${(a + 1) * (a + 1)},$ so $\sqrt{${N}}$ lies between ${a} and ${a + 1}.`,
        };
      },
    },
    {
      id: 'teach-order',
      type: 'info',
      title: 'Where powers come in the order',
      text: r`
        Lesson 2 set the order of operations. Powers and roots slot in straight after brackets:

        :::key
        1. Brackets
        2. **Powers and roots**
        3. Multiply and divide
        4. Add and subtract
        :::

        :::example
        $2 \times 3^2 = 2 \times 9 = 18.$ The power belongs to the 3 alone.

        $(2 \times 3)^2 = 6^2 = 36.$ Brackets first, then the power.

        $5 + \sqrt{16} = 5 + 4 = 9.$
        :::

        That is why $2.4 \times 10^{18}$ needs no brackets: the power of ten is worked out before the multiplying.
      `,
    },
    {
      id: 'power-order',
      type: 'numeric',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['times-square', 'plus-square', 'bracket-square', 'times-ten', 'root-plus-square']);
        const lead = 'Work out the value.';
        if (kind === 'times-square') {
          const a = rng.int(2, 5);
          const b = rng.int(2, 5);
          return {
            text: r`${lead} $$ ${a} \times ${b}^2 $$`,
            answer: a * b * b,
            wrong: distinct([[(a * b) ** 2, `That multiplies first. The power belongs to the ${b} alone: square it, then multiply by ${a}.`], [a * b * 2, r`$${b}^2$ is $${b} \times ${b},$ not $${b} \times 2.$`]], a * b * b),
            hints: [r`The power comes before the multiplication. What is $${b}^2$?`],
            explain: r`Power first: $${b}^2 = ${b * b}.$ Then multiply: $${a} \times ${b * b} = ${a * b * b}.$`,
          };
        }
        if (kind === 'plus-square') {
          const a = rng.int(1, 9);
          const b = rng.int(2, 6);
          return {
            text: r`${lead} $$ ${a} + ${b}^2 $$`,
            answer: a + b * b,
            wrong: distinct([[(a + b) ** 2, `That adds first. The power belongs to the ${b} alone: square it, then add the ${a}.`], [a + b * 2, r`$${b}^2$ is $${b} \times ${b},$ not $${b} \times 2.$`]], a + b * b),
            hints: [r`The power comes before the addition. What is $${b}^2$?`],
            explain: r`Power first: $${b}^2 = ${b * b}.$ Then add: $${a} + ${b * b} = ${a + b * b}.$`,
          };
        }
        if (kind === 'bracket-square') {
          const a = rng.int(1, 5);
          const b = rng.int(1, 5);
          return {
            text: r`${lead} $$ (${a} + ${b})^2 $$`,
            answer: (a + b) ** 2,
            wrong: distinct([[a + b * b, 'Brackets first: add inside them, then square the result.'], [a * a + b * b, 'Brackets first: add inside them, then square the single number you get.'], [(a + b) * 2, 'Squaring multiplies a number by itself. It does not double it.']], (a + b) ** 2),
            hints: [r`Start inside the brackets: $${a} + ${b}.$`],
            explain: r`Brackets first: $${a} + ${b} = ${a + b}.$ Then the power: $${a + b}^2 = ${a + b} \times ${a + b} = ${(a + b) ** 2}.$`,
          };
        }
        if (kind === 'times-ten') {
          const a = rng.int(2, 9);
          const k = rng.int(2, 3);
          const c = rng.int(1, 9);
          return {
            text: r`${lead} $$ ${a} \times 10^${k} + ${c} $$`,
            answer: a * 10 ** k + c,
            wrong: [[(a * 10) ** k + c, r`That multiplies first. The power belongs to the 10 alone: $10^${k} = ${tex(10 ** k)}.$`], [a * 10 * k + c, r`$10^${k}$ is ${k} tens multiplied together, not $10 \times ${k}.$`]],
            hints: [r`Power first: what is $10^${k}$?`, r`Then multiply by ${a}, and add the ${c} last.`],
            explain: r`Power first: $10^${k} = ${tex(10 ** k)}.$ Multiply: $${a} \times ${tex(10 ** k)} = ${tex(a * 10 ** k)}.$ Add: $${tex(a * 10 ** k)} + ${c} = ${tex(a * 10 ** k + c)}.$`,
          };
        }
        const root = rng.int(2, 9);
        const a = rng.int(2, 5);
        return {
          text: r`${lead} $$ \sqrt{${root * root}} + ${a}^2 $$`,
          answer: root + a * a,
          wrong: distinct([[(root * root) / 2 + a * a, `A square root is not a half. Which number, multiplied by itself, gives ${root * root}?`], [root + a * 2, r`$${a}^2$ is $${a} \times ${a},$ not $${a} \times 2.$`]], root + a * a),
          hints: [`Work out the root and the power separately, then add.`, r`$\sqrt{${root * root}} = ${root}$ and $${a}^2 = ${a * a}.$`],
          explain: r`Root and power first: $\sqrt{${root * root}} = ${root}$ and $${a}^2 = ${a * a}.$ Then add: $${root} + ${a * a} = ${root + a * a}.$`,
        };
      },
    },
    {
      id: 'true-or-not',
      type: 'bucket',
      title: 'True or not?',
      text: 'One last sort. Each of the false ones is a slip that is easy to make.',
      buckets: ['True', 'Not true'],
      items: [
        { text: r`$72{,}000 = 7.2 \times 10^4$`, bucket: 0, why: 'Put the point after the 7. It would have to move back 4 places, so the power is 4.' },
        { text: r`$2^5 = 10$`, bucket: 1, why: r`$2^5$ is five 2s multiplied together: 32. Ten is $2 \times 5.$` },
        { text: r`$10^0 = 0$`, bucket: 1, why: r`Stepping down from $10^1 = 10$ divides by 10, which gives 1.` },
        { text: r`$10^{-2}$ is a negative number`, bucket: 1, why: 'It is 0.01: small, but above zero.' },
        { text: r`$\sqrt{36} = 6$`, bucket: 0 },
        { text: r`$\sqrt{16} = 8$`, bucket: 1, why: r`A square root is not a half. $4 \times 4 = 16,$ so $\sqrt{16} = 4.$` },
        { text: r`$\sqrt{50}$ is between 7 and 8`, bucket: 0 },
        { text: r`$5 \times 10^3 = 5{,}000$`, bucket: 0 },
      ],
      explain: r`A power counts copies multiplied together, so $2^5 = 32.$ Stepping the power of ten down gives $10^0 = 1$ and $10^{-2} = 0.01.$ A square root undoes a square: $\sqrt{16} = 4$ and $\sqrt{36} = 6,$ and since $7^2 = 49$ and $8^2 = 64,$ $\sqrt{50}$ lies between 7 and 8. And 72,000 is 7.2 with the point moved back four places: $7.2 \times 10^4.$`,
    },
  ],
  recap: [
    r`A power counts copies multiplied together: $2^5 = 2 \times 2 \times 2 \times 2 \times 2 = 32.$`,
    r`Powers of ten count zeros. Stepping the power down divides by ten, so $10^0 = 1$ and $10^{-3} = 0.001.$`,
    'Scientific notation writes a number of any size as a number between 1 and 10, times a power of ten.',
    r`A square root undoes a square: $\sqrt{49} = 7.$ For other numbers, trap the root between two whole numbers.`,
    'The order of operations in full: brackets, powers and roots, multiplying and dividing, adding and subtracting.',
  ],
  next: 'That completes Number Sense. You can now read and estimate numbers of any size, work below zero, handle fractions, decimals and percentages, compare with ratios and rates, and use powers and roots. Next in the Mathematics path is **Algebra Foundations**, where letters stand for numbers you do not know yet, and all of this is put to work.',
};
