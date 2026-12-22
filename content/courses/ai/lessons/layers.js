// How AI Learns · Lesson 4 · Why Layers Matter
import { r } from '../../../kit.js';
import { PLANTS, PLANT_CROSSES, plantNeuron, plantNet, netCorrect } from '../helpers.js';

/** Where the two hidden neurons sit once the band is fenced in. */
const A_LOW = { w1: -1, w2: 1, b: 2 };    // fires above the lower line: water > sunlight − 2
const B_HIGH = { w1: 1, w2: -1, b: 2 };   // fires below the upper line: water < sunlight + 2

// Keep every point at the same sunlight/water coordinates in its panel.
const CROSSINGS = {
  type: 'svg', viewBox: '0 0 328 328', maxWidth: 410,
  alt: 'The same sixteen plants, split into four groups. In each group the segment between two thriving circles crosses the segment between two struggling squares. No plant occurs twice.',
  content: PLANT_CROSSES.map((group, i) => {
    const [[a, b], [c, d], [e, f], [g, h]] = group.map((j) => {
      const [light, water] = PLANTS[j];
      return [Math.round(15 + 13 * light), Math.round(145 - 13 * water)];
    });
    return `
      <g transform="translate(${(i % 2) * 166} ${Math.floor(i / 2) * 166})">
        <rect class="stroke-ink-3 fill-none" x="2" y="2" width="156" height="156" rx="10" stroke-width="2"/>
        <g class="stroke-ink" stroke-width="2.8">
          <line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>
          <line x1="${e}" y1="${f}" x2="${g}" y2="${h}" stroke-dasharray="6 3"/>
          <circle class="fill-orange" cx="${a}" cy="${b}" r="7.5"/>
          <circle class="fill-orange" cx="${c}" cy="${d}" r="7.5"/>
          <rect class="fill-blue" x="${e - 7}" y="${f - 7}" width="14" height="14" rx="2"/>
          <rect class="fill-blue" x="${g - 7}" y="${h - 7}" width="14" height="14" rx="2"/>
        </g>
      </g>`;
  }).join(''),
};

const NETWORK_DIAGRAM = {
  type: 'svg',
  viewBox: '0 0 360 192',
  maxWidth: 440,
  alt: 'A small network. Two inputs, sunlight and water, each feed two hidden neurons, A and B. Both hidden neurons feed one output neuron.',
  content: `
    <g class="stroke-ink-3 fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M106 76 H160 M154 71 L160 76 L154 81"/>
      <path d="M106 146 H160 M154 141 L160 146 L154 151"/>
      <path d="M106 82 L162 136 M154 135 L162 136 L161 128"/>
      <path d="M106 140 L162 86 M161 94 L162 86 L154 87"/>
      <path d="M214 84 L278 104 M271 97 L278 104 L269 107"/>
      <path d="M214 138 L278 118 M269 115 L278 118 L271 125"/>
    </g>
    <g class="stroke-ink" stroke-width="2.5">
      <rect class="fill-blue-soft" x="10" y="58" width="96" height="36" rx="10"/>
      <rect class="fill-blue-soft" x="10" y="128" width="96" height="36" rx="10"/>
      <circle class="fill-violet-soft" cx="188" cy="76" r="25"/>
      <circle class="fill-teal-soft" cx="188" cy="146" r="25"/>
      <circle class="fill-pink-soft" cx="304" cy="111" r="25"/>
    </g>
    <text class="fig-label" x="58" y="81" text-anchor="middle">sunlight</text>
    <text class="fig-label" x="58" y="151" text-anchor="middle">water</text>
    <text class="fig-label-lg text-violet" x="188" y="83" text-anchor="middle">A</text>
    <text class="fig-label-lg text-teal" x="188" y="153" text-anchor="middle">B</text>
    <text class="fig-label text-pink" x="304" y="116" text-anchor="middle">out</text>
    <text class="fig-label-sm text-muted" x="58" y="26" text-anchor="middle">INPUTS</text>
    <text class="fig-label-sm text-muted" x="188" y="26" text-anchor="middle">HIDDEN LAYER</text>
    <text class="fig-label-sm text-muted" x="304" y="26" text-anchor="middle">OUTPUT</text>
    <text class="fig-label-sm text-muted" x="304" y="158" text-anchor="middle">thrives?</text>
  `,
};

const LAYERS_DIAGRAM = {
  type: 'svg',
  viewBox: '0 0 372 164',
  maxWidth: 460,
  alt: 'Three pictures in a row. First layer: one straight border with one side shaded. Next layer: the band between two borders shaded. Deeper layers: an irregular closed shape shaded.',
  content: `
    <g class="stroke-none fill-orange-soft">
      <path d="M12 104 L108 56 V130 H12 Z"/>
      <path d="M138 92 L234 44 V72 L138 120 Z"/>
      <path d="M286 52 L318 44 L346 62 L332 84 L350 108 L310 120 L280 96 Z"/>
    </g>
    <g class="stroke-ink fill-none" stroke-width="2.5" stroke-linejoin="round">
      <rect x="12" y="34" width="96" height="96" rx="8"/>
      <rect x="138" y="34" width="96" height="96" rx="8"/>
      <rect x="264" y="34" width="96" height="96" rx="8"/>
    </g>
    <g class="stroke-ink fill-none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 104 L108 56"/>
      <path d="M138 92 L234 44 M138 120 L234 72"/>
      <path d="M286 52 L318 44 L346 62 L332 84 L350 108 L310 120 L280 96 Z"/>
    </g>
    <g class="stroke-ink-3 fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M113 82 H133 M127 77 L133 82 L127 87"/>
      <path d="M239 82 H259 M253 77 L259 82 L253 87"/>
    </g>
    <text class="fig-label" x="60" y="22" text-anchor="middle">borders</text>
    <text class="fig-label" x="186" y="22" text-anchor="middle">regions</text>
    <text class="fig-label" x="312" y="22" text-anchor="middle">shapes</text>
    <text class="fig-label text-muted" x="60" y="152" text-anchor="middle">first layer</text>
    <text class="fig-label text-muted" x="186" y="152" text-anchor="middle">next layer</text>
    <text class="fig-label text-muted" x="312" y="152" text-anchor="middle">deeper layers</text>
  `,
};

export default {
  id: 'layers',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'How much can a straight line separate?',
      text: `
        Here are 16 imaginary plants. Each has a sunlight rating and a water rating. Circles thrive and squares struggle.

        **Can a neuron with one straight border classify all 16?**
      `,
      figure: plantNeuron({
        line: false,
        alt: 'Sixteen plants plotted by sunlight and water. Thriving plants lie in a diagonal band from bottom left to top right. Struggling plants are in the top left corner and in the bottom right corner.',
      }),
      shuffle: false,
      options: [
        { text: 'Yes, with a positive weight on water' },
        { text: 'Yes, with a negative weight on water' },
        { text: 'No, neither direction works', correct: true },
      ],
      explain: 'Notice the squares on either side of the diagonal strip of circles. Try to keep all the circles on one side of your line and all the squares on the other.',
    },
    {
      id: 'try-one',
      type: 'interact',
      graded: false,
      attempts: 5,
      title: 'Find a line that gets 12 right',
      text: `
        A plant on the striped side gets the prediction “thrives”. A red ring marks a mistake.

        **Leave the line in a position that sorts 12 of the 16 correctly.** You can start by trying to keep the bottom-right squares out of the striped area.
      `,
      widget: plantNeuron({
        w1: { value: 1 }, w2: { value: 0 }, b: { value: -5 },
        alt: 'The sixteen plants with the border of a single neuron.',
      }),
      check: (s) => s.correct >= 12 || `Your line gets ${s.correct} of 16 right. Try giving sunlight and water weights of opposite signs, then shift the line with the bias.`,
      solution: { w1: -2, w2: 2, b: 4 },
      explain: 'This line gets three quarters right. Could a different angle improve the result?',
    },
    {
      id: 'teach-band',
      type: 'info',
      title: 'Which plants does the line miss?',
      text: `
        Thriving plants form a **band** with struggling plants on **both** sides. Here is one straight border that gets 12 right.

        Look at the four squares at the top left. The neuron predicts they will thrive. We could reverse the direction of the test and move the border above the band. Then it would miss the four at the bottom right.
      `,
      figure: plantNeuron({
        w1: { value: -2 }, w2: { value: 2 }, b: { value: 4 }, lock: ['w1', 'w2', 'b'],
        alt: 'The sixteen plants with one border running below the band of thriving plants. The four struggling plants at the bottom right are fenced off. The four at the top left are on the “thrives” side: 12 of 16 are sorted correctly.',
      }),
    },
    {
      id: 'crossings',
      type: 'numeric',
      title: 'Can a new angle help?',
      text: `
        Here are the 16 plants in four groups. Each plant appears once.

        In each group, trace the solid line between the circles. If a straight border puts both circles on the “thrives” side, their whole line segment has to be there too.

        The same goes for the squares on the other side. But the **crossing** can’t belong to both sides, so at least one plant in that group must be wrong.

        **What’s the fewest mistakes one neuron can make across all 16 plants?**
      `,
      answer: 4,
      wrong: [
        [1, 'That accounts for one group. Look at how many separate groups have a crossing.'],
        [12, 'The question asks how many are wrong. There are 16 plants altogether.'],
      ],
      hints: ['Count the crossings. None of these groups shares a plant with any other.'],
      explain: 'Four separate groups force at least four errors. We already have a line that makes exactly four, so 12 correct is the best possible score.',
      figure: CROSSINGS,
    },
    {
      id: 'what-is-missing',
      type: 'choice',
      text: 'Draw two parallel lines, one along each edge of the band. A plant thrives when it lies strictly inside the band. Which pair of tests should both have to pass?',
      options: [
        { text: 'Above the lower line and above the upper line', why: 'A plant in the band lies below the upper line.' },
        { text: 'Below the lower line and above the upper line', why: 'No point can pass both tests. The two lines are parallel.' },
        { text: 'Above the lower line and below the upper line', correct: true },
        { text: 'Below the lower line and below the upper line', why: 'That keeps only the plants with the least water for their sunlight.' },
      ],
      explain: 'One neuron can check the lower bound. A second can check the upper bound. A third neuron can require a “yes” from both.',
    },
    {
      id: 'second-border',
      type: 'interact',
      review: true,
      attempts: 6,
      title: 'Two neurons, two borders',
      text: `
        Here is a tiny **network**. Neuron [A]{.violet} is already in place: it **fires**, which means it says “yes”, for every plant above its line.
        (Each arrow points to the side where that neuron fires.)

        A third neuron gives the final answer. It says “thrives” only where **both A and B fire**.

        **Tune neuron [B]{.teal} until all 16 plants are sorted correctly.**
      `,
      widget: plantNet({
        A: A_LOW, B: { w1: 1, w2: 0, b: -5 }, out: { a: 1, b: 1, c: -1.5 }, edit: ['B'],
        alt: 'The plants with two lines: neuron A below the band of thriving plants, and neuron B, which can be adjusted.',
      }),
      check: (s) => {
        if (s.solved) return true;
        const flipped = { w1: -s.B.w1, w2: -s.B.w2, b: -s.B.b };
        if (netCorrect(s.A, flipped, s.out) === 16) return 'B’s line is in a good place, but B fires on the wrong side of it: its arrow should point *into* the band. Flip the signs of all three of its numbers.';
        if (s.B.w2 >= 0) return 'B has to rule out plants with too much water for their light: the squares at the top left. So more water must push B’s score *down*. Give water a negative weight.';
        if (s.B.w1 <= 0) return 'In this example the upper edge rises with sunlight, so more sunlight should push B’s score *up*. Give sunlight a positive weight.';
        return 'Both weights push the right way. Now adjust the bias (and the balance of the two weights) until B’s line runs between the circles and the squares at the top left.';
      },
      solution: { B: B_HIGH },
      hints: [
        'A already deals with the squares at the bottom right. B has to rule out the squares at the top left.',
        'B should fire *below* a line that runs between the band and the top-left squares. That takes weights of opposite sign: sunlight positive, water negative.',
        'Try weights 1 and −1 with a bias of 2.',
      ],
      explain: `
        A fires above the lower line. B fires below the upper line. Only the plants in between make **both** fire, and those are exactly the thriving ones.

        Two straight borders have fenced in a region that no single neuron could.
      `,
    },
    {
      id: 'output-neuron',
      type: 'interact',
      attempts: 6,
      title: 'The neuron that combines',
      text: r`
        The third neuron takes the **outputs of A and B** as inputs. Each is 1 if that neuron fired and 0 otherwise.

        We have reset it to weights 1 and 1 and a bias of −0.5. When only A fires, its score is
        $1 \times 1 + 1 \times 0 - 0.5 = 0.5$. That is above 0, so it says “thrives” if *either* A or B fires, which is everywhere.

        **Adjust its numbers so that it fires only when both do.**
      `,
      widget: plantNet({
        A: A_LOW, B: B_HIGH, out: { a: 1, b: 1, c: -0.5 }, edit: ['out'],
        alt: 'The plants with both lines in place. The output neuron can be adjusted.',
      }),
      check: (s) => {
        if (s.solved) return true;
        if (s.fires.neither) return 'It fires even when neither A nor B does: the bias alone is above 0. Lower the bias.';
        if (!s.fires.both) return 'Now it stays off even when both fire. With A = 1 and B = 1 the score is the two weights plus the bias. That must come out above 0.';
        return 'It still fires when only one of them does. With A = 1 and B = 0 the score is the weight on A plus the bias. That must not be above 0 (and the same goes for B alone).';
      },
      solution: { out: { a: 1, b: 1, c: -1.5 } },
      hints: [
        'A and B are each 0 or 1. With both on, the score is 1 + 1 + bias. With only one on, it is 1 + bias.',
        'You need 2 + bias to be above 0, but 1 + bias not to be.',
        'A bias of −1.5 does it. So does −1.',
      ],
      explain: r`
        With weights 1 and 1 and a bias of −1.5: one firing neuron gives $1 - 1.5 = -0.5$ (no), two give $2 - 1.5 = 0.5$ (yes).

        The arithmetic is the same as ever. The only new thing is **where the inputs come from**.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Layers',
      text: `
        Neurons that feed other neurons are arranged in **layers**. A and B form a **hidden layer**:
        hidden, because their outputs are neither the inputs nor the final answer.
        Stack layers like this and you have a **neural network**.

        Every neuron has **one weight for each of its inputs, plus one bias**. In the picture, each arrow carries one weight.

        :::example Counting the plant network
        - A has 2 inputs: 2 weights + 1 bias = 3 numbers. B likewise: 3.
        - The output neuron takes A and B: 2 weights + 1 bias = 3.
        - Altogether: 3 + 3 + 3 = **9** adjustable numbers.
        :::
      `,
      figure: NETWORK_DIAGRAM,
    },
    {
      id: 'count-weights',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const n = rng.int(2, 5);
        // never 2 inputs with 2 hidden neurons: that is the plant network, counted as the worked example just before
        const hidden = rng.int(n === 2 ? 3 : 2, 6);
        const answer = hidden * (n + 1) + hidden + 1;
        return {
          text: `
            A network has **${n} inputs**, one hidden layer of **${hidden} neurons**, and **1 output neuron** that takes the outputs of all the hidden neurons. Each hidden neuron receives every input.

            **How many weights and biases are there altogether?**
          `,
          answer,
          wrong: [
            [hidden * (n + 1), `That covers the hidden layer: ${hidden} neurons with ${n} weights and a bias each. The output neuron has ${hidden} weights and a bias of its own.`],
            [hidden * (n + 1) + hidden, 'Nearly. The output neuron has a bias too.'],
            // with 2 inputs and 3 hidden neurons (or 3 and 2) these two slips give the same number, so one message has to fit both
            ...(n + hidden + 1 === hidden * n
              ? [[hidden * n, `Not all of them yet. Each of the ${hidden} hidden neurons has ${n} weights **and** a bias, and the output neuron has ${hidden} weights and a bias of its own.`]]
              : [
                [n + hidden + 1, 'That counts the inputs and the neurons. Count the numbers *inside* the neurons: a weight per input, plus a bias.'],
                [hidden * n, `Those are the weights of the hidden layer. Add its ${hidden} biases, then the output neuron’s ${hidden} weights and its bias.`],
              ]),
          ],
          hints: [
            `Start with one hidden neuron: ${n} weights and 1 bias, so ${n + 1} numbers.`,
            `Hidden layer: ${hidden} × ${n + 1} = ${hidden * (n + 1)}. Output neuron: ${hidden} weights + 1 bias.`,
          ],
          explain: r`Hidden layer: $${hidden} \times (${n} + 1) = ${hidden * (n + 1)}$. Output neuron: $${hidden} + 1 = ${hidden + 1}$. Altogether **${answer}**. The plant network had $2 \times 3 + 3 = 9$.`,
        };
      },
    },
    {
      id: 'two-checks',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const low = rng.int(2, 7);
        const high = low + rng.int(3, 7);
        const x = rng.pick([low - 1, low, low + 1, high - 1, high, high + 1]);
        const bias = rng.pick([0.5, 1, 1.5]);
        const a = +(x > low);
        const b = +(x < high);
        const score = a + b - bias;
        return {
          text: `
            Three neurons check a sensor reading of **${x}**. Each emits 1 if its score is positive, 0 otherwise.

            - A scores the reading minus ${low}.
            - B scores ${high} minus the reading.
            - The last neuron adds the **outputs** of A and B, then subtracts ${bias}.

            Find all three outputs.
          `,
          template: `A [[${a}]] and B [[${b}]]

            Final output [[${+(score > 0)}]]`,
          hints: ['Convert the two scores into zeros or ones before combining them. A score of zero gives an output of zero.'],
          explain: `A scores ${x} − ${low} = ${x - low} and emits ${a}. B scores ${high} − ${x} = ${high - x} and emits ${b}. The final score is ${a} + ${b} − ${bias} = ${score}, giving ${+(score > 0)}. ${bias < 1 ? 'Either check alone is enough here.' : 'Both checks have to pass here.'}`,
        };
      },
    },
    {
      id: 'watch-it-learn',
      type: 'interact',
      graded: false,
      title: 'Train the plant network',
      text: `
        A switch that jumps from 0 to 1 poses a problem for gradient descent. Small changes to the score usually leave the output unchanged. That gives a slope of zero. Right at the jump there’s no defined slope.

        For training, replace each switch with a smooth curve. Its output rises gradually from near 0 to near 1. The prediction is “thrives” when the final output exceeds 0.5.

        **Note how many plants are correct at the start. Press “Train” and compare the result.**
      `,
      widget: plantNet({
        train: true,
        alt: 'The plant network before training: neuron A is a vertical line and neuron B a horizontal line through the middle.',
      }),
      check: (s) => (s.trained && s.solved) || (s.steps === 0 ? 'Press “Train”.' : 'Let the training run to the end.'),
      solution: { trained: true },
      explain: `
        This run goes from 8 to 16 correct. The training code compares each smooth output with the true label, 0 or 1. It uses the mean squared error to adjust all nine numbers.

        Several settings sort these plants correctly. Whether they work equally well for new plants is a different question.
      `,
    },
    {
      id: 'teach-deeper-layers',
      type: 'info',
      title: 'What does the next layer get?',
      text: `
        Each layer works with what the layer before it produced. In the plant network, the output neuron combines two straight borders into regions because the hidden neurons convert their scores to 0 or 1.

        Suppose A and B passed on their raw scores instead. A scores water − sunlight + 2. B scores sunlight − water + 2.

        - A struggling plant, sunlight 3 and water 6: A gives 6 − 3 + 2 = 5 and B gives 3 − 6 + 2 = −1. The sum is **4**.
        - A thriving plant, sunlight 6 and water 5: A gives 5 − 6 + 2 = 1 and B gives 6 − 5 + 2 = 3. The sum is **4**.

        For every plant the sunlight and water terms still cancel, leaving 4. The output can’t tell plants apart.

        A larger network can combine many such tests. The shape it learns depends on the data, the design and the training.
      `,
      figure: LAYERS_DIAGRAM,
    },
    {
      id: 'edges-to-objects',
      type: 'order',
      title: 'Recognising a car',
      text: `
        Imagine an image classifier whose layers use the previous layer’s detections as building blocks. Start with local changes in colour. Finish with a prediction about the whole picture.

        **In what order could it build these features?**
      `,
      items: [
        'Short edges where colours change',
        'Corners and curves made from nearby edges',
        'Wheels formed from several curves',
        'A car with wheels and windows',
      ],
      labels: ['First layer', 'Last layer'],
      explain: 'Two edges meet at a corner. Curves can form a wheel, and wheels help identify a car. This is one possible sequence. Many real units respond to mixtures of features and have no simple label.',
    },
    {
      id: 'why-layers',
      type: 'choice',
      review: true,
      text: `
        A sensor should turn a light on only for readings strictly between 3 and 7. The first two neurons score the reading minus 3 and 7 minus the reading.

        **What should they send to the next neuron, and what should it check?**
      `,
      options: [
        { text: 'Raw scores. Check that their sum exceeds 0.', why: 'The raw scores always add to 4. A reading of 10 passes too.' },
        { text: 'Raw scores. Check that their sum is between 3 and 7.', why: 'That sum is 4 for every reading, even a reading of 0.' },
        { text: 'On/off outputs. Require both to be on.', correct: true },
        { text: 'On/off outputs. Require at least one to be on.', why: 'At 8 the first test passes. The light would still be on.' },
      ],
      explain: 'At 5 both scores are 2, so both neurons switch on. At 8 the scores are 5 and −1. Only the first switches on. Adding the raw scores would give 4 in both cases.',
    },
    {
      id: 'one-or-many',
      type: 'bucket',
      review: true,
      text: `
        Two inputs can take any real values. Each neuron outputs 1 for a positive score and 0 otherwise. Which rules can a single neuron implement? Which require one or more hidden layers?

        A test for a second input below 4 needs one horizontal border. A test for values below 2 or above 8 needs two.
      `,
      buckets: ['One neuron is enough', 'Needs a hidden layer'],
      items: [
        { text: '“Yes” if the two inputs add up to more than 10', bucket: 0, why: 'A sum above a limit is exactly what a neuron works out: weights 1 and 1, bias −10. One border.' },
        { text: '“Yes” if the first input is above 5', bucket: 0, why: 'One upright border at 5, with a weight of 0 on the second input.' },
        { text: '“Yes” if the first input is larger than the second', bucket: 0, why: 'First minus second above 0: weights 1 and −1. One diagonal border.' },
        { text: '“Yes” if the first input is strictly between 1 and 6', bucket: 1, why: '“Between” means two borders: one at 1 and one at 6.' },
        { text: '“Yes” if the inputs are within 2 of each other', bucket: 1, why: 'That is a diagonal band, like the thriving plants: two borders.' },
        { text: '“Yes” if exactly one of the inputs is above 5', bucket: 1, why: 'The “yes” corners are top left and bottom right, with “no” corners between them. No single line separates those.' },
      ],
      explain: `
        A sum or a difference can be compared with a single threshold. A band has two edges.

        For “exactly one above 5”, (4, 6) and (6, 4) are yes, while (4, 4) and (6, 6) are no. The two segments cross at (5, 5). One straight border can’t separate the two pairs.
      `,
    },
  ],
  recap: [
    'A single threshold neuron can separate two sides of a line. Crossing pairs show when a single line must make a mistake.',
    'A **hidden layer** can turn two scores into two yes-or-no tests. An output neuron can then require both.',
    'A network can learn with gradient descent when its outputs give useful slopes. The plant lab used smooth switches for training.',
  ],
  next: 'Next: point this machinery at language, and predict the next word.',
};
