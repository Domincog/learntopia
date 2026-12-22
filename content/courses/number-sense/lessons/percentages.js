// Number Sense · Lesson 7 · Per Cent
import { r, num } from '../../../kit.js';
import { n, nt, pc, exact, percentByHand, percentHint, hundredSquare, BY_HEART, SHARE_WORDS } from '../helpers-percent.js';

const fracTex = ([a, b]) => `$\\frac{${a}}{${b}}$`;

/** "10% of 80 is 8 and 5% is half of that, 4, so 35% is 3 × 8 + 4": a percentage built from 10%, 5% and 1%. */
function builtUp(p, N) {
  const tens = Math.floor(p / 10);
  const rest = p % 10;
  const ten = N / 10;
  const one = N / 100;
  const facts = [];
  const sum = [];
  if (tens) { facts.push(`10% of ${n(N)} is ${n(ten)}`); sum.push(tens === 1 ? n(ten) : `${tens} × ${n(ten)}`); }
  if (rest === 5 && tens) { facts.push(`5% is half of that, ${n(ten / 2)}`); sum.push(n(ten / 2)); }
  else if (rest) { facts.push(`1% ${tens ? '' : `of ${n(N)} `}is ${n(one)}`); sum.push(rest === 1 ? n(one) : `${rest} × ${n(one)}`); }
  return `${facts.join(' and ')}, so ${p}% is ${sum.join(' + ')}`;
}

export default {
  id: 'percentages',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Which is more?',
      text: `
        The sign **%** is read "per cent". Here are two calculations to weigh up without a calculator.

        **Which is more: 8% of 25, or 25% of 8?**

        This is a guess. Nothing here has been taught yet.
      `,
      shuffle: false,
      options: [
        { text: '8% of 25' },
        { text: '25% of 8' },
        { text: 'They are the same', correct: true },
      ],
      explain: `
        They are the same: both are 2. And one of the two is much easier to see than the
        other, because 25% is a quarter, and a quarter of 8 is 2.

        By the end of this lesson you will know why the swap works, and how to find a
        percentage of any amount.
      `,
    },
    {
      id: 'meaning',
      type: 'info',
      title: 'Out of every hundred',
      text: r`
        **Per cent** means *out of every hundred*. (*Cent* comes from the Latin word for a
        hundred, as in *century*.)

        This square is cut into 100 small squares, and 37 of them are filled. That is
        **37%** of the square.

        - one small square is 1%
        - one full row of ten is 10%
        - the whole square is 100%: all of it

        So a percentage is a fraction with 100 as its bottom number: 37% is $\frac{37}{100}$.
      `,
      figure: hundredSquare(37, {
        static: true, show: [],
        alt: 'A square cut into 100 small squares in ten rows of ten. The first three rows and seven squares of the fourth row are filled: 37 squares.',
        caption: '37 of the 100 small squares: 37%',
      }),
    },
    {
      id: 'fill-35',
      type: 'interact',
      title: 'Fill the square',
      text: `
        A phone battery shows **35%**.

        **Fill the square to show 35%.** Tap a small square to fill every square up to it,
        or use the buttons underneath.
      `,
      widget: hundredSquare(0, { show: [], alt: 'A square cut into 100 small squares, to be filled.' }),
      check: (s) => {
        if (s.filled === 35) return true;
        if (s.filled === 53) return 'That is 53 squares: five full rows and three more. 35% is three full rows and five more.';
        if (s.filled === 0) return 'Nothing is filled yet. Each full row is 10%.';
        return `That is ${s.filled} small squares, so ${s.filled}%: too ${s.filled < 35 ? 'few' : 'many'}. Each full row is 10%, each small square is 1%.`;
      },
      solution: { filled: 35 },
      hints: ['One full row is 10 small squares: 10%.', 'Three full rows make 30%. Then five more small squares.'],
      explain: r`
        Three full rows are 30%, and five more small squares make 35%. That is 35 squares
        out of 100: $\frac{35}{100}$ of the square.
      `,
    },
    {
      id: 'teach-decimal',
      type: 'info',
      title: 'Decimals and percentages',
      text: r`
        One small square is one hundredth of the big square, and the lesson on decimals wrote
        one hundredth as 0.01. So 1% is 0.01, and 37% is 37 hundredths: 0.37.

        :::key
        - **Decimal to percentage:** multiply by 100.
        - **Percentage to decimal:** divide by 100.
        :::

        Multiplying by 100 moves every digit two places to the left; dividing moves them back.

        | Decimal | Percentage |
        |:--:|:--:|
        | 0.37 | 37% |
        | 0.07 | 7% |
        | 0.7 | 70% |
        | 0.125 | 12.5% |

        Look at the two middle rows. 0.7 is 7 *tenths*, which is 70 hundredths: 70%, not 7%.
        And 7% is 0.07, not 0.7.
      `,
    },
    {
      id: 'decimal-to-percent',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      unit: '%',
      gen: (rng) => {
        const kind = rng.pick(['tenths', 'tenths', 'small', 'small', 'two', 'two', 'half']);
        // k counts thousandths, so every value is exact
        let k;
        if (kind === 'tenths') k = rng.int(1, 9) * 100;
        else if (kind === 'small') k = rng.int(1, 9) * 10;
        else if (kind === 'two') k = (rng.int(1, 9) * 10 + rng.int(1, 9)) * 10;
        else k = rng.pick([125, 375, 625, 875, 45, 175, 25]);
        const d = k / 1000;
        const p = k / 10;
        const tenthsNote = kind === 'tenths' ? ` (${n(d)} is ${k / 100} tenths, which is ${p} hundredths.)` : '';
        return {
          text: `Write the decimal **${n(d)}** as a percentage.`,
          answer: p,
          wrong: [
            [d, 'That is the decimal again. The box already shows the % sign: multiply the decimal by 100.'],
            [exact(p / 10), `That moves the digits one place only. Per cent means hundredths, so multiply by 100: two places.`],
            [p * 10, 'That moves the digits three places. Multiplying by 100 moves them two.'],
          ],
          hints: ['Per cent means hundredths. How many hundredths is this decimal?', 'Multiply by 100: every digit moves two places to the left.'],
          explain: r`$${n(d)} \times 100 = ${n(p)}$, so ${n(d)} is **${pc(p)}**.${tenthsNote}`,
        };
      },
    },
    {
      id: 'percent-to-decimal',
      type: 'choice',
      gen: (rng) => {
        const kind = rng.pick(['single', 'single', 'two', 'tens', 'half']);
        const p = kind === 'single' ? rng.int(1, 9)
          : kind === 'two' ? rng.int(1, 9) * 10 + rng.int(1, 9)
            : kind === 'tens' ? rng.int(1, 9) * 10
              : rng.pick([12.5, 37.5, 2.5, 17.5]);
        const d = exact(p / 100);
        const tenth = exact(p / 10);
        const tenthWhy = p < 10
          ? `${n(tenth)} is ${p} tenths, which is ${p * 10} hundredths: ${p * 10}%. ${p}% is only ${p} hundredths.`
          : 'That divides by 10 only. Per cent means hundredths: divide by 100.';
        return {
          text: `Which decimal is the same as **${pc(p)}**?`,
          options: [
            { text: `$${num(d, 5)}$`, correct: true },
            { text: `$${num(tenth, 5)}$`, why: tenthWhy },
            { text: `$${num(p, 5)}$`, why: `That is only the number in front of the % sign. ${pc(p)} means ${n(p)} hundredths: divide by 100.` },
            { text: `$${num(exact(p / 1000), 5)}$`, why: 'That divides by 1,000. Per cent means hundredths: divide by 100.' },
          ],
          explain: r`Divide by 100: $${n(p)} \div 100 = ${num(d, 5)}$. Every digit moves two places to the right.`,
        };
      },
    },
    {
      id: 'teach-fractions',
      type: 'info',
      title: 'Fractions as percentages',
      text: r`
        To turn a fraction into a percentage, rename it with 100 at the bottom, as in the
        lesson on decimals. The top number is then the percentage.

        :::example
        $\frac{11}{20} = \frac{55}{100} = 55\%$, because $20 \times 5 = 100$ and $11 \times 5 = 55$.
        :::

        If the bottom number does not go into 100, divide the top by the bottom and multiply
        by 100: $\frac{3}{8} = 3 \div 8 = 0.375 = 37.5\%$.

        A handful turn up so often that they are worth knowing by heart:

        | Fraction | Decimal | Percentage |
        |:--:|:--:|:--:|
        | $\frac{1}{2}$ | 0.5 | 50% |
        | $\frac{1}{4}$ | 0.25 | 25% |
        | $\frac{3}{4}$ | 0.75 | 75% |
        | $\frac{1}{5}$ | 0.2 | 20% |
        | $\frac{1}{10}$ | 0.1 | 10% |
        | $\frac{1}{100}$ | 0.01 | 1% |
      `,
    },
    {
      id: 'by-heart',
      type: 'match',
      gen: (rng) => {
        const facts = rng.sample(BY_HEART, 4);
        const asDecimal = rng.bool(0.4);
        return {
          text: `Match each ${asDecimal ? 'decimal' : 'fraction'} with its percentage.`,
          pairs: facts.map((f) => [asDecimal ? `$${num(f.decimal)}$` : fracTex(f.frac), pc(f.percent)]),
          explain: asDecimal
            ? 'Multiply each decimal by 100: the digits move two places. 0.2 is 20% and 0.25 is 25%; 0.1 is 10% and 0.01 is 1%.'
            : r`A half is 50% and a quarter is half of that, 25%. A fifth is 20%, because five of them make the whole 100%. A tenth is 10% and a hundredth is 1%. A fifth is *not* 5%: that would be $\frac{5}{100}$.`,
        };
      },
    },
    {
      id: 'teach-one-in',
      type: 'info',
      title: '"1 in 4" and "1 in 20"',
      text: r`
        News reports and medicine leaflets often say **1 in 4** or **1 in 20** instead of
        giving a percentage. "1 in 4" means 1 out of every 4: the fraction $\frac{1}{4}$, which is 25%.

        :::example
        **1 in 20, as a percentage.** 1 ÷ 20 = 0.05, which is 5%. Quicker: 100 ÷ 20 = 5,
        because 1 in every 20 is 5 in every 100.

        **2%, as "1 in …".** 2% is 2 in every 100. Divide both by 2: 1 in every 50. Quicker:
        100 ÷ 2 = 50.
        :::

        The bigger the second number, the *smaller* the share. 1 in 200 is 0.5%, half of one
        per cent. 1 in 1,000 is only 0.1%.
      `,
      figure: hundredSquare(5, {
        static: true, show: [],
        alt: 'A square of 100 small squares with 5 filled.',
        caption: '5 small squares in the 100: the same share as 1 in every 20',
      }),
    },
    {
      id: 'one-in-n',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const story = rng.pick([
          ['A lottery says that', 'of its tickets wins a prize.', 'of its tickets win a prize.'],
          ['In a survey,', 'people say they cycle to work.', 'of the people say they cycle to work.'],
          ['A leaflet says that a side effect is felt by', 'people who take a medicine.', 'of the people who take a medicine.'],
          ['A factory finds that', 'of the light bulbs it makes is faulty.', 'of the light bulbs it makes are faulty.'],
        ]);
        if (rng.bool(0.6)) {
          const N = rng.pick([4, 5, 10, 20, 25, 50, 100, 200, 500, 1000]);
          const p = exact(100 / N);
          return {
            text: `${story[0]} **1 in ${n(N)}** ${story[1]}\n\n**What percentage is that?**`,
            answer: p,
            unit: '%',
            prefix: '',
            wrong: [
              [N, `1 in ${n(N)} is not ${n(N)}%. ${n(N)}% would be ${n(N)} in every 100. Here it is 1 in every ${n(N)}: divide 100 by ${n(N)}.`],
              [exact(1 / N), `That is the decimal for 1 ÷ ${n(N)}. The box already shows the % sign: multiply by 100.`],
            ],
            hints: [r`"1 in ${n(N)}" is the fraction $\frac{1}{${nt(N)}}$.`, `How many in every 100 is that? Divide 100 by ${n(N)}.`],
            explain: r`$\frac{1}{${nt(N)}} = 1 \div ${nt(N)} = ${num(1 / N, 5)}$, which is **${pc(p)}**. Quicker: $100 \div ${nt(N)} = ${num(p)}$.`,
          };
        }
        const p = rng.pick([1, 2, 4, 5, 10, 20, 25]);
        const N = 100 / p;
        return {
          text: `${story[0]} **${pc(p)}** ${story[2]}\n\n**That is 1 in how many?**`,
          answer: N,
          unit: '',
          prefix: '1 in',
          wrong: [
            [p, `${pc(p)} is ${p} in every 100, not 1 in ${p}. Divide both numbers by ${p} to get "1 in …".`],
            [100, p === 1 ? '' : `${pc(p)} is ${p} in every 100. For "1 in …", divide both numbers by ${p}.`],
          ].filter((w) => w[1]),
          hints: [`${pc(p)} means ${p} in every 100.`, `Divide both numbers by ${p}: 1 in every …`],
          explain: r`${pc(p)} is ${p} in every 100. $100 \div ${p} = ${N}$, so that is **1 in ${N}**.`,
        };
      },
    },
    {
      id: 'teach-build',
      type: 'info',
      title: 'A percentage of an amount: build it',
      text: `
        What is 35% of 80? Two percentages are easy to find for any amount:

        - **10%** is one tenth: divide by 10. 10% of 80 is 8.
        - **1%** is one hundredth: divide by 100. 1% of 80 is 0.8.

        Every other percentage can be built from these two.

        :::example
        **35% of 80.** 10% is 8, so 30% is three of those: 24. 5% is half of 10%: 4.
        So 35% is 24 + 4 = **28**.
        :::

        Here the whole square stands for 80. Fill it to 35% and check, then try another
        percentage.
      `,
      figure: hundredSquare(10, {
        whole: 80, show: ['percent'],
        alt: 'A hundred square whose whole stands for 80. Each row is worth 8 and each small square 0.8.',
      }),
    },
    {
      id: 'build-percent',
      type: 'fill',
      gen: (rng) => {
        const kind = rng.pick(['five', 'five', 'tens', 'ones']);
        const thing = rng.pick([
          (p, N) => `A shop asks for a deposit of **${p}%** on a sofa priced at **${n(N)}**. Build the deposit from 10%.`,
          (p, N) => `**${p}%** of the **${n(N)}** seats in a theatre are booked. Build the number of booked seats from 10%.`,
          (p, N) => `A water tank holds **${n(N)}** litres and is **${p}%** full. Build the amount of water in it from 10%.`,
        ]);
        if (kind === 'five') {
          const p = rng.pick([15, 35, 45, 65]);
          const N = rng.int(6, 30) * 20;
          const ten = N / 10;
          const k = (p - 5) / 10;
          return {
            text: thing(p, N),
            template: `10% of ${n(N)} is [[${ten}]].\n\n5% is half of that: [[${ten / 2}]].\n\nSo ${p}% of ${n(N)} is [[${(N * p) / 100}]].`,
            explain: `10% is ${n(N)} ÷ 10 = ${n(ten)}. Half of that is 5%: ${n(ten / 2)}. ${p}% is ${k === 1 ? 'one 10%' : `${k} lots of 10%`} and one 5%: ${k === 1 ? n(ten) : `${k} × ${n(ten)} = ${n(k * ten)}`}, and ${n(k * ten)} + ${n(ten / 2)} = **${n((N * p) / 100)}**.`,
          };
        }
        if (kind === 'tens') {
          const p = rng.pick([20, 30, 40, 60, 70]);
          const N = rng.int(8, 60) * 10;
          const ten = N / 10;
          return {
            text: thing(p, N),
            template: `10% of ${n(N)} is [[${ten}]].\n\n${p}% is ${p / 10} lots of 10%: [[${(N * p) / 100}]].`,
            explain: `10% is ${n(N)} ÷ 10 = ${n(ten)}, and ${p}% is ${p / 10} of those: ${p / 10} × ${n(ten)} = **${n((N * p) / 100)}**.`,
          };
        }
        const p = rng.pick([11, 12, 21, 31]);
        const N = rng.int(2, 12) * 100;
        const ten = N / 10;
        const one = N / 100;
        const tens = Math.floor(p / 10);
        const ones = p % 10;
        return {
          text: thing(p, N),
          template: `10% of ${n(N)} is [[${ten}]].\n\n1% of ${n(N)} is [[${one}]].\n\nSo ${p}% of ${n(N)} is [[${(N * p) / 100}]].`,
          explain: `10% is ${n(ten)} and 1% is ${n(one)}. ${p}% is ${tens === 1 ? 'one 10%' : `${tens} lots of 10%`} and ${ones === 1 ? 'one 1%' : `${ones} lots of 1%`}: ${n(tens * ten)} + ${n(ones * one)} = **${n((N * p) / 100)}**.`,
        };
      },
    },
    {
      id: 'teach-multiply',
      type: 'info',
      title: 'One step: multiply by the decimal',
      text: r`
        In the lesson *Fractions at Work*, "of" meant "multiply". It still does.
        35% is 0.35, so

        $$35\% \text{ of } 80 = 0.35 \times 80 = 28$$

        The same answer as before, in one step. With a calculator this is the quick way,
        and it copes with any percentage: 7% of 250 is $0.07 \times 250 = 17.5$.

        :::key Why the swap works
        8% of 25 is $\frac{8}{100} \times 25$, and 25% of 8 is $\frac{25}{100} \times 8$.
        Both are $8 \times 25 \div 100$, because numbers can be multiplied in any order.

        So 8% of 25 = 25% of 8 = a quarter of 8 = **2**. When a percentage looks awkward,
        try it the other way round.
        :::
      `,
    },
    {
      id: 'percent-of',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const small = rng.bool(0.4);
        const p = small ? rng.pick([3, 4, 6, 7, 8, 9]) : rng.pick([15, 20, 30, 35, 40, 45, 60, 70, 80, 12]);
        const N = small ? rng.pick([50, 150, 200, 250, 300, 350, 400, 450, 500, 600]) : rng.int(2, 30) * (p === 12 ? 50 : 20);
        const ans = exact((N * p) / 100);
        const d = exact(p / 100);
        const story = rng.pick(small ? [
          `A service charge of **${p}%** is added to a bill of **${n(N)}**. How much is the charge?`,
          `A bank pays **${p}%** interest a year on savings of **${n(N)}**. How much interest is that in a year?`,
          `What is **${p}% of ${n(N)}**?`,
        ] : [
          `In a sale, a shop takes **${p}%** off a coat priced at **${n(N)}**. How much is taken off?`,
          `**${p}%** of the **${n(N)}** people in a survey answer yes. How many people is that?`,
          `What is **${p}% of ${n(N)}**?`,
        ]);
        return {
          text: story,
          answer: ans,
          wrong: [
            [exact(ans * 10), `That is ten times too big: it uses ${num(d * 10)}, which is ${p * 10}%. As a decimal, ${p}% is ${num(d)}.`],
            [N * p, `That multiplies by ${p} itself. ${p}% is ${p} hundredths: multiply by ${num(d)}, or divide your answer by 100.`],
            [exact(N / p), `That divides ${n(N)} by ${p}. A percentage of an amount is a multiplication: ${num(d)} × ${n(N)}.`],
          ],
          hints: [
            p % 10 === 5 ? `Build it: 10% of ${n(N)} is ${n(N / 10)} and 5% is half of that, ${n(N / 20)}.`
              : `Build it: 10% of ${n(N)} is ${n(N / 10)} and 1% is ${n(N / 100)}.`,
            `Or multiply by the decimal: ${p}% is ${num(d)}.`,
          ],
          explain: r`$${num(d)} \times ${nt(N)} = ${nt(ans)}$. Built up instead: ${builtUp(p, N)} = **${n(ans)}**.`,
        };
      },
    },
    {
      id: 'swap',
      type: 'numeric',
      gen: (rng) => {
        const b = rng.pick([25, 25, 50, 50, 75, 20]);
        const a = b === 25 ? rng.pick([8, 12, 16, 28, 36, 44, 48, 64, 88])
          : b === 50 ? rng.pick([14, 18, 26, 34, 46, 62, 86])
            : b === 75 ? rng.pick([4, 8, 12, 16, 24, 32])
              : rng.pick([15, 35, 45, 55, 65, 85]);
        const ans = (a * b) / 100;
        return {
          text: `No calculator: **what is ${a}% of ${b}?**\n\nTry it the other way round.`,
          answer: ans,
          hints: [`Swap the two numbers: ${a}% of ${b} is the same as ${b}% of ${a}.`, `${b}% is ${SHARE_WORDS[b]}. What is ${SHARE_WORDS[b]} of ${a}?`],
          explain: `${a}% of ${b} = ${b}% of ${a}. And ${b}% is ${SHARE_WORDS[b]}: ${SHARE_WORDS[b]} of ${a} is **${n(ans)}**.`,
        };
      },
    },
    {
      id: 'teach-what-percent',
      type: 'info',
      title: 'What percentage is it?',
      text: r`
        30 of the 120 seats in a cinema are taken. What percentage is that? **Divide the part
        by the whole**, then turn the decimal into a percentage:

        $$30 \div 120 = 0.25 = 25\%$$

        The whole is the amount named after "of" or "out of".

        **By hand, count in lots of 10%.** 10% of 120 is 12, so 20% is 24. The other 6 is half
        of 12: 5%. Together that is 25%.

        **Over 100%.** A part is never more than 100% of its whole. But when you compare two
        separate amounts, the first can be the bigger one. A club had 120 members last year
        and has 150 now. The old 120 is 100% and the extra 30 is 25%, so this year's
        membership is **125%** of last year's. 200% of an amount is twice the amount.
      `,
      figure: hundredSquare(125, {
        squares: 2, static: true, show: ['decimal', 'percent'],
        alt: 'Two hundred squares side by side. The first is completely filled and 25 small squares of the second are filled: 125 small squares, where 100 make one whole.',
      }),
    },
    {
      id: 'what-percent',
      type: 'numeric',
      review: true,
      unit: '%',
      gen: (rng) => {
        const over = rng.bool(0.3);
        let whole;
        let p;
        let part;
        do {
          whole = rng.pick([20, 25, 40, 50, 60, 80, 120, 150, 200, 250, 300, 400, 500]);
          p = over ? rng.pick([110, 120, 125, 150, 175, 200, 250]) : rng.int(1, 19) * 5;
          part = (whole * p) / 100;
        } while (!Number.isInteger(part) || part < 2 || p === 50);
        const inverse = (whole / part) * 100;
        const close = (v, target) => Math.abs(v - target) < 0.6;
        if (over) {
          const story = rng.pick([
            `A museum had **${n(whole)}** visitors last Saturday and **${n(part)}** this Saturday.\n\n**This Saturday's number is what percentage of last Saturday's?**`,
            `A café sold **${n(whole)}** cups of coffee in March and **${n(part)}** in April.\n\n**April's sales are what percentage of March's?**`,
          ]);
          return {
            text: story,
            answer: p,
            wrong: [[p - 100, `That is how much *more* than before. The question asks for the whole of the new number as a percentage of the old one: it is more than the old number, so it is over 100%.`]],
            feedback: (v) => (close(v, inverse) ? `That divides ${n(whole)} by ${n(part)}. The amount after "of" is the one you divide by: ${n(part)} ÷ ${n(whole)}.`
              : Math.abs(v - p / 100) < 0.005 ? 'That is the decimal. The box already shows the % sign: multiply by 100.' : null),
            hints: ['Which amount comes after "of"? Divide by that one.', percentHint(part, whole)],
            explain: r`$${nt(part)} \div ${nt(whole)} = ${num(p / 100)}$, which is **${p}%**. It is over 100% because ${n(part)} is more than ${n(whole)}. By hand: ${percentByHand(part, whole)}.`,
          };
        }
        const story = rng.pick([
          `**${n(part)}** of the **${n(whole)}** seats on a train are taken.\n\n**What percentage of the seats is that?**`,
          `A student scores **${n(part)}** marks out of **${n(whole)}** in a test.\n\n**What percentage is that?**`,
          `**${n(part)}** of the **${n(whole)}** people at a meeting vote yes.\n\n**What percentage vote yes?**`,
        ]);
        return {
          text: story,
          answer: p,
          feedback: (v) => (close(v, inverse) ? `That divides the whole by the part. The whole, ${n(whole)}, is the one you divide by: ${n(part)} ÷ ${n(whole)}.`
            : Math.abs(v - p / 100) < 0.005 ? 'That is the decimal. The box already shows the % sign: multiply by 100.' : null),
          hints: ['Divide the part by the whole.', percentHint(part, whole)],
          explain: r`$${part} \div ${whole} = ${num(p / 100)}$, which is **${p}%**. By hand: ${percentByHand(part, whole)}.`,
        };
      },
    },
    {
      id: 'sort-half',
      type: 'bucket',
      title: 'Three ways to write one amount',
      text: 'Fractions, decimals and percentages are three ways of writing the same amounts. **Sort each one: is it less than a half, exactly a half, or more than a half?**',
      buckets: ['Less than a half', 'Exactly a half', 'More than a half'],
      items: [
        { text: '45%', bucket: 0 },
        { text: '$0.6$', bucket: 2, why: '0.6 is 6 tenths: 60%, which is more than 50%.' },
        { text: r`$\frac{3}{4}$`, bucket: 2 },
        { text: '$0.5$', bucket: 1 },
        { text: r`$\frac{1}{5}$`, bucket: 0, why: 'A fifth is 20%.' },
        { text: r`$\frac{50}{100}$`, bucket: 1 },
        { text: '$0.08$', bucket: 0, why: '0.08 is 8 hundredths: 8%.' },
        { text: '120%', bucket: 2, why: '120% is more than the whole, so certainly more than half of it.' },
      ],
      explain: r`
        Turn each one into a percentage and compare it with 50%: 0.6 is 60%, $\frac{3}{4}$ is 75%,
        $\frac{1}{5}$ is 20%, 0.08 is 8%, and both 0.5 and $\frac{50}{100}$ are exactly 50%.
      `,
    },
  ],
  recap: [
    r`Per cent means *out of every hundred*: 37% = $\frac{37}{100}$ = 0.37.`,
    'Decimal to percentage: multiply by 100. Percentage to decimal: divide by 100. For a fraction, rename it with 100 at the bottom, or divide the top by the bottom first.',
    r`Worth knowing by heart: $\frac{1}{2}$ = 50%, $\frac{1}{4}$ = 25%, $\frac{3}{4}$ = 75%, $\frac{1}{5}$ = 20%, $\frac{1}{10}$ = 10%. "1 in 20" is $\frac{1}{20}$ = 5%.`,
    'A percentage of an amount: build it from 10% and 1%, or multiply by the decimal (35% of 80 is 0.35 × 80).',
    'What percentage is one amount of another? Divide by the amount after "of", then multiply by 100. The answer can be over 100%.',
  ],
  next: 'Next: prices rise by 5%, a sale takes 20% off. How to work out a rise or a cut in one step, and why 10% up and then 10% down does not bring you back.',
};
