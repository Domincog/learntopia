// Data & Statistics · Lesson 5 · How Much Can a Sample Tell Us?
import { num } from '../../../kit.js';
import { thousands } from '../helpers.js';

const pot = (extra) => ({ type: 'sampler', share: 0.6, ...extra });

// Two poll results with their margins of error, on an axis from 40% to 60% (15 units per point):
// A = 52 ± 4 (48 to 56) and B = 48 ± 4 (44 to 52). They overlap from 48 to 52.
const LEAD_RANGES = `
  <rect class="fill-violet-soft" x="150" y="26" width="60" height="84" rx="6"/>
  <text class="fig-label text-violet" x="180" y="18" text-anchor="middle">overlap</text>
  <line class="stroke-blue" x1="150" x2="270" y1="50" y2="50" stroke-width="8" stroke-linecap="round"/>
  <circle class="fill-blue stroke-ink" cx="210" cy="50" r="7" stroke-width="2"/>
  <text class="fig-label text-blue" x="284" y="55">A: 52%</text>
  <line class="stroke-orange" x1="90" x2="210" y1="86" y2="86" stroke-width="8" stroke-linecap="round"/>
  <circle class="fill-orange stroke-ink" cx="150" cy="86" r="7" stroke-width="2"/>
  <text class="fig-label text-orange" x="76" y="91" text-anchor="end">B: 48%</text>
  <g class="stroke-ink" stroke-width="2" stroke-linecap="round">
    <line x1="30" x2="330" y1="118" y2="118"/>
    <line x1="30" x2="30" y1="113" y2="123"/><line x1="90" x2="90" y1="113" y2="123"/><line x1="150" x2="150" y1="113" y2="123"/>
    <line x1="210" x2="210" y1="113" y2="123"/><line x1="270" x2="270" y1="113" y2="123"/><line x1="330" x2="330" y1="113" y2="123"/>
  </g>
  <g class="fig-label text-muted" text-anchor="middle">
    <text x="30" y="143">40%</text><text x="90" y="143">44%</text><text x="150" y="143">48%</text><text x="210" y="143">52%</text><text x="270" y="143">56%</text><text x="330" y="143">60%</text>
  </g>
`;

export default {
  id: 'sampling',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'How many people do you need to ask?',
      text: `
        A country has 50 million voters. A poll aims to get within about 3 percentage points of the share supporting a law, about 95 times in 100.

        Suppose everyone picked at random answers honestly. **Roughly how many voters does the poll need?**
      `,
      shuffle: false,
      options: [
        { text: 'About 1,000', correct: true },
        { text: 'About 50,000' },
        { text: 'About 500,000' },
        { text: 'About 5 million' },
      ],
      explain: `
        About **1,000**, or one voter in every 50,000. If support is 54%, most polls like this should give a result between about 51% and 57%.

        What happens if a different thousand people answer tomorrow?
      `,
    },
    {
      id: 'ten-beads',
      type: 'interact',
      graded: false,
      title: 'A spoonful of beads',
      text: `
        Of 1,000 beads, 600 are teal. Each sample picks 10 beads at random and marks the percentage teal with a dot. We put the beads back before the next sample.

        **Draw at least 8 samples.** Could any of these dots land at 65%?
      `,
      widget: pot({ rows: [{ n: 10 }], alt: 'A pot of 1,000 beads, 60 percent teal, and a strip where each sample of 10 leaves a dot at its percentage.' }),
      check: (s) => s.counts[0] >= 8 || `You have drawn ${s.counts[0]} so far. Keep going until you have at least 8.`,
      solution: { counts: [8] },
      explain: `
        Each bead is a tenth of your sample. Six teal beads give 60% and seven give 70%. To reach 65% you’d need six and a half beads.

        Look at the dots. They can land on either side of 60%, and several samples can give exactly the same result.
      `,
    },
    {
      id: 'bigger-spoons',
      type: 'interact',
      graded: false,
      title: 'Bigger spoons',
      text: `
        Ten samples of 10 are already on the top strip. Now try bigger samples from the same pot.

        **Draw at least 15 samples of 40, and at least 15 samples of 160.** Compare the three piles.
      `,
      widget: pot({
        rows: [{ n: 10 }, { n: 40 }, { n: 160 }], row: 1, start: [10, 0, 0], pickLabel: 'Sample size:',
        alt: 'The pot of beads with three strips, for samples of 10, 40 and 160.',
      }),
      check: (s) => {
        if (s.counts[1] < 15) return `You have ${s.counts[1]} samples of 40 so far. Draw at least 15.`;
        if (s.counts[2] < 15) return `Now choose n = 160 and draw at least 15 samples. You have ${s.counts[2]}.`;
        return true;
      },
      solution: { counts: [10, 15, 15], row: 2 },
      explain: `
        The results usually cluster more tightly around 60% as samples get larger. Most samples of 10 land between about 30% and 90%. Most samples of 160 land within about 7 points of 60%.

        You may still see a surprising dot. A large random sample makes a big miss less likely.
      `,
    },
    {
      id: 'teach-sample',
      type: 'info',
      title: 'Population and sample',
      text: `
        - The **population** is the whole group you want to describe, such as all 1,000 beads or all 50 million voters.
        - A **sample** is the part you actually examine.
        - Here, a **random sample** means every possible set of the required size has the same chance of being drawn. This is called *simple random sampling*.

        Imagine numbering the voters, shuffling their numbers thoroughly and taking the first thousand. A second shuffle may give a different result. That variation is called **sampling error**.
      `,
      figure: pot({
        rows: [{ n: 40 }], start: [1],
        alt: 'The pot of 1,000 beads with one random sample of 40 beads ringed. The strip underneath marks the percentage of teal beads in that sample.',
        caption: 'The pot is the population. The ringed beads are one random sample of 40. Draw a few more.',
      }),
    },
    {
      id: 'halving',
      type: 'choice',
      title: 'How fast does it tighten?',
      text: `
        Here are 40 samples of each size. The shaded bands show where about 95% of all samples land: within 31 percentage points of the truth for samples of 10 (the label ±31 is read "plus or minus 31"), and so on.

        Each row uses a sample **four times** as large as the row above. **What happens to the width of the band each time?**
      `,
      figure: pot({
        rows: [{ n: 10 }, { n: 40 }, { n: 160 }], start: [40, 40, 40], band: true, row: 0, pickLabel: 'Sample size:',
        alt: 'Three strips of sample results. The bands are plus or minus 31 points for samples of 10, plus or minus 15 for samples of 40 and plus or minus 7 for samples of 160.',
      }),
      options: [
        { text: 'The width roughly halves each time', correct: true },
        { text: 'The width falls to one quarter', why: 'Check the labels: ±31, then ±15, then ±7. Four times the sample buys less than you might hope.' },
        { text: 'It shrinks by the same number of points', why: 'From 31 to 15 is a drop of 16 points, but from 15 to 7 is a drop of only 8. Ask instead how many times narrower each band is than the one above.' },
        { text: 'The width stays about the same', why: 'Check the labels: ±31, then ±15, then ±7.' },
      ],
      explain: `
        The bands go from ±31 to ±15 to ±7 points. Each time the sample grows fourfold, the margin roughly halves.

        A few of your dots can land outside a band. The band describes what happens over many draws.
      `,
    },
    {
      id: 'margin',
      type: 'info',
      title: 'The margin of error',
      text: `
        The **margin of error** is half the width of that band. Here are rough 95% margins for simple random samples from a large population, with support near 50%.

        | People asked (at random) | Margin of error |
        |---:|:---:|
        | 100 | ± 10 points |
        | 400 | ± 5 points |
        | 1,000 | ± 3 points |
        | 10,000 | ± 1 point |

        With 54% support and a margin of 3 points, report 51% to 57%. Across many polls made this way, about 95% of their ranges would cover the true share.

        When the sample is a **small fraction** of the population, population size matters little. If you ask everyone, sampling error falls to zero. People could still misunderstand a question.
      `,
    },
    {
      id: 'cauldron',
      type: 'choice',
      title: 'Surveying the whole school',
      text: `
        Two schools each survey 400 students about lunch. One has 400 students and the other has 4,000. The larger school uses a simple random sample. Everyone selected answers.

        **Which survey has less sampling error?**
      `,
      options: [
        { text: 'The smaller school’s survey', correct: true },
        { text: 'The larger school’s survey', why: 'A larger school offers more possible groups of 400. Which school has just one possible group?' },
        { text: 'Both have the same sampling error', why: 'Sample size alone is a good guide when both populations are large compared with the sample. In one school the sample includes everyone.' },
      ],
      columns: 1,
      explain: `
        In the smaller school you asked all 400 students. A second group of 400 would have to contain the very same people. There is no sampling error.

        In the larger school, a different set of 400 might give a different answer. A confusing question can still mislead in either school.
      `,
    },
    {
      id: 'example-margin',
      type: 'info',
      title: 'Precision is expensive',
      text: `
        For a simple random sample that stays small compared with the population, the margin shrinks with the square root of the sample size.

        :::key
        To divide the margin by **k**, multiply the sample by **k × k**. Halving the margin takes 4 times as many people because the square root of 4 is 2.
        :::

        :::example
        A national poll of 1,600 people has a margin of about ±2.5 points. How many people would cut it to a third, about ±0.8?

        Use 3 × 3 = 9 times the original sample. That takes 1,600 × 9 = **14,400 people**.
        :::
      `,
    },
    {
      id: 'margin-calc',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const [n, m] = rng.pick([[100, 10], [400, 5], [625, 4], [1000, 3], [2500, 2]]);
        const k = rng.pick([2, 3, 4, 5, 10]);
        const words = { 2: 'half', 3: 'a third', 4: 'a quarter', 5: 'a fifth', 10: 'a tenth' };
        return {
          text: `
            Assume the sample is a small fraction of a much larger population.

            A poll of **${thousands(n)}** randomly chosen people has a margin of error of about ±${m} points.
            **How many people would it take to cut that to ${words[k]}** (about ±${num(m / k, 1)} ${m === k ? 'point' : 'points'})?
          `,
          answer: n * k * k,
          unit: 'people',
          wrong: [
            [n * k, `${k} times the people is not enough. The margin shrinks with the *square root* of the sample, so ${k} times smaller needs ${k} × ${k} = ${k * k} times as many.`],
            [n * k * k * k, `Too many: ${k} × ${k} = ${k * k} times the sample is enough.`],
          ],
          feedback: (v) => (v <= n ? 'A smaller margin needs *more* people than before, not fewer.' : null),
          hints: [`${k} times smaller needs ${k} × ${k} = ${k * k} times as many people.`],
          explain: `To cut the margin to ${words[k]}, multiply the sample by $${k} \\times ${k} = ${k * k}$: $${n} \\times ${k * k} = ${n * k * k}$ people.`,
        };
      },
    },
    {
      id: 'digest',
      type: 'choice',
      mode: 'predict',
      title: 'Millions of ballots',
      text: `
        In 1936 the US magazine *Literary Digest* used subscriber lists, telephone directories and car registrations to mail out about ten million presidential ballots. **More than two million** came back.

        George Gallup surveyed tens of thousands. His poll set quotas, aiming for a certain number of people from each of several groups. The two polls predicted different winners.

        **Which poll picked the winner?**
      `,
      shuffle: false,
      options: [
        { text: 'The Literary Digest' },
        { text: 'Gallup', correct: true },
      ],
      explain: `
        Gallup picked Franklin Roosevelt. The Digest predicted Alf Landon.

        The Digest’s lists could miss voters without phones or cars. Most people sent a ballot never returned it. If voters for one candidate were more likely to reply, even millions of replies could mislead.

        This result alone can’t tell us how much each problem mattered. Gallup’s quotas could also leave some people out.
      `,
    },
    {
      id: 'unstirred',
      type: 'interact',
      graded: false,
      title: 'Soup that was never stirred',
      text: `
        This pot has **not** been stirred: the teal beads float towards the top. Overall, 60% of the beads are still teal.

        One spoon takes 100 beads from the top layers. The other takes only 25, but from all over the pot.
        **Draw at least 10 samples each way.** Which spoon would you trust?
      `,
      widget: pot({
        stirred: false, rows: [{ n: 100, method: 'top', label: 'top 100' }, { n: 25, label: 'random 25' }], pickLabel: 'Spoon:',
        alt: 'An unstirred pot with more teal beads near the top, and two strips: samples of 100 from the top layers and random samples of 25.',
      }),
      check: (s) => {
        if (s.counts[0] < 10) return `Draw at least 10 samples with the "top 100" spoon. You have ${s.counts[0]}.`;
        if (s.counts[1] < 10) return `Now switch to "random 25" and draw at least 10 samples. You have ${s.counts[1]}.`;
        return true;
      },
      solution: { counts: [10, 10], row: 1 },
      explain: `
        The top four rows contain 180 teal beads out of 200. The big spoon samples only those rows. Its results cluster around **90% teal**, even though the whole pot is 60% teal.

        Taking all 200 beads from those rows would give exactly 90%. The smaller spoon reaches the whole pot. Its results vary more but centre on the right number.
      `,
    },
    {
      id: 'teach-bias',
      type: 'info',
      title: 'Who is missing?',
      text: `
        A method is **biased** if it tends to miss the truth in a particular direction across repeated samples. Look for two risks.

        - **Gaps in the list.** Voters on none of the Digest’s lists could never receive a ballot.
        - **People choose themselves.** Replies to an open poll are *self-selected*. Even a randomly chosen group can give a biased result if those who reply differ from those who stay silent on the issue being measured.

        :::example
        A café asks customers whether the town needs more cafés. Its regulars may want more cafés than the town as a whole. Asking more customers at the same counter won’t fix that **bias**.
        :::
      `,
    },
    {
      id: 'fair-or-biased',
      type: 'bucket',
      text: 'For each survey, assume everyone contacted replies. Decide whether the way people are chosen gives a fair sample of the **intended group** or risks bias.',
      buckets: ['Random sample of target group', 'Risk of bias'],
      items: [
        { text: 'Town opinion from 500 names drawn by lottery from all residents', bucket: 0, why: 'The lottery includes the full target group.' },
        { text: 'Gym users’ opinions from 200 names drawn by lot from all users', bucket: 0, why: 'Gym users are exactly the population in question.' },
        { text: 'Town opinion from an open poll on a local news site', bucket: 1, why: 'People who visit the site and choose to click may care more about the issue.' },
        { text: 'Exercise across town from 200 randomly selected gym users', bucket: 1, why: 'People who never use the gym have no chance of being picked.' },
        { text: 'Internet access in town from a random sample of email subscribers', bucket: 1, why: 'People without an email subscription are missing. Access itself may affect who subscribes.' },
        { text: 'Customer satisfaction from product reviews customers opted to post', bucket: 1, why: 'People with extreme experiences may be especially keen to post a review.' },
      ],
      explain: 'First name the group you want to learn about. Then ask who could actually be picked. A survey at a gym can make sense for gym users. It leaves out other residents when the question is about the whole town.',
    },
    {
      id: 'which-poll',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { place: 'A city', about: 'a new tram line', big: 'an online poll on the tram company’s website, open to anyone', list: 'the register of residents', who: 'residents', sizes: [40000, 60000, 90000] },
          { place: 'A TV channel', about: 'a ban on fireworks', big: 'a phone-in vote during its evening show', list: 'all adults in the country', who: 'adults', sizes: [150000, 250000, 400000] },
          { place: 'A university', about: 'longer library opening hours', big: 'a form left on the tables in the library', list: 'the full list of students', who: 'students', sizes: [5000, 8000, 12000] },
          { place: 'A newspaper', about: 'a sugar tax', big: 'a click poll underneath an article attacking the tax', list: 'the electoral register', who: 'voters', sizes: [30000, 50000, 80000] },
        ]);
        const [n, m] = rng.pick([[400, 5], [625, 4], [1000, 3], [1600, 2.5]]);
        const huge = rng.pick(scene.sizes);
        const [open, random] = rng.shuffle(['A', 'B']);
        const describe = (key) => key === random
          ? `${thousands(n)} ${scene.who} picked at random from ${scene.list}`
          : `${thousands(huge)} answers from ${scene.big}`;
        return {
          text: `
            ${scene.place} wants to know what share of ${scene.who} support ${scene.about}.

            - **Poll A:** ${describe('A')}.
            - **Poll B:** ${describe('B')}.

            Both use the same question. The list covers the whole target group and everyone selected replies. **Which estimate would you use?**
          `,
          options: [
            { text: `Poll ${random} on its own`, correct: true },
            { text: `Poll ${open} on its own`, why: `Its ${thousands(huge)} respondents chose themselves. Extra responses can repeat the same bias.` },
            { text: 'Combine all responses', why: `The much larger open poll would dominate. A random sample of ${thousands(n)} has a margin of error of about ±${m} points or less under these assumptions.` },
            { text: 'Average the two percentages', why: 'Giving the two polls equal weight still lets people who volunteered move the estimate.' },
          ],
          columns: 1,
          explain: `
            Poll ${random} uses a random sample. Its rough sampling margin is about ±${m} points for ${thousands(n)} people in a large population, with support near 50%.

            Poll ${open} is self-selected. People with strong views may be more likely to take part. Even the better poll could be affected by a leading question.
          `,
        };
      },
    },
    {
      id: 'example-lead',
      type: 'info',
      title: 'How big is the lead?',
      text: `
        Suppose 625 randomly chosen voters must choose **A or B**. A gets 52%, B gets 48%. The printed margin of error is ±4 points for each share.

        :::example
        A’s range is 48% to 56%. B’s is 44% to 52%. The ranges overlap. A tie at 50% each fits both.

        Why? If A drops one point, B gains one. The lead changes by **two** points. A lead of 4 points has a margin of **8 points** here. A could trail by 4 or lead by 12.
        :::

        With 60% against 40%, A’s range would be 56% to 64%, above B’s 36% to 44%.

        Use **twice the margin** for the lead only when the two shares must add to 100%. With undecided voters, more choices or separate surveys the calculation can change.
      `,
      figure: {
        type: 'svg', viewBox: '0 0 360 150', maxWidth: 420, content: LEAD_RANGES,
        alt: 'A percentage axis from 40 to 60. The range for A runs from 48 to 56, centred on 52. The range for B runs from 44 to 52, centred on 48. The two ranges overlap between 48 and 52.',
        caption: '52% against 48%, each give or take 4 points: the two ranges share the stretch from 48 to 52.',
      },
    },
    {
      id: 'too-close',
      type: 'fill',
      review: true,
      stretch: true,
      gen: (rng) => {
        const scene = rng.pick([
          { intro: 'Two candidates are standing for mayor.', a: 'Lee', b: 'Pat' },
          { intro: 'A city is voting on a new bridge.', a: 'Yes', b: 'No' },
          { intro: 'A national club is choosing its logo.', a: 'Red', b: 'Blue' },
        ]);
        const [n, m] = rng.pick([[400, 5], [1000, 3], [2500, 2]]);
        // Include leads larger than one margin yet still compatible with a tie.
        const lead = rng.pick([2, 2 * m - 2, 2 * m, 2 * m + 2, 2 * m + 6]);
        const a = 50 + lead / 2;
        const b = 50 - lead / 2;
        const tie = a - m <= 50;
        return {
          text: `
            ${scene.intro} A poll of ${thousands(n)} randomly chosen voters finds **${a}% for ${scene.a}** and **${b}% for ${scene.b}**.
            Everyone chose one of the two. The reported margin of error is about ±${m} points for **each share**.

            Use the printed margin. Does a tie fit inside the range, including the ends?
          `,
          template: `Lead in the poll: [[${lead}]] points.\n\nMargin on the lead: ±[[${2 * m}]] points.\n\nA tie [[${tie ? '*fits|does not fit' : 'fits|*does not fit'}]].`,
          hints: [`Subtract ${b} from ${a}. If one side loses ${m} points, how many does the other gain?`, 'Check whether the range of possible leads includes zero.'],
          explain: `
            The lead is ${lead} points. Because one share gains each point the other loses, the margin for the lead is 2 × ${m} = ${2 * m} points.

            ${scene.a} ranges from ${a - m}% to ${a + m}% and ${scene.b} from ${b - m}% to ${b + m}%. ${tie ? lead === 2 * m ? 'The ranges just touch at 50%. A tie fits at the endpoint.' : 'Both ranges include 50%. A tie fits.' : 'The first range is entirely above 50%. A tie falls outside the printed range.'}
          `,
        };
      },
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A simple random sample comes from a much larger population. Assume everyone selected answers. **Which statements are true?**',
      options: [
        { text: 'Near 50% support, polling 1,000 people gives a rough 95% margin of 3 points', correct: true },
        { text: 'Cutting the margin roughly in half takes four times as many people', correct: true },
        { text: 'Two samples can give the same result even if they contain different people', correct: true },
        { text: 'A larger sample will correct a question that suggests the answer', why: 'A leading question can influence answers however many people you ask.' },
        { text: 'The poll needs at least 10% of all voters to estimate support within 5 points', why: 'Near 50% support, even 400 people give a rough margin of 5 points. They can be a tiny fraction of a large country.' },
      ],
      explain: 'Sampling error describes how estimates vary across repeated draws. Two draws can agree exactly. As the sample grows, large misses get rarer. Question wording is a separate source of error.',
    },
  ],
  recap: [
    'Different **random samples** can give different estimates. Their spread gets smaller as you ask more people.',
    'For small sampling fractions, four times the sample roughly halves the margin. It can’t fix missing groups or leading questions.',
    'With only two choices and no abstentions, the **lead** moves twice as far as either share.',
  ],
  next: 'Next, how can two charts of the same figures leave opposite impressions?',
};
