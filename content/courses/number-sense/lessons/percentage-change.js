// Number Sense · Lesson 8 · Up and Down by Per Cent
import { r, num } from '../../../kit.js';
import { n, nt, exact, percentByHand, percentHint, hundredSquare, percentLine, multiplier } from '../helpers-percent.js';

/** "10% of the old price is 72 ÷ 9 = 8, so 100% is 80": finding the old amount by hand from what is left. */
function backByHand(old, percent) {
  const now = 100 + percent;            // the new amount, as a percentage of the old one
  const next = exact(old * (now / 100));
  if (now === 50) return `${n(next)} is 50% of the old price, a half, so the old price is 2 × ${n(next)} = ${n(old)}`;
  if (now === 25) return `${n(next)} is 25% of the old price, a quarter, so the old price is 4 × ${n(next)} = ${n(old)}`;
  if (now === 150) return `${n(next)} is 150% of the old price, three halves, so one half is ${n(next)} ÷ 3 = ${n(old / 2)}, and the old price is 2 × ${n(old / 2)} = ${n(old)}`;
  if (now % 10 === 0) return `${n(next)} is ${now}% of the old price, so 10% of the old price is ${n(next)} ÷ ${now / 10} = ${n(old / 10)}, and 100% is ${n(old)}`;
  return `${n(next)} is ${now}% of the old price, so 25% of the old price is ${n(next)} ÷ ${now / 25} = ${n(old / 4)}, and 100% is ${n(old)}`;
}

/** The first move of the same method, as a hint. */
function backHint(next, percent) {
  const now = 100 + percent;
  const is = `${n(next)} is ${now}% of the old price`;
  if (now === 50) return `${is}, a half. What is the whole?`;
  if (now === 25) return `${is}, a quarter. What are four quarters?`;
  if (now === 75) return `${is}, three quarters. One quarter is ${n(next)} ÷ 3. What are four?`;
  if (now === 125) return `${is}, five quarters. One quarter is ${n(next)} ÷ 5. What are four?`;
  if (now === 150) return `${is}, three halves. One half is ${n(next)} ÷ 3. What are two?`;
  return `${is}, so 10% of the old price is ${n(next)} ÷ ${now / 10}. What is 100%?`;
}

export default {
  id: 'percentage-change',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Up 10%, down 10%',
      text: `
        A jacket is priced at **100**. The shop raises the price by **10%**. A month later,
        a sale takes **10% off** the new price.

        **What does the jacket cost now?** Go with your first instinct: this is a guess.
      `,
      shuffle: false,
      options: [
        { text: 'A little less than 100', correct: true },
        { text: 'Exactly 100, as at the start' },
        { text: 'A little more than 100' },
      ],
      explain: `
        A little less: 99. The rise was 10% of 100, which is 10. The cut was 10% of the
        *raised* price, 110, which is 11. More came off than went on.

        Every percentage is a percentage *of something*. This lesson is about asking "of
        what?", and about four traps that open up when nobody asks.
      `,
    },
    {
      id: 'teach-long-way',
      type: 'info',
      title: 'A rise and a cut, the long way',
      text: `
        A percentage change is measured against the **old** amount: the amount before the
        change. The old amount is the 100%.

        :::example
        A coat costs 80.

        - **Up 20%.** 20% of 80 is 16. New price: 80 + 16 = **96**.
        - **Down 20%.** 20% of 80 is 16. New price: 80 − 16 = **64**.
        :::

        On the double line, the bottom scale is per cent of the old price and the top scale
        is the price that goes with it. **Drag the marker.** 100% is the old price; 120% is
        the price after a rise of 20%; 80% is the price after a cut of 20%.
      `,
      figure: percentLine(80),
    },
    {
      id: 'rise-or-cut',
      type: 'numeric',
      gen: (rng) => {
        const up = rng.bool();
        const thing = up ? rng.pick(['monthly bus pass', 'gym membership', 'weekly food box']) : rng.pick(['jacket', 'bicycle', 'pair of boots']);
        const N = rng.int(2, 25) * 20;
        const p = rng.pick([5, 10, 15, 20, 25, 30, 40]);
        const change = (N * p) / 100;
        const ans = up ? N + change : N - change;
        return {
          text: `A ${thing} costs **${n(N)}**. The price ${up ? 'goes up' : 'is cut'} by **${p}%**.\n\n**What is the new price?**`,
          answer: ans,
          wrong: [
            [change, `That is the size of the change: ${p}% of ${n(N)}. The question asks for the new price, so ${up ? 'add it to' : 'take it away from'} ${n(N)}.`],
            [up ? N - change : N + change, `That is the price after a ${up ? 'cut' : 'rise'}. Here the price ${up ? 'goes up' : 'comes down'}.`],
            [up ? N + p : N - p, `That ${up ? 'adds' : 'takes off'} ${p} itself. The change is ${p}% *of ${n(N)}*: work that out first.`],
          ],
          hints: [`First find ${p}% of ${n(N)}. (10% of ${n(N)} is ${n(N / 10)}.)`, `${p}% of ${n(N)} is ${n(change)}. Now ${up ? 'add it to' : 'take it away from'} ${n(N)}.`],
          explain: `${p}% of ${n(N)} is ${n(change)}, and ${n(N)} ${up ? '+' : '−'} ${n(change)} = **${n(ans)}**.`,
        };
      },
    },
    {
      id: 'what-is-left',
      type: 'interact',
      title: 'What is left after a cut?',
      text: `
        A bicycle costs **200**. A sale cuts the price by **30%**.

        Do not work out the price. **Drag the marker to the percentage of the old price that
        you still have to pay.**
      `,
      widget: percentLine(200, { hide: 'top', show: ['pair', 'factor'], factorLabel: 'old price' }),
      check: (s) => {
        if (s.value === 70) return true;
        if (s.value === 30) return '30% is the part that comes off. What percentage of the old price is left to pay?';
        if (s.value === 130) return 'That is the old price and 30% more: a rise. A cut leaves less than 100%.';
        if (s.value === 100) return '100% is the old price, before the cut.';
        return false;
      },
      solution: { value: 70 },
      hints: ['The old price is 100%. The sale takes 30% of it away.', '100% − 30% = ?'],
      explain: r`
        A cut of 30% leaves $100\% - 30\% = 70\%$ of the old price. And 70% of 200 is
        $0.7 \times 200 = 140$: the new price from one multiplication, with no subtraction.
        The readout under the line said so all along: old price × 0.7.
      `,
    },
    {
      id: 'teach-multiplier',
      type: 'info',
      title: 'One step: the multiplier',
      text: r`
        After a **rise** of 20% you have the old 100% and 20% more: 120% of the old amount.
        As a decimal, 120% is 1.2, so "up 20%" means "times 1.2". After a **cut** of 20% you
        have 100% − 20% = 80% left: "times 0.8".

        | Change | You now have | Multiply by |
        |:--|:--:|:--:|
        | up 20% | 120% | 1.2 |
        | up 7% | 107% | 1.07 |
        | up 100% | 200% | 2 |
        | down 20% | 80% | 0.8 |
        | down 5% | 95% | 0.95 |

        This number is called the **multiplier**. Watch "up 7%": it is 1.07, not 1.7,
        which would be up 70%.

        A rent of 850 goes up 4%: $850 \times 1.04 = 884$. That is the old 850 and 4% of
        it, 34, in one go.
      `,
    },
    {
      id: 'multiplier',
      type: 'numeric',
      review: true,
      percentSign: false,   // "107%" is the percentage; the step asks for the decimal
      prefix: '×',
      gen: (rng) => {
        const up = rng.bool();
        const p = up ? rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 15, 25, 30, 40, 50, 75]) : rng.pick([2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 35, 40, 60, 75]);
        const m = multiplier(up ? p : -p);
        const wrong = up ? [
          [exact(p / 100), `Multiplying by ${num(p / 100)} gives the rise on its own. To get the new amount, keep the old 100% as well: ${100 + p}% in all.`],
          [p, `${p} is the percentage. You want ${100 + p}% of the old amount, written as a decimal.`],
          [100 + p, `${100 + p} is right as a percentage. As a decimal multiplier, divide it by 100.`],
          [multiplier(-p), `That is the multiplier for a cut of ${p}%. A rise leaves you with more than 100%.`],
        ] : [
          [exact(p / 100), `Multiplying by ${num(p / 100)} gives the ${p}% that comes off. What is left is ${100 - p}%.`],
          [p, `${p} is the percentage that comes off. You want what is left, ${100 - p}%, written as a decimal.`],
          [100 - p, `${100 - p} is right as a percentage. As a decimal multiplier, divide it by 100.`],
          [multiplier(p), `That is the multiplier for a rise of ${p}%. A cut leaves you with less than 100%.`],
        ];
        if (p < 10) wrong.push([exact(up ? 1 + p / 10 : 1 - p / 10), `That is a change of ${p * 10}%. As a decimal, ${p}% is ${num(p / 100)}, not ${num(p / 10)}.`]);
        return {
          text: `What single number do you multiply an amount by to **${up ? 'raise' : 'cut'} it by ${p}%**?\n\nGive it as a decimal, such as 1.2 or 0.85.`,
          answer: m,
          wrong,
          hints: [`The old amount is 100%. After the change you have ${up ? '100% + ' : '100% − '}${p}%.`, `That is ${up ? 100 + p : 100 - p}%. Write it as a decimal: divide by 100.`],
          explain: r`$100\% ${up ? '+' : '-'} ${p}\% = ${up ? 100 + p : 100 - p}\%$, and as a decimal that is **${num(m)}**.`,
        };
      },
    },
    {
      id: 'teach-change',
      type: 'info',
      title: 'How big was the change, in per cent?',
      text: r`
        Now the other way round. You know the old amount and the new one, and you want the
        change as a percentage.

        :::key
        percentage change = change ÷ **old** amount, then × 100
        :::

        :::example
        A bus fare goes from 50 to 60. The change is 10, and
        $10 \div 50 = 0.2 = 20\%$: a rise of 20%.

        Later the fare drops from 60 back to 50. The change is 10 again, but now the old
        fare is 60: $10 \div 60 = 0.1666…$, a cut of about 16.7%.
        :::

        The same 10 is a bigger share of 50 than of 60. Always divide by where you *started*.
      `,
    },
    {
      id: 'percent-change',
      type: 'numeric',
      review: true,
      unit: '%',
      gen: (rng) => {
        const up = rng.bool();
        let old;
        let p;
        let change;
        do {
          old = rng.pick([20, 40, 50, 60, 80, 120, 150, 160, 200, 240, 250, 300, 400]);
          p = up ? rng.pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 150]) : rng.pick([5, 10, 15, 20, 25, 30, 40, 60, 75]);
          change = (old * p) / 100;
        } while (!Number.isInteger(change));
        const next = up ? old + change : old - change;
        const againstNew = (change / next) * 100;
        // prices move by modest percentages; head counts may move by a lot
        const stories = up ? [
          `A club's membership grows from **${n(old)}** to **${n(next)}** people.`,
          `In a heatwave, the number of cold drinks a café sells in a day goes up from **${n(old)}** to **${n(next)}**.`,
        ] : [
          `The number of visitors to a museum falls from **${n(old)}** a day to **${n(next)}**.`,
          `A workshop cuts the waste it throws away from **${n(old)}** kg a week to **${n(next)}** kg.`,
        ];
        if (up && p <= 30) stories.push(`The price of a monthly bus pass goes up from **${n(old)}** to **${n(next)}**.`, `A week's shopping that cost **${n(old)}** last year costs **${n(next)}** now.`);
        if (!up && p <= 40) stories.push(`In a sale, the price of a coat drops from **${n(old)}** to **${n(next)}**.`, `A phone plan that cost **${n(old)}** a year now costs **${n(next)}**.`);
        const story = rng.pick(stories);
        return {
          text: `${story}\n\n**By what percentage did it ${up ? 'rise' : 'fall'}?**`,
          answer: p,
          accept: up ? [] : [-p],
          wrong: [
            [change, `${n(change)} is the size of the change. To turn it into a percentage, divide it by the old amount, ${n(old)}.`],
            [exact((next / old) * 100), `That is the new amount as a percentage of the old one. The change is ${up ? 'the part above 100%' : 'what is missing from 100%'}.`],
          ],
          feedback: (v) => (Math.abs(Math.abs(v) - againstNew) < 0.6
            ? `That measures the change against the new amount, ${n(next)}. A percentage change is measured against the old amount, ${n(old)}.`
            : Math.abs(Math.abs(v) - p / 100) < 0.005 ? 'That is the decimal. The box already shows the % sign: multiply by 100.' : null),
          hints: [`How big is the change? ${n(Math.max(old, next))} − ${n(Math.min(old, next))}.`, `Compare the change, ${n(change)}, with the old amount, ${n(old)}. ${percentHint(change, old)}`],
          explain: r`The change is ${n(change)}. $${change} \div ${old} = ${num(p / 100)}$, which is **${p}%**. By hand: ${percentByHand(change, old)}. The change is divided by the old amount, ${n(old)}, not by the new one.`,
        };
      },
    },
    {
      id: 'teach-repeated',
      type: 'info',
      title: 'One change after another',
      text: r`
        Back to the jacket: 100, up 10%, then down 10%.

        | | Multiply by | Price |
        |:--|:--:|:--:|
        | start | | 100 |
        | up 10% | 1.1 | 110 |
        | down 10% | 0.9 | 99 |

        The second 10% is 10% of 110, not of 100, so more comes off than went on.

        :::key
        To combine changes, **multiply the multipliers**. Never add the percentages.
        :::

        $1.1 \times 0.9 = 0.99$: a cut of 1% overall. And two rises of 10% in a row give
        $1.1 \times 1.1 = 1.21$, a rise of 21%, not 20%: the second rise is 10% of a bigger
        amount.
      `,
    },
    {
      id: 'there-and-back',
      type: 'numeric',
      gen: (rng) => {
        const kind = rng.pick(['down-up', 'down-up', 'up-down', 'up-up', 'down-down']);
        const p = kind === 'up-up' ? rng.pick([10, 20]) : rng.pick([10, 20, 50]);
        const S = rng.pick([100, 200, 400, 500, 1000]);
        const m1 = multiplier(kind.startsWith('up') ? p : -p);
        const m2 = multiplier(kind.endsWith('up') ? p : -p);
        const mid = exact(S * m1);
        const ans = exact(mid * m2);
        const word = (m) => (m > 1 ? 'rises' : 'falls');
        const story = rng.pick([
          `A share is worth **${n(S)}**. In the first year its value ${word(m1)} by **${p}%**. In the second year it ${word(m2)} by **${p}%**${m1 === m2 ? ' again' : ''}.\n\n**What is it worth after the two years?**`,
          `A town has **${n(S)}** bus journeys a day. The number ${word(m1)} by **${p}%** one year and ${word(m2)} by **${p}%** the next${m1 === m2 ? ' as well' : ''}.\n\n**How many journeys a day after both years?**`,
        ]);
        const wrong = m1 === m2
          ? [[exact(S * (1 + (m1 > 1 ? 2 : -2) * p / 100)), `That adds the two percentages: ${p}% + ${p}% = ${2 * p}%. But the second ${p}% is taken of the amount after the first change, ${n(mid)}, not of ${n(S)}.`]]
          : [[S, `It does not come back to ${n(S)}. The second ${p}% is ${p}% of ${n(mid)}, a different amount from the first ${p}%.`]];
        wrong.push([mid, `That is the amount after the first change only. Now apply the second change to ${n(mid)}.`]);
        return {
          text: story,
          answer: ans,
          wrong,
          hints: [`Take it one change at a time. After the first change: ${n(S)} × ${num(m1)}.`, `That gives ${n(mid)}. The second change is ${p}% of ${n(mid)}: multiply by ${num(m2)}.`],
          explain: r`$${nt(S)} \times ${num(m1)} = ${nt(mid)}$, then $${nt(mid)} \times ${num(m2)} = ${nt(ans)}$. In one go: $${num(m1)} \times ${num(m2)} = ${num(exact(m1 * m2))}$, and $${nt(S)} \times ${num(exact(m1 * m2))} = ${nt(ans)}$.`,
        };
      },
    },
    {
      id: 'teach-undo',
      type: 'info',
      title: 'Undoing a change',
      text: r`
        A coat costs **64 after a cut of 20%**. What did it cost before?

        The tempting move is to put 20% back on: 20% of 64 is 12.80, which gives 76.80.
        But the shop took 20% off the *old* price, and the old price was more than 64.

        Use the multiplier. The cut multiplied the old price by 0.8:

        $$\text{old price} \times 0.8 = 64$$

        Dividing undoes multiplying, so the old price is $64 \div 0.8 = 80$. By hand: 64 is
        80% of the old price, so 10% of it is $64 \div 8 = 8$, and 100% is 80.

        Check: 20% of 80 is 16, and 80 − 16 = 64 ✓

        :::key
        To undo a percentage change, **divide by its multiplier**.
        :::
      `,
    },
    {
      id: 'undo-trap',
      type: 'choice',
      text: `
        After a **rise of 25%**, a monthly travel pass costs **50**.

        **What did it cost before the rise?**
      `,
      options: [
        { text: '40', correct: true },
        { text: '37.50', why: 'That takes 25% of the new price, 50, off again. The rise was 25% of the *old* price, a smaller number, so less than 12.50 was added.' },
        { text: '62.50', why: 'That adds another 25%. The pass already costs 50 after the rise; before it, the price was lower.' },
        { text: '25', why: 'From 25 to 50 would be a doubling: a rise of 100%, not 25%.' },
      ],
      hints: ['The rise multiplied the old price by 1.25.', '50 is 125% of the old price, which is five quarters of it. How much is one quarter?'],
      explain: r`
        The rise multiplied the old price by 1.25, so the old price is $50 \div 1.25 = 40$.
        By hand: 50 is 125% of the old price, so 25% of it is $50 \div 5 = 10$, and 100% is 40.
        Check: 25% of 40 is 10, and 40 + 10 = 50 ✓
      `,
    },
    {
      id: 'undo',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const up = rng.bool(0.4);
        const p = up ? rng.pick([10, 20, 25, 50]) : rng.pick([10, 20, 25, 30, 40, 50, 60, 75]);
        const old = rng.int(2, 30) * 20;
        const m = multiplier(up ? p : -p);
        const next = exact(old * m);
        const thing = rng.pick(['coat', 'train ticket', 'pair of shoes', 'desk lamp', 'suitcase']);
        return {
          text: `After a **${up ? 'rise' : 'cut'} of ${p}%**, a ${thing} costs **${n(next)}**.\n\n**What did it cost before the ${up ? 'rise' : 'cut'}?**`,
          answer: old,
          wrong: [
            [exact(next * multiplier(up ? -p : p)), `That ${up ? 'takes' : 'puts'} ${p}% of the *new* price ${up ? 'off' : 'back on'}. The ${up ? 'rise' : 'cut'} was ${p}% of the old price, a ${up ? 'smaller' : 'bigger'} number. Divide by the multiplier instead.`],
            [exact(next * m), `That applies the ${up ? 'rise' : 'cut'} a second time. To go back, divide by the multiplier.`],
          ],
          hints: [`The ${up ? 'rise' : 'cut'} multiplied the old price by ${num(m)}.`, backHint(next, up ? p : -p)],
          explain: r`The multiplier is ${num(m)}, so the old price is $${next} \div ${num(m)} = ${old}$. By hand: ${backByHand(old, up ? p : -p)}. Check: $${old} \times ${num(m)} = ${next}$ ✓`,
        };
      },
    },
    {
      id: 'teach-points',
      type: 'info',
      title: 'Per cent, or percentage points?',
      text: `
        A bank raises the interest rate on a loan from **4%** to **5%**. How big is the rise?
        There are two correct answers.

        - **1 percentage point.** Subtract one percentage from the other: 5 − 4 = 1. A
          percentage point is one step on the per cent scale: one more small square of the
          hundred square.
        - **25 per cent.** Compare the change with the old rate: 1 ÷ 4 = 0.25. The interest
          to pay goes up by a quarter.

        "The rate rose by 1%" could mean either, and they are far apart. When the thing
        that changes is itself a percentage, call the plain difference **points**.
      `,
      figure: hundredSquare(4, {
        extra: 1, static: true, show: [],
        alt: 'A hundred square with 4 small squares filled and a fifth one marked with a stripe.',
        caption: 'From 4 squares to 5: one more square in the hundred, and a quarter more than before',
      }),
    },
    {
      id: 'points',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const [a, b] = rng.pick([[20, 25], [10, 15], [40, 50], [5, 10], [20, 30], [50, 60], [8, 10], [25, 30], [2, 3], [10, 12], [30, 36], [40, 60]]);
        const stories = [`The share of a town's homes with solar panels goes up from **${a}%** to **${b}%**.`];
        if (b <= 10) stories.push(`A bank raises the interest rate on its savings accounts from **${a}%** to **${b}%**.`);
        if (a <= 20) stories.push(`The share of a town's journeys made by bicycle goes up from **${a}%** to **${b}%**.`);
        if (a >= 10) stories.push(`A party's share of the vote goes up from **${a}%** to **${b}%**.`);
        const story = rng.pick(stories);
        const points = b - a;
        const percent = (points / a) * 100;
        return {
          text: `${story}\n\n**Describe the rise both ways.**`,
          template: `The rise is [[${points}]] percentage points.\n\nMeasured against the old figure, it is a rise of [[${percent}]] per cent.`,
          hints: ['Percentage points: subtract one percentage from the other.', `Per cent: divide the change by the old figure, ${a}, then multiply by 100.`],
          explain: r`Points: $${b} - ${a} = ${points}$. Per cent: the change, ${points}, measured against the old figure, ${a}: $${points} \div ${a} = ${num(points / a)}$, which is ${num(percent)}%.`,
        };
      },
    },
    {
      id: 'teach-relative',
      type: 'info',
      title: '"Doubles the risk": from what to what?',
      text: `
        A headline says that a food **doubles the risk** of a rare illness. Doubling is a
        **relative** change: it compares the new risk with the old one (up 100%, times 2).
        It does not say how big either risk is.

        Suppose the risk goes from 1 in 1,000 to 2 in 1,000, as in the picture.

        - **Relative change:** up 100%.
        - **Absolute change:** the plain difference. 1 more person in every 1,000: from 0.1%
          to 0.2%, a rise of 0.1 percentage points.

        Both describe the same fact. A large relative change in a tiny risk is still a tiny
        risk. **Move the first slider** and watch "doubles" turn from 1 extra person into many.
      `,
      figure: {
        type: 'risk-array', n: 1000, base: 1, rr: 2, baseRange: [1, 100, 1],
        words: { without: 'Without the food', with: 'With it', baseLabel: 'ill without the food, in every 1,000', base: 'ill either way', extra: 'ill because of it', rest: 'not ill' },
        alt: 'A crowd of 1,000 dots. One is marked as ill either way and one more as ill because of the food.',
      },
    },
    {
      id: 'headline',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const [N, base, kind] = rng.pick([
          [1000, 1, 'double'], [1000, 4, 'double'], [10000, 1, 'double'], [1000, 2, 'double'], [100, 3, 'double'],
          [1000, 10, 'up50'], [1000, 6, 'up50'], [100, 4, 'up50'],
          [100, 2, 'down50'], [1000, 8, 'down50'],
          [1000, 8, 'down25'], [100, 20, 'down25'], [1000, 4, 'down25'],
        ]);
        const K = { double: [2, 'doubles the risk', 100], up50: [1.5, 'raises the risk by 50%', 50], down50: [0.5, 'cuts the risk by 50%', 50], down25: [0.75, 'cuts the risk by 25%', 25] }[kind];
        const [factor, phrase, percent] = K;
        const up = factor > 1;
        const withIt = base * factor;
        const diff = Math.abs(withIt - base);
        const what = `${base / N < 0.01 ? 'a rare' : 'a common'} ${rng.pick(['illness', 'infection'])}`;
        const cause = up ? rng.pick(['A certain food', 'A certain kind of work']) : rng.pick(['A new medicine', 'A new vaccine']);
        const points = exact((diff / N) * 100);
        // "doubles the risk of a rare illness", "cuts the risk of a rare illness by 50%"
        const [verb, by] = phrase.split(' by ');
        const headline = `${cause} **${verb}** of ${what}${by ? ` **by ${by}**` : ''}.`;
        return {
          text: `An invented headline: "${headline}"\n\nThe report underneath says that without it, **${base} in every ${n(N)}** people are affected.\n\n**With it, how many ${up ? 'more' : 'fewer'} people in every ${n(N)} are affected?**`,
          answer: diff,
          unit: `${up ? 'more' : 'fewer'} in every ${n(N)}`,
          wrong: [
            [(N * percent) / 100, `That is ${percent}% of all ${n(N)} people. The ${percent}% is measured against the old risk: ${percent}% of the ${base} ${base === 1 ? 'person who is' : 'people who are'} affected anyway.`],
            [withIt, `${n(withIt)} is how many are affected with it. The question asks how many ${up ? 'more' : 'fewer'} that is than ${base}.`],
          ],
          hints: [`"${phrase}" compares with the old risk: ${base} in every ${n(N)}.`, `With it, ${base} becomes ${base} × ${num(factor)}. How far is that from ${base}?`],
          explain: `The risk goes from ${base} in ${n(N)} to ${num(withIt)} in ${n(N)}: **${diff} ${up ? 'more' : 'fewer'}** in every ${n(N)}. The relative change is ${up ? 'up' : 'down'} ${percent}%; the absolute change is ${n(points, 3)} percentage ${points === 1 ? 'point' : 'points'} (from ${n(exact((base / N) * 100), 3)}% to ${n(exact((withIt / N) * 100), 3)}%).`,
        };
      },
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        A shop cuts a price by 20%, then raises the new price by 20%.

        **In your own words: why is the price not back where it started?**
      `,
      model: `
        Each percentage is taken of a different amount. The cut is 20% of the old price.
        The rise is 20% of the lower, cut price, so it puts back less than was taken off.

        With multipliers: 0.8 × 1.2 = 0.96. The price ends 4% below where it began.
      `,
    },
  ],
  recap: [
    'A percentage change is measured against the **old** amount: change ÷ old, then × 100.',
    'A rise or a cut is one multiplication: up 7% is × 1.07, down 20% is × 0.8.',
    'Changes in a row multiply: up 10% then down 10% is 1.1 × 0.9 = 0.99, not back to the start.',
    'To undo a change, divide by its multiplier: after a cut of 20%, the old amount is the new one ÷ 0.8.',
    'From 4% to 5% is a rise of 1 percentage point, and of 25 per cent. "Doubles the risk" is relative: ask *from what to what*.',
  ],
  next: 'Next: ratios and rates. Sharing in a ratio, scaling a recipe, and comparing anything "per" anything: per hour, per kilogram, per person.',
};
