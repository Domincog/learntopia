// Data & Statistics · Lesson 1 · The Middle of the Data
import { r, num, sum, median } from '../../../kit.js';
import { WORDS, listOf, thousands } from '../helpers.js';

export default {
  id: 'center',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Ten people in a café',
      text: r`
        Nine customers each earn \$40,000 a year. A tenth customer earns
        \$1 billion a year.

        Imagine sharing their **total** income equally. About how much
        would each person get?
      `,
      shuffle: false,
      options: [
        { text: r`About \$40,000` },
        { text: r`About \$400,000` },
        { text: r`About \$100 million`, correct: true },
        { text: r`About \$1 billion` },
      ],
      explain: r`
        Nine people contribute \$360,000. The tenth contributes \$1,000,000,000.
        Divide their total by ten and you get **\$100,036,000** each.

        That number is the **mean**. Nine of the ten people actually earn
        \$40,000. Which number would you give someone asking about a typical
        customer?
      `,
    },
    {
      id: 'balance',
      type: 'interact',
      graded: false,
      title: 'Find the balance point',
      text: `
        Forget money for a moment. Five equal weights sit on a ruler at **1, 2, 3, 4 and 10**.

        **Drag the orange pivot** until the ruler balances. The two numbers underneath add up how far
        the weights on each side are from the pivot.
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 10, values: [1, 2, 3, 4, 10], fulcrum: 7, rows: 2, readouts: ['left', 'right'],
        alt: 'Five weights on a ruler at 1, 2, 3, 4 and 10, with a movable pivot underneath.',
      },
      check: (s) => s.balanced || (s.fulcrum < s.mean
        ? 'The right side is still heavier. Slide the pivot to the right.'
        : 'Now the left side is heavier. Slide the pivot to the left.'),
      solution: { fulcrum: 4 },
      explain: r`
        It balances at **4**. The weight at 10 is six units to the right of the pivot. The three to the left are 3, 2 and 1 units away. Those distances add up to six too.

        That weight is 6 steps from the pivot, which exactly matches the three weights on the left: $3 + 2 + 1 = 6$ steps in total.
        (The weight at 4 sits on the pivot and pulls neither way.)
      `,
    },
    {
      id: 'mean-idea',
      type: 'info',
      title: 'The mean is the balance point',
      text: r`
        Now do some arithmetic with the same five numbers. Add them up, then share the total equally:

        $$ \frac{1 + 2 + 3 + 4 + 10}{5} = \frac{20}{5} = 4 $$

        That is the **mean**, and it is exactly where the ruler balanced. This is no accident:
        the distances to the left of the mean always add up to the same as the distances to the right.

        :::key
        **Mean** = the total, shared out equally. Add up the values and divide by how many there are.
        It is the balance point of the data.
        :::
      `,
    },
    {
      id: 'mean-calc',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { who: 'friends counted the messages they sent yesterday', unit: 'messages' },
          { who: 'mornings in a row, a café sold this many pastries', unit: 'pastries', days: true },
          { who: 'evenings in a row, a reader logged the pages she read', unit: 'pages', days: true },
          { who: 'players noted how many goals they scored this season', unit: 'goals' },
        ]);
        const n = rng.pick([4, 5, 5, 6]);
        const m = rng.int(6, 15);
        let values = null;
        for (let tries = 0; tries < 60 && !values; tries++) {
          const first = Array.from({ length: n - 1 }, () => m + rng.int(-5, 5));
          const last = m * n - sum(first);
          if (last >= 1 && Math.abs(last - m) <= 6) values = rng.shuffle([...first, last]);
        }
        if (!values) values = rng.shuffle([m - 3, m + 3, m - 1, m + 1, m, m].slice(0, n));
        const total = sum(values);
        const med = median(values);
        return {
          text: scene.days
            ? `On ${WORDS[n].toLowerCase()} ${scene.who}: **${listOf(values)}**. What is the **mean**?`
            : `${WORDS[n]} ${scene.who}: **${listOf(values)}**. What is the **mean**?`,
          answer: m,
          unit: scene.unit,
          wrong: [
            [total, `That is the total. The mean shares it out equally: divide by ${n}.`],
            ...(med === m ? [] : [[med, 'That is the middle value when you sort them. For the mean, add everything up and divide by the count.']]),
          ],
          feedback: (v) => (Math.abs(v - total / (n - 1)) < 0.06 ? `Count again: there are ${n} values, so divide by ${n}.` : null),
          hints: ['Add up all the values first.', `The total is ${total}. Share it equally among ${n}.`],
          explain: r`Total: $${values.join(' + ')} = ${total}$. Shared out among ${n}: $${total} \div ${n} = ${m}$.`,
        };
      },
    },
    {
      id: 'teach-total',
      type: 'info',
      title: 'Working backwards from a mean',
      text: r`
        The mean is the total shared out equally. Turn that around and you get **total = mean × count**.

        For the ruler, the mean tells you where it balances. The total is
        the sum of the positions marked by the weights.

        :::example
        Four weights balance at **6**. Three of them sit at 3, 5 and 8. Where is the fourth?

        1. The total must be $4 \times 6 = 24$.
        2. The three you know add up to $3 + 5 + 8 = 16$.
        3. So the fourth sits at $24 - 16 = 8$.
        :::
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 10, values: [3, 5, 8, 8], drag: false, fulcrum: { at: 6, fixed: true }, rows: 2,
        alt: 'A level ruler with its pivot at 6 and four weights on it: one at 3, one at 5 and two at 8.',
        caption: 'Weights at 3, 5, 8 and 8: a total of 24, so the ruler balances at 24 ÷ 4 = 6.',
      },
    },
    {
      id: 'missing-weight',
      type: 'interact',
      title: 'One weight left to place',
      text: `
        This time the pivot is fixed at **5**. Four weights are fixed too, at 3, 4, 5 and 6.

        **Drag the orange weight** to the one spot where the ruler balances.
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 10, values: [3, 4, 5, 6, 1], drag: [4], fulcrum: { at: 5, fixed: true }, rows: 2,
        alt: 'A ruler with a fixed pivot at 5, fixed weights at 3, 4, 5 and 6, and one movable orange weight.',
      },
      check: (s) => s.balanced || (s.mean < 5
        ? 'Still tipping to the left. The orange weight needs more leverage on the right.'
        : 'Too far: now the right side is heavier.'),
      solution: { values: [3, 4, 5, 6, 7] },
      hints: [
        'The ruler balances at the mean. So the five positions must have a mean of 5. What must they add up to?',
        'Five values with a mean of 5 add up to 25. The four fixed weights already make 18.',
      ],
      explain: r`
        A mean of 5 across five weights needs a total of $5 \times 5 = 25$.
        The fixed weights add up to $3 + 4 + 5 + 6 = 18$, so the last one must sit at $25 - 18 = 7$.

        Any other spot gives a different total, and the ruler tips.
      `,
    },
    {
      id: 'drag-rich',
      type: 'interact',
      graded: false,
      title: 'Back to the café',
      text: `
        Here are five customers, placed by yearly income in **thousands of dollars**.
        The [pivot]{.orange} under the ruler marks the mean. The [flag]{.violet} on top marks the **median**: the customer in the middle.

        The ruler is too short for a billionaire, so settle for this: **drag the orange customer all the way to the right** and watch both markers.
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 200, step: 10, major: 20, values: [20, 30, 40, 50, 60], drag: [4], rows: 2,
        alt: 'Five incomes on a ruler from 0 to 200 thousand dollars, at 20, 30, 40, 50 and 60. The largest can be dragged.',
      },
      check: (s) => s.max >= 200 || 'Further! Drag the orange dot right to the end of the ruler, at 200.',
      solution: { values: [20, 30, 40, 50, 200] },
      explain: `
        The mean chased the rich customer, from 40 all the way up to 68. The median did not move at all: it is still 40.

        The median only asks *who is in the middle*. Making the richest person richer does not change that.
      `,
    },
    {
      id: 'median-idea',
      type: 'info',
      title: 'The median: the one in the middle',
      text: r`
        To find the **median**, line the values up in order and take the middle one. Keep every copy of a repeated value.

        $$ 20,\; 30,\; \violet{40},\; 50,\; 200 $$

        The median is 40. With an even number of values, two share the middle, and the median is halfway between them:

        $$ 20,\; 30,\; \violet{40},\; \violet{50},\; 60,\; 200 $$

        Here the median is 45. To find the halfway number, add the two and divide by 2: $(40 + 50) \div 2 = 45$.

        :::example
        A list rarely arrives in order. Take 9, 2, 12, 3, 7. **Sort first:** 2, 3, 7, 9, 12.
        The middle one, with two values on each side, is **7**. Now replace 9 with another 7. The sorted list becomes 2, 3, **7**, 7, 12. Only one value is strictly above the median, but two positions still lie to its right.
        :::
      `,
    },
    {
      id: 'median-calc',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const n = rng.pick([5, 6, 7]);
        const scene = rng.pick([
          { what: 'The ages of the people at a family dinner', lo: 4, hi: 80 },
          { what: 'Minutes that a group of runners took for the same lap', lo: 8, hi: 30 },
          { what: 'Marks out of 50 on a quiz', lo: 12, hi: 50 },
          { what: 'The number of books each person in a reading club owns', lo: 5, hi: 95 },
        ]);
        let values = rng.sample(Array.from({ length: scene.hi - scene.lo + 1 }, (_, i) => scene.lo + i), n);
        const sorted = values.slice().sort((a, b) => a - b);
        const middle = Math.floor(n / 2);
        if (rng.bool(0.4)) {
          sorted[middle - 1] = sorted[middle];
          values = rng.shuffle(sorted);
        }
        const answer = median(values);
        if (n % 2 && values[middle] === answer) {
          const i = values.findIndex((v) => v !== answer);
          [values[middle], values[i]] = [values[i], values[middle]];
        }
        const even = n % 2 === 0;
        const lo = sorted[n / 2 - 1];
        const hi = sorted[n / 2];
        const m = sum(values) / n;
        return {
          text: `${scene.what}: **${listOf(values)}**. What is the **median**?`,
          answer,
          wrong: [
            ...(even && lo === hi ? [] : even
              ? [[lo, `There are ${n} values, so two share the middle: ${lo} and ${hi}. Give the number halfway between them.`],
                [hi, `There are ${n} values, so two share the middle: ${lo} and ${hi}. Give the number halfway between them.`]]
              : [[values[(n - 1) / 2], 'That is the middle of the list as it is written. Sort the values first.']]),
          ],
          feedback: (v) => (Math.abs(v - m) < 0.06 && Math.abs(m - answer) > 0.06 ? 'That is the mean. For the median, sort the values and find the middle.' : null),
          hints: ['Put the values in order, smallest first.', `Sorted: ${listOf(sorted)}. ${even ? 'Find the number halfway between the two middle values.' : 'Now find the middle.'}`],
          explain: even
            ? r`Sorted: ${listOf(sorted)}. The two middle values are ${lo} and ${hi}, so the median is $\frac{${lo} + ${hi}}{2} = ${num(answer)}$.`
            : `Sorted: ${listOf(sorted)}. The middle one, with ${(n - 1) / 2} values on each side, is **${answer}**.`,
        };
      },
    },
    {
      id: 'teach-typical',
      type: 'info',
      title: 'Which average should you quote?',
      text: r`
        Both the mean and the median are called averages. Suppose one
        income is an **outlier**, far from the others. Which average helps
        you plan a budget?

        :::example
        Five incomes, in thousands: 20, 30, 40, 50, 60. The mean is 40 and so is the median. Then the 60 becomes **200**.

        - The total rises by 140, so the mean rises by $140 \div 5 = 28$, to **68**.
        - The middle value has not changed: the median is still **40**.
        :::

        For these incomes, **the median describes a typical value better**.
        Four of the five people earn less than the mean.

        But for a payroll budget you need the whole cost. Multiply the
        **mean** by five and you get $68 \times 5 = 340$ thousand.
        Using the median would leave you $340 - 200 = 140$ thousand short.

        The median can change too. If the lowest earner now earns 70, the
        sorted incomes become 30, 40, 50, 70, 200. The middle moves to 50.
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 200, step: 10, major: 20, values: [20, 30, 40, 50, 200], drag: false, rows: 2,
        alt: 'Five incomes on a ruler: 20, 30, 40, 50 and, far to the right, 200. The pivot marking the mean is at 68; the flag marking the median is at 40.',
        caption: 'One outlier at 200. The pivot (mean) sits at 68, above four of the five customers. The flag (median) stays at 40.',
      },
    },
    {
      id: 'which-average',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { intro: 'Seven houses on one street were sold last year. Their prices, in thousands of dollars', what: 'what a typical house on this street sold for', forTotal: 'the total sale price, in thousands of dollars', unit: 10, lo: 18, hi: 34, top: [130, 260] },
          { intro: 'Seven people work at a small company. Their yearly pay, in thousands of dollars', what: 'what a typical person at this company earns', forTotal: 'the total yearly payroll, in thousands of dollars', unit: 2, lo: 14, hi: 24, top: [140, 220] },
          { intro: 'Seven classmates compare how many followers they have online', what: 'how many followers a typical classmate has', forTotal: 'the sum of the seven follower counts', unit: 50, lo: 3, hi: 9, top: [400, 1200] },
        ]);
        let base;
        let big;
        let meanValue;
        for (let tries = 0; tries < 80; tries++) {
          base = rng.sample(Array.from({ length: scene.hi - scene.lo + 1 }, (_, i) => (scene.lo + i) * scene.unit), 6).sort((a, b) => a - b);
          meanValue = scene.unit * Math.round((sum(base) + scene.unit * rng.int(scene.top[0], scene.top[1])) / (7 * scene.unit));
          big = 7 * meanValue - sum(base);
          if (big > 3 * base[5] && meanValue > base[5]) break;
        }
        const med = base[3];
        const values = rng.shuffle([...base, big]);
        const wantTotal = rng.bool();
        const ask = wantTotal
          ? `Which single number could you multiply by seven to get ${scene.forTotal}?`
          : `Which single number, the mean or the median, better describes ${scene.what}?`;
        const total = sum(values);
        return {
          text: `${scene.intro}: **${values.map(thousands).join(' · ')}**.\n\n${ask} Give its value in the units shown.`,
          answer: wantTotal ? meanValue : med,
          wrong: [
            [wantTotal ? med : meanValue, wantTotal
              ? `That is the median. Seven times that is ${thousands(7 * med)}, short of the total of ${thousands(total)}.`
              : `That is the mean. Six of the seven values lie below it because of the one unusually large value.`],
            [total, 'That is the sum. Which average serves the purpose here?'],
          ],
          hints: [wantTotal
            ? 'Imagine replacing all seven entries by equal shares, keeping the total fixed.'
            : 'Sort the values. Is one of the two averages larger than six of the entries?'],
          explain: wantTotal
            ? `The sum is ${thousands(total)}. Divide by seven to get the **mean**, ${thousands(meanValue)}. Even the largest entry, ${thousands(big)}, has to be included in full. The median of ${thousands(med)} would give too small a total.`
            : `In order, ${[...base, big].map(thousands).join(' · ')}. The fourth value, **${thousands(med)}**, is the median. The mean is ${thousands(meanValue)}, above six of the seven entries. The median better describes the middle of this group.`,
        };
      },
    },
    {
      id: 'outlier-effect',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const m = rng.pick([35, 40, 45, 50]);
        const pay = [m - 10, m - 5, m, m + 5, m + 10];
        const old = rng.pick(pay);
        const raise = rng.bool(0.6);
        const next = raise ? m + rng.pick([30, 50, 100, 200]) : m - 15;
        const after = pay.map((v) => v === old ? next : v).sort((a, b) => a - b);
        const change = Math.abs(next - old);
        const newMean = sum(after) / 5;
        return {
          text: `Five staff salaries in thousands of dollars are **${listOf(pay)}**. The mean and median are both ${m}.\n\nOne person leaves. Their replacement earns **${next}** instead of **${old}**. Find both new figures in thousands of dollars.`,
          template: `New mean [[${newMean}]]. New median [[${after[2]}]].`,
          hints: ['Cross out the old amount and insert the new one. Sort all five salaries again.', 'The change in the mean is the change in the total divided by five.'],
          explain: `The total ${raise ? 'rises' : 'falls'} by ${change}. The mean ${raise ? 'rises' : 'falls'} by ${change} ÷ 5 = ${change / 5}, to **${newMean}**.\n\nIn order, ${listOf(after)}. The third salary is **${after[2]}**. ${after[2] === m ? 'The change was at the same end of the list.' : 'Changing one salary put a different person in the middle.'}`,
        };
      },
    },
    {
      id: 'pull-apart',
      type: 'interact',
      attempts: 6,
      stretch: true,
      title: 'Pull them apart',
      text: `
        Right now the mean and the median of these five dots are both 3.

        **Move the dots so that the median stays at 3 but the mean becomes 5.**
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 10, values: [1, 2, 3, 4, 5], rows: 3,
        alt: 'Five draggable dots on a ruler from 0 to 10, starting at 1, 2, 3, 4 and 5.',
      },
      check: (s) => {
        if (s.median !== 3) return `The median is now ${num(s.median)}. The middle dot of the five must stay at 3.`;
        if (s.mean < 5) return `Median 3, mean ${num(s.mean)}. Push the mean up without touching the middle: which dots can go right without changing who is in the middle?`;
        if (s.mean > 5) return `Median 3, but the mean is ${num(s.mean)}: a little too high now.`;
        return true;
      },
      solution: { values: [1, 2, 3, 9, 10] },
      hints: [
        'The two dots to the right of the middle can go as far right as you like. The median will not notice.',
        'A mean of 5 needs a total of 25. The dots start with a total of 15, so they must gain 10 between them.',
      ],
      explain: `
        One way: 1, 2, 3, **9, 10**. The middle dot is still at 3, but the total is now 25, so the mean is 5.

        Only the mean feels *how far* the top values are from the rest. A long tail on one side pulls the mean away from the median, just like this.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: r`
        Return to the café. Nine people earn \$40,000 each and one earns
        \$1 billion a year. A reporter says “The mean is accurate, so it tells
        readers what a typical customer earns.”

        Explain what the mean tells the reporter and give a more useful number
        for that headline.
      `,
      model: r`
        The mean of \$100,036,000 is each person’s share if the total income
        were divided equally. Nine people earn \$40,000 each. In the sorted
        list both middle incomes are \$40,000, so that is the median and a
        better description of a typical customer.
      `,
    },
  ],
  recap: [
    'The **mean** is the total shared out equally. It is the balance point of the data.',
    'The **median** is the middle value once the data is sorted.',
    'Moving the largest value further up raises the mean. Changing who is in the middle can move the median.',
    'For a typical income in a lopsided group, try the median. To recover the total, multiply the mean by the count.',
  ],
  next: 'Next: two data sets can share the same mean and still be nothing alike.',
};
