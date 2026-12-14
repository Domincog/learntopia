// Data & Statistics · Lesson 2 · How Spread Out?
import { r, num, sum } from '../../../kit.js';
import { listOf, describe } from '../helpers.js';

const PUZZLE = [3, 3, 4, 4, 5, 5, 18];

export default {
  id: 'spread',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'How deep is the river?',
      text: `
        A surveyor measures the river at five points. Their mean depth
        is 1 metre. Could one of the readings be 3 metres?
      `,
      shuffle: false,
      options: [
        { text: 'Yes, if the others are shallow enough', correct: true },
        { text: 'No, the mean sets the deepest point' },
        { text: 'No, at most twice the mean is possible' },
      ],
      explain: `
        Try 0.5, 0.5, 0.5, 0.5 and 3 metres. The total is 5 metres, so the
        mean is 1 metre. Five readings of exactly 1 metre give the same mean.
        In the second set the readings have no **spread** at all.
      `,
    },
    {
      id: 'same-mean',
      type: 'interact',
      graded: false,
      title: 'Same mean, different data',
      text: `
        Five dots sit at 5. Move them so the two furthest apart are at
        least **6 units apart** and the mean is still **5**.
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 10, values: [5, 5, 5, 5, 5], show: ['mean'], rows: 5,
        alt: 'Five draggable dots stacked at 5 on a ruler from 0 to 10, with the mean marked underneath.',
      },
      check: (s) => {
        if (s.mean !== 5) return `The mean has drifted to ${num(s.mean)}. For every step a dot takes to the right, another must take a step to the left.`;
        if (s.range < 6) return 'The mean is right. Move two dots out in opposite directions until they are at least 6 units apart.';
        return true;
      },
      solution: { values: [1, 3, 5, 7, 9] },
      explain: `
        Try 1, 3, 5, 7, 9. The total is still 25, and the mean is still 5.
        The distance from the first to the last dot has gone from zero to 8.
        That gives us a way to describe the spread.
      `,
    },
    {
      id: 'teach-range',
      type: 'info',
      title: 'A number for the spread',
      text: r`
        **Spread** is how far apart the values lie. The simplest way to measure it is the **range**: the largest value minus the smallest.

        :::example
        The dots 1, 3, 5, 7, 9 have a mean of 5. Largest: 9. Smallest: 1. Range: $9 - 1 = 8$.

        Five dots that all sit at 5 also have a mean of 5, but their range is $5 - 5 = 0$.
        :::

        A small spread means the values stay close together: the data is **consistent**. A large spread means they stray far apart.
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 10, values: [1, 3, 5, 7, 9], drag: false, show: ['mean', 'range'], rows: 2,
        alt: 'Five dots at 1, 3, 5, 7 and 9 on a ruler, with the mean marked at 5 and a bracket from 1 to 9 showing the range, 8.',
        caption: 'Same mean as five dots at 5, but a range of 8 instead of 0.',
      },
    },
    {
      id: 'range',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { what: 'A bus was this many minutes late on seven mornings', lo: 0, hi: 16, unit: 'minutes' },
          { what: 'The temperature at noon, in °C, on seven days', lo: 11, hi: 32, unit: '°C' },
          { what: 'Seven parcels took this many days to arrive', lo: 1, hi: 15, unit: 'days' },
          { what: 'A team scored this many points in its last seven games', lo: 48, hi: 96, unit: 'points' },
        ]);
        let values;
        let lo;
        let hi;
        for (let tries = 0; tries < 50; tries++) {
          values = Array.from({ length: 7 }, () => rng.int(scene.lo, scene.hi));
          lo = Math.min(...values);
          hi = Math.max(...values);
          const ends = Math.abs(values[6] - values[0]);
          if (hi - lo >= 5 && ends !== hi - lo) break;
        }
        return {
          text: `${scene.what}: **${listOf(values)}**. What is the range?`,
          answer: hi - lo,
          unit: scene.unit,
          wrong: [
            ...(lo === 0 ? [] : [[hi, 'That is the largest value. Now subtract the smallest from it.']]),
            [Math.abs(values[6] - values[0]), 'Use the largest and the smallest values, wherever they are in the list.'],
            ...(lo === 0 ? [] : [[hi + lo, 'The range is the gap between the two extremes. You have added them.']]),
          ],
          hints: [`The largest value is ${hi}. What is the smallest?`],
          explain: `Largest: ${hi}. Smallest: ${lo}. Range: $${hi} - ${lo} = ${hi - lo}$.`,
        };
      },
    },
    {
      id: 'range-flaw',
      type: 'numeric',
      title: 'One slow friend',
      text: `
        Seven friends timed themselves on a puzzle: 3, 3, 4, 4, 5, 5 and 18 minutes.
        The range is $18 - 3 = 15$ minutes.

        **What would the range be if the slowest friend had not taken part?**
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 20, major: 2, values: PUZZLE, drag: false, show: ['range'], rows: 2, unit: 'min',
        alt: 'Dot plot of the seven times: six dots between 3 and 5 minutes and one far away at 18.',
      },
      answer: 2,
      unit: 'minutes',
      wrong: [[15, 'That is the range with all seven friends. Leave out the 18.'], [5, 'That is the new largest value. Subtract the smallest, 3.']],
      explain: `
        Without the 18, the times run from 3 to 5: a range of just **2** minutes.

        One person out of seven moved the range from 2 to 15. A single slow time moved the upper end. What happened to the middle of the group?
      `,
    },
    {
      id: 'iqr-idea',
      type: 'info',
      title: 'Look at the middle half',
      text: `
        How much do the times in the **middle half** differ? Sort the times.
        For an odd count, leave out just the middle entry when making two
        halves. Keep any other copies of its value.

        :::example The puzzle times
        Sorted: 3, 3, 4, **4**, 5, 5, 18. The median is the 4th value, 4.

        - Lower half: 3, 3, 4. Its middle, 3, is the **lower quartile, Q1**.
        - Upper half: 5, 5, 18. Its middle, 5, is the **upper quartile, Q3**.
        - **Interquartile range:** IQR = Q3 − Q1 = 5 − 3 = 2, the width of the middle half.
        :::

        On our **box plot**, the box runs from Q1 to Q3. A line marks
        the median. Here the whiskers reach the smallest and largest times.
        Other plots show unusually distant values as separate dots. Check
        which convention the graph uses.
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 20, major: 2, values: PUZZLE, drag: [6], show: ['box'], rows: 3, readouts: ['range', 'iqr'],
        alt: 'The seven puzzle times with a box plot above them. The box spans 3 to 5; the right whisker reaches the slow friend at 18.',
        caption: 'Move the orange dot from 18 to 7. Compare what happens to the right whisker and to the box.',
      },
    },
    {
      id: 'iqr-calc',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          'Seven runners finished a lap in these times (seconds)',
          'Seven stalls at a market sold this many melons',
          'Seven students scored these marks on a quiz',
          'Seven flights were delayed by this many minutes',
        ]);
        const sorted = rng.sample(Array.from({ length: 38 }, (_, i) => i + 12), 7).sort((a, b) => a - b);
        // A value tied with the median still belongs to its half.
        if (rng.bool()) sorted[rng.pick([2, 4])] = sorted[3];
        const values = rng.shuffle(sorted);
        const d = describe(values);
        return {
          text: `
            ${scene}: **${listOf(values)}**.

            Find the quartiles. When forming the two halves, leave out
            only the middle entry of the sorted list.
          `,
          template: `Median = [[${d.median}]], Q1 = [[${d.q1}]], Q3 = [[${d.q3}]], so IQR = [[${d.iqr}]].`,
          hints: [
            `Sort first: ${listOf(sorted)}.`,
            'The median is the 4th of the seven. For Q1 take the middle of the first three. For Q3 take the middle of the last three.',
          ],
          explain: `
            Sorted: ${sorted.slice(0, 3).join(', ')}, **${sorted[3]}**, ${sorted.slice(4).join(', ')}. The median is the 4th value, ${d.median}.

            The lower half is ${sorted.slice(0, 3).join(', ')}, with middle **Q1 = ${d.q1}**. The upper half is ${sorted.slice(4).join(', ')}, with middle **Q3 = ${d.q3}**.
            So IQR $= ${d.q3} - ${d.q1} = ${d.iqr}$.

            (Software uses slightly different recipes for quartiles, so its answers can differ a little on small data sets.)
          `,
        };
      },
    },
    {
      id: 'box-task',
      type: 'interact',
      attempts: 6,
      title: 'Wide whiskers, narrow box',
      text: `
        Put two dots at the ends of the scale. Which of the remaining dots
        set the edges of the box?

        **Arrange these seven dots so that the range is 10, but the IQR is only 2.**
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 10, values: [2, 3, 4, 5, 6, 7, 8], show: ['box'], rows: 3, readouts: ['range', 'iqr'],
        alt: 'Seven draggable dots on a ruler from 0 to 10 with a box plot above them.',
      },
      check: (s) => {
        if (s.range !== 10 && s.iqr !== 2) return `Range ${num(s.range)}, IQR ${num(s.iqr)}. Start with the range: the whiskers must reach from one end of the ruler to the other.`;
        if (s.range !== 10) return `The IQR is right, but the range is ${num(s.range)}. One dot must sit at 0 and one at 10.`;
        if (s.iqr > 2) return `The range is right, but the box is ${num(s.iqr)} wide. Squeeze the middle dots closer together.`;
        if (s.iqr < 2) return `The range is right, but the box is only ${num(s.iqr)} wide. Let the middle dots spread a little.`;
        return true;
      },
      solution: { values: [0, 4, 4, 5, 6, 6, 10] },
      hints: [
        'With seven dots, Q1 is the 2nd dot from the left and Q3 is the 2nd from the right.',
        'Put one dot at 0 and one at 10. The box then runs from the lowest to the highest of the other five, so make that stretch exactly 2.',
      ],
      explain: `
        For example: 0, 4, 4, 5, 6, 6, 10. The two outer dots set the range. The second and sixth dots, at 4 and 6, set the edges of the box.

        A narrow box tells you the middle half lies close together.
        The long whiskers here show how far the outer values reach.
      `,
    },
    {
      id: 'sd-idea',
      type: 'info',
      title: 'How far from the mean?',
      text: `
        The **standard deviation (SD)** measures spread using the distance of
        every value from the mean. A value twice as far away contributes
        four times as much to the sum of squared distances.

        Each bar below joins a dot to the mean. Try moving one of the outer
        dots further out. What happens to the SD?
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 10, values: [2, 4, 5, 6, 8], layout: 'rows', show: ['mean', 'deviations', 'sd'],
        alt: 'Five dots at 2, 4, 5, 6 and 8, each joined to the mean at 5 by a bar. A bracket shows the standard deviation, 2.',
        caption: 'Drag the dots. If they all meet at 5, every distance is zero and the SD is zero too.',
      },
    },
    {
      id: 'example-sd',
      type: 'info',
      title: 'Worked example: the standard deviation',
      text: r`
        We’ll describe the entire set of observations we have. This is
        called the **population SD**.

        :::example
        Four parcels took 1, 7, 7 and 9 days to arrive. Their mean is $24 \div 4 = 6$ days.

        1. Distances from the mean: 5, 1, 1, 3.
        2. **Square** them, which means multiply each by itself ($5 \times 5 = 25$): 25, 1, 1, 9.
        3. **Average** the squares: $36 \div 4 = 9$.
        4. Take the **square root**: the number that gives 9 when multiplied by itself. It is written $\sqrt{9}$, and $\sqrt{9} = 3$ because $3 \times 3 = 9$. The SD is 3 days.
        :::

        Averaging the distances directly would give 2.5 days. The SD gives
        more weight to that first parcel, five days away from the mean.
        The square root converts days squared back to days.

        For a sample used to estimate a larger population’s spread, the
        usual **sample SD** divides the sum of squares by $n-1$. In this
        lesson use $n$, the number of observations.
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 10, values: [1, 7, 7, 9], drag: false, layout: 'rows', show: ['mean', 'deviations', 'sd'],
        alt: 'Four dots at 1, 7, 7 and 9, each joined to the mean at 6 by a bar. The bars are 5, 1, 1 and 3 long. A bracket shows the standard deviation, 3.',
        caption: 'The distances are 5, 1, 1 and 3 days. The longest bar contributes 25 of the 36 squared days.',
      },
    },
    {
      id: 'sd-recipe',
      type: 'fill',
      title: 'Spread of waiting times',
      review: true,
      gen: (rng) => {
        // Whole-number SDs so the job is choosing and carrying out the method.
        const changes = rng.pick([
          [-7, -1, 1, 7], [-3, -1, -1, 5],
          [-4, 1, 1, 1, 1], [-3, -1, 0, 1, 3], [-7, -2, 3, 3, 3],
          [-4, 0, 0, 0, 2, 2], [-3, -2, 0, 1, 1, 3], [-6, -1, 0, 2, 2, 3],
        ]);
        const m = rng.int(8, 17);
        const values = rng.shuffle(changes.map((d) => m + d));
        const distances = values.map((v) => Math.abs(v - m));
        const squares = distances.map((d) => d * d);
        const total = sum(squares);
        const n = values.length;
        const variance = total / n;
        return {
          text: `A clinic recorded every wait this morning, in minutes. The times were **${listOf(values)}** and the mean was **${m} minutes**.\n\nCalculate the population SD for this full set of ${n} waits.`,
          template: `Sum of squared distances [[${total}]]. Mean square [[${variance}]]. SD [[${Math.sqrt(variance)}]] minutes.`,
          hints: [
            `Find the distance of each time from ${m}. The first is ${distances[0]}, whose square is ${squares[0]}.`,
            `Divide the sum of the squares by ${n}, then take the square root.`,
          ],
          explain: r`The distances from ${m} are ${listOf(distances)}. Squaring them gives ${listOf(squares)}, a total of ${total}.

            Divide by the count to get $${total} \div ${n} = ${variance}$ minutes squared. The SD is $\sqrt{${variance}} = ${Math.sqrt(variance)}$ minutes.`,
        };
      },
    },
    {
      id: 'max-spread',
      type: 'interact',
      attempts: 6,
      stretch: true,
      title: 'As spread out as possible',
      text: `
        Five dots, and the mean must stay at exactly **5**.

        **Arrange them so the standard deviation is as large as it can possibly be.**
      `,
      widget: {
        type: 'dot-plot', min: 0, max: 10, values: [3, 4, 5, 6, 7], layout: 'rows', show: ['mean', 'deviations', 'sd'],
        alt: 'Five draggable dots, each joined to the mean by a bar, with the standard deviation shown.',
      },
      check: (s) => {
        if (s.mean !== 5) return `The mean is ${num(s.mean)}. It has to stay at exactly 5.`;
        if (s.sd >= 4.47) return true;
        if (s.range < 10) return `SD ${num(s.sd, 2)}. You can do better: the dots do not reach both ends of the ruler yet.`;
        return `SD ${num(s.sd, 2)}. Closer. How many dots can sit at the very ends while the mean stays at 5?`;
      },
      solution: { values: [0, 0, 5, 10, 10] },
      hints: [
        'Distance from the mean is what counts. Where on this ruler is a dot furthest from 5?',
        'Two dots at 0 and two at 10 balance each other. Where must the fifth go to keep the mean at 5?',
      ],
      explain: r`
        The winner is 0, 0, 5, 10, 10. Four dots sit as far from the mean as the ruler allows.
        The fifth has no choice: only 5 keeps the mean at 5.

        That gives SD $= \sqrt{(25 + 25 + 0 + 25 + 25) \div 5} = \sqrt{20} \approx 4.47$.
        Spread is greatest when the data sits in two camps, far from its own mean.
      `,
    },
    {
      id: 'biggest-sd',
      type: 'choice',
      text: 'These three data sets all have a mean of 5 and a range of 10. **Which one has the largest standard deviation?**',
      columns: 1,
      options: [
        {
          text: '',
          figure: { type: 'dot-plot', min: 0, max: 10, values: [0, 4, 5, 5, 5, 5, 6, 10], show: ['mean'], rows: 4, alt: 'Most dots piled up at 4, 5 and 6, with single dots at 0 and 10.' },
          why: 'Most of these dots sit right at the mean, so the typical distance is small. Only two are far out.',
        },
        {
          text: '',
          figure: { type: 'dot-plot', min: 0, max: 10, values: [0, 1, 3, 4, 6, 7, 9, 10], show: ['mean'], rows: 4, alt: 'Eight dots spread evenly from 0 to 10.' },
          why: 'These are spread evenly, so some are close to the mean and some far. Another set keeps *all* its dots far away.',
        },
        {
          text: '',
          figure: { type: 'dot-plot', min: 0, max: 10, values: [0, 0, 1, 1, 9, 9, 10, 10], show: ['mean'], rows: 4, alt: 'Four dots at 0 and 1, four dots at 9 and 10, nothing in between.' },
          correct: true,
        },
      ],
      hints: ['The SD is about the typical distance from the mean (the orange pivot). In which picture are the dots furthest from it, on the whole?'],
      explain: `
        The set with two camps at the ends wins: every one of its dots is 4 or 5 away from the mean, giving an SD of about 4.5.
        The evenly spread set has an SD of about 3.4, and the one piled up in the middle only about 2.5.

        Same mean, same range, three different standard deviations. The SD notices *where the bulk of the data is*.
      `,
    },
    {
      id: 'consistent',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { intro: 'Two machines fill bags that should each hold 500 g of rice. Five bags from each were weighed, in grams', names: ['Machine A', 'Machine B'], centre: 500, q: 'Which machine gave more **consistent** weights in these readings?' },
          { intro: 'Two routes to work both take 30 minutes on average. Here are five recent journey times for each, in minutes', names: ['Route A', 'Route B'], centre: 30, small: 1, q: 'Which route varied less in these five journeys?' },
          { intro: 'Two ovens are both set to 180 °C. Each was measured five times', names: ['Oven A', 'Oven B'], centre: 180, q: 'Which oven varied less in these readings?' },
        ]);
        const shape = rng.pick([[-2, -1, 0, 1, 2], [-3, -1, 0, 1, 3], [-2, -2, 0, 2, 2], [-4, -1, 0, 2, 3]]);
        const small = scene.small || rng.pick([1, 2]);
        const large = small * rng.pick([4, 5]);
        const tightFirst = rng.bool();
        const make = (k) => rng.shuffle(shape.map((d) => scene.centre + d * k));
        const a = make(tightFirst ? small : large);
        const b = make(tightFirst ? large : small);
        const range = (v) => Math.max(...v) - Math.min(...v);
        const [tight, wide] = tightFirst ? [0, 1] : [1, 0];
        const sets = [a, b];
        return {
          text: `
            ${scene.intro}.

            - ${scene.names[0]}: **${listOf(a)}**
            - ${scene.names[1]}: **${listOf(b)}**

            ${scene.q}
          `,
          template: `Range A [[${range(a)}]]. Range B [[${range(b)}]]. Smaller spread [[${tightFirst ? '*A|B' : 'A|*B'}|Tie]].`,
          hints: ['For each set, subtract the minimum from the maximum. Compare the two differences.'],
          explain: `Both sets have a mean of ${sum(a) / 5}. ${scene.names[tight]} has a range of ${range(sets[tight])}. For ${scene.names[wide]} the range is ${range(sets[wide])}. This comparison describes the observations we have. A larger sample could give a different result.`,
        };
      },
    },
    {
      id: 'measures',
      type: 'match',
      review: true,
      text: 'Match each measure with what it tells you.',
      pairs: [
        ['Range', 'Largest value minus smallest'],
        ['Interquartile range', 'Width of the middle half of the data'],
        ['Standard deviation', 'Typical distance from the mean'],
        ['Median', 'The middle value: centre, not spread'],
      ],
      explain: 'The range uses the two extremes. The IQR uses two positions in the sorted data. The SD uses the distance of every value from the mean.',
    },
  ],
  recap: [
    'Data sets with the same mean can be completely different. A measure of **spread** tells them apart.',
    '**Range** = largest − smallest. Simple, but one odd value can take it over.',
    '**IQR** = Q3 − Q1, the width of the middle half. A box plot draws it.',
    'For the **population SD**, square the distances from the mean, average the squares and take the square root.',
  ],
  next: 'Next: from a handful of dots to hundreds. What shape does your data make?',
};
