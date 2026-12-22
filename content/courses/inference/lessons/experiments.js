// Statistical Inference · Lesson 5 · Which Version Wins?
import { r, num, round } from '../../../kit.js';
import { thousands, signedText, STUDENTS } from '../helpers.js';

/** 40 students (20 keen, 20 not) and a revision app whose true effect is zero. */
const school = (extra) => ({
  type: 'assign-lab', units: STUDENTS, effect: 0,
  labels: { treat: 'app', control: 'no app', trait: 'keen', outcome: 'exam score', unit: 'points', people: 'students' },
  ...extra,
});

/** A/B tests: n people per version, percentages for A and B, and the standard error of the difference (points, one decimal). */
const AB_TESTS = [
  { n: 1000, a: 10, b: 13, se: 1.4 },
  { n: 2500, a: 20, b: 24, se: 1.2 },
  { n: 1600, a: 25, b: 30, se: 1.6 },
  { n: 5000, a: 8, b: 10, se: 0.6 },
  { n: 900, a: 30, b: 36, se: 2.2 },
  { n: 500, a: 20, b: 23, se: 2.6 },
  { n: 800, a: 15, b: 17, se: 1.8 },
  { n: 400, a: 40, b: 45, se: 3.5 },
];
const AB_THINGS = [
  { thing: 'a sign-up page', did: 'signed up' },
  { thing: 'a checkout page', did: 'completed a purchase' },
  { thing: 'an email subject line', did: 'opened the email' },
  { thing: 'a welcome screen for an app', did: 'finished setting up' },
];

const DESIGNS = [
  {
    claim: 'drinking green tea prevents colds',
    watch: (n) => `followed ${n} adults for a year. Those who chose to drink green tea every day had fewer colds than those who did not.`,
    assign: (n) => `took ${n} volunteers and decided by coin toss who would drink green tea every day and who would get a similar drink without the tea. After a year it compared colds.`,
    chose: 'People who choose to drink green tea every day', other: 'diet, exercise, income',
  },
  {
    claim: 'a meditation app lowers stress',
    watch: (n) => `surveyed ${n} people. Those who used the app reported less stress than those who did not.`,
    assign: (n) => `took ${n} volunteers and gave the app to half of them, chosen at random. Two months later it compared stress levels.`,
    chose: 'People who choose to download a meditation app', other: 'free time, health, how stressed they were to begin with',
  },
  {
    claim: 'a standing desk reduces back pain',
    watch: (n) => `looked at ${n} office workers. Those who had asked for a standing desk reported less back pain.`,
    assign: (n) => `took ${n} office workers and gave standing desks to half of them, chosen by lottery. Six months later it compared back pain.`,
    chose: 'Workers who ask for a standing desk', other: 'age, fitness, how much they move during the day',
  },
  {
    claim: 'extra music lessons improve maths marks',
    watch: (n) => `looked at ${n} pupils. Those whose families paid for music lessons had better maths marks.`,
    assign: (n) => `took ${n} pupils and gave free music lessons to half of them, chosen at random. A year later it compared maths marks.`,
    chose: 'Children whose families pay for music lessons', other: 'family income, parents\' education, support at home',
  },
];

export default {
  id: 'experiments',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Did the app add nine points?',
      text: `
        A company sells a revision app. It points to a school where students were free to use the app or not. The 20 who used it scored **9 points higher** in the exam, on average, than the 20 who did not.

        "Our app adds 9 points to your score," says the advert. **How much of that gap is the app's doing?**
      `,
      shuffle: false,
      columns: 1,
      options: [
        { text: 'All 9 points' },
        { text: 'About half of it' },
        { text: 'None of it' },
        { text: 'It cannot be told from this comparison', correct: true },
      ],
      explain: `
        We can measure the nine-point gap. The advert goes further. It claims those same students would have scored nine points less without the app.

        People chose whether to use it. The students who signed up may have started ahead. Try a school where we can see both the scores and the choices.
      `,
    },
    {
      id: 'self-select',
      type: 'interact',
      graded: false,
      title: 'Let them choose',
      text: `
        Here are 40 students, placed at the exam score each would get **with no app at all**. In this simulation the app is known to do **nothing**: its true effect is 0.

        **Press "Let them choose" at least 5 times** and watch the gap between the groups. Then press **"Show who is keen"**.
      `,
      widget: school({ methods: ['choice'], repeat: 0, reveal: 'toggle', alt: 'Forty students as dots on an exam-score axis. A button lets them choose between the app and no app; the two groups and their averages are shown, and the differences pile up underneath.' }),
      check: (s) => {
        if (s.runs.choice < 5) return `${s.runs.choice} so far. Press "Let them choose" at least 5 times.`;
        return s.revealed || 'Now press "Show who is keen".';
      },
      solution: { runs: { choice: 5 }, revealed: true },
      explain: `
        The app group comes out ahead almost every time, typically by around 9 points, although the app does nothing.

        The reveal shows why. **Keen** students (squares) would have scored well anyway, and they are the ones who mostly choose the app. The two groups were different before anyone opened it.
      `,
    },
    {
      id: 'take-apart',
      type: 'fill',
      title: 'Where did the nine points come from?',
      text: `
        Here is the school from the advert, with the students split by how keen they were the year before.

        | | Used the app | Did not |
        |---|---|---|
        | **Keen students** | 16 students, average 72 (1,152 points in all) | 4 students, average 72 (288 points in all) |
        | **Other students** | 4 students, average 57 (228 points in all) | 16 students, average 57 (912 points in all) |
      `,
      template: `
        Average score of all 20 app users [[69]]

        Average score of all 20 non-users [[60]]

        Difference in averages, users minus non-users [[9]] points

        Difference within either row, users minus non-users [[0]] points
      `,
      hints: ['Add the two totals in a column, then divide by the 20 people in it.', 'For the last line, stay inside one row of the table and compare its two averages.'],
      explain: `
        For the users, the 16 keen students contribute 16 × 72 = 1,152 points and the other 4 contribute 4 × 57 = 228. Divide 1,380 by 20 to get 69. For non-users, (288 + 912) ÷ 20 = 60.

        The app group is 80% keen. The other group is 20% keen. This mix accounts for the whole nine-point gap here. In each row the two averages agree.
      `,
    },
    {
      id: 'confounding',
      type: 'info',
      title: 'Confounding',
      text: `
        In this example, enthusiasm for revision affects both who uses the app and how well they do on the exam. That makes it a **confounder**, the “third factor” in [Do They Move Together?](#/learn/statistics/correlation).

        When people decide for themselves which group to join, we call it **self-selection**. Think of a library comparing borrowers who turn on reminders with those who don’t. People who plan ahead may both enable reminders and return books on time.

        In an **observational study**, researchers watch what people choose. Comparing borrowers with similar return histories can help. What if you never measured how organised they were?
      `,
    },
    {
      id: 'coin',
      type: 'interact',
      graded: false,
      title: 'Let a coin decide',
      text: `
        Use the same students and the same app with a true effect of zero.

        Make at least **200 splits by each method**. Press the method, then “Repeat 200×”. Which method gives an average gap closer to the true effect?
      `,
      widget: school({ methods: ['choice', 'coin'], repeat: 200, alt: 'The forty students again, with two buttons: let them choose, or toss a coin for each. Under the picture, the differences between the groups pile up in one strip per method, with a dashed line at the true effect, zero.' }),
      check: (s) => {
        if (s.runs.choice < 200) return `"They choose" has been used ${s.runs.choice} ${s.runs.choice === 1 ? 'time' : 'times'}. Press "Let them choose", then "Repeat 200×".`;
        if (s.runs.coin < 200) return `"Coin toss" has been used ${s.runs.coin} ${s.runs.coin === 1 ? 'time' : 'times'}. Press "Toss a coin for each", then "Repeat 200×".`;
        return true;
      },
      solution: { runs: { choice: 201, coin: 201 } },
      explain: `
        With self-selection the average difference is around **+9**. A fair coin produces differences centred near **0**.

        A particular split can still be uneven. Repeating the process shows which method favours one group on average.
      `,
    },
    {
      id: 'teach-random',
      type: 'info',
      title: 'Two different uses of chance',
      text: `
        In a **randomised controlled trial**, chance decides who gets the new treatment. This is **random assignment**. The **control group** gives a comparison, such as students using their usual revision materials.

        :::key
        Assignment helps us estimate what the treatment caused **among participants**. Each student has the same chance of receiving the app, even if nobody recorded their study habits. The groups can still differ in one trial.
        :::

        **Random sampling** decides who enters the study. Drawing names from the school roll helps estimate how common a study habit is **across the school**.

        You can do one without the other. Tossing a coin among volunteers leaves you with volunteers.
      `,
      figure: school({
        methods: ['coin'], repeat: 0, reveal: 'shown',
        caption: 'Toss the coin a few times. The keen students (squares) land in both groups, about evenly.',
        alt: 'The forty students as dots on an exam-score axis, keen students drawn as squares. A button tosses a coin for each student and shows the two groups and their averages.',
      }),
    },
    {
      id: 'why-random',
      type: 'choice',
      review: true,
      text: `
        Each student gets a fair coin toss to decide whether they receive an app. Of the 20 students keenest on revision, 12 get the app and 8 do not.

        **What does that split tell you?**
      `,
      columns: 1,
      options: [
        { text: 'A 12 to 8 split can happen either way with equal probability', correct: true },
        { text: 'The coin is biased because ten keen students should be in each group', why: 'Ten is the expected count. Fair tosses can give more or fewer than ten.' },
        { text: 'Moving two keen students now would preserve the coin-toss design', why: 'A researcher would be choosing which assignments to change. To balance groups by a particular trait, plan that before allocation.' },
        { text: 'App users were more motivated even before the tosses', why: 'We know where the keenest 20 went. We lack the rest of the motivation scores and the sizes of the groups.' },
      ],
      explain: `
        A 12 to 8 split is as likely as 8 to 12. Assignment prevents students’ enthusiasm from steering who receives the app. Uneven splits still happen, even for traits nobody measured.

        Check what happens after assignment too. If struggling students drop out of one group, comparing only the remaining scores can introduce bias.
      `,
    },
    {
      id: 'two-lotteries',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const sample = rng.bool();
        const assign = rng.bool();
        const subject = rng.pick(['maths', 'history', 'science']);
        const select = (ok) => ok ? '[[*yes|no]]' : '[[yes|*no]]';
        return {
          text: `
            ${sample ? 'The school draws names from its full register by lottery. Everyone selected joins.' : 'The school invites volunteers. The first students to reply join.'} Everyone reports their usual ${subject} study time.

            ${assign ? 'A coin toss for each student decides who tries a new study guide.' : 'Each student decides whether to try a new study guide.'} Everyone takes the same exam and all scores are recorded.
          `,
          template: `
            Does the way students joined support estimating average study time for the whole school? ${select(sample)}

            Does the design protect the score comparison from students choosing the guide based on their study habits? ${select(assign)}
          `,
          hints: ['Who gets into the study? Then, who gets the guide? Check each decision separately.'],
          explain: `
            ${sample ? 'The register draw gives all students a chance to be represented.' : 'The quickest volunteers might study more than the school average.'}

            ${assign ? 'The coin assigns the guide independently of study habits. The score comparison can help estimate the effect of being assigned the guide.' : 'Choosing the guide can be tied to exam preparation. That makes the score gap hard to attribute to the guide.'}
          `,
        };
      },
    },
    {
      id: 'lind',
      type: 'choice',
      title: 'Who got which remedy?',
      text: `
        In May 1747, James Lind compared remedies for **12 sailors** with scurvy. Each pair received a different remedy. The men shared quarters and ate a common diet.

        Lind wrote that “two of the worst patients” received sea water. He also described a symptom those two shared that none of the others had.

        **What problem remains when comparing the groups?**
      `,
      columns: 1,
      options: [
        { text: 'The sea-water pair started out sicker than the others', correct: true },
        { text: 'Sharing a diet made it harder to compare the remedies', why: 'A common diet reduces differences in what else each pair received.' },
        { text: 'The symptoms show the sea water made the pair worse', why: 'The symptom was present before the remedy. To judge a change, compare what happened afterwards.' },
      ],
      explain: `
        The starting difference could affect recovery even if all remedies worked equally well. Lind described a comparison under similar conditions, but his account gives us no basis for assuming a random draw.

        With only two sailors per remedy, a single person’s recovery matters a great deal.
      `,
    },
    {
      id: 'salk',
      type: 'info',
      title: 'Placebos and blinding',
      text: `
        In the randomised part of the 1954 Salk vaccine trial, a **placebo** injection looked like the vaccine but contained no vaccine. The children and the doctors assessing cases did not know who received which injection. That’s **double-blind**.

        | Group | Children | Confirmed polio cases |
        |---|---:|---:|
        | Vaccine | 200,745 | 57 |
        | Placebo | 201,229 | 142 |

        A placebo helps keep expectations similar. Blinding the doctors reduces the risk that knowing the assignment affects how they classify an uncertain case.

        Other trials may compare two active treatments. For a teaching method, students might know which one they got even if the person marking the exam does not.
      `,
    },
    {
      id: 'case-rate',
      type: 'fill',
      title: 'Which reports count?',
      text: `
        The trial recorded 82 reports in the vaccine group and 162 in the placebo group. Doctors ruled out 25 and 20 respectively. Use **confirmed cases** and compare rates on the same scale.

        Each group had close to 200,000 children, so use **200,000** for both. For example, 30 cases among 200,000 children is 15 per 100,000.
      `,
      template: `
        Vaccine group: [[28.5]] confirmed cases per 100,000.

        Placebo group: [[71]] confirmed cases per 100,000.
      `,
      hints: ['Subtract the reports ruled out in each group.', 'Then halve, because 200,000 is two lots of 100,000.'],
      explain: `
        For the vaccine, 82 − 25 = 57 confirmed cases, and 57 ÷ 2 = 28.5. For the placebo, 162 − 20 = 142, and 142 ÷ 2 = 71. With the exact group sizes the rates are 28.4 and 70.6.

        The observed rate was lower in the vaccine group. Counting every initial report would inflate both rates.
      `,
    },
    {
      id: 'safeguards',
      type: 'match',
      review: true,
      text: 'Match each safeguard with the problem it most directly addresses.',
      pairs: [
        ['A control group', 'No comparison for recovery that happens anyway'],
        ['Random assignment', 'People choosing treatment based on their symptoms'],
        ['A placebo', 'Expectations that differ because only one group gets a pill'],
        ['Blinding the doctors', 'Knowing the treatment when judging an uncertain case'],
      ],
      explain: 'Random assignment addresses how groups form. A control group shows what happens under the comparison condition. A placebo can help mask the assignment. Blinding the assessors protects how outcomes are judged.',
    },
    {
      id: 'ab-test',
      type: 'interact',
      graded: false,
      title: 'An A/B test, start to finish',
      text: `
        A website plans to test whether a new page (B) gets **more** sign-ups. It assigns 2,000 different visitors at random, half to each page. Each visitor appears once.

        - Page A gets **100** sign-ups (10%).
        - Page B gets **130** sign-ups (13%).

        Suppose nobody’s decision would change with the page. Keep the 230 sign-ups fixed and **shuffle page assignments at least 1,000 times**. How often does B lead by at least 3 percentage points?
      `,
      widget: {
        type: 'null-sim', kind: 'shuffle', exact: true, buttons: [1, 100, 1000],
        groups: [{ label: 'page B', n: 1000, hits: 130 }, { label: 'page A', n: 1000, hits: 100 }],
        alt: 'Two bars for the sign-up rates of page B and page A, and a histogram of the lead that chance alone gives page B when the 230 sign-ups are dealt out at random.',
      },
      check: (s) => s.trials >= 1000 || `${thousands(s.trials)} ${s.trials === 1 ? 'shuffle' : 'shuffles'} so far. Keep going until you have at least 1,000.`,
      solution: { trials: 1000 },
      explain: `
        A lead this large or larger occurs in about **2%** of assignments under the no-effect model. The calculated one-sided p-value is about 2.1%.

        Random assignment and this low p-value support an effect for these visitors. Still check how sign-ups were recorded. A broken counter on page A could create the same pattern.
      `,
    },
    {
      id: 'ab-interval',
      type: 'fill',
      title: 'How big is the improvement?',
      text: `
        Page B leads by 13% − 10% = **3 percentage points**. The standard error for the **difference** is about **1.4 points**. Both groups contribute uncertainty.

        Build an approximate two-sided 95% interval using the rounded standard error and the two-standard-error rule.
      `,
      template: `
        Margin [[2.8]] percentage points

        Interval from [[0.2]] to [[5.8]] percentage points
      `,
      hints: ['Take the margin off 3 for the lower end, and add it on for the upper end.'],
      explain: `
        The margin is 2 × 1.4 = 2.8. Subtract that from 3 to get 0.2 and add it to get 5.8. The interval allows both a small gain and a much larger one.

        The previous shuffle test looked for improvement in one direction. This interval describes uncertainty on both sides of the observed difference.
      `,
    },
    {
      id: 'teach-zero',
      type: 'info',
      title: 'Is zero inside the interval?',
      text: r`
        A confidence interval gives a set of values the data leave plausible under our assumptions. Check whether the interval for B minus A includes **0**, which means "no difference at all".

        :::example
        Version A: 600 people, 22% signed up. Version B: 600 people, 26%. B leads by 4 points, with a standard error of about 2.5 points.

        1. Margin: $2 \times 2.5 = 5$ points.
        2. Interval: from $4 - 5 = -1$ to $4 + 5 = 9$ points.
        3. 0 is inside it, so the data **do not** rule out "no difference at all". Both a small loss and a gain still fit the data.

        Had B scored 29%, a lead of 7, the interval would run from 2 to 12 points. Every value in it is above 0, so the data **do** rule out "no difference".
        :::
      `,
      figure: {
        type: 'number-line', min: -4, max: 12, tick: 1, major: 2,
        ranges: [{ from: -1, to: 9, color: 'blue' }],
        marks: [{ value: 4, label: 'lead: 4', color: 'blue' }, { value: 0, label: '0', color: 'red' }],
        caption: 'The interval for B\'s lead, from −1 to 9 points. Zero, "no difference", lies inside it.',
        alt: 'A number line from −4 to 12 with the interval from −1 to 9 shaded. The lead of 4 is marked at its centre, and 0 lies inside the shaded part.',
      },
    },
    {
      id: 'ab-read',
      type: 'fill',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const t = rng.pick(AB_TESTS);
        const c = rng.pick(AB_THINGS);
        const [a, b] = rng.bool() ? [t.a, t.b] : [t.b, t.a];
        const lead = b - a;
        const margin = round(2 * t.se, 1);
        const lo = round(lead - margin, 1);
        const hi = round(lead + margin, 1);
        const verdict = lo > 0 ? 0 : hi < 0 ? 1 : 2;
        const conclusions = ['favours B', 'favours A', 'includes zero'];
        return {
          text: `
            People are randomly assigned to versions of ${c.thing}.

            - Version A: ${thousands(t.n)} people, **${a}%** ${c.did}.
            - Version B: ${thousands(t.n)} people, **${b}%** ${c.did}.

            The standard error of the difference is **${num(t.se)} points**. Use the two-standard-error rule for a rough 95% interval. Keep the sign of **B minus A**.
          `,
          template: `
            Difference [[${lead}]] percentage points

            Margin [[${num(margin)}]] points

            Interval from [[${num(lo)}]] to [[${num(hi)}]] points

            The interval [[${conclusions.map((o, i) => (i === verdict ? '*' : '') + o).join('|')}]].
          `,
          hints: [
            `Start with ${b} − ${a}. The margin is twice the standard error.`,
            'Subtract the margin from the difference for the lower end. Add the margin for the upper end.',
          ],
          explain: `
            B minus A is ${b} − ${a} = ${signedText(lead)}. The margin is 2 × ${num(t.se)} = ${num(margin)}. This gives ${signedText(lo)} to ${signedText(hi)} points.

            ${verdict === 2
              ? 'Zero is inside the interval. The results allow either version to do better.'
              : verdict === 0 ? 'Even the lower end is positive. A positive difference favours B.' : 'Even the upper end is negative. A negative difference favours A.'}
          `,
        };
      },
    },
    {
      id: 'which-design',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const d = rng.pick(DESIGNS);
        const big = rng.pick([20000, 30000, 50000]);
        const small = rng.pick([300, 400, 600]);
        const [observed, assigned] = rng.bool() ? ['A', 'B'] : ['B', 'A'];
        const studies = [
          `Study ${observed} ${d.watch(thousands(big))}`,
          `Study ${assigned} ${d.assign(small)}`,
        ].sort();
        return {
          text: `
            Imagine two studies asking whether ${d.claim}.

            - ${studies[0]}
            - ${studies[1]}

            Both follow everyone and measure outcomes equally carefully. Which design better protects the causal comparison from self-selection?
          `,
          columns: 1,
          options: [
            { text: `Study ${assigned}, because chance determines the groups regardless of preference`, correct: true },
            { text: `Study ${observed}, because ${thousands(big)} people make the two groups alike`, why: `A large study can measure a biased gap very precisely. ${d.chose} may differ in other ways, such as ${d.other}.` },
            { text: 'Both equally, because each has a comparison group', why: 'A comparison group alone leaves open the question of how people got into it.' },
            { text: `Study ${observed}, because people make the choice they would in daily life`, why: 'Natural choices can tell us about real-world use. They can also depend on factors that influence the outcome.' },
          ],
          explain: `
            ${d.chose} may differ from other people in ${d.other}. These differences could help explain the gap in study ${observed}.

            Study ${assigned} breaks the link between preference and assignment. Its smaller size can still leave a wide interval, and its participants may differ from the wider population.
          `,
        };
      },
    },
  ],
  recap: [
    'A **confounder** affects both who receives a treatment and the outcome. Check how people entered each group.',
    '**Random sampling** helps represent a population. **Random assignment** helps estimate a causal effect among participants.',
    'A control group supplies a comparison. Blinding helps prevent knowledge of the treatment shaping the assessment.',
    'For an A/B test, report the sign and size of the difference and the range the data support.',
  ],
  next: 'Next, see what happens to a 5% false-alarm rate when a team tries twenty questions.',
};
