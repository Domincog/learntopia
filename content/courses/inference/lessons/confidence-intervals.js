// Statistical Inference · Lesson 2 · A Range You Can Trust
import { r, num, round } from '../../../kit.js';
import { thousands, unitFor, RAIN } from '../helpers.js';

/** Another city: the true mean commute is 40 minutes, and commutes vary with an SD of 12. */
const rain = (extra) => ({ type: 'interval-rain', mean: 40, sd: 12, n: 64, unit: 'min', ...extra });

/** Samples for interval practice: each has whole-number or tidy standard errors. [SD, √n] pairs. */
const CI_SCENES = [
  { items: 'apples', measure: 'weight', unit: 'g', means: [148, 152, 160], combos: [[10, 5], [20, 5], [30, 5], [20, 10], [30, 10], [15, 10]] },
  { items: 'adults', measure: 'night\'s sleep', unit: 'hours', means: [6.8, 7.1, 7.4], combos: [[1.2, 6], [1, 10], [1.5, 5], [1.6, 8]] },
  { items: 'pizza deliveries', measure: 'delivery time', unit: 'minutes', means: [32, 35, 38], combos: [[10, 5], [9, 6], [10, 10], [12, 8]] },
  { items: 'exam scripts', measure: 'mark', unit: 'marks', means: [58, 62, 66], combos: [[12, 6], [15, 10], [10, 5], [16, 8]] },
];

/** One sample and its 95% interval. */
function sampleOf(rng) {
  const scene = rng.pick(CI_SCENES);
  const [sd, root] = rng.pick(scene.combos);
  const m = rng.pick(scene.means);
  const se = round(sd / root, 2);
  return { ...scene, sd, root, n: root * root, m, se, lo: round(m - 2 * se, 2), hi: round(m + 2 * se, 2) };
}

const POLLS = [
  { n: 400, m: 5, above: [56, 57, 58], straddle: [47, 48, 52, 53, 54], below: [42, 43, 44] },
  { n: 625, m: 4, above: [55, 56, 57], straddle: [47, 48, 52, 53], below: [43, 44, 45] },
  { n: 1600, m: 2.5, above: [53, 54, 55], straddle: [48, 49, 51, 52], below: [45, 46, 47] },
  { n: 2500, m: 2, above: [53, 54, 55], straddle: [49, 51], below: [45, 46, 47] },
];
const PLANS = ['a new cycle lane through the centre', 'closing the high street to cars', 'a later start to the school day', 'building a new swimming pool'];

export default {
  id: 'confidence-intervals',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'How should she report it?',
      text: `
        A researcher asks **64 commuters** picked at random about journeys to work. Their average is **41 minutes** with a sample standard deviation of **12 minutes**.

        She wants to give an approximate 95% interval for the **city’s average**. Which report comes closest?
      `,
      shuffle: false,
      columns: 1,
      options: [
        { text: '"The average commute is 41 minutes."' },
        { text: '"The average commute is 41 minutes, give or take about 3."', correct: true },
        { text: '"The average commute is 41 minutes, give or take about 12."' },
      ],
      explain: 'A single number leaves the uncertainty out. Twelve minutes describes how much the individual trips vary. A mean of 64 journeys tends to vary less. We’ll work out why a margin of about three minutes fits this sample.',
    },
    {
      id: 'sample-sd',
      type: 'info',
      title: 'Which SD goes in the formula?',
      text: r`
        Sometimes we know the spread of the whole population. Here we only have a sample. To estimate the population variance (squared spread), divide the sum of squared distances from the **sample mean** by $n - 1$. Take the square root to get the **sample SD**.

        :::example
        Three trips take 8, 10 and 12 minutes. From the mean of 10 their differences are −2, 0 and 2. The squares add to 8.

        - If these are **all** the trips of interest, their SD is $\sqrt{8 \div 3} \approx 1.63$ minutes.
        - As a **sample** of many trips, their sample SD is $\sqrt{8 \div 2} = 2$ minutes.
        :::

        Why lose one? Once the first two differences are known, the third has to make the sum zero. Only two can vary freely. Dividing by two corrects the tendency to underestimate variance when we centre on the same sample’s mean.
      `,
    },
    {
      id: 'estimate-sd',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const m = rng.int(15, 36);
        const scale = rng.pick([1, 2, 3]);
        const offsets = rng.pick([[-1, 0, 1], [-1, -1, 0, 1, 1], [-3, -1, 1, 1, 2], [-3, -1, -1, 0, 0, 2, 3]]);
        const values = rng.shuffle(offsets.map((x) => m + scale * x));
        const squares = offsets.map((x) => (x * scale) ** 2);
        const total = squares.reduce((a, b) => a + b);
        const divisor = values.length - 1;
        const sd = Math.sqrt(total / divisor);
        return {
          text: `A random sample of delivery times in minutes is **${values.join(', ')}**. The mean is ${m} minutes. Estimate the spread of individual delivery times in the larger population using the **sample standard deviation**.`,
          template: `Sum of squared distances: [[${total}]].\n\nDivide that sum by [[${divisor}]].\n\nSample SD: [[${sd}]] minutes.`,
          hints: [`Subtract ${m} from each value, then square each difference before adding.`, 'Use one fewer than the number of observations. Take the square root after dividing.'],
          explain: `The squared distances in the order given are ${values.map((x) => (x - m) ** 2).join(', ')}. Their sum is ${total}. Dividing by ${values.length} − 1 gives ${sd ** 2}, whose square root is ${sd}. This estimates the spread of individual times. The standard error describes the spread of averages.`,
        };
      },
    },
    {
      id: 'teach-interval',
      type: 'info',
      title: 'Estimate, plus or minus a margin',
      text: r`
        Use a sample mean as the centre of an **interval estimate**.

        $$ \text{estimate} \pm \text{margin} $$

        For a roughly normal sampling distribution, about 95% of averages land within **2 standard errors** of the true mean. Look at that distance the other way. Each time this happens, the true mean also lies within two standard errors of the sample mean.

        Here we estimate the standard error with the sample SD divided by $\sqrt{n}$. The multiplier 2 is approximate.

        :::example
        A baker weighs a random sample of **81 loaves**: average **400 g**, sample SD **18 g**.

        1. Standard error: $18 \div \sqrt{81} = 18 \div 9 = 2$ g.
        2. Margin: $2 \times 2 = 4$ g.
        3. Interval: from $400 - 4 = 396$ g to $400 + 4 = 404$ g.
        :::
      `,
      figure: rain({
        mean: 400, sd: 18, n: 81, unit: 'g', fixed: [[400, 2]], truth: false, y: [392, 408],
        caption: 'The baker\'s interval: the dot is the estimate, 400 g, and the bar reaches one margin, 4 g, either side.',
        alt: 'A single vertical interval from 396 to 404 grams, with a dot at the sample average of 400 grams.',
      }),
    },
    {
      id: 'build-one',
      type: 'fill',
      title: 'Find the two ends',
      text: 'The researcher asked **64 commuters** in a random sample. Their average was **41 minutes**, with a sample SD of **12 minutes**. Use two standard errors as the margin.',
      template: `
        Standard error: [[1.5]] minutes.

        Margin: [[3]] minutes.

        Interval: from [[38]] to [[44]] minutes.
      `,
      hints: [r`$\sqrt{64} = 8$.`, 'Subtract the margin from 41 for the lower end, and add it for the upper end.'],
      explain: r`
        $\text{SE} = 12 \div 8 = 1.5$. The margin is $2 \times 1.5 = 3$, so the interval runs from $41 - 3 = 38$ to $41 + 3 = 44$ minutes. For small samples of normal data with unknown population SD, statisticians use a larger multiplier from the *t distribution*. More uncertainty about the SD calls for a wider interval.
      `,
    },
    {
      id: 'rain',
      type: 'interact',
      graded: false,
      title: 'A hundred researchers',
      text: `
        In this simulation the city’s true average is **40 minutes**, marked with a dashed line. Each researcher samples 64 independent journeys from a normal model, calculates the sample SD and builds an interval using two standard errors.

        **Draw 100 intervals.** Count the misses. Reset before checking if you want to compare two runs.
      `,
      widget: rain({ buttons: [1, 10, 100], alt: 'A chart with a dashed line at 40 minutes. Each sample adds a vertical interval; intervals that miss the line are red and flagged under the axis.' }),
      check: (s) => s.count >= 100 || `${s.count} ${s.count === 1 ? 'interval' : 'intervals'} so far. Draw until the picture is full: 100.`,
      solution: { count: 100 },
      explain: `
        Each red mark flags an interval that missed 40. It’s possible to miss even if everyone follows the instructions. Different sets of 100 can produce different numbers of misses.

        The population mean stays fixed. The samples, their averages and the ends of their intervals change.
      `,
    },
    {
      id: 'meaning',
      type: 'info',
      title: 'What does 95% refer to?',
      text: `
        Here the estimate plus or minus two standard errors gives an approximate **95% confidence interval**.

        :::key
        The percentage describes the **method**. Over many samples taken this way, the intervals will contain the true mean about 95% of the time. This long-run fraction is called *coverage*.
        :::

        The true mean is one fixed number. Your interval either contains it or misses it. In practice you only see one sample and there’s no dashed line to check against.

        Look at the count for this particular run. Why can it differ from 95?
      `,
      figure: rain({
        fixed: RAIN,
        caption: 'One hundred intervals from the same method. Here 94 caught the true mean and 6, in red, missed it.',
        alt: 'One hundred intervals around a dashed line at 40 minutes. Ninety-four cross the line; six, drawn in red and flagged under the axis, miss it.',
      }),
    },
    {
      id: 'not-the-data',
      type: 'choice',
      title: 'How many journeys?',
      text: `
        A survey of 64 commuters gives an average of 41 minutes and a sample SD of 12. Its 95% confidence interval for the city mean is **38 to 44 minutes**.

        A colleague expects 95% of *individual trips* to take 38 to 44 minutes. **What does this interval estimate?**
      `,
      columns: 1,
      options: [
        { text: 'The average time for all city commuters', correct: true },
        { text: 'The middle 95% of trip times in the city', why: 'The margin uses the standard error. It measures the uncertainty about the population average.' },
        { text: 'The middle 95% of the 64 measured times', why: 'The interval was built from the sample mean and SD. It never counted how many journeys fall inside it.' },
      ],
      explain: `
        The interval estimates the population mean. Its margin uses a standard error of 12 ÷ 8 = 1.5 minutes. The individual times have a much wider spread.

        If individual times were roughly normal with mean 41 and SD 12, about 95% would fall from 17 to 65 minutes. Only about one in five would fall between 38 and 44.

        That’s an illustration under a model. To know how many of these 64 trips took 38 to 44 minutes, count them in the original records.
      `,
    },
    {
      id: 'not-the-next',
      type: 'choice',
      title: 'Which target?',
      text: `
        The first researcher’s interval **39.1 to 45.5** contains the true mean of 40. The shaded band marks her interval. The dots show sample averages.

        She expects 95% of future sample averages to fall inside her band. **What does the method actually aim to do?**
      `,
      figure: rain({ fixed: RAIN, band: 0, alt: 'One hundred intervals. The first, from 39.1 to 45.5, is stretched into a band across the chart. 73 of the other 99 sample averages lie inside the band; the rest lie below it.' }),
      columns: 1,
      options: [
        { text: 'Include the fixed mean in about 95% of new intervals', correct: true },
        { text: 'Include 95% of future sample means in this interval', why: 'The next average varies around the true mean. The first interval may be off centre.' },
        { text: 'Include 95% of trips in each researcher’s sample', why: 'The interval measures uncertainty in an average. The original journeys can be spread much more widely.' },
      ],
      explain: `
        Her band centres on 42.3. Only 73 of the other 99 averages fall inside it. Many of the others sit below the band.

        There are two sources of variation here. The first sample placed the band, and the next one places a new dot. If we repeated this pair of surveys over and over in this model, the second average would fall inside the first interval about 84% of the time.
      `,
    },
    {
      id: 'careful-statement',
      type: 'choice',
      title: 'A report from researcher 14',
      text: `
        Researcher 14 reports an interval of about **32 to 38 minutes**. Like the other researchers she can’t see the dashed line.

        **Which sentence can she justify from the confidence procedure alone?**
      `,
      figure: rain({ fixed: RAIN.slice(0, 20), alt: 'Twenty intervals around a dashed line at 40. Nineteen contain the line. Interval 14, in red, runs from about 32 to 38 and misses it.' }),
      columns: 1,
      options: [
        { text: '“Across repeated samples, about 95% of intervals like mine will cover the city mean.”', correct: true },
        { text: '“Given these data there’s a 95% chance the true mean is between 32 and 38.”', why: 'A probability for the mean given these data would require more assumptions. Coverage is about repeated intervals.' },
        { text: '“In another survey, about 95% of the commuters will travel for 32 to 38 minutes.”', why: 'A confidence interval for the mean does not give a range for individual journeys.' },
      ],
      explain: `
        Nineteen of these intervals contain the truth and one does not. Researcher 14 reports 32 to 38 using exactly the same rule as everyone else.

        The simulation lets **us** see that her interval misses 40. The 95% coverage rate applies to the procedure across repetitions. It cannot assign a probability to the mean being inside the interval she obtained.
      `,
    },
    {
      id: 'width-explore',
      type: 'interact',
      title: 'Wider or narrower?',
      text: `
        This simulation uses 1, 2 or 3 standard errors for **approximate** confidence levels of 68%, 95% and 99.7%. The city’s SD is 12 minutes. For planning, use that SD to estimate the typical width.

        Aim for a **typical margin of ±1.5 minutes or less** at **95% confidence**. Find the settings and draw 100 intervals.
      `,
      widget: rain({ sizes: [16, 64, 256], levels: [68, 95, 99.7], buttons: [10, 100], y: [18, 62], alt: 'The interval chart with buttons for the confidence level (68, 95 or 99.7 percent) and the sample size (16, 64 or 256).' }),
      check: (s) => {
        if (s.level === 68 && s.margin <= 1.5) return 'Narrow enough, but at 68% confidence about a third of the intervals miss. Go back to 95% and find another way to shrink them.';
        if (s.level === 68) return 'At 68% confidence about a third of the intervals miss. The task asks for 95%.';
        if (s.level > 95) return 'At 99.7% almost nothing misses, but the margin is 3 standard errors: wider, not narrower. The task asks for 95%.';
        if (s.margin > 1.5) return `At 95% with samples of ${s.n}, a typical margin is ± ${num(s.margin)} minutes. Too wide: what else can you change?`;
        if (s.count < 100) return `Those are the right settings. Now draw 100 intervals to see them at work (${s.count} so far).`;
        return true;
      },
      solution: { n: 256, level: 95, count: 100 },
      hints: ['The margin is 2 standard errors at 95%. Which dial makes a standard error smaller?', r`With samples of 256 the standard error is $12 \div \sqrt{256} = 0.75$ minutes.`],
      explain: r`
        Samples of 256 at 95%: the standard error is $12 \div \sqrt{256} = 0.75$, so the margin is $2 \times 0.75 = 1.5$ minutes.

        Dropping to 68% with samples of 64 also gives ± 1.5, but then about one interval in three misses. Using four times as many commuters halves the typical margin while keeping the same confidence setting. Actual intervals vary because each uses its own sample SD.
      `,
    },
    {
      id: 'teach-width',
      type: 'info',
      title: 'What sets the width',
      text: `
        For a random sample that covers a small fraction of a large population, here is a rough guide.

        :::key
        margin = (number of standard errors) × SD ÷ √n
        :::

        | Confidence | Standard errors | Margin if the SE is 1.5 min |
        |---|:---:|:---:|
        | 68% | 1 | ± 1.5 min |
        | 95% | 2 | ± 3 min |
        | 99.7% | 3 | ± 4.5 min |

        - **More confidence** requires a wider interval for the same data.
        - **More data** reduces the standard error. Quadruple the sample size and the typical width halves. More varied data (a larger SD) widens the interval.
        - If you sample a large fraction of a small population without replacement, the formula can overstate the margin. Think of [the school survey](#/learn/statistics/sampling). Asking everyone removes sampling uncertainty.
      `,
    },
    {
      id: 'tradeoff',
      type: 'bucket',
      text: 'Start with a 95% interval for a mean from a small fraction of a large population. Change one thing at a time. **What happens to the width?**',
      buckets: ['Wider', 'Narrower', 'About the same'],
      items: [
        { text: 'Ask for 99.7% confidence instead of 95%', bucket: 0, why: 'Three standard errors either side instead of two. The larger multiplier widens the interval.' },
        { text: 'Settle for 68% confidence', bucket: 1, why: 'One standard error either side: narrower, but it misses about a third of the time.' },
        { text: 'Use a sample four times as large', bucket: 1, why: 'The standard error halves, and the width with it.' },
        { text: 'The measurements turn out more varied (a larger SD)', bucket: 0, why: 'The standard error is the SD divided by √n: more varied data, wider interval.' },
        { text: 'Same sample size, drawn from a country ten times as big', bucket: 2, why: 'Both samples cover a small fraction of their populations. With the same SD and sample size, expect similar margins.' },
        { text: 'Use a smaller sample', bucket: 0, why: 'Less data, a larger standard error, a wider interval.' },
      ],
      explain: 'More confidence raises the number of standard errors, more varied data raises the SD, and a bigger sample shrinks the whole margin. This comparison assumes the sample stays small relative to the population.',
    },
    {
      id: 'ci-calc',
      type: 'fill',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const c = sampleOf(rng);
        return {
          text: `
            A random sample of **${c.n} ${c.items}** has an average ${c.measure} of **${num(c.m)} ${c.unit}** and a standard deviation of **${num(c.sd)} ${unitFor(c.sd, c.unit)}**.

            Estimate a 95% confidence interval for the true average. Assume independent observations from a roughly normal population. Use a multiplier of 2.
          `,
          template: `
            Standard error: [[${num(c.se)}]] ${c.unit}.

            95% confidence interval: from [[${num(c.lo)}]] to [[${num(c.hi)}]] ${c.unit}.
          `,
          hints: [
            r`$\text{SE} = \text{SD} \div \sqrt{n} = ${num(c.sd)} \div ${c.root}$.`,
            `The margin is 2 × ${num(c.se)} = ${num(2 * c.se)}. Take it off ${num(c.m)}, then add it on.`,
          ],
          explain: r`
            $\text{SE} = ${num(c.sd)} \div \sqrt{${c.n}} = ${num(c.se)}$ ${unitFor(c.se, c.unit)}, so the margin is $2 \times ${num(c.se)} = ${num(2 * c.se)}$.
            The interval runs from $${num(c.m)} - ${num(2 * c.se)} = ${num(c.lo)}$ to $${num(c.m)} + ${num(2 * c.se)} = ${num(c.hi)}$ ${c.unit}.
          `,
        };
      },
    },
    {
      id: 'teach-polls',
      type: 'info',
      title: 'Polls: an interval for a percentage',
      text: r`
        A poll estimates a **percentage**, and that too comes with a 95% margin. For a result not too far from 50% there is a shortcut: the margin is about $1 \div \sqrt{n}$ as a fraction, where $n$ is the number of people asked. This assumes a simple random sample from a much larger population. The [polling table](#/learn/statistics/sampling) uses the same shortcut.

        :::example
        A poll of **900** people finds **56%** in favour of a plan.

        1. Margin: $1 \div \sqrt{900} = 1 \div 30 \approx 0.033$, or about 3.3 percentage points.
        2. Interval: from $56 - 3.3 = 52.7\%$ to $56 + 3.3 = 59.3\%$.
        3. Reading: the whole interval lies above 50%, so the poll backs "most people are in favour". An interval that reached both sides of 50% would be too close to call, and one wholly below 50% would speak against the claim.
        :::

        Read the interval as a range of values compatible with the data under the sampling assumptions. The margin leaves out bias from missing groups.
      `,
    },
    {
      id: 'poll-margin',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      title: 'Polls',
      gen: (rng) => {
        const root = rng.pick([20, 25, 40, 50, 100]);
        const n = root * root;
        const answer = round(100 / root, 2);
        return {
          text: r`
            A poll asks **${thousands(n)}** people chosen at random from a much larger population. Support is near 50%.

            **Estimate the 95% margin of error in percentage points.** Use the polling shortcut.
          `,
          answer,
          unit: 'points',
          tolerance: 0.05,
          wrong: [
            [round(1 / root, 4), `As a fraction, yes. In percentage points that is ${num(answer)}.`],
            [root, r`That is $\sqrt{n}$ itself. Take 1 divided by it, then turn the fraction into percentage points.`],
          ],
          hints: [r`Use $1 \div \sqrt{n}$ as a fraction. Here $\sqrt{${n}} = ${root}$.`, r`$1 \div ${root} = ${num(1 / root)}$. As a percentage?`],
          explain: r`
            $\sqrt{${n}} = ${root}$, so the margin is about $\frac{1}{${root}} = ${num(1 / root)}$: **${num(answer)} percentage ${answer === 1 ? 'point' : 'points'}**.

            This is the margin for one share. In a two-way vote with no abstentions the margin on the lead would be twice as large.
          `,
        };
      },
    },
    {
      id: 'poll-read',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const poll = rng.pick(POLLS);
        const kind = rng.pick(['above', 'straddle', 'below']);
        const e = rng.pick(poll[kind]);
        const plan = rng.pick(PLANS);
        const lo = num(e - poll.m);
        const hi = num(e + poll.m);
        const range = `The interval runs from ${lo}% to ${hi}%.`;
        const option = (key, text, why) => (key === kind ? { text, correct: true } : { text, why });
        return {
          text: `
            A poll of ${thousands(poll.n)} randomly chosen residents finds that **${e}%** support ${plan}. Its margin of error is ± ${num(poll.m)} points at 95% confidence. Use the reported, rounded figures.

            A councillor claims: *"Most residents support it."* **What does the poll say about that claim?**
          `,
          shuffle: false,
          columns: 1,
          options: [
            option('above', 'It backs the claim: the whole interval lies above 50%', `${range} ${kind === 'below' ? 'All of it is below 50%.' : 'Part of it is below 50%, so support from fewer than half the residents is still a plausible reading.'}`),
            option('straddle', 'Too close to call: the interval reaches both sides of 50%', `${range} All of it lies ${kind === 'above' ? 'above' : 'below'} 50%, so the poll does point one way.`),
            option('below', 'It contradicts the claim: the whole interval lies below 50%', `${range} ${kind === 'above' ? 'All of it is above 50%.' : 'Part of it is above 50%, so a majority is still a plausible reading.'}`),
            { text: `Nothing: ${thousands(poll.n)} people cannot speak for a whole town`, why: `A random sample of ${thousands(poll.n)} pins the figure down to within about ${num(poll.m)} points. That is enough to say something.` },
          ],
          hints: [`Work out the two ends of the interval: ${e} − ${num(poll.m)} and ${e} + ${num(poll.m)}. Where is 50%?`],
          explain: `
            ${range} This is a range of support compatible with the sample under the poll’s assumptions.
            ${kind === 'above' ? 'Every one of them is above 50%, so the poll supports the councillor.' : kind === 'below' ? 'Every one of them is below 50%, so the poll speaks against the councillor.' : 'Some are below 50% and some above, so this poll cannot settle whether a majority is in favour.'}
          `,
        };
      },
    },
    {
      id: 'meaning-review',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const c = sampleOf(rng);
        const range = `${num(c.lo)} and ${num(c.hi)} ${c.unit}`;
        return {
          text: `
            A random sample of ${c.n} ${c.items} gives an average ${c.measure} of ${num(c.m)} ${c.unit}. The approximate 95% confidence interval is ${num(c.lo)} to ${num(c.hi)} ${c.unit}.

            **Which is a correct reading of that interval?**
          `,
          columns: 1,
          options: [
            { text: 'It was made by a method that captures the true average in about 95% of samples', correct: true },
            { text: `About 95% of the individual measurements fall between ${range}`, why: `That would be a statement about individual ${c.items}, and they vary far more than this. The interval is about their *average*.` },
            { text: `If the study were repeated, there is a 95% chance that the new average would fall between ${range}`, why: 'The interval is built to catch the *true* average. A new sample\'s average lands inside an earlier interval noticeably less often than 95% of the time.' },
            { text: `The true average moves about, and 95% of the time it is between ${range}`, why: 'The true average is one fixed number. It is the *interval* that changes from sample to sample.' },
          ],
          explain: `
            The 95% belongs to the method: over many samples, about 95% of the intervals it produces contain the true average. This particular interval, ${num(c.lo)} to ${num(c.hi)}, either does or does not.
            The target is a fixed population mean. Predicting individual values or a future sample mean is a different task.
          `,
        };
      },
    },
  ],
  recap: [
    'An **interval estimate** is *estimate ± margin*. For 95% confidence the margin is about 2 standard errors.',
    '"95% confident" is about the **method**: it catches the true value in about 95% of samples. One given interval either contains the truth or does not.',
    'Predicting individual values or the next sample mean calls for a different interval.',
    'For a small random sample fraction and support near 50%, the rough 95% polling margin is 100 divided by the square root of the sample size, in percentage points.',
  ],
  next: 'Next: someone makes a claim. How do you decide whether the data back it, or whether it could just be chance?',
};
