// Data & Statistics · Lesson 6 · Lying with Charts
import { r, num, round } from '../../../kit.js';
import { thousands } from '../helpers.js';

// Invented data: satisfaction scores in an advert, and burglaries per year in the made-up town of Milltown.
const BRANDS = [{ label: 'Rival', value: 96, color: 'gray' }, { label: 'NewWave', value: 98, color: 'pink' }];
const BURGLARIES = [520, 505, 512, 480, 462, 470, 441, 420, 432, 455, 428, 398, 380, 362, 371, 340, 322, 310, 289, 268, 242, 251, 278, 296, 284];

const advert = (extra) => ({ type: 'axis-trick', mode: 'baseline', data: BRANDS, top: 100, unit: '%', yLabel: 'satisfied customers', ...extra });
const milltown = (extra) => ({ type: 'axis-trick', mode: 'window', start: 2000, values: BURGLARIES, from: 2000, to: 2024, yLabel: 'burglaries per year', ...extra });

// Two lines, two axes: revenue (left, 0 to 100) and staff (right, 995 to 1015), 2020 to 2024.
const DUAL_AXES = `
  <g class="stroke-hair" stroke-width="1">
    <line x1="54" x2="306" y1="136.5" y2="136.5"/><line x1="54" x2="306" y1="99" y2="99"/><line x1="54" x2="306" y1="61.5" y2="61.5"/><line x1="54" x2="306" y1="24" y2="24"/>
  </g>
  <g class="stroke-ink" stroke-width="2" stroke-linecap="round"><line x1="54" x2="54" y1="24" y2="174"/><line x1="306" x2="306" y1="24" y2="174"/><line x1="54" x2="306" y1="174" y2="174"/></g>
  <g class="fig-label-sm" text-anchor="end">
    <text class="text-blue" x="47" y="178">0</text><text class="text-blue" x="47" y="140.5">25</text><text class="text-blue" x="47" y="103">50</text><text class="text-blue" x="47" y="65.5">75</text><text class="text-blue" x="47" y="28">100</text>
  </g>
  <g class="fig-label-sm" text-anchor="start">
    <text class="text-orange" x="313" y="178">995</text><text class="text-orange" x="313" y="140.5">1000</text><text class="text-orange" x="313" y="103">1005</text><text class="text-orange" x="313" y="65.5">1010</text><text class="text-orange" x="313" y="28">1015</text>
  </g>
  <g class="fig-label-sm" text-anchor="middle">
    <text class="text-muted" x="54" y="193">2020</text><text class="text-muted" x="117" y="193">2021</text><text class="text-muted" x="180" y="193">2022</text><text class="text-muted" x="243" y="193">2023</text><text class="text-muted" x="306" y="193">2024</text>
  </g>
  <line class="stroke-blue" x1="4" x2="24" y1="8" y2="8" stroke-width="4" stroke-linecap="round"/>
  <g class="fig-label-sm"><text class="text-blue" x="30" y="12">Revenue (millions)</text><text class="text-orange" x="326" y="12" text-anchor="end">Staff</text></g>
  <line class="stroke-orange" x1="334" x2="356" y1="8" y2="8" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>
  <path class="stroke-blue fill-none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M54 144 L117 121.5 L180 99 L243 76.5 L306 54"/>
  <path class="stroke-orange fill-none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 8" d="M54 136.5 L117 121.5 L180 99 L243 76.5 L306 61.5"/>
  <g class="fill-blue stroke-ink" stroke-width="1.5"><circle cx="54" cy="144" r="4.5"/><circle cx="306" cy="54" r="4.5"/></g>
  <g class="fill-orange stroke-ink" stroke-width="1.5"><rect x="49.5" y="132" width="9" height="9" rx="2"/><rect x="301.5" y="57" width="9" height="9" rx="2"/></g>
`;

export default {
  id: 'misleading-data',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Three times better?',
      text: `
        A phone company compares satisfaction scores in this fictional advert. NewWave’s bar is three times as tall as its rival’s.

        **How much larger is the score itself?**
      `,
      figure: advert({ base: 95, locked: true, readouts: false, alt: 'A bar chart whose axis starts at 95. Rival: 96 percent. NewWave: 98 percent.' }),
      shuffle: false,
      options: [
        { text: 'About 3 times as large' },
        { text: 'About twice as large' },
        { text: 'About 2% larger', correct: true },
      ],
      explain: `
        The gap between 98% and 96% is **2 percentage points**. Relative to 96%, that’s 2 divided by 96, or about **2% more**.

        Look at where the bars begin. The chart shows only what’s above 95%.
      `,
    },
    {
      id: 'teach-bars',
      type: 'info',
      title: 'What sets the bar height?',
      text: r`
        Here each bar’s **height** is measured from where the axis starts.

        :::example The advert
        Its axis starts at 95.

        - Rival: $96 - 95 = 1$ unit tall.
        - NewWave: $98 - 95 = 3$ units tall.

        So NewWave is drawn 3 times as tall, although 98 is only about 2% more than 96.
        :::

        Start the axis at 0 instead, and the bars are 96 and 98 units tall: almost equal, as the numbers are.
      `,
      figure: [
        advert({ base: 95, locked: true, readouts: false, caption: 'Axis from 95', alt: 'The advert’s bar chart with its axis starting at 95. The NewWave bar, 98 percent, is three times as tall as the Rival bar, 96 percent.' }),
        advert({ base: 0, locked: true, readouts: false, caption: 'Axis from 0', alt: 'The same two bars, 96 and 98 percent, on an axis that starts at 0. They look almost equal.' }),
      ],
    },
    {
      id: 'stretch-axis',
      type: 'interact',
      title: 'Now you are the advertiser',
      text: `
        Both scores are fixed. The axis starts at zero.

        **Move the start of the axis until the NewWave bar is drawn exactly twice as tall as its rival's.**
      `,
      widget: advert({ base: 0, maxBase: 95, alt: 'The same two bars, 96 and 98 percent, with a slider that moves the start of the axis.' }),
      check: (s) => {
        if (Math.abs(s.looks - 2) < 0.005) return true;
        if (s.looks < 2) return `NewWave is drawn ${num(s.looks, 2)} times as tall. Not dramatic enough: raise the start of the axis.`;
        return `NewWave is now drawn ${num(s.looks, 2)} times as tall. Too much: lower the start of the axis a little.`;
      },
      solution: { base: 94 },
      hints: [
        'A bar is drawn from the start of the axis up to its value. So its drawn height is the value minus the start.',
        'You need 98 − start to be twice 96 − start.',
      ],
      explain: r`
        Start the axis at **94**. Then the bars are drawn $98 - 94 = 4$ and $96 - 94 = 2$ units tall: twice as tall, from a 2% difference.

        Start at 95 and it is three times. Start at 95.5 and it is five times. The data never changes. Only the part of it you are shown does.
      `,
    },
    {
      id: 'zero-rule',
      type: 'info',
      title: 'The truncated axis',
      text: `
        When the bottom of the scale is cut off, the axis is **truncated**. To compare amounts by bar length, use **zero as the baseline**. Otherwise a small difference in scores can make one bar look several times as long.

        In a line chart you usually compare changes in position. Zooming in can help you see a small change, such as a temperature rising from 20 to 21 °C. Check the tick labels before describing how large that change is.
      `,
    },
    {
      id: 'drawn-ratio',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { what: 'A brochure compares the average exam mark at two schools', a: 'Other school', b: 'Our school' },
          { what: 'A leaflet compares the votes for one party in two elections, in thousands', a: 'Last time', b: 'This time' },
          { what: 'A shop compares how many buyers out of 100 rated each of two phones as "good"', a: 'Phone A', b: 'Phone B' },
          { what: 'A gym advert compares how many members two gyms have, in hundreds', a: 'Their gym', b: 'Our gym' },
        ]);
        const base = rng.pick([50, 60, 70, 80]);
        const d = rng.int(1, 2);
        const k = rng.pick([2, 3, 4, 5]);
        const a = base + d;
        const b = base + k * d;
        const top = base + Math.ceil((k * d + 1) / 5) * 5;
        const pct = round((b / a - 1) * 100, 0);
        return {
          text: `
            ${scene.what}. The axis of the bar chart starts at **${base}**.

            **How many times as tall is "${scene.b}" as "${scene.a}" on this chart?**
          `,
          figure: {
            type: 'axis-trick', mode: 'baseline', locked: true, readouts: false, base, top,
            data: [{ label: scene.a, value: a, color: 'gray' }, { label: scene.b, value: b, color: 'pink' }],
            alt: `A bar chart with its axis starting at ${base}. ${scene.a}: ${a}. ${scene.b}: ${b}.`,
          },
          answer: k,
          unit: 'times as tall',
          wrong: [[b - a, `${b - a} is the gap between the two values. Compare the drawn *heights*: each bar starts at ${base}.`]],
          feedback: (v) => (v > 1 && v < 1.9 ? `That is close to how the two *values* compare. The question is about the drawn bars, which start at ${base}, not at 0.` : null),
          hints: [
            `A bar's drawn height is its value minus ${base}, where the axis starts.`,
            `${scene.a}: ${a} − ${base} = ${d}. ${scene.b}: ${b} − ${base} = ${k * d}.`,
          ],
          explain: r`
            Measured from the start of the axis, the bars are $${a} - ${base} = ${d}$ and $${b} - ${base} = ${k * d}$ units tall. So "${scene.b}" is drawn **${k} times** as tall.

            The real values, ${a} and ${b}, differ by only about ${pct}%.
          `,
        };
      },
    },
    {
      id: 'cherry',
      type: 'interact',
      attempts: 6,
      title: 'Choose your years',
      text: `
        The sideways axis can be cropped too. Here are the burglaries recorded each year in Milltown, a made-up town, from 2000 to 2024.

        A campaign wants to report a rise of 15% or more. **Pick a window showing at least three annual counts** that would support the headline. Use the rounded percentage shown.
      `,
      widget: milltown({ alt: 'Line chart of burglaries in Milltown from 2000 to 2024, falling from 520 to 284 with a few short rises. Two handles choose which years are shown.' }),
      check: (s) => {
        if (s.span < 2) return 'That window shows only two years. Show at least three.';
        if (Math.round(s.percent) >= 15) return true;   // the readout shows whole percents, so judge what the learner sees
        if (s.percent <= 0) return `In this window burglaries ${s.percent === 0 ? 'do not change' : `fall by ${Math.round(-s.percent)}%`}. Look for a stretch where the line climbs.`;
        return `Up by ${Math.round(s.percent)}%. Try starting at a lower count to reach 15%.`;
      },
      solution: { from: 2020, to: 2023 },
      hints: ['The lowest year on the whole chart is 2020. What happens if the window starts exactly there?'],
      explain: `
        The most dramatic choice is 2020 to 2023: a rise of 22%. The headline "Burglaries up 22%!" would be true.

        It would also hide the twenty years before, in which burglaries more than halved.
      `,
    },
    {
      id: 'teach-cherry',
      type: 'info',
      title: 'Cherry-picking',
      text: r`
        Picking the years that suit your story is called **cherry-picking**. Starting the clock at the lowest (or highest) point is its favourite move.

        It works because a change is measured against where it *started*:

        :::example Two true headlines
        - 2020 to 2023: from 242 to 296. That is 54 more, and $54 \div 242 \approx 0.22$: **up 22%**.
        - 2000 to 2024: from 520 to 284. That is 236 fewer, and $236 \div 520 \approx 0.45$: **down 45%**.
        :::

        Both sums are right. Only the second covers the whole record. So always ask what happened before the chart begins.
      `,
      figure: [
        milltown({ from: 2020, to: 2023, locked: true, caption: 'The chosen years', alt: 'Line chart of burglaries in Milltown from 2020 to 2023 only: a steep climb from 242 to 296.' }),
        milltown({ locked: true, caption: 'The whole record', alt: 'Line chart of burglaries in Milltown from 2000 to 2024: a long fall from 520 to a low of 242 in 2020, then a small rise to 284.' }),
      ],
    },
    {
      id: 'fair-headline',
      type: 'choice',
      text: 'Here is the whole record again. **Which headline is the fairest summary of these 25 years?**',
      figure: milltown({ locked: true, alt: 'Burglaries in Milltown: 520 in the year 2000, falling to a low of 242 in 2020, then 284 in 2024.' }),
      options: [
        { text: 'Burglaries down 45% since 2000, up since 2020', correct: true },
        { text: 'Burglaries up 22% across the 25-year record', why: 'That compares 2020 with 2023. Check how many burglaries were recorded at the start of the series.' },
        { text: 'Burglaries halved, with a new low in 2024', why: 'The low point came in 2020 with 242. In 2024 the count was 284.' },
        { text: 'Burglaries down 45% with a fall every year', why: 'The overall change is right, but several years saw an increase. Look at the stretch from 2020 to 2023.' },
      ],
      columns: 1,
      explain: 'The count fell from 520 to 284, a drop of about 45%. The 2024 figure is still above the low of 242 in 2020, even though it fell from 296 in 2023.',
    },
    {
      id: 'pill',
      type: 'choice',
      title: 'Double what?',
      text: `
        A delivery firm reports that the chance of a parcel arriving damaged **doubled**. Last month 1 in every 7,000 parcels arrived damaged. This month it was 2 in every 7,000.

        **What’s the increase for the same number of parcels?**
      `,
      options: [
        { text: '1 extra case for every 7,000 parcels', correct: true },
        { text: '2 extra cases for every 7,000 parcels', why: 'Two is the new count. Subtract the one case per 7,000 in the previous month.' },
        { text: '100 extra cases for every 7,000 parcels', why: 'A 100% increase adds the old count again. How large was that count?' },
        { text: '1 extra case for every 3,500 parcels', why: 'One in 3,500 is the whole new rate. We need the difference between the rates.' },
      ],
      columns: 1,
      explain: 'Per 7,000 parcels, 2 minus 1 gives **one extra case**. The rate doubled. How different would the impact be if the starting rate had been 100 in 7,000?',
    },
    {
      id: 'teach-relative',
      type: 'info',
      title: 'Relative and absolute change',
      text: `
        - The **relative** change compares the new risk with the old one. Both 1 to 2 and 100 to 200 are increases of 100%.
        - The **absolute** change subtracts the old rate from the new one. Per 7,000 parcels, the first increase means one extra damaged parcel and the second means 100 extra.

        | Headline | New risk |
        |---|---|
        | "doubles" | 2 × the old risk |
        | "triples" | 3 × the old risk |
        | "up 50%" | the old risk plus half of it |

        :::example
        Suppose 8 in every 20,000 parcels go missing. How many more go missing if the risk rises by 25%?
        A quarter of 8 is 2, so the risk goes from 8 to 10 in every 20,000: **2 extra cases**.
        :::
      `,
    },
    {
      id: 'extra-cases',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { event: 'late delivery', unit: 'orders' },
          { event: 'a double booking', unit: 'reservations' },
          { event: 'a faulty screen', unit: 'tablets' },
          { event: 'a leak', unit: 'bottles' },
        ]);
        const size = rng.pick([1000, 10000, 100000]);
        const factor = rng.pick([2, 2, 3, 1.5]);
        const base = factor === 1.5 ? rng.pick([2, 4, 6]) : rng.int(1, 5);
        const now = base * factor;
        const headline = factor === 2 ? `Risk of ${scene.event} doubles`
          : factor === 3 ? `Risk of ${scene.event} triples`
            : `Risk of ${scene.event} up 50%`;
        const share = factor === 2 ? '100%' : factor === 3 ? '200%' : '50%';
        return {
          text: `
            A fictional company report carries this headline: **"${headline}"**.

            The previous rate was ${base} in every ${thousands(size)} ${scene.unit}. For the same number of ${scene.unit}, **how many extra cases does the new rate imply?**
          `,
          answer: now - base,
          unit: 'extra cases',
          wrong: [
            [now, `${now} is the new total. The original rate already included ${base} per ${thousands(size)}. Subtract that baseline.`],
            [size * (factor - 1), `The headline compares the new risk with the old risk of ${base} in ${thousands(size)}. Apply the multiplier to ${base}.`],
          ],
          hints: [`First find the new number of cases per ${thousands(size)} ${scene.unit}.`, `The risk goes from ${base} to ${now} in ${thousands(size)}. How many more is that?`],
          explain: `
            The risk goes from ${base} to ${now} in every ${thousands(size)}: **${now - base} extra ${now - base === 1 ? 'case' : 'cases'}**.
            "${share} more" is the relative change. The absolute increase is ${now - base} in ${thousands(size)} ${scene.unit}.
          `,
        };
      },
    },
    {
      id: 'dual-axes',
      type: 'numeric',
      title: 'Two lines, two rulers',
      text: `
        This chart from a company report suggests that staff numbers have grown hand in hand with revenue. Look closely: each line has its **own axis**.
        The solid line (revenue) is read on the left-hand axis, the dotted line (staff) on the right-hand one.

        **By what percentage did the staff grow from 2020 to 2024?**
      `,
      figure: {
        type: 'svg', viewBox: '0 0 360 200', maxWidth: 440, content: DUAL_AXES,
        alt: 'A chart with two lines that rise almost on top of each other. The solid line, revenue, uses the left axis from 0 to 100 million and goes from 20 to 80. The dotted line, staff, uses the right axis from 995 to 1015 and goes from 1000 to 1010.',
      },
      answer: 1,
      unit: '%',
      tolerance: 0.15,
      wrong: [
        [300, 'That is the growth in revenue, read from the left axis: from 20 to 80 million.'],
        [10, 'Staff grew by 10 *people*: from 1,000 to 1,010. What percentage of 1,000 is that?'],
        [4, 'Revenue became 4 times as large. The staff line belongs to the right-hand axis.'],
      ],
      hints: ['The dotted line starts at 1000 and ends at 1010 on the right-hand axis.', '10 more people on top of 1,000: what percentage is that?'],
      explain: `
        Staff went from 1,000 to 1,010: ten more people, or **1%**. Revenue went from 20 to 80 million: four times as much.

        Each line has its own scale. To compare growth on one scale, start both series at 100. By 2024 staff reaches 101 and revenue reaches 400.
      `,
    },
    {
      id: 'simpson',
      type: 'info',
      title: 'When the total reverses the pattern',
      text: `
        In this invented table, Hospital B has the higher overall recovery rate: 80% against 59% at Hospital A. Compare patients **within each row**.

        | Recovered | Hospital A | Hospital B |
        |---|:---:|:---:|
        | Mild cases | 19 of 20 | 72 of 80 |
        | Severe cases | 40 of 80 | 8 of 20 |
        | **All patients** | **59 of 100** | **80 of 100** |

        - **Mild:** out of 20 patients, each one is worth 5%, so 19 of 20 is **95%**. Out of 80, every 8 are worth 10%, so 72 of 80 is **90%**.
        - **Severe:** A’s 40 of 80 is **50%** and B’s 8 of 20 is **40%**.

        A had a higher rate in **both** groups, yet treated many more severe cases. The different mix reverses the comparison in the total. This is **Simpson’s paradox**.

        We can describe these patients. We don’t know how the same patients would have done at the other hospital.
      `,
    },
    {
      id: 'compare-routes',
      type: 'fill',
      stretch: true,
      review: true,
      gen: (rng) => {
        const short = rng.pick([80, 85, 90]);
        const long = rng.pick([30, 35, 40]);
        const gap = rng.pick([5, 10]);
        const route = (n, add) => {
          const near = n * (short + add) / 100;
          const far = (100 - n) * (long + add) / 100;
          return [near, n, far, 100 - n, near + far];
        };
        // Sometimes the routes are mixed equally. Always choosing the
        // opposite of the overall leader should not pass this review.
        const mixed = rng.bool();
        const [a, b] = rng.shuffle([route(20, gap), route(mixed ? 80 : 20, 0)]);
        const higher = a[2] / a[3] > b[2] / b[3] ? 'A' : 'B';
        const overall = a[4] > b[4] ? 'A' : 'B';
        const pick = (key) => key === 'A' ? '*A|B' : 'A|*B';
        const pct = (row, index) => 100 * row[index] / row[index + 1];
        return {
          text: `
            Two couriers report how often they delivered on time. Compare the **rates** for the two types of route, then compare the totals.

            | On time | A | B |
            |---|:---:|:---:|
            | Short | ${a[0]} of ${a[1]} | ${b[0]} of ${b[1]} |
            | Long | ${a[2]} of ${a[3]} | ${b[2]} of ${b[3]} |
            | All | ${a[4]} of 100 | ${b[4]} of 100 |
          `,
          template: `Long routes: A [[${pct(a, 2)}]]%, B [[${pct(b, 2)}]]%.\n\nHigher rate on short routes: [[${pick(higher)}]].\n\nHigher rate overall: [[${pick(overall)}]].`,
          hints: ['Out of 20, each delivery is worth 5%. Out of 80, every 8 deliveries are worth 10%, so every 4 are worth 5%.', 'The last row combines every delivery. The two couriers may have different proportions of short routes.'],
          explain: `
            On long routes the rates are ${pct(a, 2)}% for A and ${pct(b, 2)}% for B. On short routes they are ${pct(a, 0)}% for A and ${pct(b, 0)}% for B. ${higher} leads on both.

            ${mixed
              ? `Yet ${overall} leads overall. It handled 80 short routes out of 100. The other courier handled just 20. Both couriers are more often on time on short routes.`
              : `Each courier handled 20 short routes and 80 long ones. With this matching mix, ${higher} also leads overall.`}
          `,
        };
      },
    },
    {
      id: 'checklist',
      type: 'info',
      title: 'Six checks before sharing a chart',
      text: `
        1. **Where does the axis start?** If there are two lines, do they share a scale?
        2. **Why these years?** Check what happened before and after.
        3. **Percent of what?** Find the original count and the size of the group.
        4. **Which average?** A few high values can shift a mean. Combining groups can reverse a comparison.
        5. **Who was asked?** Check the list and who replied.
        6. **What could cause both?** Look for a shared cause before acting on a link.
      `,
    },
    {
      id: 'questions',
      type: 'match',
      review: true,
      text: 'Match each claim to the evidence you would ask for first.',
      pairs: [
        ['“Our bar is twice as high.”', 'Scale and baseline'],
        ['“Our best growth since last winter.”', 'A longer time series'],
        ['“The risk has tripled.”', 'Starting rate per thousand'],
        ['“Nine in ten readers agree.”', 'How respondents were selected'],
        ['“Our overall recovery rate is higher.”', 'Rates by severity'],
        ['“A tracker made owners exercise more.”', 'Exercise habits before purchase'],
      ],
      explain: 'For the tracker claim, the missing evidence is timing. If the owners already exercised more before buying, the tracker may have changed very little.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Think of a chart, an advert or a headline with a number in it that you have seen recently.

        **Which of the six questions would you ask about it first, and what answer would change your mind?**
      `,
      model: `
        For example: an advert says "9 out of 10 customers recommend us." The first question is *who was asked, and how were they chosen?*

        If ten happy customers were hand-picked, or only people who love the product bothered to answer, the number means little. If it comes from a large random sample of all customers, it means a lot.
      `,
    },
  ],
  recap: [
    'A chart can mislead without a single false number. Check where each axis starts.',
    'A short time window can tell the opposite story from the long one. Ask what happened before.',
    '"Doubled" is a **relative** change. Ask for the **absolute** numbers: double what?',
    'An overall figure can hide, or even reverse, what happens inside each group.',
  ],
  next: 'How many heads might you get in ten tosses? In Probability II you’ll build a distribution of possible counts. In Statistical Inference you’ll use one to judge a claim.',
};
