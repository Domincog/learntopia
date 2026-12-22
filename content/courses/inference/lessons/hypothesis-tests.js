// Statistical Inference · Lesson 3 · Could It Be Chance?
import { r, num } from '../../../kit.js';
import { thousands, pct, binomTail, PLANTS } from '../helpers.js';

/** A coin that is fair by construction, flipped 20 times per run; the friend's coin gave 15 heads. */
const coin = (extra) => ({
  type: 'null-sim', kind: 'coin', n: 20, p: 0.5, observed: 15, success: 'heads', realLabel: 'her coin', verb: 'Flip', ...extra,
});

/** Stories for reading a p-value off a simulation: a null world, and results that are mildly to clearly surprising in it. */
const P_SCENES = [
  {
    n: 50, p: 0.5, results: [30, 31, 32, 33],
    setup: (k) => `You plan to test for an excess of heads. A coin lands heads **${k} times in 50 flips**.`,
    world: 'a fair coin flipped 50 times', event: (k) => `${k} or more heads`, nothing: 'the coin is fair',
  },
  {
    n: 60, p: 1 / 6, results: [14, 15, 16, 17],
    setup: (k) => `You plan to test for an excess of sixes. A die shows a six **${k} times in 60 rolls**.`,
    world: 'a fair die rolled 60 times', event: (k) => `${k} or more sixes`, nothing: 'the die is fair',
  },
  {
    n: 40, p: 0.25, results: [14, 15, 16, 17],
    setup: (k) => `You plan to test for a score above guessing. Each of 40 questions has four possible answers, one correct. A student gets **${k} right**.`,
    world: '40 independent guesses at random', event: (k) => `${k} or more right`, nothing: 'the student guesses at random',
  },
];

/** A thousand experiments, one in ten of them on a real effect: the crowd picture of the base-rate step and of the screen after it. */
const thousand = (extra) => ({
  type: 'icon-array', n: 1000, base: 0.1, sens: 0.8, fpr: 0.05,
  words: {
    people: 'experiments', has: 'testing a real effect', not: 'testing an idea with no effect', posVerb: 'come out significant',
    tp: 'real effect, significant', fn: 'real effect, missed', fp: 'no effect, significant', tn: 'no effect, not significant',
    stages: ['Every experiment', 'Which are real?', 'Run them all', 'Significant only'],
  },
  ...extra,
});

const CLAIMS = [
  { claim: 'a new fertiliser makes tomato plants grow taller', nothing: 'the fertiliser does nothing', works: 'the fertiliser works' },
  { claim: 'a redesigned web page gets more sign-ups', nothing: 'the new page makes no difference', works: 'the new page is better' },
  { claim: 'a memory-training game improves test scores', nothing: 'the game makes no difference', works: 'the game works' },
  { claim: 'a new running shoe makes runners faster', nothing: 'the shoe makes no difference', works: 'the shoe works' },
];
const ONE_IN = { 0.004: '4 experiments in 1,000', 0.01: '1 experiment in 100', 0.02: '2 experiments in 100', 0.03: '3 experiments in 100' };

export default {
  id: 'hypothesis-tests',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'A suspicious coin',
      text: `
        Before flipping a coin, a friend says she suspects it favours **heads**. She decides to flip it 20 times and count heads. She gets **15**.

        If the coin is fair and flips are independent, **what percentage of 20-flip runs give 15 heads or more?**
      `,
      min: 0, max: 50, step: 1, answer: 2, tolerance: 2, unit: '%', start: 25,
      explain: `
        Roughly 2%. Even a fair coin sometimes gives a run this lopsided in the direction she predicted.

        Try repeating her experiment with a coin you know is fair.
      `,
    },
    {
      id: 'simulate',
      type: 'interact',
      graded: false,
      title: 'Ask a fair coin',
      text: `
        Each flip here has a fresh 50% chance of heads. Each run of 20 flips adds one count to the graph. The dashed line marks your friend’s 15 heads.

        **Run at least 1,000 experiments.** What share reach or pass the line?
      `,
      widget: coin({ buttons: [1, 100, 1000], alt: 'Twenty coins for the latest run of a fair coin, and a histogram of the number of heads per run, with a dashed line at 15 heads.' }),
      check: (s) => s.trials >= 1000 || `${thousands(s.trials)} ${s.trials === 1 ? 'run' : 'runs'} so far. Keep flipping until you have at least 1,000.`,
      solution: { trials: 1000 },
      explain: `
        Most runs give 7 to 13 heads. Over many runs the share with 15 or more heads settles near **2.07%**.

        Your share may differ. Repeat the simulation and the coin is still fair, even if the share changes.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'The null hypothesis and the p-value',
      text: `
        A **null hypothesis** specifies what to expect under a model. Here we assume independent flips and a 50% chance of heads each time. The model predicts an average of 10 heads in 20 flips.

        :::key
        The **p-value** is the probability, *if the null hypothesis is true*, of a result at least as extreme as the one actually observed.
        :::

        Choose what counts as extreme **before** seeing the data.

        - Your friend suspected extra heads. This **one-sided test** counts 15 heads or more. Its p-value is about 0.0207.
        - To test for bias **in either direction**, count every result at least 5 heads away from 10. That includes 5 or fewer as well as 15 or more. The p-value is about 0.0414.

        The second value doubles here because the two ends, or **tails**, are mirror images. Other distributions can be uneven.
      `,
    },
    {
      id: 'which-tail',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const n = rng.pick([8, 10, 12]);
        const low = rng.int(2, n / 2 - 1);
        const high = n - low;
        const upper = rng.bool();
        const both = rng.bool();
        const observed = upper ? high : low;
        const total = 2 ** n;
        const beyond = Math.round(total * binomTail(n, 0.5, high + 1));
        const one = Math.round(total * binomTail(n, 0.5, high));
        const tied = one - beyond;
        const direction = both ? 'bias in either direction' : upper ? 'extra heads only' : 'extra tails only';
        const answer = both ? 2 * one : one;
        return {
          text: `
            A test is planned for **${direction}**. There are **${observed} heads** in **${n} flips**. For independent flips of a fair coin, all ${thousands(total)} sequences are equally likely.

            | Heads | Sequences |
            |---|---:|
            | Fewer than ${low} | ${beyond} |
            | Exactly ${low} | ${tied} |
            | ${low + 1 === high - 1 ? `Exactly ${low + 1}` : `${low + 1} to ${high - 1}`} | ${thousands(total - 2 * one)} |
            | Exactly ${high} | ${tied} |
            | More than ${high} | ${beyond} |

            **How many sequences count towards the p-value?** Give the count before dividing.
          `,
          answer,
          tolerance: 0,
          hints: [`The centre is ${n / 2} heads. Include ties with the observed result. Which ends did the test set out to check?`],
          wrong: [
            [both ? one : 2 * one, both ? 'That covers one end. Check the same distance from the centre at the other end too.' : 'That counts both ends. This test had a direction in advance.'],
            [both ? 2 * beyond : beyond, 'An equally extreme result counts too. Include the boundary.'],
          ],
          explain: `Count ${both || !upper ? `${low} heads or fewer` : ''}${both ? ' and ' : ''}${both || upper ? `${high} heads or more` : ''}. ${beyond} + ${tied} = ${one} sequences at ${both ? `each end, so ${answer} in total` : 'that end'}. Dividing by ${thousands(total)} gives p ≈ ${num(answer / total)}.`,
        };
      },
    },
    {
      id: 'example-p',
      type: 'info',
      title: 'Worked example: a p-value from a simulation',
      text: r`
        You test for too many reds on a spinner meant to land on red **1 time in 5**. In 30 spins you get **11 reds** where a fair one would average 6.

        :::example
        1. The null hypothesis assumes the spinner is fair. Each spin has an independent 1 in 5 chance of red.
        2. Simulate 30 fair spins **4,000 times**. Suppose 72 runs give exactly 11 reds and 30 runs give more. In **102** of those runs the result is at least as extreme as yours.
        3. Estimate the p-value with that share. $102 \div 4000 = 0.0255$.

        If the spinner is fair, we estimate that 11 or more reds turn up in about 2.6% of experiments.
        :::

        Even if no run reached 11, that would leave open the possibility of a rare event. More runs help distinguish very small probabilities.
      `,
    },
    {
      id: 'read-p',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick(P_SCENES);
        const k = rng.pick(scene.results);
        const sims = rng.pick([2000, 5000, 10000]);
        const exact = binomTail(scene.n, scene.p, k);
        const strict = binomTail(scene.n, scene.p, k + 1);
        // One draw per experiment from the three exhaustive outcomes: above, tied, below.
        let more = 0;
        let same = 0;
        for (let i = 0; i < sims; i++) {
          const u = rng.next();
          if (u < strict) more++;
          else if (u < exact) same++;
        }
        const hits = same + more;
        const answer = hits / sims;
        return {
          text: `
            ${scene.setup(k)}

            We simulate ${scene.world} **${thousands(sims)} times**. In **${same}** runs the count is exactly ${k}. In **${more}** runs it exceeds ${k}.

            **Estimate the one-sided p-value from these runs.** Give a decimal to at least three places.
          `,
          answer,
          prefix: '$p \\approx$',
          tolerance: 0.0005,
          wrong: [
            [more / sims, 'That leaves out ties. A run matching the observed count is just as extreme.'],
            [hits, `${hits} is a number of runs. The p-value is a share: divide by the ${thousands(sims)} runs.`],
            [Math.round((1 - answer) * 1e4) / 1e4, 'That is the share of runs that were *less* extreme than the real result. The p-value counts the ones at least as extreme.'],
            [Math.round(answer * 1e6) / 1e4, `As a percentage, yes. As a decimal that is ${num(answer)}.`],
          ].filter(([value], i, slips) => Math.abs(value - answer) > 0.001001
            && slips.slice(0, i).every(([other]) => Math.abs(value - other) > 0.001001)),
          hints: [
            `The question is how often we get ${scene.event(k)} if ${scene.nothing}. Include ties.`,
            { 2000: 'To divide by 2,000, halve the count and divide by 1,000.', 5000: 'To divide by 5,000, double the count and divide by 10,000.', 10000: 'To divide by 10,000, move the decimal point four places to the left.' }[sims],
          ],
          explain: r`
            $(${same} + ${more}) \div ${sims} = ${num(answer)}$. The simulation estimates how often we would see ${scene.event(k)} if ${scene.nothing}.

            The model gives about ${num(exact)} by calculation. A new simulation can change the estimate even with the same model.
          `,
        };
      },
    },
    {
      id: 'threshold-hunt',
      type: 'interact',
      title: 'Where does the decision change?',
      text: `
        Return to the one-sided test for extra heads. We’ll call a result **statistically significant** when its p-value is below **0.05**.

        Move the slider. Use the long-run share for a fair coin to **find the smallest number of heads in 20 flips that meets this rule**.
      `,
      widget: coin({ observed: 12, observedRange: [10, 20], exact: true, start: 1000, buttons: [100, 1000], observedLabel: 'her result: heads', alt: 'The histogram of heads in 20 flips of a fair coin, with a slider that moves the dashed line marking the real result.' }),
      check: (s) => {
        if (s.observed === 15) return true;
        // the share as the orange pill prints it: two decimals below 10%, one above
        const share = s.exact < 0.0001 ? 'less than 0.01' : pct(s.exact, s.exact < 0.1 ? 2 : 1);
        return s.observed < 15
          ? `For ${s.observed} heads or more, a fair coin's long-run share is ${share}%. That is not below 5%.`
          : `${s.observed} heads would be significant (the share is ${share}%), but a smaller number already is.`;
      },
      solution: { observed: 15 },
      hints: ['Move the slider one step at a time and read the long-run share. You want the first value where it drops below 5%.'],
      explain: `
        Fourteen heads or more has a probability of about 5.8% under this model. For fifteen or more it’s 2.1%. That makes 15 the first count below the chosen 5% line.

        Try 20. You may see no such runs at all. A run of 20 heads is still possible, with a chance of 1 in 1,048,576.
      `,
    },
    {
      id: 'shuffle',
      type: 'interact',
      graded: false,
      title: 'Did the fertiliser work?',
      text: `
        A gardener wants to test for **extra height**. She draws lots to give 10 of 20 plants a fertiliser. After six weeks the treated plants average **67.9 cm** and the others **61.9 cm**, a gap of **6 cm**.

        Suppose every plant would reach the same height with or without treatment. Then we can keep all 20 heights fixed and deal the 10 treatment labels again. Every group of 10 had an equal chance in the lottery.

        **Shuffle the labels at least 1,000 times.** How often is the treated average at least 6 cm higher?
      `,
      widget: {
        type: 'null-sim', kind: 'shuffle', unit: 'cm', buttons: [1, 100, 1000],
        groups: [{ label: 'fertiliser', values: PLANTS.fert }, { label: 'plain', values: PLANTS.plain }],
        alt: 'Two rows of dots, the heights of 10 fertilised and 10 plain tomato plants, and a histogram of the gap between the two rows after the labels have been shuffled.',
      },
      check: (s) => s.trials >= 1000 || `${thousands(s.trials)} ${s.trials === 1 ? 'shuffle' : 'shuffles'} so far. Keep going until you have at least 1,000.`,
      solution: { trials: 1000 },
      explain: `
        Shuffling usually puts the two averages within 5 cm of each other. A gap of at least 6 cm **in favour of treatment** occurs in about 3 shuffles in 100.

        This is a **permutation test**. We replay the random assignment under the assumption that treatment had no effect on any plant. Circles track the original treated plants through each shuffle.
      `,
    },
    {
      id: 'what-p-says',
      type: 'choice',
      text: `
        For the tomato plants the count can be done exactly. Of the ${thousands(PLANTS.deals)} ways of dealing the labels, ${thousands(PLANTS.extreme)} favour the fertiliser by at least 6 cm. This gives a p-value of about **0.03**.

        **Which sentence says what that number means?**
      `,
      columns: 1,
      options: [
        { text: 'If the fertiliser did nothing, about 3% of assignments would favour it by 6 cm or more', correct: true },
        { text: 'Given the measured gap, there is about a 3% chance the fertiliser had no effect on any plant', why: 'The calculation starts by assuming no effect, then counts assignments. It never compares the chances of different explanations.' },
        { text: 'If the gardener repeats the experiment, the treated plants will be taller about 97% of the time', why: 'We would need to know how large the true effect is and how much plant heights vary to predict a repeat.' },
        { text: 'For a new plant, the best estimate of the height gained by using the fertiliser is about 3%', why: 'The observed difference in averages was 6 cm. Three per cent measures how often a lottery produces such a gap under the null.' },
      ],
      explain: `
        Hold all 20 heights fixed. Of the possible assignments of labels, about 3% produce a gap of **at least 6 cm in the planned direction**.

        To ask how often a positive finding is a false alarm, we need a different denominator.
      `,
    },
    {
      id: 'base-rate',
      type: 'interact',
      graded: false,
      title: 'Five per cent of which experiments?',
      text: `
        Recall [The Base Rate Trap](#/learn/probability/bayes). Suppose that of 1,000 experiments, only **10%** test ideas with real effects. The test detects 80% of those effects. When there’s no effect, it gives a false alarm 5% of the time.

        The dots show the expected counts under these assumptions. **Step through to "Significant only".** Among those results, is the share of false alarms above or below 5%?
      `,
      widget: thousand({ alt: 'Each dot represents an experiment. Follow the counts from all 1,000 experiments to just the significant ones.' }),
      check: (s) => {
        if (s.stage === 3) return true;
        return s.stage === 0 ? 'Press "Which are real?" to begin.' : 'Keep going: step through to "Significant only".';
      },
      solution: { stage: 3 },
      explain: `
        Of the 100 real effects, 80 come out significant. So do 45 of the 900 experiments with no effect. That gives 125 significant results, and **45 of them, 36%, are false alarms**.

        The 5% uses 900 as its denominator. The 36% uses 125. Change how common real effects are and that second percentage changes too.
      `,
    },
    {
      id: 'teach-not-chance',
      type: 'info',
      title: 'Three different numbers',
      text: `
        :::key
        A p-value describes results under the null hypothesis. It is **not** the probability that the null hypothesis is true.
        :::

        - In the plant experiment, the p-value of 0.03 describes how unusual the gap is under random assignment with no effect.
        - **6 cm** estimates the size of the effect. A p-value alone gives no height in centimetres.
        - In our example with **125 significant results**, 45 of them were false alarms. That fraction depends on the base rate as well as the test’s ability to detect an effect. It applies to the group selected by the cutoff.
      `,
      figure: thousand({
        stage: 3, stages: false,
        caption: 'The 125 significant results: 80 real effects (squares) and 45 false alarms (circles).',
        alt: 'The 125 experiments out of 1,000 that came out significant: 80 squares for real effects and 45 circles for experiments in which nothing was going on.',
      }),
    },
    {
      id: 'interpret',
      type: 'multi',
      review: true,
      text: `
        Before randomly assigning parcels to two sorting methods, a depot plans a one-sided test for shorter average sorting times. The new method is faster in this trial, with **p = 0.02** under the model of no effect.

        Which statements follow?
      `,
      options: [
        { text: 'With no effect, about 2% of assignments would give a saving this large or larger', correct: true },
        { text: 'The result meets the depot’s rule if it set a significance level of 0.05', correct: true },
        { text: 'Given these results, the chance that the new method has no effect is 2%', why: 'The test holds the no-effect model fixed and varies assignments. It does not give a probability for the model.' },
        { text: 'About 98% of future trials at the depot will find that the new method is faster', why: 'Predicting another trial requires an estimate of how much time the method saves and how variable the times are.' },
        { text: 'The saving is large enough to justify training the staff to switch methods', why: 'A small saving can give a low p-value in a large study. We need the saving in time and the cost of the switch.' },
      ],
      explain: 'At 0.02 the result falls below 0.05. Under the no-effect model, a saving this large or larger would be unusual. Check the actual minutes saved and the uncertainty around that estimate before deciding whether to switch.',
    },
    {
      id: 'convention',
      type: 'info',
      title: 'How much does the cutoff tell us?',
      text: `
        Pick the rule before analysing the data. For a cutoff of 0.05, a p-value of 0.049 counts as **statistically significant** and 0.051 falls just short. The evidence changed very little.

        A cutoff is a **convention** for making a decision. Choosing a stricter one can reduce false alarms and also make a real effect harder to detect.

        Read the estimate and its interval too. Suppose a time saving of a minute would matter. An interval from a loss of 2 minutes to a saving of 3 leaves a useful gain possible. An interval from a loss of 5 seconds to a saving of 5 seconds would rule out a minute at that confidence level.
      `,
    },
    {
      id: 'verdict',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const c = rng.pick(CLAIMS);
        const small = rng.bool();
        const p = small ? rng.pick([0.004, 0.01, 0.02, 0.03]) : rng.pick([0.12, 0.2, 0.35, 0.42]);
        const share = `${pct(p)}%`;
        const backwards = {
          text: `The data give a ${share} chance that ${c.nothing}`,
          why: `We calculated ${share} by assuming that ${c.nothing} and asking how often we would see an improvement at least this large.`,
        };
        const options = small
          ? [
            { text: 'The result is significant, but its practical value is unclear', correct: true },
            backwards,
            { text: 'The improvement is large enough to be useful in practice', why: 'We need the size of the improvement. A small effect in a large experiment can give a small p-value.' },
            { text: `The experiment has proved beyond doubt that ${c.works}`, why: `If ${c.nothing}, gains like this or larger still turn up in about ${ONE_IN[p]}.` },
          ]
          : [
            { text: 'The result misses the cutoff. A gain remains possible', correct: true },
            { text: `The experiment rules out any gain and shows that ${c.nothing}`, why: 'An imprecise study can miss a useful effect. Check the interval to see what sizes remain plausible.' },
            backwards,
            { text: 'The result is significant because the change is positive', why: `We set the rule at a p-value below 0.05. This one is ${p}.` },
          ];
        return {
          text: `
            A study tests whether ${c.claim}. The planned one-sided test finds a change in that direction, with a p-value of **${p}**.

            At a cutoff of 0.05, **which conclusion is justified?**
          `,
          columns: 1,
          options,
          explain: small
            ? `The p-value is below 0.05. If ${c.nothing}, a gain at least this large would occur in about ${ONE_IN[p]}. Look for the size of the change and its interval to judge how much it matters.`
            : `If ${c.nothing}, a gain at least this large would occur in about ${share} of experiments. That misses the cutoff. A useful effect could still have been missed.`,
        };
      },
    },
    {
      id: 'test-order',
      type: 'order',
      review: true,
      text: 'Order the steps of a simulation test that uses a prespecified direction.',
      items: [
        'Specify the null hypothesis and which results count as extreme',
        'Simulate the results predicted by that model',
        'Count simulated results at least as extreme as the observation',
        'Divide that count by the number of runs to estimate the p-value',
      ],
      labels: ['First', 'Last'],
      explain: 'Choose the direction before seeing the data. Simulate under the null model, count outcomes that match or exceed the observation in that direction, then take their share of all runs.',
    },
    {
      id: 'tea',
      type: 'numeric',
      stretch: true,
      title: 'Can you taste which went in first?',
      text: `
        A friend makes eight cups of tea, four with milk poured first and four with tea poured first. The cups are served in a random order. A taster must pick the four milk-first cups.

        There are 70 ways to choose 4 cups from 8. A guesser is equally likely to choose any of them. **16** choices get exactly three right and **1** gets all four right.

        The taster gets three right. **What is the chance a guesser does at least that well?** Give a percentage to the nearest whole number.
      `,
      answer: (17 / 70) * 100,
      display: '24',
      unit: '%',
      tolerance: 0.5,
      wrong: [
        [(16 / 70) * 100, '"At least as well" includes doing even better. Add the 1 way of getting all four right.'],
        [(1 / 70) * 100, 'That is the chance of getting all four right. Three right *or better* covers more ways.'],
        [75, 'Three out of four is the taster\'s score. The p-value is the share of the 70 equally likely choices that do at least as well.'],
      ],
      hints: ['"At least that well" means exactly three right, or all four right.', 'That is 16 + 1 = 17 of the 70 ways.'],
      explain: r`
        $\frac{16 + 1}{70} = \frac{17}{70} \approx 24\%$. A guesser does as well as this taster about a quarter of the time.

        Under a 5% rule, only a perfect score would pass. Its p-value is $\frac{1}{70} \approx 1.4\%$.
      `,
    },
  ],
  recap: [
    'Specify a **null hypothesis** and choose one or both directions before seeing the data.',
    'The **p-value** is the probability, under that model, of results at least as extreme as the observation. Include ties.',
    'Shuffling treatment labels replays random assignment with the outcomes held fixed under a no-effect model.',
    'Compare p with the planned cutoff. To judge practical importance, read the effect estimate and its interval.',
  ],
  next: 'Next, see how changing the cutoff trades false alarms against missed effects.',
};
