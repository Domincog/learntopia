// Inside Neural Networks · Lesson 6 · How Attention Uses Context
import { r, num } from '../../../kit.js';
import { show, pair, roundTo, dot, softmax, THE, RIVER, MONEY, BANK, attention, attentionFigure } from '../helpers.js';

const vecTex = (v) => r`\begin{pmatrix} ${num(v[0])} \\ ${num(v[1])} \end{pmatrix}`;

// "the river bank", worked by hand with powers of 2
const TOKENS = [THE, RIVER, BANK];
const VECS = TOKENS.map((t) => t.v);
const HAND = attention(VECS, 2);            // scores [1, 2, 2] for bank, weights [0.2, 0.4, 0.4], new bank (0.5, 1.3)
const BANK_SCORES = HAND.scores[2];
const BANK_WEIGHTS = HAND.weights[2];
const BANK_NEW = HAND.out[2].map((v) => roundTo(v, 4));
// the same with real softmax (base e), and with "money" in place of "river"
const REAL_RIVER = attention(VECS).out[2];
const REAL_MONEY = attention([THE.v, MONEY.v, BANK.v]).out[2];
const REAL_WEIGHTS = attention(VECS).weights[2];

const AXES = ['money', 'water'];
const bankFigure = (extra = {}) => attentionFigure(TOKENS, { axes: AXES, window: { x: [-0.5, 2.5], y: [-0.5, 2.5] }, focus: 2, ...extra });

// the worked example on the first teaching screen: two tokens, powers of 2
const EX_IT = { text: 'it', v: [1, 0] };
const EX_TROPHY = { text: 'trophy', v: [3, 1] };   // scores 1 and 3, weights 0.2 and 0.8, new "it" (2.6, 0.8): the course test re-derives them

// "dog … ball … it": the learner steers "it"
const DOG = { text: 'dog', v: [2, 0] };
const BALL = { text: 'ball', v: [0, 2] };
const IT = { text: 'it', v: [1, 1] };

/** Vectors whose dot product with (1, 1) is 0, 1, 2 or 3. */
const BY_SCORE = {
  0: [[1, -1], [-1, 1], [2, -2]],
  1: [[1, 0], [0, 1], [2, -1], [-1, 2]],
  2: [[1, 1], [2, 0], [0, 2], [3, -1]],
  3: [[2, 1], [1, 2], [3, 0], [0, 3]],
};
/** Score triples for which powers of 2 give weights with at most two decimals. */
const CLEAN_SCORES = [[1, 1, 2], [0, 0, 1], [1, 2, 2], [0, 1, 1], [2, 2, 3], [0, 0, 3]];
const SENTENCES = [['she', 'fed', 'ducks'], ['rain', 'fell', 'fast'], ['old', 'stone', 'bridge'], ['we', 'sold', 'apples']];

export default {
  id: 'attention',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'What is “it”?',
      text: `
        > The trophy did not fit in the suitcase because **it** was too big.

        **What was too big?**
      `,
      shuffle: false,
      options: [
        { text: 'The trophy', correct: true },
        { text: 'The suitcase' },
      ],
      explain: `
        The trophy. Change “big” to “small” and the likely answer changes to the suitcase.

        A reader can use the whole sentence. A model predicting one token at a time has a different problem. At “it” the words “too big” have yet to appear. We’ll first see how **attention** mixes information, then look at which words a model can use.
      `,
    },
    {
      id: 'teach-three-steps',
      type: 'info',
      title: 'Score, weigh, mix',
      text: r`
        Start with one simplified attention calculation. Every token can use every other token here. We use the same vectors to score and to mix. We’ll change these assumptions later.

        :::example Two tokens with made-up vectors: it = (1, 0), trophy = (3, 1)
        1. **Score.** "it" scores every token, itself included, by a dot product with its own vector: it · it $= 1$ and it · trophy $= 1 \times 3 + 0 \times 1 = 3$.
        2. **Weigh.** Softmax turns the scores into weights that add up to 1. With powers of 2: $\;2^1 = 2$ and $2^3 = 8$, total 10. Weights: 0.2 and 0.8.
        3. **Mix.** Multiply each vector by its weight and add. That is a weighted average: $\;0.2 \times (1, 0) + 0.8 \times (3, 1) = (2.6,\ 0.8)$.
        :::

        "it" went in as $(1, 0)$ and comes out as $(2.6, 0.8)$, the dashed arrow: mostly "trophy".
      `,
      figure: attentionFigure([EX_IT, EX_TROPHY], {
        base: 2, focus: 0, static: true, window: { x: [-0.5, 3.5], y: [-1, 2] },
        alt: 'Arrows for two tokens: it, along the axis to (1, 0), and trophy, to (3, 1). A dashed arrow to (2.6, 0.8), close to trophy, is the new vector of it. A grid shows the weights: it gives 0.2 to itself and 0.8 to trophy; trophy gives 0.01 to it and 0.99 to itself.',
      }),
    },
    {
      id: 'scores',
      type: 'fill',
      title: 'Step 1: score',
      text: r`
        In “the river bank”, the word “bank” refers to land beside water. For this example we made the horizontal axis stand for money and the vertical one for water.

        The vectors are “the” (0.5, 0.5), “river” (0, 2) and “bank” (1, 1).

        **Calculate each score.** Use the dot product of the token’s vector with the vector for “bank”, $${vecTex(BANK.v)}.$
      `,
      figure: {
        type: 'vector-plane', x: [-1, 3], y: [-1, 3], static: true, line: false, xLabel: 'money', yLabel: 'water',
        vectors: [
          { id: 'r', x: RIVER.v[0], y: RIVER.v[1], color: 'orange', label: 'river' },
          { id: 'b', x: BANK.v[0], y: BANK.v[1], color: 'teal', label: 'bank' },
          { id: 't', x: THE.v[0], y: THE.v[1], color: 'blue', label: 'the' },
        ],
        alt: 'Three arrows from the origin on axes named money and water: the, a short arrow to (0.5, 0.5); river, straight up to (0, 2); and bank, to (1, 1).',
      },
      template: r`
        bank · the = [[${BANK_SCORES[0]}]]

        bank · river = [[${BANK_SCORES[1]}]]

        bank · bank = [[${BANK_SCORES[2]}]]
      `,
      explain: `
        For “the”, 1 × 0.5 + 1 × 0.5 = 1. For “river”, 1 × 0 + 1 × 2 = 2. For “bank”, 1 × 1 + 1 × 1 = 2.
        Here the long arrow of “river” scores as high as “bank” itself, and the short arrow of “the” scores lower.
      `,
    },
    {
      id: 'weights',
      type: 'fill',
      title: 'Step 2: weigh',
      text: `
        Take the scores ${BANK_SCORES.join(', ')} in the order “the”, “river”, “bank”.

        Use powers of 2 for this small example. Turn the scores into attention **weights** that sum to 1. These shares are calculated from the input each time. The model also has learned parameters, which stay fixed as you change the input.
      `,
      template: `
        Powers of 2

        the [[2]]   river [[4]]   bank [[4]]

        Total [[10]]

        Attention weights

        the [[${BANK_WEIGHTS[0]}]]   river [[${BANK_WEIGHTS[1]}]]   bank [[${BANK_WEIGHTS[2]}]]
      `,
      hints: ['A weight is that token’s power of 2 divided by the total: 2 out of 10, for instance.'],
      explain: r`
        $2^1 = 2$, $2^2 = 4$, $2^2 = 4$: a total of 10. So the weights are **${BANK_WEIGHTS.join(', ')}**.

        These weights say how much of each token "bank" is going to take in.
      `,
    },
    {
      id: 'average',
      type: 'fill',
      title: 'Step 3: mix',
      text: r`
        Last step. The new vector for "bank" is the **weighted average** of all three vectors:

        $$ ${num(BANK_WEIGHTS[0])}\,${vecTex(THE.v)} + ${num(BANK_WEIGHTS[1])}\,${vecTex(RIVER.v)} + ${num(BANK_WEIGHTS[2])}\,${vecTex(BANK.v)} $$

        **Work out its two numbers.**
      `,
      template: `
        Money coordinate [[${BANK_NEW[0]}]]

        Water coordinate [[${BANK_NEW[1]}]]
      `,
      tolerance: 0.001,
      explain: `
        For money, 0.2 × 0.5 + 0.4 × 0 + 0.4 × 1 = ${BANK_NEW[0]}. For water, 0.2 × 0.5 + 0.4 × 2 + 0.4 × 1 = ${BANK_NEW[1]}.

        The water coordinate is now larger than the money coordinate. The original lookup for “bank” was (1, 1).
      `,
    },
    {
      id: 'swap',
      type: 'interact',
      graded: false,
      title: 'Change one token',
      text: `
        Here the model uses the usual base e. Each **row** shows how a token divides its attention among the tokens in the columns. The dashed arrow shows the result for the selected row.

        **Select “bank” and swap “river” for “money”.** Which changes for that row, the three weights or the resulting vector?
      `,
      widget: bankFigure({
        swap: { index: 1, options: [RIVER, MONEY] },
        alt: 'Three token vectors with the result for the selected row. A three by three table shows their attention weights.',
      }),
      check: (s) => {
        if (s.seen.length < 2) return 'Press the swap button under the picture.';
        return s.focus === 2 || 'Select the bank row to compare its mix.';
      },
      solution: { option: 1, seen: [0, 1], focus: 2 },
      explain: `
        The weights for “bank” stay at about ${REAL_WEIGHTS.map((w) => show(w)).join(', ')}. Both “river” and “money” score 2 against (1, 1).

        The vector being mixed in changes from (0, 2) to (2, 0). The new “bank” goes from ${pair(REAL_RIVER)} to ${pair(REAL_MONEY)}. Identical weights can give quite different outputs.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Attention',
      text: `
        This is one version of **attention**. It’s called self-attention because the tokens come from the same sequence.

        1. **Score.** In our example we took dot products of the token vectors.
        2. **Weigh.** Softmax turns each token's scores into weights that add up to 1.
        3. **Mix.** The result here is the weighted average of all the vectors.

        In a transformer, the vectors used for scoring can differ from the ones mixed together. If a question gives you the values and weights, use those weights directly. You can’t reconstruct them from the values alone.
      `,
    },
    {
      id: 'mix-gen',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const weights = rng.shuffle(rng.pick([[0.5, 0.25, 0.25], [0.6, 0.2, 0.2], [0.1, 0.2, 0.7], [0.5, 0.3, 0.2], [0.1, 0.3, 0.6]]));
        const names = rng.pick(SENTENCES);
        let vectors;
        let answer;
        let plain;
        const k = rng.int(0, 1);
        do {
          vectors = names.map(() => [rng.int(-2, 4), rng.int(-2, 4)]);
          answer = roundTo(weights.reduce((t, w, j) => t + w * vectors[j][k], 0), 4);
          plain = roundTo((vectors[0][k] + vectors[1][k] + vectors[2][k]) / 3, 4);
        } while (new Set(vectors.map((v) => v[k])).size < 3 || Math.abs(plain - answer) < 0.01);
        const who = rng.int(0, 2);
        const favourite = weights.indexOf(Math.max(...weights));
        const sum = weights.map((w, j) => `${num(w)} \\times ${vectors[j][k] < 0 ? `(${num(vectors[j][k])})` : num(vectors[j][k])}`).join(' + ');
        return {
          text: r`
            You are given the three **value vectors** for a mixing step. The scoring step used separate vectors.

            | ${names.join(' | ')} |
            |:-:|:-:|:-:|
            | ${vectors.map((v) => `$${vecTex(v)}$`).join(' | ')} |

            For this step the token "${names[who]}" gives them the weights **${weights.map((w) => num(w)).join(', ')}**, in that order.

            **What is the ${k === 0 ? 'top' : 'bottom'} number of the new vector for "${names[who]}"?**
          `,
          answer,
          tolerance: 0.001,
          wrong: [
            [plain, 'That is the plain average. The three tokens do not count equally: multiply each number by its weight, then add.'],
            [vectors[favourite][k], `That is the number of “${names[favourite]}” alone, the token with the largest weight. The new vector is a blend of all three.`],
          ],
          hints: [`Take the ${k === 0 ? 'top' : 'bottom'} number of each vector, multiply it by that token’s weight, and add the three results.`],
          explain: r`The weighted average of the ${k === 0 ? 'top' : 'bottom'} numbers: $${sum} = ${num(answer)}$.`,
        };
      },
    },
    {
      id: 'weight-gen',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scores = rng.shuffle(rng.pick(CLEAN_SCORES));
        const names = rng.pick(SENTENCES);
        const vectors = scores.map((sc) => rng.pick(BY_SCORE[sc]));
        const who = rng.int(0, 2);
        const powers = scores.map((sc) => 2 ** sc);
        const total = powers.reduce((t, v) => t + v, 0);
        const answer = powers[who] / total;
        const slips = [
          [scores[who] / (scores[0] + scores[1] + scores[2]), 'That is the share of the raw scores. Softmax comes first: raise 2 to the power of each score, then take the share.'],
          [powers[who], `That is 2 to the power of the score. Divide it by the total of all three powers, ${total}.`],
        ].filter(([v]) => Number.isFinite(v) && Math.abs(v - answer) > 0.003);
        return {
          text: r`
            A token with the vector $${vecTex([1, 1])}$ looks at three tokens:

            | ${names.join(' | ')} |
            |:-:|:-:|:-:|
            | ${vectors.map((v) => `$${vecTex(v)}$`).join(' | ')} |

            Use dot products and the **powers of 2** version of softmax.

            **What weight does it give to "${names[who]}"?**
          `,
          answer,
          tolerance: 0.001,
          wrong: slips,
          hints: [
            r`The scores are the dot products with $${vecTex([1, 1])}$: add the two numbers of each vector. They are ${scores.join(', ')}.`,
            r`The powers of 2 are ${powers.join(', ')}, with a total of ${total}.`,
          ],
          explain: r`Scores: ${scores.join(', ')}. Powers of 2: ${powers.join(', ')}, total ${total}. So "${names[who]}" gets $${powers[who]} \div ${total} = ${num(answer)}$.`,
        };
      },
    },
    {
      id: 'steer',
      stretch: true,
      type: 'interact',
      attempts: 8,
      title: 'Change the weight on “dog”',
      text: `
        > The **dog** dropped the **ball** because **it** was tired.

        The diagram uses only the three highlighted tokens, each with a made-up vector. Initially “it” gives one third of its weight to each.

        **Move the tip of the “it” arrow until “it” gives at least 0.6 of its weight to “dog”.** Watch what happens if you make the arrow too long.
      `,
      widget: attentionFigure([DOG, BALL, IT], {
        drag: [2], focus: 2, snap: 0.5, range: 3, window: { x: [-1, 3], y: [-2, 3] },
        alt: 'Arrows for the tokens dog, ball and it; the arrow for it can be dragged. A grid shows the attention weights, with the row for it in a frame.',
      }),
      check: (s) => {
        const [toDog, toBall, toSelf] = s.weights[2];
        if (toDog >= 0.6) return true;
        if (toSelf > toDog && toSelf > toBall) return `“it” now gives more weight to itself (${show(toSelf)}) than to any other token: a long arrow has a large dot product with itself. Try a shorter arrow that still points towards “dog”.`;
        if (toBall >= toDog) return `“it” gives ${show(toDog)} to “dog” and ${show(toBall)} to “ball”: no preference for “dog”. Turn its arrow towards “dog”.`;
        return `“it” gives ${show(toDog)} to “dog”: more than to “ball”, but not yet 0.6. Point its arrow squarely at “dog”, and keep it short.`;
      },
      solution: { vectors: [DOG.v, BALL.v, [1, 0]] },
      hints: [
        'The score for “dog” is the dot product of the two arrows. For a fixed length it is largest when “it” points the same way as “dog”.',
        'An arrow that leans towards “ball” as well raises the score for “ball”. Lay it flat along “dog”.',
      ],
      explain: `
        With “it” at ${pair([1, 0])} the scores are 2 for “dog”, 0 for “ball” and 1 for itself. Softmax gives “dog” ${show(softmax([2, 0, 1])[0])} of the weight. At (3, 0) the score for “dog” rises to 6, but the score for “it” rises to 9.

        We chose that target for the exercise. A large weight on “dog” alone cannot establish how a model resolved the pronoun. The word “tired” is missing from this calculation.
      `,
    },
    {
      id: 'stacking',
      type: 'info',
      title: 'Which tokens are visible?',
      text: `
        A **transformer** can run several attention calculations in parallel, called heads, and pass the results through further layers. A model trained to predict the next token needs a restriction in every layer.

        In “the river bank” the row for “river” predicts what follows. If it could read “bank”, the answer would already be in its input.

        A **causal mask** lets each position use itself and earlier tokens. Later tokens get zero weight. Leave them out of the softmax total.

        :::example The “river” row, using powers of 2
        The scores for “the”, “river”, “bank” are 1, 4, 2. Their powers are 2, 16, 4. Block “bank” and the total is 18. The two allowed weights are 2/18 and 16/18.
        :::

        Switch the mask off and on. Compare the first and last rows. The last row already has access to all three tokens.
      `,
      figure: bankFigure({
        causal: 'toggle', base: 2, focus: 1,
        alt: 'The three token vectors and attention rows. The causal mask blocks columns after the row’s current token.',
      }),
    },
    {
      id: 'visible-tokens',
      keyboard: 'full',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const tokens = rng.pick([['birds', 'eat', 'ripe', 'fruit'], ['we', 'walk', 'to', 'school'], ['rain', 'fell', 'all', 'night']]);
        const i = rng.pick([1, 2]);
        const scores = rng.shuffle(rng.pick(i === 1 ? [[0, 2], [1, 3], [2, 2]] : [[0, 1, 0], [0, 0, 3], [1, 2, 1]]));
        const visible = scores.map((s) => 2 ** s);
        const total = visible.reduce((a, b) => a + b);
        while (scores.length < tokens.length) scores.push(rng.int(0, 4));
        const first = rng.int(0, i);
        const blocked = rng.int(i + 1, 3);
        const cols = rng.shuffle([first, blocked]);
        const ask = (j) => `Weight on “${tokens[j]}” [[${j > i ? 0 : visible[j] / total}]]`;
        return {
          text: `
            A model uses a causal mask to predict the next token. Here are the scores for the **“${tokens[i]}” row**, before masking. Use powers of 2.

            | ${tokens.join(' | ')} |
            |:-:|:-:|:-:|:-:|
            | ${scores.join(' | ')} |

            Work out the softmax total and the two weights. Give the weights as decimals or whole numbers.
          `,
          template: `Total of allowed powers [[${total}]]

            ${ask(cols[0])}

            ${ask(cols[1])}`,
          hints: ['Which words are visible from this row? Include the word at this position.', 'Add the powers for visible tokens only. A blocked token contributes nothing to the total, even if its score is large.'],
          explain: `The row can use “${tokens.slice(0, i + 1).join(' ')}”. The total is ${visible.join(' + ')} = ${total}. “${tokens[first]}” gets ${visible[first]} ÷ ${total} = ${visible[first] / total}. “${tokens[blocked]}” comes later, so its weight is 0. Setting its score to 0 would still add a power of 1.`,
        };
      },
    },
    {
      id: 'teach-pipeline',
      type: 'info',
      title: 'From text to the next token',
      text: `
        Suppose a model has read “the river”.

        1. **Tokens.** In this toy vocabulary those are two tokens.
        2. **Embeddings.** Look up a vector for each token.
        3. **Attention layers.** Each position can use its own and earlier information. At “river” that includes “the”.
        4. **Scores.** Use the final layer’s vector at “river” to produce one score for every token in the vocabulary. Imagine *bank* gets 3, *boat* 2 and *cheese* −1.
        5. **Softmax** converts the vocabulary scores to probabilities. These probabilities describe possible continuations. Attention weights described which inputs contributed to a mix.
        6. **Pick.** Sample a token, say “bank”. Add it and predict again. A model can reuse saved calculations for earlier tokens.
      `,
    },
    {
      id: 'pipeline',
      type: 'order',
      review: true,
      title: 'Predict one more token',
      text: 'The prompt is “we sailed across”. **Put the steps for sampling a continuation in order.**',
      items: [
        'Split the text so far into tokens',
        'Look up the embedding of each token',
        'Attention layers mix the available context at each position',
        'The last token’s vector gives a score to every token in the vocabulary',
        'Softmax turns the scores into probabilities',
        'Pick a token, add it to the text, start again',
      ],
      labels: ['First', 'Last'],
      explain: 'The final position has information from “we”, “sailed” and “across”. Its vector produces vocabulary scores. At a positive temperature we divide those scores by the temperature before applying softmax and sampling. During training we know the actual next token and use its probability to compute the loss.',
    },
    {
      id: 'teach-left-out',
      type: 'info',
      title: 'Inside a transformer layer',
      text: `
        - **Positional information.** In our unmasked grid, swapping the ends of “dog bites man” and “man bites dog” leaves the mix at “bites” unchanged. Information about position helps distinguish the two orders.
        - **Query, key and value weights.** Learned transformations give each token a vector for asking (the query), one for matching (the key) and one to mix in (the value). A common rule divides the query–key dot product by the square root of the key length in coordinates. With four coordinates a score of 6 becomes 3 before softmax.
        - **Normalisation** adjusts the scale of a token’s features.
        - **Feed-forward layers** apply a small network with a nonlinear step to each position.

        A typical block also adds the input back to the computed result. This lets information from earlier layers pass along with the changes.
      `,
    },
    {
      id: 'left-out',
      type: 'match',
      title: 'What would each part change?',
      text: '**Match each part of the transformer with the job it does.**',
      pairs: [
        ['Positional information', 'Tells the model the order of the tokens'],
        ['Query, key and value weights', 'Separate matching a token from mixing its contents'],
        ['Normalisation', 'Keeps numbers in a steady range across layers'],
        ['Feed-forward layers', 'A small network with a bend, applied to each vector'],
      ],
      explain: 'Position helps distinguish order. A query and a key determine a match. The value determines what gets mixed in. Normalisation handles the scale of features and the feed-forward network processes the result at each position.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'For a next-token transformer with a causal mask, which statements are true?',
      options: [
        { text: 'An earlier token can use the token it predicts.', why: 'That would reveal the answer. The next token is a target during training, outside the input to this row.' },
        { text: 'The first token can give itself all the weight.', correct: true },
        { text: 'A larger score for a blocked token changes the mix.', why: 'A blocked token contributes neither a value nor a term in the softmax total.' },
        { text: 'The same attention weights can mix different values.', correct: true },
        { text: 'A high attention weight proves what a pronoun refers to.', why: 'The number describes one contribution to a mix. It cannot establish how the model arrived at its final prediction.' },
      ],
      explain: 'With only one visible token its share is 1. The mask prevents information from later tokens entering a row. Once the weights are set, the result still depends on the vectors being mixed.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        A model continues “we crossed the river” with “bank”. A friend says that “bank” must have had the highest attention weight.

        **Explain the two different sets of weights or probabilities. Where did “bank” come from?**
      `,
      model: 'The attention rows mix information from the words already in the prompt. “Bank” isn’t among them. The final vector at “river” produces scores for the vocabulary, which includes “bank”. Softmax turns those scores into probabilities. Sampling can select “bank” even if another continuation is more likely.',
    },
  ],
  recap: [
    'A token’s lookup vector is fixed during prediction. Later layers can change its representation using context.',
    '**Attention** scores matches, uses softmax over allowed positions and mixes their value vectors. A causal mask excludes later positions.',
    'A **transformer** can use multiple heads, positional information, learned query, key and value transformations, normalisation and feed-forward layers.',
    'To predict the next token, the model turns the last position’s vector into vocabulary scores. A likely continuation can still be false.',
  ],
  next: 'Try “we crossed the river” and “we crossed the street”. Which input could change the model’s prediction, and which tokens are visible to that position?',
};
