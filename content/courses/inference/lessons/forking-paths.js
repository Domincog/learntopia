// Statistical Inference · Lesson 6 · How to Find Something in Nothing
import { r, num, round } from '../../../kit.js';
import { HACK, DRAWER, FLAVOURS } from '../helpers.js';

/** Twenty studies, one per flavour of chewing gum. No flavour does anything. */
const wall = (extra) => ({ type: 'many-tests', tests: 20, labels: FLAVOURS, batches: [1, 20], ...extra });

const SCREENS = [
  { who: 'A genetics team', what: (n) => `tests **${n} genes** for a link with a person's height` },
  { who: 'A marketing team', what: (n) => `tries **${n} versions** of an advert against the current one` },
  { who: 'A drug company', what: (n) => `screens **${n} compounds** for an effect on blood pressure` },
  { who: 'A nutrition lab', what: (n) => `tests **${n} foods** for a link with headaches` },
];

const OUTCOME_STUDIES = [
  'A study of a new diet',
  'A trial of a herbal tea',
  'An experiment on background music in classrooms',
  'A study of a fitness tracker',
];

export default {
  id: 'forking-paths',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Twenty flavours of chewing gum',
      text: `
        A lab tests **20 flavours** of gum for an effect on memory. The experiments are independent, with different volunteers for each flavour. Each test has a 5% false-alarm rate.

        Suppose the truth is that **no flavour has any effect**. **How likely is it that at least one of the 20 tests comes out "significant" anyway?**
      `,
      shuffle: false,
      options: [
        { text: 'About 5%' },
        { text: 'About 25%' },
        { text: 'About 64%', correct: true },
        { text: 'Nearly 100%' },
      ],
      explain: r`
        About **64%**: more likely than not. Each test has a 95% chance of *not* raising a false alarm, so all twenty stay quiet with probability $0.95^{20} \approx 0.36$. That leaves a 64% chance of at least one "discovery" about nothing.

        Compare that chance with the number of false alarms in a batch. Some batches have none and some have more than one.
      `,
    },
    {
      id: 'wall',
      type: 'interact',
      graded: false,
      title: 'Run the twenty tests',
      text: `
        Each tile is one experiment on one flavour, and shows its p-value. No flavour does anything, so every starred tile is a false alarm.

        **Run the 20 studies. Then run at least 20 batches in all**, and watch how many batches contain at least one "discovery".
      `,
      widget: wall({ alt: 'A wall of twenty tiles, one study per flavour of chewing gum. Tiles whose p-value is below 0.05 are starred.' }),
      check: (s) => s.batches >= 20 || `${s.batches} ${s.batches === 1 ? 'batch' : 'batches'} so far. Run at least 20.`,
      solution: { batches: 20 },
      explain: `
        Across many batches, about 64% contain at least one star. Count *all* the stars and expect **one false alarm per batch** on average, since 20 × 0.05 = 1.

        A reader who only sees the starred flavour misses the other 19 tests.
      `,
    },
    {
      id: 'teach-many',
      type: 'info',
      title: 'Many tests, many false alarms',
      text: r`
        Suppose every null hypothesis is true and each test has the false-alarm rate from [Two Ways to Be Wrong](#/learn/inference/errors-and-power). We need different calculations for a **count** and a **chance**.

        :::example
        **How many false alarms?** A team runs **300** tests at 0.05, and none of the 300 things has any effect. It should expect $300 \times 0.05 = 15$ "significant" results on average. With a threshold of 0.01 it would be $300 \times 0.01 = 3$.

        **At least one?** Another team runs **8 independent tests** at 0.05. One test stays quiet with probability 0.95, so all eight stay quiet with probability $0.95^{8} \approx 0.66$. The chance of at least one false alarm is $1 - 0.66 = 0.34$, or 34%.
        :::

        Multiplying the chances of staying quiet only works when the tests are independent.
      `,
    },
    {
      id: 'expected',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick(SCREENS);
        const alpha = rng.pick([0.05, 0.05, 0.01]);
        const n = alpha === 0.05 ? rng.pick([20, 40, 60, 100, 200, 500]) : rng.pick([100, 200, 500, 1000]);
        const answer = round(n * alpha, 2);
        const rate = round(alpha * 100, 2);
        return {
          text: `
            ${scene.who} ${scene.what(n)}, one test each, each with a false-alarm rate of **${alpha}**. Suppose all the null hypotheses are true.

            **How many "significant" results should the team expect, on average?**
          `,
          answer,
          wrong: [
            [n - answer, 'That is how many tests should stay quiet. The question asks for the ones that raise a false alarm.'],
            [0, `Zero would be right if tests never raised false alarms. Each one does so with probability ${alpha}.`],
            [rate, `${rate}% is the false-alarm rate of one test. Take ${rate}% of the ${n} tests.`],
          ].filter(([v]) => v !== answer),
          hints: [`Each test has a ${rate}% chance of a false alarm. What is ${rate}% of ${n}?`],
          explain: r`$${n} \times ${alpha} = ${num(answer)}$. That is the average number of false alarms across many such batches. A particular batch can give a different count.`,
        };
      },
    },
    {
      id: 'at-least-one',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const k = rng.pick([2, 3, 4, 5, 10]);
        const study = rng.pick(OUTCOME_STUDIES);
        const quiet = 0.95 ** k;
        const answer = 100 * (1 - quiet);
        return {
          text: r`
            ${study} measures **${k} different outcomes**. In truth the treatment affects none of them. Assume independent tests with a false-alarm rate of 0.05 each.

            You may need one of these: $0.95^2 \approx 0.90$, $0.95^3 \approx 0.86$, $0.95^4 \approx 0.81$, $0.95^5 \approx 0.77$, $0.95^{10} \approx 0.60$.

            **What is the chance that at least one outcome comes out significant?** Give a percentage, to the nearest whole number.
          `,
          answer,
          display: String(Math.round(answer)),
          unit: '%',
          tolerance: 0.6,
          wrong: [
            [5, `That is the chance for a single test. With ${k} tests there are ${k} chances of a false alarm.`],
            [100 * quiet, 'That is the chance that *none* comes out significant. Take it away from 100%.'],
            ...(k >= 4 ? [[5 * k, `Adding 5% per test overshoots, because it counts the cases with two false alarms twice. Use 1 minus the chance that all ${k} stay quiet.`]] : []),
          ],
          hints: [
            'The opposite of "at least one" is "none". What is the chance of no false alarms? See [And, Or, Not](#/learn/probability/and-or).',
            r`One test stays quiet with probability 0.95. All ${k} stay quiet with probability $0.95^{${k}}$.`,
            'Take that value from 1, then write it as a percentage.',
          ],
          explain: r`$1 - 0.95^{${k}} \approx 1 - ${quiet.toFixed(2)} = ${num(answer, 0)}\%$. Measuring ${k} outcomes instead of one turns a 5% risk of a false alarm into ${num(answer, 0)}%.`,
        };
      },
    },
    {
      id: 'p-hack',
      type: 'interact',
      graded: false,
      title: 'Which result makes the headline?',
      text: `
        A fictional trial compares a supplement with a placebo. The planned test of **weight** in **everyone** gives p = 0.39. The data also cover four other outcomes and several groups.

        In this example the supplement has no effect. **Open analyses until you find a p-value below 0.05.** Keep track of how many results you looked at first.
      `,
      widget: { type: 'many-tests', mode: 'paths', rows: HACK.rows, cols: HACK.cols, p: HACK.p, open: [[0, 0]], alt: 'A grid of twenty possible analyses: four groups of people by five outcomes. Tapping a tile runs that analysis and shows its p-value.' },
      check: (s) => {
        if (s.found) return true;
        return s.tried < 20
          ? `Nothing below 0.05 yet: the smallest p-value so far is ${s.bestText}. Try other tiles (${s.tried} of 20 run).`
          : false;
      },
      solution: { opened: [[0, 0], [1, 2]] },
      hints: ['In this example at least one entry crosses the line. Try a different outcome or group.', 'Try the row for women, or the row for the over-50s.'],
      explain: `
        Two entries cross 0.05, **mood in women** (p = 0.026) and **energy in the over-50s** (p = 0.039). Neither was the planned test. Reporting one alone hides how many chances there were to find it.

        These groups overlap, so we cannot use the exact 64% from twenty independent tests. An unexpected result can suggest a question to test on fresh data.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'When the data choose the question',
      text: `
        Trying analyses until a p-value crosses a cutoff is **p-hacking**. A related problem occurs even if you run just one analysis. Seeing the data might change which analysis you choose.

        - **Which outcome?** A striking mood difference catches your eye.
        - **Which people?** The difference looks bigger in one age group.
        - **When to stop?** The latest results look good enough to publish.

        These possible choices form a **garden of forking paths**.

        :::key
        Exploring is useful. Say which comparisons were planned, report the others as exploratory and check a new prediction on independent data.
        :::
      `,
    },
    {
      id: 'peeking',
      type: 'numeric',
      title: 'What if we check early?',
      text: `
        We simulated **100,000 studies** of 100 independent scores with a bell-shaped distribution, known spread and no true change. A two-sided test at 0.05, run only at the end, gave a false alarm in **5.0%** of them.

        Now check the same studies after every 20 scores and stop at the first p below 0.05.

        | Scores so far | First false alarm at this check (% of all studies) |
        |---|---:|
        | 20 | 5.0 |
        | 40 | 3.3 |
        | 60 | 2.4 |
        | 80 | 1.8 |
        | 100 | 1.5 |

        **What percentage of studies give a false alarm under this stopping rule?**
      `,
      unit: '%',
      answer: 13.966,
      display: '14',
      tolerance: 0.5,
      wrong: [
        [5, 'That is roughly the rate when you use the test only at the end. The new rule counts a false alarm at any of five checks.'],
        [23, 'That would fit five independent studies. Later checks here reuse the earlier scores. Use the figures in the table.'],
        [1.5, 'Those are only the studies crossing for the first time at the last check. Include earlier stops too.'],
      ],
      hints: ['Each study can appear on only one row, so the percentages can be added.'],
      explain: `
        The five rows add to 14.0, so about **14%** of the studies give a false alarm (13,966 of the 100,000). The 5.0% for a single test at the end describes a different rule, so leave it out.

        Repeated checking gives more chances for a false alarm. These five checks share data, so the rate is lower than the 23% for five independent studies.

        A **sequential test** can allow early stopping. Set the timing and adjusted cutoffs in advance to control the overall risk.
      `,
    },
    {
      id: 'shared-data',
      type: 'choice',
      text: 'A team checks the same experiment at 20, 40, 60, 80 and 100 scores. Why would using five independent tests to calculate the chance of a false alarm give the wrong answer?',
      columns: 1,
      options: [
        { text: 'A high first average can pull the average at 40 up too', correct: true },
        { text: 'Adding scores automatically raises the significance cutoff', why: 'The team uses the same cutoff each time. What changes is which observations are included.' },
        { text: 'Each new group of 20 contains some repeat observations', why: 'Each new group of 20 is fresh. The averages reuse scores because the team combines the new and earlier groups.' },
      ],
      explain: 'The first 20 scores appear in every check. Fresh groups of scores can be independent while the averages calculated so far are linked.',
    },
    {
      id: 'file-drawer',
      type: 'choice',
      title: 'The file drawer',
      text: `
        Suppose **100 labs** test a lucky charm for a gain in exam scores. The charm does nothing. Six labs happen to get p < 0.05 in favour of the charm.

        Imagine that only those six publish. Switch to **published only** to hide the other 94.

        **Which statement accurately describes this record?**
      `,
      figure: { type: 'many-tests', p: DRAWER, drawer: true, noun: 'labs', alt: 'A wall of one hundred tiles, one per lab. Six are highlighted as significant. A switch hides the other ninety-four, leaving only the six published results.' },
      columns: 1,
      options: [
        { text: 'All six papers report a gain, but only 6% of the studies did so at this cutoff', correct: true },
        { text: 'Because every published paper reports a gain, the studies together show the charm works', why: 'Which studies got published depended on their result. The other 94 are missing from this view.' },
        { text: 'The other 94 studies all measured an average difference of exactly zero points', why: 'A result can fall short of significance with either a small positive or a negative difference.' },
      ],
      explain: `
        The share depends on the denominator. It is 6 out of 6 in print, compared with 6 out of 100 attempts.

        This form of **publication bias**, or the *file-drawer problem*, can make a weak body of evidence look consistent.
      `,
    },
    {
      id: 'replication',
      type: 'info',
      title: 'What happens on a repeat?',
      text: `
        In 2015 the Open Science Collaboration reported what happened when teams repeated **100 studies** from three psychology journals. Testing a claim again with new data is called **replication**.

        | Result | Original studies | Replications |
        |---|:---:|:---:|
        | Statistically significant | 97% | 36% |

        On average the repeated studies found effects about **half the size** of the originals.

        The 36% measures one outcome in this project. It cannot tell us how many original claims were true. A repeat can miss a real effect, and differences in participants, procedures or what got published can matter.
      `,
    },
    {
      id: 'why-shrink',
      type: 'fill',
      title: 'How a filter changes the average',
      text: `
        Seven equal-sized studies estimate how many extra words people remember after a lesson. The estimates, in words, are **−1, 0, 1, 2, 3, 4, 5**.

        Only gains of **4 or more** pass this journal’s filter. Compare the two means.
      `,
      template: `
        All seven studies [[2]] words

        Published studies [[4.5]] words
      `,
      hints: ['The first mean uses seven estimates, including the loss. For the second, first pick which estimates will be published.'],
      explain: `
        All seven estimates sum to 14. Their mean is 2. Only 4 and 5 pass, giving a published mean of 4.5.

        A filter favouring big positive estimates can inflate the average. This example shows a possible mechanism. The replication figures alone cannot tell us how much it contributed.
      `,
    },
    {
      id: 'bonferroni',
      type: 'interact',
      graded: false,
      title: 'One cutoff for a set of tests',
      text: r`
        We want at most a 5% chance of **any** false alarm across 20 planned comparisons. The **Bonferroni correction** divides that risk by the number of tests. Use $p < 0.05 \div 20 = 0.0025$ for each.

        **Run 40 batches or more. Switch between 0.05 and 0.05 ÷ 20.** The same results are scored again. Finish on the stricter setting.
      `,
      widget: wall({ alphas: [0.05, 0.0025], alphaLabels: ['0.05', '0.05 ÷ 20'], alt: 'The wall of twenty chewing-gum studies, with a switch between the usual threshold of 0.05 and the stricter 0.05 divided by 20.' }),
      check: (s) => {
        if (s.alpha !== 0.0025) return 'Switch the threshold to 0.05 ÷ 20 first.';
        return s.batches >= 40 || `${s.batches} ${s.batches === 1 ? 'batch' : 'batches'} so far. Run at least 40.`;
      },
      solution: { alpha: 0.0025, batches: 40 },
      explain: r`
        Under independence, the long-run chance of at least one false alarm is $1 - 0.9975^{20} \approx 4.9\%$. With only 40 batches, your share may differ.

        Even when tests overlap, adding the 20 individual risks gives an **upper bound** of 5%. Shared false alarms can be counted twice in the sum. The stricter rule can also miss more real effects.
      `,
    },
    {
      id: 'family-cutoff',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const count = rng.pick([4, 5, 10, 25]);
        const risk = rng.pick([0.01, 0.05]);
        const cutoff = risk / count;
        const smallest = round(cutoff * rng.pick([0.5, 0.8, 1.2, 1.5]), 6);
        const meets = smallest < cutoff;
        return {
          text: `
            A school tests **${count} outcomes** in one study and plans a Bonferroni correction. It wants at most a **${risk * 100}%** chance of any false alarm.

            The smallest p-value is **${num(smallest, 6)}**.
          `,
          template: `
            Cutoff per test as a decimal [[${num(cutoff, 6)}]]

            The smallest p-value [[${meets ? '*passes|misses' : 'passes|*misses'}]] the corrected cutoff.
          `,
          hints: ['Convert the percentage to a decimal and divide it among all planned tests.'],
          explain: `${risk} ÷ ${count} = ${num(cutoff, 6)}. The smallest p-value, ${num(smallest, 6)}, is ${meets ? 'below that, so at least one result passes' : 'above that, so no result passes'}. The number of tests comes from the plan, even if only one result makes the headline.`,
        };
      },
    },
    {
      id: 'prereg',
      type: 'choice',
      title: 'What was the original question?',
      text: `
        **Pre-registration** means recording a dated plan before seeing the results. It can specify the main outcome, who will be included, the stopping rule and how the team will analyse the data. Readers can then compare the plan with the report.

        A school registered a **reading test after six weeks** as its main outcome. That test gave p = 0.42. Later the team noticed that attendance improved among older students, with p = 0.03 before any adjustment.

        **How should the school report this?**
      `,
      columns: 1,
      options: [
        { text: 'Report the reading result and label the attendance finding as exploratory', correct: true },
        { text: 'Make attendance the main result because it is the clearest evidence of change', why: 'That hides the change of question. The attendance difference was picked after seeing several results.' },
        { text: 'Report only reading because the plan prevents publishing further observations', why: 'An unexpected pattern may suggest a useful follow-up study. Explain how it was found and how many comparisons were made.' },
      ],
      explain: `
        Report the reading scores and interval even though the planned test fell short. Describe how the attendance pattern emerged. A new study could name that as its main question in advance.

        Pre-registration helps a reader spot changes. It cannot turn a weak design into a strong one.
      `,
    },
    {
      id: 'defences',
      type: 'match',
      review: true,
      text: 'Match each practice with the problem it addresses. A *null result* here means the planned test fell short of significance.',
      pairs: [
        ['Pre-registration', 'Choosing the outcome after seeing the data'],
        ['A stricter threshold for many tests', 'One-in-twenty flukes among many comparisons'],
        ['Replication', 'One lucky result treated as established'],
        ['Reporting effect sizes with intervals', 'A trivial effect dressed up as "significant"'],
        ['Publishing null results', 'The file drawer'],
      ],
      explain: 'A recorded plan lets readers see when the question changed. A correction limits false alarms across comparisons. New data test whether the result holds up. Full reporting lets readers weigh both the size of a change and the uncertainty.',
    },
    {
      id: 'checklist',
      type: 'bucket',
      review: true,
      title: 'Reading a study in the news',
      text: 'A headline says that a study has "found a link". Sort these details from the article: **reassuring**, or a **warning sign**?',
      buckets: ['Reassuring', 'Warning sign'],
      items: [
        { text: 'People were assigned to the groups at random', bucket: 0, why: 'Chance breaks the link between preferences and assignment. Check follow-up too, especially if one group lost more people.' },
        { text: 'The analysis plan was registered before the study began', bucket: 0, why: 'Compare the results with the plan. The team can still change course, but a reader can check what changed.' },
        { text: 'An independent team repeated the study and found the same', bucket: 0, why: 'New data provide another check. Look for shared measurement problems that could affect both studies.' },
        { text: 'The effect is reported with a confidence interval', bucket: 0, why: 'An interval says how big the effect may be and how uncertain it is: far more than "significant".' },
        { text: 'The effect shows up only in a subgroup, found after the data were in', bucket: 1, why: 'Searching many groups creates more chances to find a difference. Look for an independent test of this subgroup prediction.' },
        { text: 'Dozens of outcomes were tested. Only p = 0.04 was shown, with no adjustment', bucket: 1, why: 'It is easier to find one low p-value after many tests. Check the number of comparisons and the planned threshold.' },
        { text: 'It says "significant" but never how big the effect is', bucket: 1, why: 'Significant is not the same as important. Without the size you cannot judge whether it matters.' },
        { text: 'The team tested after each new volunteer and stopped at the first p below 0.05', bucket: 1, why: 'Reusing a fixed-sample cutoff at each look can inflate the false-alarm rate. Ask how the stopping rule was chosen.' },
      ],
      explain: 'Ask of any study: how were the groups formed, was the analysis decided in advance, how many things were tested, how big is the effect, and has anyone repeated it?',
    },
  ],
  recap: [
    'With 20 independent tests of no effect at 0.05, expect one false alarm on average. The chance of at least one is about 64%.',
    'Choosing a result after seeing the data can change the false-alarm rate. Ask about unreported outcomes, groups and early checks.',
    'Bonferroni divides the overall error limit among the comparisons. This protects against false alarms at the cost of more misses.',
    'Compare the report with the original plan. Look for effect sizes, intervals and independent repeats.',
  ],
  next: 'When you next read a claim based on a study, look for the original question and the size of the change that would actually matter.',
};
