// Number Sense · Lesson 3 · Below Zero
import { r } from '../../../kit.js';
import { paren } from '../helpers-whole.js';

/** A building in cross-section: floors above and below ground, numbered like lift buttons. */
const building = (() => {
  const floors = [2, 1, 0, -1, -2];
  const top = 22;
  const hgt = 40;
  const ground = top + 3 * hgt;
  let out = `<rect class="fill-gray-soft" x="0" y="${ground}" width="340" height="${2 * hgt + 16}" rx="6"/>`;
  floors.forEach((f, i) => {
    const y = top + i * hgt;
    out += `<rect class="${f < 0 ? 'fill-blue-soft' : 'fill-surface'} stroke-ink" stroke-width="2.5" x="120" y="${y}" width="120" height="${hgt}"/>`;
    out += `<circle class="${f === 0 ? 'fill-yellow' : f < 0 ? 'fill-blue' : 'fill-surface'} stroke-ink" stroke-width="2.5" cx="76" cy="${y + hgt / 2}" r="15"/>`;
    out += `<text class="fig-label" x="76" y="${y + hgt / 2 + 5}" text-anchor="middle"${f <= 0 ? ' style="fill: var(--on-color)"' : ''}>${f < 0 ? '−' + -f : f}</text>`;
  });
  out += `<line class="stroke-ink" stroke-width="3" stroke-linecap="round" x1="4" y1="${ground}" x2="336" y2="${ground}"/>`;
  out += `<text class="fig-label-sm" x="252" y="${top + 2.5 * hgt + 4}">ground floor</text>`;
  out += `<text class="fig-label-sm" x="252" y="${top + 3.5 * hgt + 4}">basement</text>`;
  out += `<text class="fig-label-sm" x="252" y="${top + 4.5 * hgt + 4}">car park</text>`;
  out += `<text class="fig-label-sm text-muted" x="252" y="${top + 0.5 * hgt + 4}">second floor</text>`;
  return out;
})();

const lineThroughZero = (extra = {}) => ({ type: 'number-line', min: -9, max: 9, step: 1, major: 1, ...extra });

export default {
  id: 'below-zero',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'How far apart?',
      text: `
        The summit of Mount Everest is about 8,849 m **above** sea level. The shore of the Dead Sea is about 430 m **below** sea level.

        **How much higher is the summit than the shore?**
      `,
      shuffle: false,
      options: [
        { text: '8,419 m' },
        { text: '8,849 m' },
        { text: '9,279 m', correct: true },
      ],
      explain: r`
        9,279 m. From the shore you climb 430 m just to get up to sea level, and then another 8,849 m: $8{,}849 + 430 = 9{,}279.$

        Heights below sea level are written with a minus sign: the shore is at $-430$ m. Finding a gap means subtracting, so this calculation was really $8{,}849 - (-430),$ and it turned into an addition. A calculator is fine for numbers of this size; what the signs mean is the part to learn.
      `,
    },
    {
      id: 'teach-where',
      type: 'info',
      title: 'Numbers below zero',
      text: r`
        Zero is not always the bottom. A number below zero is a **negative** number, written with a minus sign in front: $-2,$ read "minus two" or "negative two". Numbers above zero are **positive**.

        | Where | Zero is | A negative number |
        |---|---|---|
        | a lift | the ground floor | $-2$: two floors below ground |
        | temperature | water freezing | $-5$ °C: five degrees colder than that |
        | a bank account | nothing in it | $-200$: you owe 200 |
        | height | sea level | $-430$ m: 430 m below it |
      `,
      figure: {
        type: 'svg', viewBox: '0 0 340 244', maxWidth: 340, content: building,
        alt: 'A building cut open, with lift buttons beside each floor. Above ground: floors 2 and 1. At ground level: floor 0. Below ground: the basement, floor −1, and the car park, floor −2.',
      },
    },
    {
      id: 'match-contexts',
      type: 'match',
      text: 'Match each reading with what it means.',
      pairs: [
        [r`A freezer at $-18$ °C`, '18 degrees below freezing'],
        [r`An account balance of $-40$`, 'owing 40'],
        [r`A diver at $-12$ m`, '12 m under the surface'],
        [r`Lift button $-1$`, 'one floor below ground'],
      ],
      explain: 'The minus sign says "on the far side of zero": colder than freezing, less than nothing in the account, under the surface, below the ground floor.',
    },
    {
      id: 'teach-line',
      type: 'info',
      title: 'The number line through zero',
      text: r`
        Put every number on one line. Negative numbers run to the left of zero as mirror images of the positive ones: $-3$ is as far left of 0 as 3 is right of it. That distance, 3, is its **distance from zero** (also called its absolute value).

        **Further left always means less.** So $-8$ is less than $-3,$ even though 8 is more than 3: $-8$ °C is colder, and owing 8 is poorer than owing 3.

        Two signs say this briefly. $<$ reads "is less than" and $>$ reads "is greater than". The narrow end points at the smaller number:

        $$ -8 < -3 \qquad\qquad 2 > -5 $$
      `,
      figure: lineThroughZero({
        marks: [{ value: -8, label: '−8', color: 'blue' }, { value: -3, label: '−3', color: 'orange' }, { value: 3, label: '3', color: 'orange' }],
        alt: 'A number line from −9 to 9 with zero in the middle. The points −3 and 3 are marked at equal distances either side of zero. The point −8 is marked further left than −3.',
      }),
    },
    {
      id: 'compare',
      type: 'fill',
      text: 'Picture the number line: further left is less. **Choose the sign that makes each line true, then finish the sentence.**',
      template: r`
        $-9$ [[*<|>]] $-2$

        $1$ [[<|*>]] $-6$

        $-4$ [[*<|>]] $0$

        The distance of $-9$ from zero is [[9]].
      `,
      hints: [
        'Which of the two numbers lies further left on the line? That one is the smaller.',
        r`The narrow end of the sign points at the smaller number. $-9$ lies left of $-2,$ so $-9 < -2.$`,
      ],
      explain: r`$-9$ lies left of $-2,$ so it is less. 1 lies right of $-6,$ so it is greater. Every negative number lies left of 0. And $-9$ sits 9 steps from zero: a distance is never negative.`,
    },
    {
      id: 'teach-moves',
      type: 'info',
      title: 'Adding and subtracting are moves',
      text: r`
        On the number line, **adding moves you to the right and subtracting moves you to the left**, straight through zero.

        | Calculation | Start at | Move | Land on |
        |---|:-:|---|:-:|
        | $3 - 8$ | 3 | 8 left | $-5$ |
        | $-6 + 2$ | $-6$ | 2 right | $-4$ |
        | $-4 + 9$ | $-4$ | 9 right | 5 |
        | $-2 - 3$ | $-2$ | 3 left | $-5$ |

        A move that crosses zero is easier in two parts. For $3 - 8$: three steps reach 0, and the other five go on to $-5.$
      `,
      figure: lineThroughZero({
        marks: [{ value: 3, color: 'orange' }, { value: -5, color: 'orange' }, { value: -6, color: 'green' }, { value: -4, color: 'green' }],
        hops: [{ from: 3, to: -5, label: '− 8', color: 'orange' }, { from: -6, to: -4, label: '+ 2', color: 'green' }],
        alt: 'A number line from −9 to 9. An arrow labelled minus 8 goes from 3 to the left, through zero, to −5. A second arrow labelled plus 2 goes from −6 to the right, to −4.',
      }),
    },
    {
      id: 'cold-night',
      type: 'interact',
      title: 'A cold night',
      text: 'At dusk the temperature is 3 °C. Overnight it **falls by 7 degrees**. **Drag the point to the temperature at dawn.**',
      widget: lineThroughZero({ points: [{ id: 't', value: 3, color: 'orange' }] }),
      check: (s) => {
        if (s.t === -4) return true;
        if (s.t === 3) return 'A fall is a move to the left. Drag the point 7 steps that way.';
        if (s.t === 4) return 'That is 4 above zero. Three of the seven steps reach zero, and the other four go below it.';
        if (s.t > 3) return 'A fall takes the temperature down: move to the left, not to the right.';
        return s.t > -4 ? 'Not far enough. Count 7 steps to the left of 3.' : 'Too far. Count 7 steps to the left of 3.';
      },
      solution: { t: -4 },
      hints: ['Falling is subtracting: start at 3 and move 7 steps to the left.', 'Three steps reach zero. How many of the seven are still to go?'],
      explain: r`$3 - 7 = -4.$ Three of the seven steps reach zero, and the remaining four go below it: $-4$ °C at dawn.`,
    },
    {
      id: 'moves-practice',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['pos-minus', 'neg-plus-stay', 'neg-plus-cross', 'neg-minus']);
        let start; let move; let dir; let wrong; let explain;
        if (kind === 'pos-minus') {
          const a = rng.int(1, 7);
          const b = a + rng.int(1, 9);
          start = a; move = b; dir = 'left';
          wrong = [
            [b - a, `The size is right, but the side of zero is not. From ${a}, the ${b} steps to the left pass zero and stop ${b - a} below it.`],
            [a + b, 'Subtracting is a move to the left, not to the right.'],
          ];
          explain = r`Start at ${a} and move ${b} steps to the left. It takes ${a} to reach zero, which leaves ${b - a} more below it: $${a} - ${b} = ${a - b}.$`;
        } else if (kind === 'neg-plus-stay') {
          const a = rng.int(3, 9);
          const b = rng.int(1, a - 1);
          start = -a; move = b; dir = 'right';
          wrong = [
            [-(a + b), 'Adding is a move to the right, towards zero here, not further left.'],
            [a - b, `The start is ${a} below zero, and a move of ${b} to the right does not reach zero. The answer keeps its minus sign.`],
            [a + b, `The start is ${a} below zero, not above it. Find $-${a}$ on the line first.`],
          ];
          explain = r`Start at $-${a}$ and move ${b} to the right. That is not enough to reach zero: $-${a} + ${b} = ${b - a}.$`;
        } else if (kind === 'neg-plus-cross') {
          const a = rng.int(1, 7);
          const b = a + rng.int(1, 8);
          start = -a; move = b; dir = 'right';
          wrong = [
            [-(a + b), 'Adding is a move to the right, not further left.'],
            [a - b, `It takes ${a} of the ${b} steps to reach zero, which leaves ${b - a} more above it. The answer is positive.`],
            [a + b, `The start is ${a} below zero, not above it. Find $-${a}$ on the line first.`],
          ];
          explain = r`Start at $-${a}$ and move ${b} steps to the right. It takes ${a} to reach zero, which leaves ${b - a} more above it: $-${a} + ${b} = ${b - a}.$`;
        } else {
          const a = rng.int(1, 5);
          const b = rng.int(1, 9 - a);
          start = -a; move = b; dir = 'left';
          wrong = [
            [a + b, 'The start is below zero and the move goes further down. The answer needs its minus sign.'],
            [b - a, 'Subtracting is a move to the left, further below zero, not back towards it.'],
          ];
          if (a !== b) wrong.push([a - b, 'Subtracting is a move to the left, further below zero, not back towards it.']);
          explain = r`Start at $-${a}$ and move ${b} to the left, further below zero: $-${a} - ${b} = ${-a - b}.$`;
        }
        const answer = dir === 'left' ? start - move : start + move;
        return {
          text: r`Find the start on the line, then move. $$ ${start} ${dir === 'left' ? '-' : '+'} ${move} $$`,
          figure: lineThroughZero({
            marks: [{ value: start, color: 'orange' }],
            alt: `A number line from −9 to 9 with every whole number marked. The starting number, ${start < 0 ? `minus ${-start}` : start}, is picked out.`,
          }),
          answer,
          wrong: wrong.filter(([v]) => v !== answer),
          hints: [
            `Start at ${start < 0 ? `$${start}$` : start}. ${dir === 'left' ? 'Subtracting moves to the left.' : 'Adding moves to the right.'}`,
            `Count ${move === 1 ? '1 step' : `${move} steps`} to the ${dir} from the marked point.`,
          ],
          explain,
        };
      },
    },
    {
      id: 'teach-two-signs',
      type: 'info',
      title: 'Adding or taking away a negative',
      text: r`
        Think of a negative number as a **debt**.

        - **Adding a debt** leaves you worse off: $5 + (-3)$ is the same as $5 - 3 = 2.$
        - **Taking away a debt** leaves you better off: $5 - (-3)$ is the same as $5 + 3 = 8.$

        The pattern agrees. Take away one less each time and the answer goes up by one. It keeps going up when you reach the negatives:

        | $5 - 2$ | $5 - 1$ | $5 - 0$ | $5 - (-1)$ | $5 - (-2)$ |
        |:-:|:-:|:-:|:-:|:-:|
        | 3 | 4 | 5 | 6 | 7 |

        The brackets do nothing but keep the two signs apart.
      `,
    },
    {
      id: 'two-signs-check',
      type: 'fill',
      plain: true,
      text: 'Each line has been rewritten with a single sign. **Finish all four.**',
      template: r`
        $6 + (-4) = 6 - 4 =$ [[2]]

        $6 - (-4) = 6 + 4 =$ [[10]]

        $-2 + (-5) = -2 - 5 =$ [[-7]]

        $-2 - (-5) = -2 + 5 =$ [[3]]
      `,
      hints: [
        'The rewriting is done for you. Each line is now a move on the number line: minus is left, plus is right.',
        r`$-2 - 5$: start at $-2$ and go 5 further left. $-2 + 5$: start at $-2$ and go 5 to the right, through zero.`,
      ],
      explain: r`Adding a negative is a move to the left; taking away a negative is a move to the right. The opening question was one of these: $8{,}849 - (-430) = 8{,}849 + 430 = 9{,}279.$`,
    },
    {
      id: 'two-signs',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['pos-minus-neg', 'pos-plus-neg', 'neg-minus-neg', 'neg-plus-neg']);
        const a = rng.int(1, 9);
        const b = kind === 'pos-plus-neg' || kind === 'neg-minus-neg' ? rng.intExcept(1, 9, [a]) : rng.int(1, 9);
        const take = 'Taking away a negative is the same as adding';
        const add = 'Adding a negative is the same as subtracting';
        let expr; let answer; let wrong; let explain;
        if (kind === 'pos-minus-neg') {
          expr = `${a} - (-${b})`; answer = a + b;
          wrong = [[a - b, r`${take}: $${a} - (-${b}) = ${a} + ${b}.$`]];
          explain = r`${take}: $${a} - (-${b}) = ${a} + ${b} = ${a + b}.$`;
        } else if (kind === 'pos-plus-neg') {
          expr = `${a} + (-${b})`; answer = a - b;
          wrong = [[a + b, r`${add}: $${a} + (-${b}) = ${a} - ${b}.$`], [b - a, r`Once it is rewritten as $${a} - ${b},$ start at ${a} and move ${b} to the left.`]];
          explain = r`${add}: $${a} + (-${b}) = ${a} - ${b} = ${a - b}.$`;
        } else if (kind === 'neg-minus-neg') {
          expr = `-${a} - (-${b})`; answer = -a + b;
          wrong = [[-a - b, r`${take}: $-${a} - (-${b}) = -${a} + ${b}.$`], [a - b, r`Once it is rewritten as $-${a} + ${b},$ start at $-${a}$ and move ${b} to the right.`]];
          explain = r`${take}: $-${a} - (-${b}) = -${a} + ${b} = ${-a + b}.$`;
        } else {
          expr = `-${a} + (-${b})`; answer = -a - b;
          wrong = [[-a + b, r`${add}: $-${a} + (-${b}) = -${a} - ${b}.$`], [a + b, 'Two debts added together make a bigger debt. The answer is below zero.']];
          explain = r`${add}: $-${a} + (-${b}) = -${a} - ${b} = ${-a - b}.$ Two debts added make a bigger debt.`;
        }
        return {
          text: r`Rewrite it with a single sign, then work it out. $$ ${expr} $$`,
          answer,
          wrong: wrong.filter(([v]) => v !== answer),
          hints: [
            'Adding a debt is a loss; taking away a debt is a gain.',
            kind.endsWith('minus-neg') ? r`$- (-${b})$ can be written $+ ${b}.$` : r`$+ (-${b})$ can be written $- ${b}.$`,
          ],
          explain,
        };
      },
    },
    {
      id: 'teach-times',
      type: 'info',
      title: 'Multiplying a negative',
      text: r`
        $3 \times (-2)$ is three lots of "2 below zero": three hops of 2 to the left, starting from zero.

        $$ 3 \times (-2) = (-2) + (-2) + (-2) $$

        $$ = -6 $$

        Multiplying works in either order, so $(-2) \times 3$ is $-6$ as well.

        :::key
        **A positive times a negative is negative.** Multiply the two distances from zero, $3 \times 2 = 6,$ then put the minus sign in front.
        :::
      `,
      figure: {
        type: 'number-line', min: -8, max: 2, step: 1, major: 1,
        marks: [{ value: -6, color: 'orange' }],
        hops: [{ from: 0, to: -2, label: '−2', color: 'orange' }, { from: -2, to: -4, label: '−2', color: 'orange' }, { from: -4, to: -6, label: '−2', color: 'orange' }],
        alt: 'A number line from −8 to 2. Three arrows, each 2 long, hop to the left from 0: to −2, to −4 and to −6.',
      },
    },
    {
      id: 'times-check',
      type: 'fill',
      plain: true,
      text: 'So many lots of a number below zero. **Fill in each product.**',
      template: r`
        $3 \times (-4) =$ [[-12]]

        $(-5) \times 2 =$ [[-10]]

        $7 \times (-1) =$ [[-7]]
      `,
      hints: [r`$3 \times (-4)$ is three hops of 4 to the left of zero.`, r`$(-5) \times 2$ is the same as $2 \times (-5)$: two hops of 5 to the left.`],
      explain: r`Three lots of $-4$ make $-12.$ Two lots of $-5$ make $-10,$ in either order. Seven lots of $-1$ make $-7.$`,
    },
    {
      id: 'teach-neg-neg',
      type: 'info',
      title: 'A negative times a negative',
      text: r`
        Read down the list. Each line has one fewer lot of $-2,$ so each answer is 2 **more** than the one above:

        | | |
        |---:|:--|
        | $2 \times (-2)$ | $= -4$ |
        | $1 \times (-2)$ | $= -2$ |
        | $0 \times (-2)$ | $= 0$ |
        | $(-1) \times (-2)$ | $= 2$ |
        | $(-2) \times (-2)$ | $= 4$ |
        | $(-3) \times (-2)$ | $= 6$ |

        The pattern cannot stop at zero, so **a negative times a negative is positive**. In money: if three debts of 2 are taken away from you, you are 6 better off.
      `,
    },
    {
      id: 'neg-neg-check',
      type: 'fill',
      plain: true,
      text: 'Watch the signs. **Fill in each product.**',
      template: r`
        $(-4) \times (-5) =$ [[20]]

        $(-1) \times (-7) =$ [[7]]

        $(-3) \times 2 =$ [[-6]]
      `,
      hints: ['Multiply the distances from zero first. Then ask: are the two signs the same or different?'],
      explain: r`$(-4) \times (-5) = 20$ and $(-1) \times (-7) = 7$: a negative times a negative is positive. $(-3) \times 2 = -6$: only one of the two is negative, so the product is too.`,
    },
    {
      id: 'teach-divide',
      type: 'info',
      title: 'Dividing, and one rule for both',
      text: r`
        Dividing undoes multiplying, so it has to follow the same signs.

        - $-12 \div 3 = -4,$ because $3 \times (-4) = -12.$
        - $12 \div (-3) = -4,$ because $(-3) \times (-4) = 12.$
        - $-12 \div (-3) = 4,$ because $(-3) \times 4 = -12.$

        :::key
        To multiply or divide, work with the distances from zero, then fix the sign. **Two signs the same: the answer is positive. Two different signs: it is negative.**
        :::

        This rule is for multiplying and dividing only. $-2 + (-5)$ is still $-7$: two debts added make a bigger debt.
      `,
    },
    {
      id: 'sign-rule',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      plain: true,
      gen: (rng) => {
        const kind = rng.pick(['pos*neg', 'neg*pos', 'neg*neg', 'neg/pos', 'pos/neg', 'neg/neg']);
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        const p = a * b;
        const same = kind === 'neg*neg' || kind === 'neg/neg';
        const times = kind.includes('*');
        const expr = {
          'pos*neg': r`${a} \times (-${b})`,
          'neg*pos': r`(-${a}) \times ${b}`,
          'neg*neg': r`(-${a}) \times (-${b})`,
          'neg/pos': r`-${p} \div ${b}`,
          'pos/neg': r`${p} \div (-${b})`,
          'neg/neg': r`-${p} \div (-${b})`,
        }[kind];
        const size = times ? p : a;
        const answer = same ? size : -size;
        return {
          text: r`Work it out. $$ ${expr} $$`,
          answer,
          wrong: [[-answer, same
            ? 'The size is right. Both numbers are negative: two signs the same give a positive answer.'
            : 'The size is right. One number is negative and the other is positive: two different signs give a negative answer.']],
          hints: [
            times ? r`First the distances from zero: $${a} \times ${b}.$` : r`First the distances from zero: $${p} \div ${b}.$`,
            'Now the sign. Are the two signs the same, or different?',
          ],
          explain: times
            ? r`The distances from zero give $${a} \times ${b} = ${p}.$ The two signs are ${same ? 'the same' : 'different'}, so the answer is ${same ? 'positive' : 'negative'}: $${answer}.$`
            : r`The distances from zero give $${p} \div ${b} = ${a}.$ The two signs are ${same ? 'the same' : 'different'}, so the answer is ${same ? 'positive' : 'negative'}: $${answer}.$ Check by multiplying back: $${paren(same ? -b : (kind === 'neg/pos' ? b : -b))} \times ${paren(answer)} = ${kind === 'pos/neg' ? p : -p}.$`,
        };
      },
    },
    {
      id: 'cold-snap',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      stretch: true,
      plain: true,
      title: 'A cold snap',
      unit: '°C',
      gen: (rng) => {
        const start = rng.pick([-6, -5, -4, -3, -2, -1, 1, 2, 3]);
        const fall = rng.int(2, 3);
        const hours = rng.int(2, 4);
        const low = start - fall * hours;
        const rise = rng.int(5, 12);
        const answer = low + rise;
        const once = start - fall + rise;
        return {
          text: r`
            At midnight the temperature is $${start}$ °C. It **falls ${fall} degrees every hour for ${hours} hours**, then **rises ${rise} degrees** by midday.

            What is the temperature at midday?
          `,
          answer,
          wrong: [
            [once, `The fall of ${fall} degrees happens ${hours} times, not once.`],
            [start + fall * hours + rise, 'A fall is a move to the left on the number line.'],
          ].filter(([v]) => v !== answer),
          hints: [
            r`The fall is ${hours} lots of $-${fall}.$ How much is that altogether?`,
            r`Start at $${start},$ move ${fall * hours} steps to the left, then ${rise} steps to the right.`,
          ],
          explain: r`The fall is ${hours} lots of $-${fall}$: $${hours} \times (-${fall}) = -${fall * hours}.$ From $${start}$ that goes down to $${low}.$ Then ${rise} steps to the right: $${low} + ${rise} = ${answer}.$`,
        };
      },
    },
  ],
  recap: [
    r`Negative numbers lie to the left of zero on the number line. Further left is less: $-8 < -3.$`,
    'Adding is a move to the right and subtracting is a move to the left, straight through zero.',
    r`Adding a negative is a move to the left; taking away a negative is a move to the right: $5 - (-3) = 5 + 3.$`,
    'When you multiply or divide, two signs the same give a positive answer and two different signs give a negative one.',
  ],
  next: 'Next: the numbers between the whole numbers. What does a fraction really say?',
};
