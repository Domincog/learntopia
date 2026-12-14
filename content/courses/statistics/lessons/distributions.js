// Data & Statistics · Lesson 3 · The Shape of Data
import { r, num } from '../../../kit.js';
import { JOURNEYS, HEIGHTS, INCOMES, QUIZ } from '../helpers.js';

// All four data sets are invented (see helpers.js). Numbers quoted below were computed from them.
const journeys = (extra) => ({ type: 'histogram-lab', data: JOURNEYS, min: 0, max: 45, xStep: 5, unit: 'min', ...extra });
const heights = (extra) => ({ type: 'histogram-lab', data: HEIGHTS, min: 140, max: 190, width: 5, xStep: 10, ...extra });
const incomes = (extra) => ({ type: 'histogram-lab', data: INCOMES, min: 0, max: 160, width: 10, xStep: 20, ...extra });
const quiz = (extra) => ({ type: 'histogram-lab', data: QUIZ, min: 30, max: 100, width: 5, xStep: 10, ...extra });

export default {
  id: 'distributions',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'One question, two pictures',
      text: `
        A school asked 160 students how many minutes their journey took this morning. (The data is invented.)
        Two students each drew a chart of the answers.

        **Could both charts show the same 160 answers?**
      `,
      figure: [
        journeys({ width: 15, height: 190, xStep: 15, caption: 'Ana’s chart', alt: 'A chart with three wide bars: 50, 68 and 42 students. One hump.' }),
        journeys({ width: 3, height: 190, xStep: 15, caption: 'Ben’s chart', alt: 'A chart with fifteen narrow bars forming two separate humps.' }),
      ],
      shuffle: false,
      options: [
        { text: 'Yes', correct: true },
        { text: 'No: one has a single hump, the other has two' },
      ],
      explain: `
        Ana grouped the journeys into 15-minute intervals. Ben used three minutes. Add up Ben’s first five bars and you get 50 journeys, exactly Ana’s first bar.

        What disappears when you combine the bars?
      `,
    },
    {
      id: 'explore-bins',
      type: 'interact',
      graded: false,
      title: 'Look for a pattern that lasts',
      text: `
        Each tick under the axis stands for a student. Start with one bar covering all 45 minutes, then try the narrowest bars.

        **Find a width that gives you 9 to 15 bars** across the 45 minutes. Where are the peaks? Check whether they stay put at a neighbouring width.
      `,
      widget: journeys({
        widths: [1, 3, 5, 9, 15, 45], width: 45, rug: true, show: ['mean'], xLabel: 'journey time (minutes)',
        alt: 'Histogram of 160 journey times with a slider that changes the bin width.',
      }),
      check: (s) => {
        if (s.width === 3 || s.width === 5) return true;
        if (s.width === 1) return 'With bins this narrow, each bar holds only a few students, and chance bumps start to look like peaks. Widen the bins a little.';
        if (s.width === 9) return 'You can just make out two groups, but five bars give a crude picture. Go one notch narrower.';
        return 'With bins this wide, the two groups melt into one. Narrow the bins.';
      },
      solution: { width: 5 },
      explain: `
        Try both 3 and 5 minutes. At either width there’s a peak near 14 minutes and another near 30. At 15 minutes they merge.

        The mean is about 22 minutes. Only 5 of 160 journeys took more than 21 and less than 23 minutes. A student planning when to leave might want to know which peak fits their route. We’d need to ask about routes to find out.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Reading a histogram',
      text: `
        A **histogram** groups measurements into intervals called **bins**. Here the bins have equal width, so bar height tells you the number of measurements in each bin.

        :::example
        The tallest bar stands over 10 to 15 and reaches 41 on the side axis. Those 41 journeys lasted **at least 10 but less than 15** minutes.

        A journey of exactly 15 minutes goes in the next bin. Count each journey once, even when several people took the same time.
        :::

        Try changing the bin width. A very wide bin can hide a gap. A narrow one can make a chance bump look important.
      `,
      figure: journeys({
        width: 5, height: 260, xLabel: 'journey time (minutes)',
        alt: 'Histogram of the 160 journey times in bins 5 minutes wide. The bar from 10 to 15 minutes is the tallest, at 41 students; a second, lower hump peaks at 32 students between 30 and 35 minutes.',
        caption: 'The 160 journeys in bins of 5 minutes. Read a bar’s height on the side axis.',
      }),
    },
    {
      id: 'build-bins',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const w = rng.pick([3, 4, 5, 6, 10]);
        const start = rng.pick([0, w, 2 * w]);
        const a = start + w;
        const b = a + w;
        const end = b + w;
        const extra = Array.from({ length: rng.int(5, 7) }, () => rng.int(start + 1, end - 1));
        const values = rng.shuffle([a, b, rng.pick([a, b]), ...extra]);
        const groups = [start, a, b].map((lo) => values.filter((v) => lo <= v && v < lo + w).sort((x, y) => x - y));
        const [x, y, z] = groups.map((group) => group.length);
        return {
          text: `A new group recorded journey times in minutes. **${values.join(', ')}**.\n\nEach bar includes its left edge and excludes its right edge. What counts would you plot?`,
          template: `${start} to under ${a} min: [[${x}]]\n\n${a} to under ${b} min: [[${y}]]\n\n${b} to under ${end} min: [[${z}]]`,
          hints: [`A time of ${a} goes in the bar starting at ${a}. Mark off each journey as you count it.`, `The three counts should add to ${values.length}. A bar can have height zero.`],
          explain: `From left to right, the groups are **${groups.map((group) => group.join(', ') || 'empty').join('  |  ')}**. Each repeated time counts again. Check that ${x} + ${y} + ${z} = ${values.length}.`,
        };
      },
    },
    {
      id: 'bins-review',
      type: 'choice',
      review: true,
      text: `
        Two histograms show the same journey times. One shows two peaks with a dip between them. The other shows a single peak.

        **Which change could merge the two peaks?**
      `,
      options: [
        { text: 'Use 15-minute bins in place of 5-minute bins.', correct: true },
        { text: 'Show percentages on the vertical axis.', why: 'Every count is divided by the same total. The highest bins stay the same.' },
        { text: 'Sort the times before building the chart.', why: 'The order of the list does not change which bin each time belongs in.' },
        { text: 'Double the height of the chart.', why: 'A taller scale can make a dip easier to see. Each bar still has the same neighbours above or below its height.' },
      ],
      columns: 1,
      explain: 'Imagine three adjacent bins with counts 8, 1 and 7. Combine them and you get one bar of height 16. The dip disappears. Try several bin widths before deciding how many groups there are.',
    },
    {
      id: 'teach-shapes',
      type: 'info',
      title: 'Where is the tail?',
      text: `
        Read the bars from low values on the left to high values on the right.

        - **Symmetric:** the two sides mirror each other. Counts like 2, 5, 9, 5, 2 make a single symmetric peak.
        - **Skewed:** one side trails off much further. The skew is named after the side the *tail* is on. In 8, 4, 2, 1, 1 the tail is on the right.
        - **Two peaks** (bimodal) have a dip between them. You can even have two peaks and symmetry together, as in 1, 6, 2, 6, 1.

        A second peak can suggest a second group. You need more information to tell what the groups are.
      `,
      figure: [
        heights({ height: 190, caption: 'Symmetric', alt: 'A symmetric hump: tallest in the middle, falling away evenly on both sides.' }),
        quiz({ height: 190, caption: 'Skewed left: the tail points left', alt: 'Tall bars on the right, with a long tail of low bars stretching to the left.' }),
        journeys({ width: 3, height: 190, xStep: 15, caption: 'Two peaks', alt: 'Two separate humps with a dip between them.' }),
      ],
    },
    {
      id: 'skew-right',
      type: 'choice',
      text: '**Which histogram is skewed to the right?**',
      columns: 1,
      options: [
        { text: '', correct: true, figure: incomes({ height: 120, alt: 'Tall bars on the left, then a long tail of low bars stretching to the right.' }) },
        { text: '', figure: quiz({ height: 120, alt: 'Tall bars on the right, with a long tail of low bars stretching to the left.' }), why: 'The name follows the tail, not the peak. This tail points to the left, so it is skewed to the *left*.' },
        { text: '', figure: heights({ height: 120, alt: 'A symmetric hump: tallest in the middle, falling away evenly on both sides.' }), why: 'This one is symmetric: both sides fall away evenly, so there is no skew.' },
      ],
      explain: `
        Skewed **right** means the long tail stretches to the right, towards high values, even though the peak sits on the left.

        The other two shapes are skewed **left** (tail towards low values) and **symmetric** (no tail longer than the other).
      `,
    },
    {
      id: 'shapes-match',
      type: 'match',
      text: 'Each row lists the heights of five equal-width bars, from left to right. Match the counts to the shape they make.',
      pairs: [
        ['1, 3, 8, 3, 1', 'Symmetric hump'],
        ['9, 6, 3, 2, 1', 'Skewed right'],
        ['1, 2, 3, 6, 9', 'Skewed left'],
        ['1, 8, 1, 6, 2', 'Two peaks'],
      ],
      explain: `
        The counts 1, 3, 8, 3, 1 mirror each other. In 9, 6, 3, 2, 1 the bars trail off to the right. Reversing them moves the tail to the left.

        In 1, 8, 1, 6, 2 the middle bar drops to 1 between two high bars. Those are the two peaks.
      `,
    },
    {
      id: 'find-median',
      type: 'interact',
      title: 'Where is the middle?',
      text: 'These 300 incomes are in thousands of dollars. **Move the marker as close as you can to a 50–50 split.** The display shares ties equally between the two sides.',
      widget: incomes({
        guess: { value: 70, step: 0.5 }, reveal: ['mean'], xLabel: 'income (thousands of dollars)',
        alt: 'Histogram of 300 incomes, skewed to the right, with a draggable marker on the axis.',
      }),
      check: (s) => {
        if (Math.abs(s.below - 50) <= 2.5) return true;
        return s.below > 50
          ? `${Math.round(s.below)}% of the people are to the left of the marker. To get closer to half, move it left.`
          : `Only ${Math.round(s.below)}% of the people are to the left of the marker. Move it right.`;
      },
      solution: { guess: 36.5 },
      hints: ['Forget the height of the bars for a moment and watch the two percentages under the chart. You want them both at 50.'],
      explain: `
        The **median** is 36.5 thousand dollars. In order, the 150th and 151st incomes both equal 36.5. There are 149 smaller incomes and 149 larger ones.

        Look at the orange line. A few very high incomes pull the **mean** up to about 41 thousand dollars.
      `,
    },
    {
      id: 'teach-tail',
      type: 'info',
      title: 'The mean follows the tail',
      text: r`
        In the town, the long tail of high incomes dragged the mean (about 41) above the median (about 36.5). What would a few unusually low values do?

        :::example
        Five quiz marks: 2, 8, 9, 9, 10. The one low mark is a tail on the **left**.

        - Median: the middle value, **9**.
        - Mean: $38 \div 5 = 7.6$, which is *below* the median.
        :::

        :::key
        For a single hump, try this **rule of thumb**. A long right tail usually puts the mean above the median. A long left tail usually puts it below. With near symmetry, expect similar values. If you need to be sure, use the original numbers.
        :::
      `,
      figure: {
        type: 'dot-plot', min: 0, max: 10, values: [2, 8, 9, 9, 10], rows: 3,
        alt: 'Five draggable dots at 2, 8, 9, 9 and 10. The pivot marking the mean is at 7.6, to the left of the flag marking the median at 9.',
        caption: 'The pivot is the mean, the flag is the median. Drag the dots to build a tail on the right instead, and watch the pivot cross over.',
      },
    },
    {
      id: 'mean-vs-median',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          {
            what: 'the yearly incomes of 300 people in one town', figure: incomes({ height: 200, xLabel: 'income (thousands of dollars)', alt: 'A histogram with its peak on the left and a long tail to the right.' }), answer: 0,
            why: 'The long tail of high values on the right pulls the mean up, but hardly moves the median. Here the mean is about 41 and the median about 36.5.',
          },
          {
            what: 'the marks of 200 students on an easy quiz', figure: quiz({ height: 200, xLabel: 'marks out of 100', alt: 'A histogram with its peak on the right and a long tail to the left.' }), answer: 1,
            why: 'The long tail of low marks on the left pulls the mean down, but hardly moves the median. Here the mean is about 86 and the median about 88.',
          },
          {
            what: 'the heights of 400 adult women', figure: heights({ height: 200, xLabel: 'height (cm)', alt: 'A symmetric, bell-shaped histogram.' }), answer: 2,
            why: 'The shape is symmetric, so there is no long tail to pull the mean to one side. Here both are about 165 cm.',
          },
        ]);
        const wrong = [
          'The mean is pulled towards the long tail, and this tail is on the other side.',
          'The mean is pulled towards the long tail, and this tail is on the other side.',
          'Look for a long tail. The mean follows it; the median stays with the bulk of the data.',
        ];
        const texts = ['The mean is larger than the median', 'The mean is smaller than the median', 'They are about the same'];
        return {
          text: `This histogram shows ${scene.what} (invented data). **Which comparison is most plausible from the shape?**`,
          figure: scene.figure,
          shuffle: false,
          hints: ['Look for a long tail. If there is one, the extreme values out there pull on the mean, but not on the median.'],
          options: texts.map((text, i) => (i === scene.answer
            ? { text, correct: true }
            : { text, why: scene.answer === 2 ? 'There is no long tail here to pull the mean away from the median.' : wrong[i] })),
          explain: `${scene.why}\n\nThe shape gives a clue. The original values let us check it.`,
        };
      },
    },
    {
      id: 'bell',
      type: 'interact',
      title: 'The bell curve',
      text: `
        Many measurements pile up around their mean and thin out evenly on both sides. Adult heights are a classic example.
        Here are the heights of 400 women (invented, but realistic). The smooth line is the **normal curve**, also called the bell curve.

        The shaded band reaches one standard deviation (SD) either side of the mean. **Widen the band until it holds about 95% of the women.**
      `,
      widget: heights({
        width: 2, curve: true, band: 1, bandSlider: true, show: ['mean'], unit: 'cm', xLabel: 'height (cm)',
        alt: 'Bell-shaped histogram of 400 heights with a normal curve drawn over it and a shaded band around the mean.',
      }),
      check: (s) => {
        if (s.band === 2) return true;
        return s.band < 2
          ? `This band holds only about ${Math.round(s.inside)}% of the women. Widen it.`
          : `This band holds ${num(s.inside, 1)}% of the women: nearly everyone. Narrow it a little.`;
      },
      solution: { band: 2 },
      explain: `
        Two standard deviations either side of the mean hold about 95% of these women.
        One SD holds only about two thirds of them, and three SDs hold nearly everyone.
      `,
    },
    {
      id: 'teach-rule',
      type: 'info',
      title: 'The 68–95–99.7 rule',
      text: r`
        For bell-shaped data that follow a **normal model**, you can estimate the share in a band. Actual counts vary from sample to sample.

        - about **68%** of the values lie within 1 SD of the mean,
        - about **95%** lie within 2 SDs,
        - about **99.7%** lie within 3 SDs.

        :::example
        Here the mean is about 165.3 cm and the SD about 7.2 cm, so roughly 95% of these women are between 151 and 180 cm tall.
        That is $165.3 - 2 \times 7.2$ and $165.3 + 2 \times 7.2$, rounded to whole centimetres.
        :::
      `,
      figure: heights({
        width: 2, curve: true, band: 2, bandSlider: true, show: ['mean'], unit: 'cm', xLabel: 'height (cm)',
        alt: 'Histogram of 400 heights with a normal curve. The band is centred on the mean.',
        caption: 'Step the band through 1, 2 and 3 SDs and read the share of the women inside it.',
      }),
    },
    {
      id: 'rule-apply',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { what: 'The lifetimes of a brand of light bulb', unit: 'hours', means: [900, 1000, 1200], sds: [40, 50, 60] },
          { what: 'The weights of apples from one orchard', unit: 'grams', means: [150, 160, 180], sds: [10, 12, 15] },
          { what: 'The times in which runners finish a 5 km fun run', unit: 'minutes', means: [28, 30, 32], sds: [3, 4] },
          { what: 'The amounts a machine pours into 500 ml bottles', unit: 'ml', means: [500, 502, 505], sds: [2, 3, 4] },
        ]);
        const m = rng.pick(scene.means);
        const sd = rng.pick(scene.sds);
        return {
          text: `
            ${scene.what} follow a bell-shaped normal model, with a **mean of ${m}** ${scene.unit} and a **standard deviation of ${sd}** ${scene.unit}.
          `,
          template: `About 68% lie between [[${m - sd}]] and [[${m + sd}]] ${scene.unit}. About 95% lie between [[${m - 2 * sd}]] and [[${m + 2 * sd}]] ${scene.unit}.`,
          hints: [`For 68%, go one standard deviation each way. The lower end is ${m} − ${sd}.`, `For 95%, go two standard deviations each way: ${m} − ${2 * sd} and ${m} + ${2 * sd}.`],
          explain: `
            One SD either side: $${m} - ${sd} = ${m - sd}$ and $${m} + ${sd} = ${m + sd}$.
            Two SDs either side: $${m} - ${2 * sd} = ${m - 2 * sd}$ and $${m} + ${2 * sd} = ${m + 2 * sd}$.
          `,
        };
      },
    },
    {
      id: 'example-tail',
      type: 'info',
      title: 'How much is in one tail?',
      text: r`
        The normal curve is symmetric. The share outside a band is split equally between the two tails **in the model**.

        :::example
        What percentage would the model put above 187 cm?

        1. The cut is about 3 SDs above the mean. $165.3 + 3 \times 7.2 \approx 187$.
        2. About 99.7% lie inside the band, leaving $100 - 99.7 = 0.3$% outside.
        3. The upper tail gets $0.3 \div 2 = 0.15$%.
        :::

        Now count the actual heights. One woman is taller than 187 cm, so the observed share is 1 in 400, or 0.25%. Nobody is shorter than 144 cm. A sample can be uneven even if the model fits well.
      `,
      figure: heights({
        width: 2, curve: true, band: 3, bandSlider: true, show: ['mean'], unit: 'cm', xLabel: 'height (cm)',
        alt: 'Histogram of measured heights with a fitted normal curve and an adjustable shaded band.',
        caption: 'Change the band width. The readout counts the heights in the sample. The smooth curve represents the model.',
      }),
    },
    {
      id: 'tail',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      stretch: true,
      gen: (rng) => {
        const scene = rng.pick([
          { what: 'The marks on a national exam', unit: 'marks', m: 60, sd: 10 },
          { what: 'The heights of the trees in a plantation', unit: 'm', m: 20, sd: 3 },
          { what: 'The lifetimes of a brand of battery', unit: 'hours', m: 40, sd: 4 },
          { what: 'The weights of the eggs from one farm', unit: 'g', m: 60, sd: 5 },
        ]);
        const k = rng.pick([1, 2]);
        const above = rng.bool();
        const cut = scene.m + (above ? 1 : -1) * k * scene.sd;
        const inside = k === 1 ? 68 : 95;
        const answer = (100 - inside) / 2;
        return {
          text: `
            ${scene.what} follow a bell-shaped normal model with a mean of ${scene.m} ${scene.unit} and a standard deviation of ${scene.sd} ${scene.unit}.

            Use the 68–95–99.7 rule. **About what percentage are ${above ? 'above' : 'below'} ${cut} ${scene.unit}?**
          `,
          answer,
          unit: '%',
          tolerance: 0.05,
          wrong: [
            [100 - inside, `${100 - inside}% is everything outside the band: both tails together. You only want the ${above ? 'upper' : 'lower'} one.`],
            [inside, `${inside}% is the share *inside* the band. The question asks about one of the tails outside it.`],
            [(100 - inside) / 2 + inside, `That is everything ${above ? 'below' : 'above'} ${cut}. The question asks for the other side.`],
          ],
          hints: [
            `${cut} is ${k === 1 ? 'one standard deviation' : 'two standard deviations'} ${above ? 'above' : 'below'} the mean. What share of the data lies within ${k} SD of the mean?`,
            `${inside}% are inside the band, so ${100 - inside}% are outside it. The bell is symmetric, so the two tails are equal.`,
          ],
          explain: `
            ${cut} is ${k} SD ${above ? 'above' : 'below'} the mean. About ${inside}% of the values lie within ${k} SD, leaving ${100 - inside}% outside.
            A bell is symmetric, so half of that is in each tail: $${100 - inside} \\div 2 = ${num(answer)}$%.
          `,
        };
      },
    },
    {
      id: 'not-normal',
      type: 'choice',
      title: 'Does the model fit?',
      text: `
        In our town, incomes have a mean of 41 and a standard deviation of 22 (thousand dollars). A reporter writes that 95% earn between 41 − 44 and 41 + 44, so between −3 and 85 thousand.

        That’s close to the actual share. The reporter also predicts **2.5% earn over 85 thousand**. Why is that prediction shaky?
      `,
      figure: incomes({ height: 170, xLabel: 'income (thousands of dollars)', alt: 'Most incomes cluster on the left. A long tail extends to high incomes.' }),
      options: [
        { text: 'The upper and lower tails are different shapes', correct: true },
        { text: 'Two SDs above the mean should be 63 thousand', why: 'Adding 22 once gives 63. Two steps take you to 85.' },
        { text: 'A standard deviation cannot exceed half the mean', why: 'There’s no such upper limit. These high incomes contribute large squared distances from the mean.' },
        { text: 'Each tail should contain the full 5%', why: 'The 5% is the total outside the band. Two tails with 5% each would leave only 90% inside.' },
      ],
      columns: 1,
      explain: `
        Nobody earns less than −3 thousand here. About 5% earn more than 85 thousand. Nearly the whole share outside the band is on **one side**.

        The normal model happens to get the middle share about right. Splitting the remaining 5% equally would miss about half the high earners.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Think of something you could measure about your own life every day for a year: minutes on your phone, time you wake up, money you spend.

        **What shape would its histogram have, and why?**
      `,
      model: `
        For example: money spent per day is probably **skewed right**. Most days are small and similar, a few days (rent, a trip, a big shop) are far larger, and no day can go below zero.

        Wake-up time might have **two peaks**: one for workdays and one for days off. Whatever you chose, the useful habit is to ask about the *shape* and not only the average.
      `,
    },
  ],
  recap: [
    'A histogram shows the **shape** of data. Its bin width is a choice: too wide hides the shape, too narrow shows noise.',
    'Shapes have names: symmetric, skewed left or right (named after the tail), bimodal.',
    'In a single hump the mean tends to sit closer to the long tail than the median does.',
    'For a normal model, about 68% / 95% / 99.7% of values lie within 1 / 2 / 3 SDs of the mean. Check the shape first.',
  ],
  next: 'Next: two measurements for every dot. Do they move together?',
};
