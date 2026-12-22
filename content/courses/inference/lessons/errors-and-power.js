// Statistical Inference · Lesson 4 · Two Ways to Be Wrong
import { r } from '../../../kit.js';
import { pct, signedText } from '../helpers.js';

/** An experiment on exam scores (SD 10 points): two groups of n students, compared by the difference of their averages. */
const lab = (extra) => ({ type: 'power-lab', sd: 10, unit: 'points', ...extra });

// [ideas tested, how many are real]: 5% of the rest is a whole number
const LABS = [[200, 40], [400, 100], [400, 60], [1000, 200], [1000, 100]];

// Normal model in the lesson, SD 10 each side. Power of the one-sided 5% test
// for a 3-point gain and half-width of a two-sided 95% interval (1.96 SE).
const DESIGNS = [
  { n: 20, power: 24, margin: 6.2 },
  { n: 50, power: 44, margin: 3.9 },
  { n: 140, power: 81, margin: 2.3 },
  { n: 320, power: 98, margin: 1.5 },
];

export default {
  id: 'errors-and-power',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'A real effect, a small experiment',
      text: `
        Suppose a new revision method raises exam scores by **3 points** on average. Two independent groups of **20 students** try the new and old methods. Model their scores as bell-shaped with a known standard deviation of 10 points in each group.

        The school plans a one-sided test for higher scores at the 0.05 level. **What is its chance of detecting this real improvement?**
      `,
      min: 0, max: 100, step: 5, answer: 25, tolerance: 10, unit: '%', start: 50,
      explain: `
        The chance is about **24%**. With this many students, normal differences between groups can hide a three-point gain.

        Try the same study repeatedly to see how often it misses.
      `,
    },
    {
      id: 'run-small',
      type: 'interact',
      graded: false,
      title: 'Run it a hundred times',
      text: `
        The [blue]{.blue} bell shows the differences that experiments of this size produce when the method really adds 3 points. The [grey]{.gray} bell shows them when it adds nothing. A result counts as significant if it lands to the right of the vertical line.

        **Run at least 100 experiments** in the world where the effect is real.
      `,
      widget: lab({ effect: 3, n: 20, simulate: [1, 100], alt: 'Two overlapping bell curves, one centred on 0 and one on 3 points, with a threshold line at about 5 points. Simulated experiments drop as dots underneath.' }),
      check: (s) => s.runs >= 100 || `${s.runs} ${s.runs === 1 ? 'experiment' : 'experiments'} so far. Run at least 100.`,
      solution: { runs: 100 },
      explain: `
        Roughly a quarter of the dots land beyond the line: filled, "detected". The rest fall short. Each of those is an experiment that looked at a real effect and reported "not significant".

        With only 20 students in a group the two bells overlap so much that chance can easily hide a 3-point effect.
      `,
    },
    {
      id: 'two-errors',
      type: 'info',
      title: 'Two ways to be wrong',
      text: `
        Imagine two possibilities. The method makes no difference, or it raises scores by 3 points. Compare what the test says with what is true in each case.

        | True gain | Significant | Falls short |
        |---|---|---|
        | **No gain** | **False alarm** (type I error) | Correct |
        | **3 points** | Correct | **Miss** (type II error) |

        - A **false alarm** reports a gain where none exists. In this model, our planned 0.05 test gives false alarms about 5 times in 100 when the method makes no difference.
        - A **miss** overlooks a real gain. Its rate depends on the size of that gain, the sample size and how much scores vary.
      `,
      figure: lab({ effect: 3, n: 20, caption: 'The first experiment again. The red sliver of the grey bell is the false-alarm rate, and the striped part of the blue bell is the miss rate.', alt: 'The two bells of the first experiment: grey centred on 0, blue centred on 3 points. To the right of the threshold line a small red sliver of the grey bell is the false-alarm rate; the striped three-quarters of the blue bell to its left is the miss rate.' }),
    },
    {
      id: 'classify',
      type: 'bucket',
      review: true,
      text: 'Treat each alarm or positive test as a claim that something happened. Match the claim to reality. For the studies, use a cutoff of 0.05.',
      buckets: ['False alarm (type I)', 'Miss (type II)', 'Correct verdict'],
      items: [
        { text: 'A fire alarm sounds while someone makes toast. There is no fire', bucket: 0, why: 'There is no fire, and the alarm says there is: a false alarm.' },
        { text: 'A trial of a drug that really works reports "no significant benefit"', bucket: 1, why: 'The effect is real and the test did not pick it up: a miss.' },
        { text: 'A study finds a gain from a lucky charm (p = 0.04). The charm does nothing', bucket: 0, why: 'Nothing is going on, yet the result came out significant: a false alarm.' },
        { text: 'A coin is biased towards heads, but a test for extra heads finds nothing unusual', bucket: 1, why: 'There was something to find, and the test did not find it: a miss.' },
        { text: 'A useless supplement is tested and the result is "not significant"', bucket: 2, why: 'Nothing is going on, and the test does not claim otherwise.' },
        { text: 'A large trial finds that a vaccine prevents illness, and it does', bucket: 2, why: 'A real effect, correctly detected.' },
        { text: 'A spam filter lets a scam email through as ordinary mail', bucket: 1, why: 'The default is "ordinary email". This one was not, and the filter failed to flag it: a miss.' },
      ],
      explain: 'Check the two facts separately. Was there a real effect or event? Did the test flag one? A false alarm is a flag without an effect. A miss is an effect without a flag.',
    },
    {
      id: 'threshold-drag',
      type: 'interact',
      title: 'Set a stricter rule',
      text: `
        Plan a new study with 50 students per group and a true gain of 5 points. The line marks the score gap needed to declare a gain. It starts at 3.3 points.

        **Find the lowest threshold on the graph with a false-alarm rate of 1% or less.** Drag the line or use the − and + buttons. Check the miss rate too.
      `,
      widget: lab({ effect: 5, n: 50, drag: true, threshold: 3.3, alt: 'Two bell curves, centred on 0 and on 5 points, with a threshold line that can be dragged. Readouts give the false-alarm rate, the miss rate and the power.' }),
      check: (s) => {
        if (s.threshold === 4.7) return true;
        if (s.alpha <= 0.01) return 'That cuts the false-alarm rate enough. Can you move left to miss fewer gains and still stay at or below 1%?';
        return s.alpha > 0.05
          ? `False alarms are more common now at ${pct(s.alpha)}%. Drag the line to the right.`
          : `The false-alarm rate is ${pct(s.alpha)}%. Move the line further to the right.`;
      },
      solution: { threshold: 4.7 },
      hints: ['The false-alarm rate is the red area: the part of the grey bell to the right of the line.'],
      explain: `
        With the line at 3.3 points the false-alarm rate was about 5% and the test missed about 20% of the time. With the line at 4.7 the false-alarm rate is below 1%, and the miss rate is up to **44%**.

        For a given experiment the two errors trade against each other. Push one down and the other goes up.
      `,
    },
    {
      id: 'tradeoff',
      type: 'fill',
      text: 'A school keeps the experiment and the true gain fixed, but increases the score gap required to declare an improvement.',
      template: `
        That makes false alarms [[*rarer|more common]] and misses [[rarer|*more common]].

        In our bell-shaped model, a test set at the 0.05 level gives about [[5]] false alarms per 100 experiments with no true gain.
      `,
      explain: 'Moving the cutoff to the right leaves fewer results above it under either curve. The no-gain curve gives fewer false alarms. Under the real-gain curve we detect fewer effects and miss more.',
    },
    {
      id: 'power-name',
      type: 'info',
      title: 'Power',
      text: `
        The chance that a test **detects** an effect that is really there has a name.

        :::key
        **Power** is the probability of a significant result when the effect is real and has a given size. It is 1 minus the miss rate.
        :::

        For a 3-point gain, the first experiment had a power of 24%. Suppose the school can accept missing that gain at most once in five attempts. It needs a power of at least **80%**.

        Keep the false-alarm rate at 5%. See what happens when you change group size, then when you change the gain you want to detect.
      `,
    },
    {
      id: 'power-n',
      type: 'interact',
      title: 'More students',
      text: `
        Back to the 3-point effect, with the false-alarm rate held at 5%. The slider sets how many students are in each group.

        **Find the smallest group size on the slider that gives a power of at least 80%.**
      `,
      widget: lab({ effect: 3, n: 20, nRange: [20, 300, 20], nLabel: 'students per group', alt: 'Two bell curves, centred on 0 and on 3 points, that get narrower as a slider raises the number of students per group.' }),
      check: (s) => {
        if (s.n === 140) return true;
        return s.power < 0.8
          ? `With ${s.n} students per group the power is ${pct(s.power)}%. Not 80% yet.`
          : `${s.n} per group gives a power of ${pct(s.power)}%: enough, but a smaller group already reaches 80%.`;
      },
      solution: { n: 140 },
      hints: ['Slide to the right until the green "power" readout first reaches 80%.'],
      explain: `
        With 140 students per group the power is 81%. With 120 it is still only 75%.

        Bigger groups mean smaller standard errors, so both bells get narrower and overlap less. Going from 24% power to 81% took seven times as many students.
      `,
    },
    {
      id: 'effect-size',
      type: 'interact',
      title: 'A bigger effect',
      text: `
        Now keep 50 students per group and change the effect itself.

        **How big must the true effect be before this experiment has 80% power?** Find the smallest such effect on the slider.
      `,
      widget: lab({ effect: 3, n: 50, effectRange: [0, 8, 0.5], alt: 'Two bell curves. A slider moves the blue one, the real effect, away from the grey one centred on 0.' }),
      check: (s) => {
        if (s.effect === 5) return true;
        if (s.effect === 0) return 'With no effect at all there is nothing to detect: the "power" is just the 5% false-alarm rate. Make the effect bigger.';
        return s.power < 0.8
          ? `An effect of ${s.effect} points gives a power of ${pct(s.power)}%. Not 80% yet.`
          : `An effect of ${s.effect} points gives ${pct(s.power)}%: enough, but a smaller effect already reaches 80%.`;
      },
      solution: { effect: 5 },
      explain: `
        An effect of 5 points gives 80% power. One of 4.5 points gives only 73%, and one of 1 point just 13%.

        **Small effects need big experiments.** Before a study starts, a careful researcher asks: how small an effect would still matter, and is my study big enough to see it?
      `,
    },
    {
      id: 'teach-power',
      type: 'info',
      title: 'What gives a test power',
      text: `
        Power grows when the two bells overlap less. Three things do that:

        - **A larger true effect** (a bigger *effect size*) moves the blue bell away from the grey one.
        - **More people in each group** make the standard error smaller, so both bells get narrower.
        - **Less varied measurements** (a smaller SD) make the bells narrower too: less noise, a smaller standard error.

        A stricter threshold moves the line while the bells stay put. You get fewer false alarms, more misses and less power.

        :::key
        A test with 24% power misses a real effect 76 times in 100. That’s a planning risk. Once you have results, check the interval too.

        If a 3-point gain would matter, an interval from −1 to +4 points allows it. An interval from −1 to +2 rules it out at that confidence level. Both include zero.
        :::
      `,
      figure: lab({
        effect: 5, n: 50,
        caption: 'An effect of 5 points with 50 students per group: the bells overlap little, and the power is 80%.',
        alt: 'Two bell curves, centred on 0 and on 5 points, that overlap only a little. The threshold line cuts off a small red sliver of the grey bell and a striped fifth of the blue bell.',
      }),
    },
    {
      id: 'raises-power',
      type: 'multi',
      review: true,
      text: 'In the school’s model, change **one thing at a time**. Which changes increase the chance of detecting a real gain?',
      options: [
        { text: 'More people in each group', correct: true },
        { text: 'A larger true effect', correct: true },
        { text: 'Measurements that vary less from person to person', correct: true },
        { text: 'A stricter threshold: 0.01 instead of 0.05', why: 'A stricter threshold cuts false alarms, but it moves the line further from the bell of the real effect: more misses, less power.' },
        { text: 'Smaller groups, so that each person counts for more', why: 'Smaller groups have larger standard errors. The bells get wider and overlap more, and the power falls.' },
      ],
      explain: 'A larger gain separates the centres. More students or less variation narrows both curves. A stricter cutoff moves the line to the right, leaving less of the gain curve above it.',
    },
    {
      id: 'no-evidence',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const { n, power, margin } = rng.pick(DESIGNS);
        const gain = rng.int(-1, 1);
        const low = signedText(Number((gain - margin).toFixed(1)));
        const high = Number((gain + margin).toFixed(1));
        const allows = high >= 3;
        return {
          text: `
            A school would switch methods for a gain of **3 points or more**. With **${n} students per group**, its planned test has **${power}% power** for a 3-point gain.

            The result falls short of significance. The 95% interval for the change in average score runs from **${low} to ${high} points**.
          `,
          template: `
            If the true gain is 3 points, the test misses it in about [[${100 - power}]] runs out of 100.

            The reported interval [[${allows ? '*allows|rules out' : 'allows|*rules out'}]] a gain large enough to switch.
          `,
          hints: ['Power counts detections. How many are left over?', 'Compare the upper end of the interval with the smallest useful gain.'],
          explain: `
            At a true gain of 3, the expected number of misses per 100 runs is 100 − ${power} = ${100 - power}.

            Zero is in the interval. Its upper end is ${high}, so ${allows ? 'a gain of 3 points also fits the data. The school still faces both possibilities' : 'even the largest gain in the interval is short of 3 points. Smaller gains still fit the data'}.
          `,
        };
      },
    },
    {
      id: 'example-count',
      type: 'info',
      title: 'Worked example: counting a lab\'s errors',
      text: r`
        Use each percentage on the right group. These are expected counts over repeated batches, so a single batch can differ.

        :::example
        A lab tests **400** ideas. In truth **80** are real effects and the other 320 do nothing. Every experiment uses the 0.05 rule and has a power of **70%**.

        1. For the 320 with no effect, expect 5% false alarms. $0.05 \times 320 = 16$.
        2. Real effects detected: 70% of the 80, $0.7 \times 80 = 56$.
        3. Real effects missed: $80 - 56 = 24$.

        The lab expects $16 + 56 = 72$ significant results, and 16 of them are false alarms.
        :::
      `,
      figure: {
        type: 'icon-array', n: 400, base: 0.2, sens: 0.7, fpr: 0.05, stage: 2, stages: false,
        words: {
          people: 'ideas', has: 'real effects', not: 'useless', posVerb: 'come out significant',
          tp: 'real effect, detected', fn: 'real effect, missed', fp: 'no effect, false alarm', tn: 'no effect, not significant',
        },
        caption: 'Expected totals for 400 ideas include 56 detected, 24 missed, 16 false alarms, and 304 correctly left alone.',
        alt: 'Four hundred dots, one per idea. Of the 80 squares for real effects, 56 are marked as detected and 24 as missed. Of the 320 circles for useless ideas, 16 are marked as false alarms.',
      },
    },
    {
      id: 'count-errors',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const [total, real] = rng.pick(LABS);
        const power = rng.pick([50, 60, 80, 90]);
        const useless = total - real;
        const alarms = (useless * 5) / 100;
        const found = (real * power) / 100;
        return {
          text: `
            A lab tests **${total}** ideas. In truth **${real}** of them are real effects, and the rest do nothing. Each test gives false alarms in 5% of cases with no effect and has a power of **${power}%** against the real effects.

            **What should the lab expect, on average?**
          `,
          template: `
            False alarms [[${alarms}]]

            Real effects detected [[${found}]]

            Real effects missed [[${real - found}]]

            Total significant results [[${alarms + found}]]
          `,
          hints: [`5% of ${useless} is ${useless} ÷ 20.`, `What is not detected is missed: ${real} minus the number detected.`],
          explain: `
            False alarms: 0.05 × ${useless} = ${alarms}. Detected: ${power / 100} × ${real} = ${found}. Missed: ${real} − ${found} = ${real - found}.

            So the lab expects ${alarms + found} significant results, and ${alarms} of them are false alarms.
          `,
        };
      },
    },
    {
      id: 'huge-sample',
      type: 'fill',
      title: 'Would a shop cover its costs?',
      review: true,
      gen: (rng) => {
        const scale = rng.pick([1, 2, 5, 10]);
        const visitors = 10000 * scale;
        const required = rng.pick([2, 7, 12, 20]) * scale;
        const result = required < 4 * scale ? 0 : required > 16 * scale ? 2 : 1;
        const conclusions = ['entirely above', 'on both sides of', 'entirely below'];
        return {
          text: `
            A shop randomly shows a new checkout to half of **four million** visitors. Exactly 10.0% buy with the old checkout and 10.1% with the new one (p < 0.001).

            The 95% interval for the gain is **0.04 to 0.16 percentage points**. The shop needs **${required} extra sales per ${visitors.toLocaleString('en-US')} visitors** to cover costs.
          `,
          template: `
            For that many visitors, the interval for expected extra sales runs from [[${4 * scale}]] to [[${16 * scale}]].

            This range falls [[${conclusions.map((c, i) => (i === result ? '*' : '') + c).join('|')}]] the break-even point.
          `,
          hints: ['One percentage point is 1 extra sale per 100 visitors, or 100 per 10,000. So 0.04 points is 4 extra sales per 10,000 visitors. How many lots of 10,000 are there?'],
          explain: `
            A gain of 0.04 points is 4 extra sales per 10,000 visitors, and 0.16 points is 16. Here there ${scale === 1 ? 'is 1 lot' : `are ${scale} lots`} of 10,000. The interval runs from ${4 * scale} to ${16 * scale} extra sales. The shop needs ${required}, so this range lies ${conclusions[result]} that target.

            A small p-value helps answer whether sales rose. Whether the gain pays for the change depends on the cost.
          `,
        };
      },
    },
  ],
  recap: [
    'A **false alarm** (type I error) finds an effect that is not there. A **miss** (type II error) overlooks one that is.',
    'For a given experiment, a stricter threshold means fewer false alarms and more misses.',
    '**Power** is the chance of detecting a real effect of a given size. It grows with the size of the sample and the size of the effect. Small studies easily miss real effects.',
    'Compare the confidence interval with the smallest change worth acting on.',
  ],
  next: 'Next: where do the two groups in an experiment come from? The answer decides whether you can talk about cause and effect.',
};
