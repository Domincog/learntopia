// Inside Neural Networks · Lesson 2 · Scoring a Guess
import { r, num } from '../../../kit.js';
import { show, roundTo, softmax, crossEntropy, AFTER_THE, AFTER_THE_SCORES } from '../helpers.js';

/** Powers of e as the two softmax questions quote them (1 decimal). */
const E_TABLE = [1, 2.7, 7.4, 20.1];
/** The table of powers, indented to match the text it is placed in. */
const table = (pad) => [
  '| Score | 0 | 1 | 2 | 3 |',
  '|---|:-:|:-:|:-:|:-:|',
  '| $e^{\\text{score}}$ | 1 | 2.7 | 7.4 | 20.1 |',
].join(`\n${' '.repeat(pad)}`);

const CLASS_SETS = [
  { what: 'A photo classifier', names: ['cat', 'dog', 'fox'] },
  { what: 'A weather model', names: ['rain', 'sun', 'snow'] },
  { what: 'An email sorter', names: ['spam', 'work', 'family'] },
  { what: 'A fruit sorter', names: ['ripe', 'unripe', 'rotten'] },
];

/**
 * The score asked about, then the two other scores. The table and e itself give the same tenth for each,
 * and the share of the raw scores is never close enough to be accepted.
 */
const SCORE_CASES = [
  [0, 0, 1], [1, 0, 0], [1, 0, 1], [2, 0, 0], [2, 1, 1], [2, 2, 3],
  [3, 0, 0], [3, 0, 2], [3, 1, 1], [3, 1, 2], [3, 1, 3], [3, 2, 2],
];

/** What each halving of the probability adds to the loss, to 1 decimal: ln(2) is about 0.693. */
const PER_HALVING = 0.7;

export default {
  id: 'scores-to-probabilities',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Three scores, one photo',
      text: r`
        A network is given a photo and has to label it **cat**, **dog** or **fox**. Its last layer has
        one neuron for each answer, and each puts out a score (weights · inputs + bias, with no bend):

        | cat | dog | fox |
        |:-:|:-:|:-:|
        | 2 | 1 | −1 |

        We want a **probability** for each label. A probability of 0.25 means a 25% chance.

        **Which rule gives all three labels a positive chance, keeps their order and gives a total of 1?**
      `,
      columns: 1,
      options: [
        { text: 'Divide each raw score by the sum of all three scores.' },
        { text: 'Give the top label a probability of 1 and each other label 0.' },
        { text: 'Raise 2 to each score and divide each power by their sum.', correct: true },
      ],
      explain: r`
        Dividing by the sum, $2 + 1 - 1 = 2$, would give fox $-0.5$, outside the probability range.
        Giving everything to cat would leave both other labels at zero.

        Powers fix both problems. A power of 2 is always positive, even for a negative score
        ($2^{-1} = 0.5$), and a higher score always gives a larger number. The next screen shows why.
      `,
    },
    {
      id: 'teach-powers',
      type: 'info',
      title: 'Powers, up and down',
      text: r`
        In $2^3$ the small raised number is the **power**. It counts how many 2s are multiplied:
        $2^3 = 2 \times 2 \times 2 = 8$. The number being multiplied, here 2, is the **base**.

        One step up in the power doubles the result. So one step down halves it, and the halving
        carries on past 1:

        | power | 3 | 2 | 1 | 0 | −1 | −2 |
        |---|:-:|:-:|:-:|:-:|:-:|:-:|
        | $2^{\text{power}}$ | 8 | 4 | 2 | 1 | 0.5 | 0.25 |

        :::key
        A power of 2 is never negative and never 0, and a higher power always gives a larger number.
        Whatever the base, the power 0 gives 1.
        :::
      `,
    },
    {
      id: 'teach-recipe',
      type: 'info',
      title: 'From scores to shares',
      text: r`
        Here is the recipe at work. A **probability** is never negative, and the probabilities of
        all the possible answers must add up to 1. From any list of scores, three steps get there.

        :::example Scores: rain 2, sun 2, snow 1
        1. Raise 2 to the power of each score: $\;2^2 = 4$, $\;2^2 = 4$, $\;2^1 = 2$.
        2. Add them up: $\;4 + 4 + 2 = 10$.
        3. Divide each by the total: $\;\frac{4}{10} = 0.4$, $\;\frac{4}{10} = 0.4$, $\;\frac{2}{10} = 0.2$.
        :::

        The three shares are positive and add up to 1. The picture shows the same working, one row for each answer.
        A negative score is no trouble: $2^{-1} = 0.5$, small but still positive.
      `,
      figure: {
        type: 'softmax-bars', classes: ['rain', 'sun', 'snow'], scores: [2, 2, 1], base: 2, static: true,
        alt: 'Three rows, for rain, sun and snow. Rain: score 2, 2 to that power is 4, share 0.4. Sun: score 2, power 4, share 0.4. Snow: score 1, power 2, share 0.2.',
      },
    },
    {
      id: 'by-hand',
      type: 'fill',
      title: 'Do one by hand',
      text: r`
        Your turn, with friendlier scores for the photo: **cat 2, dog 1, fox 1**.

        Step one: raise 2 to the power of each score. Step two: divide each result by the total.
      `,
      template: r`
        | | cat | dog | fox | total |
        |---|:-:|:-:|:-:|:-:|
        | score | 2 | 1 | 1 | |
        | $2^{\text{score}}$ | [[4]] | [[2]] | [[2]] | [[8]] |
        | share of the total | [[0.5]] | [[0.25]] | [[0.25]] | 1 |
      `,
      hints: [r`$2^2 = 4$ and $2^1 = 2$.`, 'A share is that number divided by the total: 4 out of 8, for instance.'],
      explain: r`
        $2^2 = 4$, $2^1 = 2$, $2^1 = 2$: a total of 8. The shares are $\frac{4}{8}$, $\frac{2}{8}$ and $\frac{2}{8}$:
        **0.5, 0.25 and 0.25**. All positive, and they add up to 1.
      `,
    },
    {
      id: 'eighty',
      type: 'interact',
      attempts: 6,
      title: 'Aim for 0.8',
      text: `
        Each bar shows one label’s probability. The numbers below it show the score and 2 raised to that score.

        **Set the three scores so that “cat” gets a probability of exactly 0.8.**
      `,
      widget: {
        type: 'softmax-bars', classes: ['cat', 'dog', 'fox'], scores: [2, 1, 1], base: 2, sliders: [0, 1, 2], range: { min: -3, max: 5, step: 1 },
        alt: 'Three rows, for cat, dog and fox. Each shows its score, 2 to the power of the score, and a bar for its share of the total.',
      },
      check: (s) => {
        const p = s.probs[0];
        if (Math.abs(p - 0.8) < 1e-9) return true;
        if (s.scores[1] !== s.scores[2]) return `Cat has ${show(p, 3)}. With different scores for dog and fox, no whole-number score for cat lands exactly on 0.8. Give dog and fox the same score first.`;
        return p < 0.8
          ? `Cat has ${show(p, 3)}. Raise the cat score or lower both other scores together.`
          : `Cat has ${show(p, 3)}. Lower the cat score or raise both other scores together.`;
      },
      solution: { scores: [3, 0, 0] },
      hints: [
        '0.8 is 8 out of 10. Which powers of 2 could give 8 for cat and 2 for the other two together?',
        'Dog and fox need 1 each: that is a score of 0. Cat needs 8: a score of 3.',
      ],
      explain: r`
        Scores 3, 0, 0 give $8, 1, 1$: cat has $\frac{8}{10}$. But so do 4, 1, 1 (that is $\frac{16}{20}$) and
        2, −1, −1.

        Whichever you found, cat's score is **3 above** the others. Only the gaps between the scores
        matter, not the scores themselves.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Softmax',
      text: r`
        The usual **softmax** rule uses $e \approx 2.718$ as the base. Replacing 2 with $e$ changes the size of the shares. It keeps their order.

        $$ \text{probability} = \frac{e^{\text{score}}}{\text{total}} $$

        where the total adds up $e^{\text{score}}$ over all the possible answers. They are called the **classes**.

        :::example Two classes, with scores 1 and 0
        $e^1 \approx 2.72$ and $e^0 = 1$, so the total is 3.72. The probabilities are
        $2.72 \div 3.72 \approx 0.73$ and $1 \div 3.72 \approx 0.27$.
        :::

        :::key
        Softmax turns any list of scores into probabilities: all positive, adding up to 1, the
        highest score getting the largest share. Only the **gaps** between the scores matter:
        3, 0, 0 and 4, 1, 1 give the same shares.
        :::
      `,
    },
    {
      id: 'with-e',
      type: 'fill',
      title: 'The same with e',
      text: r`
        Use **cat 2, dog 1, fox 0** and the table of powers of $e$ rounded to one decimal place.

        ${table(8)}

        **Fill in the total and the three probabilities, to 1 decimal place.**
      `,
      template: r`
        Total: $7.4 + 2.7 + 1 =$ [[11.1]]

        cat: [[0.7]] $\quad$ dog: [[0.2]] $\quad$ fox: [[0.1]]
      `,
      tolerance: 0.05,
      hints: [
        'Each probability is that class’s power of e divided by the total: for cat, 7.4 ÷ 11.1.',
        'One tenth of the total is 1.11. About how many of those fit into 7.4? Into 2.7?',
      ],
      explain: r`
        The total is $11.1$, and one tenth of it is $1.11$. About 7 of those fit into 7.4, about 2 into
        2.7 and about 1 into 1: **0.7, 0.2 and 0.1**. To two decimals they are 0.67, 0.24 and 0.09.

        With base 2 these scores would have given 0.57, 0.29 and 0.14. The larger base spreads the
        same scores further apart.
      `,
    },
    {
      id: 'softmax-gen',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const set = rng.pick(CLASS_SETS);
        const cards = rng.pick(SCORE_CASES);
        const order = rng.shuffle([0, 1, 2]);
        const scores = order.map((i) => cards[i]);
        const which = order.indexOf(0);
        const powers = scores.map((v) => E_TABLE[v]);
        const total = roundTo(powers.reduce((t, v) => t + v, 0), 1);
        const tenth = roundTo(total / 10, 2);
        const answer = roundTo(softmax(scores)[which], 1);
        const sumScores = scores[0] + scores[1] + scores[2];
        const slips = [
          [roundTo(scores[which] / sumScores, 2), 'That divides the raw scores. Raise $e$ to each score first (the table does it for you), then take the share of the total.'],
          [0.33, 'The three classes are not equally likely: their scores differ.'],
        ].filter(([v]) => Math.abs(v - answer) > 0.081);
        return {
          text: r`
            ${set.what} gives these scores:

            | ${set.names.join(' | ')} |
            |:-:|:-:|:-:|
            | ${scores.join(' | ')} |

            Softmax turns them into probabilities. Powers of $e$, to 1 decimal place:

            ${table(12)}

            **What is the probability of “${set.names[which]}”?** Round to 1 decimal place.
          `,
          answer,
          tolerance: 0.04,
          wrong: slips,
          hints: [
            `Look up $e^{\\text{score}}$ for all three scores and add them: that is the total.`,
            r`The total is $${powers.map((v) => num(v)).join(' + ')} = ${num(total)}$. One tenth of that is ${num(tenth)}. About how many of those fit into ${num(powers[which])}, the number for “${set.names[which]}”?`,
          ],
          explain: r`The powers are $${powers.map((v) => num(v)).join(',\ ')}$, with a total of $${num(total)}$. One tenth of the total is ${num(tenth)}, and about ${Math.round(answer * 10)} of those fit into ${num(powers[which])}. So the probability of “${set.names[which]}” is $${num(powers[which])} \div ${num(total)} \approx ${num(answer)}$.`,
        };
      },
    },
    {
      id: 'shift',
      type: 'choice',
      gen: (rng) => {
        const scores = rng.shuffle(rng.pick([[3, 1, 0], [4, 2, 1], [2, 0, -1], [5, 2, 2], [1, 0, -2]]));
        const up = rng.bool();
        const k = rng.pick([2, 3, 5, 10]);
        const after = scores.map((v) => (up ? v + k : v - k));
        return {
          title: 'Shift all the scores',
          text: `
            A classifier (a network that sorts things into classes) gives three classes the scores **${scores.map((v) => show(v)).join(', ')}**.

            Then a change inside the network ${up ? 'adds' : 'takes'} ${k} ${up ? 'to' : 'from'} **every** score: they become ${after.map((v) => show(v)).join(', ')}.

            **What happens to the three probabilities?**
          `,
          options: [
            { text: 'Nothing: they stay exactly as they were', correct: true },
            { text: up ? 'All three go up' : 'All three go down', why: 'They cannot all move the same way: the three probabilities always add up to 1.' },
            { text: 'The largest one grows and the others shrink', why: 'That is what happens when the gaps between the scores widen. Here every gap is the same as before.' },
            { text: 'They move closer to one third each', why: 'That is what happens when the gaps between the scores shrink. Here every gap is the same as before.' },
          ],
          hints: ['Softmax only cares about the gaps between the scores. Have any gaps changed?'],
          explain: r`
            ${up ? 'Adding' : 'Taking away'} ${k} ${up ? 'multiplies' : 'divides'} every power by the same number, $e^{${k}}$. Each power and the total
            change by the same factor, so every share stays as it was.

            A single score of ${show(after[0])} is insufficient to work out its probability. We need the **differences** between scores.
          `,
        };
      },
    },
    {
      id: 'temperature',
      type: 'interact',
      attempts: 6,
      title: 'How hot is enough?',
      text: `
        After “the” in the five-sentence model, the counts for cat, dog, mat and rug were 4, 3, 2 and 1. We chose scores that produce those same shares at temperature 1.

        Before taking powers, divide each score by a positive **temperature** T. Lower T to see how much of the bar “cat” takes.

        **Find the smallest setting that gives “rug” a probability of at least 0.2.** The labels show rounded values.
      `,
      widget: {
        type: 'softmax-bars', classes: AFTER_THE.map(([word]) => word), scores: AFTER_THE_SCORES, base: 'e',
        temperature: { min: 0.2, max: 5, step: 0.2, value: 1 },
        alt: 'Four rows, for the words cat, dog, mat and rug. Each shows its score divided by the temperature, e to that power, and a bar for its share. A slider sets the temperature.',
      },
      check: (s) => {
        const rug = s.probs[3];
        if (rug >= 0.2) return s.temperature === 3.8 || 'The chance is high enough. Test a lower setting to find the first one that works.';
        return `At ${show(s.temperature)} the probability of “rug” is about ${show(rug, 3)}. Try a higher temperature.`;
      },
      solution: { temperature: 3.8 },
      hints: ['A larger temperature shrinks the gaps between scores, so the rarest word gets a larger share.'],
      explain: `
        At 3.6 the chance of “rug” is about 0.198. At 3.8 it reaches about 0.201. More heat makes these shares approach 0.25 each. Their order stays the same.

        At a temperature of 0.2, “cat” takes about 0.788. In the first course our app used “0” as a shortcut for choosing the highest score. Dividing by zero would have no meaning.
      `,
    },
    {
      id: 'teach-temperature',
      type: 'info',
      title: 'What the temperature does',
      text: r`
        Dividing every score by a positive temperature $T$ divides each gap by $T$ as well.

        :::example Two scores, 4 and 2, worked with powers of 2
        | $T$ | scores ÷ $T$ | powers | shares |
        |:-:|:-:|:-:|:-:|
        | 1 | 4, 2 | 16, 4 | 0.8, 0.2 |
        | 2 | 2, 1 | 4, 2 | 0.67, 0.33 |
        | 0.5 | 8, 4 | 256, 16 | 0.94, 0.06 |
        :::

        - **Above 1**, unequal scores get closer, so their shares even out.
        - **Below 1**, nonzero gaps grow, so the leader pulls further ahead.
        - Dividing by a positive number never changes which score is highest.

        Equal scores stay equal. If every score starts the same, changing temperature leaves all the probabilities unchanged.
      `,
    },
    {
      id: 'temperature-effects',
      type: 'fill',
      review: true,
      keyboard: 'full',
      gen: (rng) => {
        const low = rng.int(-3, 3);
        const high = low + rng.pick([0, 2, 4, 6]);
        const [a, b] = rng.shuffle([low, high]);
        const shift = rng.int(1, 6);
        const t = rng.pick([0.5, 2]);
        const gap = (high - low) / t;
        const change = low === high ? 'unchanged' : t > 1 ? 'closer together' : 'further apart';
        const option = (word, yes) => yes ? `*${word}` : word;
        return {
          text: `
            There are two possible tokens. A has score **${show(a)}**, B has score **${show(b)}**. Start at temperature 1.

            Add **${shift}** to both scores, then divide each new score by temperature **${t}** before applying softmax.

            Find the size of the final score gap. Compare the probabilities with the original ones.
          `,
          template: `Final gap [[${gap}]]

            Probabilities [[${['closer together', 'further apart', 'unchanged'].map((name) => option(name, name === change)).join('|')}]]

            More likely now [[${option('A', a > b)}|${option('B', b > a)}|${option('tie', a === b)}]]`,
          hints: ['The gap is the larger score minus the smaller. Adding the same number to both cannot change it.', 'A smaller gap makes the two probabilities more equal. Check for a tie.'],
          explain: `After both changes A scores ${show((a + shift) / t)} and B scores ${show((b + shift) / t)}. The gap goes from ${high - low} to ${gap}. ${low === high ? 'The scores are still tied, so both probabilities stay at 0.5.' : `The probabilities move ${change}. ${a > b ? 'A' : 'B'} still has the larger score.`}`,
        };
      },
    },
    {
      id: 'loss-explore',
      type: 'interact',
      attempts: 6,
      title: 'Compare a good prediction with a bad one',
      text: `
        The photo shows a **cat**. The loss measures how much probability the model gives that answer. A smaller loss means the model assigned more probability to “cat”.

        1. **Get the loss below 0.1.** The lab keeps your lowest result.
        2. Then make the model confidently wrong. **Finish with the loss above 5.**

        The fox score stays at zero. Adjust cat and dog.
      `,
      widget: {
        type: 'softmax-bars', classes: ['cat', 'dog', 'fox'], scores: [0, 0, 0], base: 'e', sliders: [0, 1], range: { min: -4, max: 6, step: 0.5 }, target: 0, compareLoss: true,
        alt: 'Three rows for cat, dog and fox, with cat marked as the right answer. Sliders set the scores for cat and dog, and the loss is shown under the bars.',
      },
      check: (s) => {
        if (!(s.lowestLoss < 0.1)) return 'Start with the correct answer. Raise the cat score above the other two until the loss is below 0.1.';
        if (s.loss > 5) return true;
        return `Your lowest loss is ${show(s.lowestLoss, 3)}. Now lower the cat score and raise the dog score until the current loss exceeds 5.`;
      },
      solution: { bestScores: [6, -4, 0], scores: [-4, 6, 0] },
      hints: ['First try making cat much more likely than dog. Then give dog the advantage by swapping their scores.'],
      explain: `
        Three equal scores give cat a probability of one third and a loss of about 1.1.

        With scores 6 for cat and −4 for dog, the model gives cat more than 99% and the loss falls below 0.01. Swap those scores and the loss exceeds 10. The label of the photo never changed.
      `,
    },
    {
      id: 'loss-name',
      type: 'info',
      title: 'Cross-entropy',
      text: r`
        The measure is called **cross-entropy loss**:

        $$ \text{loss} = -\ln(p) $$

        Here $p$ is the probability given to the right answer, and $\ln$ is the **natural
        logarithm**: $\ln(p)$ answers "to what power must $e$ be raised to give $p$?" For a
        probability below 1 that power is negative, and the minus sign makes the loss positive.

        Drag the point. A probability of 1 costs **0**, a probability of 0.5 costs **0.69**, and
        every further halving costs another 0.69.

        :::example A probability of 1/64, about 0.016
        $1 \to \frac{1}{2} \to \frac{1}{4} \to \frac{1}{8} \to \frac{1}{16} \to \frac{1}{32} \to \frac{1}{64}$
        is six halvings, so the loss is $6 \times 0.693 \approx 4.16$.
        :::

        The graph’s point stops at 0.01. As the probability approaches zero the loss keeps increasing. There’s no finite value of $-\ln(0)$.
      `,
      figure: {
        type: 'plot', x: [0, 1], y: [0, 5], xStep: 0.25, yStep: 1, xLabel: 'probability of the right answer', yLabel: 'loss',
        fns: [{ expr: '-ln(x)', color: 'green', from: 0.004, to: 1 }],
        points: [{ id: 'P', x: 0.5, xMin: 0.01, on: 0, drag: 'x', snap: 0.01, color: 'orange' }],
        readouts: [{ label: 'probability', expr: 'Px', digits: 2 }, { label: 'loss', expr: 'f0(Px)', digits: 2, color: 'green' }],
        alt: 'The loss plotted against the probability given to the right answer. It is zero at a probability of 1 and climbs ever more steeply as the probability approaches zero. A point can be dragged along the curve.',
      },
    },
    {
      id: 'loss-halving',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const k = rng.int(2, 5);
        const p = 1 / 2 ** k;
        const answer = roundTo(crossEntropy(p), 1);
        const scene = rng.pick([
          'A network that reads handwritten digits is shown a 7.',
          'A language model predicts a hidden final token.',
          'A network that sorts photos is shown a picture of a fox.',
        ]);
        return {
          text: r`
            ${scene} It gives the right answer a probability of **${num(p, 5)}**.

            Each halving of the probability adds about ${PER_HALVING} to the loss.

            **What is the cross-entropy loss for this prediction?** Round to 1 decimal place.
          `,
          answer,
          tolerance: 0.05,
          wrong: [
            [roundTo(1 - p, 2), 'That is the probability it gave to all the wrong answers together. The loss is minus the natural logarithm of the probability of the right one.'],
            [roundTo((k - 1) * PER_HALVING, 1), `Count the halvings from 1, not from 0.5: 1 → 0.5 is the first of ${k}.`],
          ],
          hints: [
            'The loss is minus the natural logarithm of the probability assigned to the correct answer. A probability of 1 costs 0, and each halving adds the same amount.',
            `How many times must 1 be halved to reach ${num(p, 5)}?`,
            r`$${num(p, 5)} = 1 \div 2^{${k}}$: that is ${k} halvings, so the loss is about $${k} \times ${PER_HALVING}$.`,
          ],
          explain: r`$${num(p, 5)}$ is 1 halved ${k} times. Each halving adds about ${PER_HALVING}, so the loss is about $${k} \times ${PER_HALVING} = ${num(answer)}$. (More exactly, each halving adds $\ln(2) \approx 0.693$, which gives $${num(crossEntropy(p), 2)}$.)`,
        };
      },
    },
    {
      id: 'why-not-squared',
      stretch: true,
      type: 'choice',
      title: 'Why not squared error?',
      text: r`
        The delivery-time model was trained on **squared error**: the miss, squared. For this comparison use only the right class, with a miss of $1 - p$ where $p$ is its predicted probability.

        | $p$ | squared error $(1 - p)^2$ | cross-entropy $-\ln p$ |
        |:-:|:-:|:-:|
        | 0.5 | 0.25 | 0.69 |
        | 0.1 | 0.81 | 2.30 |
        | 0.001 | 0.998 | 6.91 |

        **From 0.1 to 0.001, how do these two losses change?**
      `,
      columns: 1,
      options: [
        { text: 'Squared error roughly triples. Cross-entropy increases by less than 0.2.', why: 'Compare 0.81 with 0.998 in the squared-error column.' },
        { text: 'Both losses grow by a factor of 100 as the probability drops by a factor of 100.', why: 'Divide each final loss by its previous value. Neither ratio is 100.' },
        { text: 'Squared error rises by 0.188. Cross-entropy roughly triples.', correct: true },
      ],
      explain: `
        The squared error increases by 0.998 − 0.81 = 0.188. The cross-entropy ratio is 6.91 ÷ 2.30, about 3.

        For training, the slope with respect to the **score** matters. Hold the other scores fixed and push the correct score far below them. This squared loss flattens near 1. The cross-entropy loss keeps rising with a slope close to −1 with respect to that score. That gives gradient descent a useful direction even on a very wrong prediction.
      `,
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A classifier uses softmax on three finite scores and a single correct label. Which statements describe its predictions and cross-entropy loss?',
      options: [
        { text: 'The three probabilities add up to 1 before rounding.', correct: true },
        { text: 'A negative score gives a negative probability.', why: 'Raising e to a negative power gives a positive number less than 1.' },
        { text: 'Shifting all scores equally preserves the loss.', correct: true },
        { text: 'Halving the correct probability doubles the loss.', why: 'The loss increases by about 0.693. The increase is additive.' },
        { text: 'With all three scores equal, the loss is larger than it would be at a correct probability of 0.5.', correct: true },
      ],
      explain: 'With equal scores the correct label gets one third. That is less than a half, so the loss is larger: about 1.10 against 0.69. Shifting all the scores keeps each probability, hence the loss, unchanged.',
    },
  ],
  recap: [
    '**Softmax** turns scores into probabilities: raise e to each score, then divide by the total. The results are positive and add up to 1.',
    'Only the gaps between scores matter. Adding the same amount to every score changes nothing.',
    'A positive **temperature** above 1 makes unequal probabilities more even. Below 1 it sharpens the distribution. Ties stay tied.',
    '**Cross-entropy loss** is −ln(probability of the right answer): near 0 when confident and right, large without limit when confident and wrong.',
  ],
  next: 'Next: the loss is one number at the far end of the network. How does every weight find out which way to move?',
};
