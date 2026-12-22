// Inside Neural Networks · Lesson 5 · Meaning as Coordinates
import { r, num } from '../../../kit.js';
import { show, pair, WORD_MAP, GROUPS, vecOf, groupOf, dot, dist, cosine, nearestWord, wordMap } from '../helpers.js';

const fmtInt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const vecTex = (v) => r`\begin{pmatrix} ${num(v[0])} \\ ${num(v[1])} \end{pmatrix}`;
const KINDS = ['an animal', 'a person', 'a food'];

/** Vectors of length 5 with whole-number entries: every cosine between two of them is a round number. */
const LENGTH_FIVE = [[3, 4], [4, 3], [5, 0], [0, 5], [-3, 4], [-4, 3], [3, -4], [4, -3], [-5, 0], [0, -5], [-3, -4], [-4, -3]];

/** The two arrows worked out on the teaching screen, in either order. */
const isWorkedPair = (a, b) => [String(a), String(b)].sort().join(' ') === '3,4 8,6';

const CAT = vecOf('cat');
const DOG = vecOf('dog');
const BREAD = vecOf('bread');
const KITTEN = vecOf('kitten');
const MAN = vecOf('man');
const WOMAN = vecOf('woman');
const KING = vecOf('king');
const add = (a, b, c) => [c[0] - a[0] + b[0], c[1] - a[1] + b[1]];   // c − a + b
const QUEEN_SPOT = add(MAN, WOMAN, KING);
const PUPPY_SPOT = add(CAT, KITTEN, DOG);
const ODD_SPOT = add(vecOf('apple'), vecOf('pear'), BREAD);
const WITH_TIGER = [...WORD_MAP, { text: 'tiger', at: [0, 0], group: 0 }];

export default {
  id: 'embeddings',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'What does the token number tell us?',
      text: `
        A vocabulary gives “cat” the ID 1,834, “catalogue” 1,835 and “kitten” 6,412. These numbers just tell us where to look in a table.

        **What goes wrong if we use the distance between IDs as a measure of similar meaning?**
      `,
      options: [
        { text: 'It puts “cat” closer to “catalogue” than to “kitten”.', correct: true },
        { text: 'It gives “cat” and “kitten” exactly the same ID.' },
        { text: 'It ranks shorter words closer to one another.' },
      ],
      explain: 'The ID gap is 1 for “cat” and “catalogue”, and 4,578 for “cat” and “kitten”. Reordering the vocabulary would change both gaps without changing any meaning. We can keep the IDs as row numbers and learn what goes in each row.',
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'Embeddings',
      text: r`
        The list of numbers that stands for a word is called its **embedding**. It is a vector, in
        the sense of *Linear Algebra*. Here every word has **two** numbers, so it is a point on a
        map: cat is $${pair(CAT).replace('−', '-')}$, that is 3 across and 4 up. These twelve were placed by hand, for this lesson.

        How alike two words are can now be measured, as a distance. From cat $(3, 4)$ to dog
        $(4, 3)$ it is 1 across and 1 down: $\sqrt{1^2 + 1^2} \approx ${num(dist(CAT, DOG), 2)}$, the length of that step.

        :::key
        Here we put related words at positions close together. Training can produce similar patterns, depending on the task and the text.
        :::

        A model can store hundreds of numbers per token. The token might be a word, a part of one or a punctuation mark. The same distance calculation works with more coordinates.
      `,
      figure: wordMap({
        select: 'cat', static: true,
        alt: 'A map with twelve words as points. Four animals sit at the top right, four people at the top left and four foods at the bottom. The word cat is selected, and lines link it to its three closest words: dog, kitten and puppy.',
      }),
    },
    {
      id: 'explore-map',
      type: 'interact',
      attempts: 6,
      title: 'A map of words',
      text: `
        Select a word to see its three nearest neighbours and their distances.

        **Find a word whose closest neighbour is “queen”. Leave that word selected.**
      `,
      widget: wordMap({
        select: 'cat',
        alt: 'A map with twelve words as points. Four animals sit at the top right, four people at the top left and four foods at the bottom.',
      }),
      check: (s) => {
        if (!s.selected) return 'Tap a word to select it.';
        if (s.selected === 'queen') return 'That is “queen” itself. Which *other* word has “queen” as its closest neighbour?';
        if (s.neighbours[0].word === 'queen') return true;
        return `The word closest to “${s.selected}” is “${s.neighbours[0].word}”, not “queen”. Try the words near “queen”.`;
      },
      solution: { selected: 'king' },
      explain: `
        The answer is “king”. Its nearest neighbour is “queen”, 2 units away. The closest word to “woman” is “man”.

        Here the distances reflect our choices in drawing the map. They tell us nothing about how people actually use the words.
      `,
    },
    {
      id: 'dot-by-hand',
      type: 'fill',
      title: 'How alike are two words?',
      text: r`
        In *Linear Algebra* the **dot product** measured how much two vectors agree: multiply
        matching entries and add. It does the same job for words. For king $(-2, 3)$ and queen
        $(-2, 5)$, for instance: $\;(-2) \times (-2) + 3 \times 5 = ${dot(KING, vecOf('queen'))}$.

        | cat | dog | bread |
        |:-:|:-:|:-:|
        | $${vecTex(CAT)}$ | $${vecTex(DOG)}$ | $${vecTex(BREAD)}$ |
      `,
      template: r`
        cat · dog $=$ [[${dot(CAT, DOG)}]]

        cat · bread $=$ [[${dot(CAT, BREAD)}]]
      `,
      hints: [r`cat · dog $= 3 \times 4 + 4 \times 3$.`, r`cat · bread $= 3 \times 2 + 4 \times (-4)$.`],
      explain: r`
        cat · dog $= 3 \times 4 + 4 \times 3 = ${dot(CAT, DOG)}$: large and positive, because the two arrows point almost the same way.

        cat · bread $= 3 \times 2 + 4 \times (-4) = ${num(dot(CAT, BREAD))}$: negative, because they point away from each other.
      `,
    },
    {
      id: 'teach-cosine',
      type: 'info',
      title: 'Direction only',
      text: r`
        Double both vectors and the dot product gets multiplied by four, even though neither direction changes. To compare **directions only** for two nonzero vectors,
        divide the dot product by both lengths. The result is the **cosine similarity**.

        :::example The arrows u = (3, 4) and v = (8, 6)
        1. Dot product: $\;3 \times 8 + 4 \times 6 = 48$.
        2. Lengths, as in *Linear Algebra*: $\;\sqrt{3^2 + 4^2} = 5$ and $\sqrt{8^2 + 6^2} = 10$.
        3. Cosine similarity: $\;48 \div (5 \times 10) = 0.96$.
        :::

        The result always lies between −1 and 1: **1** when the arrows point the same way,
        **0** when they are at right angles, **−1** when they point in opposite directions.
        A zero vector has no direction. We cannot compute its cosine similarity because we would have to divide by zero.
      `,
      figure: {
        type: 'vector-plane', x: [-1, 9], y: [-1, 7], static: true, line: false,
        vectors: [{ id: 'u', x: 3, y: 4, color: 'blue', label: 'u' }, { id: 'v', x: 8, y: 6, color: 'orange', label: 'v' }],
        pair: ['u', 'v'], show: ['dot', 'lengths', 'cos'], cosLabel: 'cosine similarity',
        alt: 'Two arrows from the origin that point almost the same way: a blue one, u, to (3, 4), of length 5, and a longer orange one, v, to (8, 6), of length 10. Their dot product is 48 and their cosine similarity is 0.96.',
      },
    },
    {
      id: 'cosine-gen',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const [m, n] = rng.pick([[1, 1], [1, 2], [2, 1], [2, 2]]);
        const scaled = (scale) => rng.pick(LENGTH_FIVE).map((entry) => scale * entry);
        const a = scaled(m);
        let b;
        do { b = scaled(n); } while ((b[0] === a[0] && b[1] === a[1]) || isWorkedPair(a, b));
        const d = dot(a, b);
        const den = 25 * m * n;
        const answer = d / den;
        const lengths = [...new Set([m * 5, n * 5])];
        return {
          text: r`
            Two tokens have these vectors.

            $$ ${vecTex(a)} \quad\text{and}\quad ${vecTex(b)} $$

            **What is their cosine similarity?** Give a decimal or a whole number.
          `,
          answer,
          tolerance: 0.005,
          wrong: d === 0 ? [] : [
            [d, 'That is the dot product. How do you remove the effect of the lengths?'],
            ...lengths.map((length) => [d / length, `You divided by one length, ${length}. Use the product of both lengths.`]),
          ],
          hints: [
            'Divide the dot product by both lengths. For each length, square the coordinates, add them and take the square root.',
            r`The dot product is $${num(d)}$. Divide it by $${5 * m} \times ${5 * n} = ${den}$.${d !== 0 && den < 100 ? ` To divide by ${den}, multiply both numbers by ${100 / den}: that gives hundredths.` : ''}`,
          ],
          explain: r`The dot product is $${num(a[0] * b[0])} + ${a[1] * b[1] < 0 ? `(${num(a[1] * b[1])})` : num(a[1] * b[1])} = ${num(d)}$. The lengths are ${5 * m} and ${5 * n}. So $${num(d)} \div (${5 * m} \times ${5 * n}) = ${num(answer)}$.${answer === 0 ? ' The two arrows are at right angles.' : answer === -1 ? ' The two arrows point in exactly opposite directions.' : answer === 1 ? ' The arrows have the same direction despite their different lengths.' : ''}`,
        };
      },
    },
    {
      id: 'cosine-map',
      type: 'choice',
      title: 'Distance or direction',
      text: `
        The map now measures by **cosine similarity**: only the direction of each arrow from the centre counts, not its length.

        Measured by distance, the word closest to “kitten” was “puppy”. **Select “kitten”. Which word is most similar to it by cosine?**
      `,
      figure: wordMap({
        select: 'cat', measure: 'cosine', arrows: true,
        alt: 'The map of twelve words. The selected word and its three most similar words are drawn as arrows from the centre, and their cosine similarities are listed.',
      }),
      options: [
        { text: 'cat', correct: true },
        { text: 'puppy', why: `“puppy” is the closest in distance. By cosine it scores ${show(cosine(KITTEN, vecOf('puppy')))}, just behind another word.` },
        { text: 'dog', why: `“dog” scores ${show(cosine(KITTEN, DOG))} with “kitten”: high, but not the highest.` },
        { text: 'queen', why: `“queen” points in quite a different direction: its cosine with “kitten” is only ${show(cosine(KITTEN, vecOf('queen')))}.` },
      ],
      explain: `
        On this map the cosine for “cat” and “kitten” is about ${show(cosine(KITTEN, CAT),4)}. The arrows point in almost the same direction. “Puppy” is closer to “kitten” by straight-line distance.

        Choose the measure to match the question. Moving a point further along its ray from the origin changes its distance from other points while preserving its direction.
      `,
    },
    {
      id: 'place-word',
      type: 'interact',
      attempts: 6,
      title: 'A new word',
      text: `
        A new word turns up: **tiger**. It has not been given a place yet, so it sits in the middle.

        **Drag “tiger” to a spot where its three closest words are all animals.**
      `,
      widget: wordMap({
        words: WITH_TIGER, drag: ['tiger'], select: 'tiger',
        alt: 'The map of twelve words with a thirteenth, tiger, in the centre. It can be dragged, and its three closest words are listed.',
      }),
      check: (s) => {
        if (s.selected !== 'tiger') return 'Select “tiger” in the word list or drag it to see its neighbours.';
        const odd = s.neighbours.find((n) => groupOf(n.word) !== 0);
        if (!odd) return true;
        return `One of the three closest words to “tiger” is now “${odd.word}”, and that is ${KINDS[groupOf(odd.word)]}. Move it further into the animals’ corner.`;
      },
      solution: { selected: 'tiger', positions: { tiger: [3, 5] } },
      explain: `
        You put “tiger” among the animals because you know what it means. A text model can learn a related pattern from sentences such as “the cat stalked its prey” and “the tiger stalked its prey”.

        Even opposites can share contexts. “The tea is hot” and “the tea is cold” have the same words around the adjective. Nearby vectors alone cannot establish that two words mean the same thing.
      `,
    },
    {
      id: 'teach-table',
      type: 'info',
      title: 'A table of weights',
      text: r`
        Imagine training a small text model from scratch. **The embeddings are weights** in a table with one row for every token and one column per coordinate. Our hand-drawn map would start like this.

        | token | 1st number | 2nd number |
        |---|:-:|:-:|
        | cat | ${num(CAT[0])} | ${num(CAT[1])} |
        | dog | ${num(DOG[0])} | ${num(DOG[1])} |
        | … | … | … |

        For this lesson's map the table has 12 rows and 2 columns: $12 \times 2 = 24$ weights.

        Our model starts with random numbers and looks up a row each time a token appears. Training changes the entries to reduce prediction error. We don't assign meanings to individual columns.

        :::example The same token appears twice
        One entry in the row starts at 3. The two uses contribute gradients of 5 and −1 to the same loss. As in backpropagation, **add the contributions**. The gradient is 4. With a learning rate of 0.5, gradient descent gives $3 - 0.5 \times 4 = 1$.
        :::
      `,
    },
    {
      id: 'learned',
      type: 'fill',
      review: true,
      keyboard: 'full',
      gen: (rng) => {
        const [word, other] = rng.shuffle(['rain', 'snow', 'wind']);
        const initial = rng.pick([-4, -2, 2, 4]);
        const untouched = rng.pick([-3, -1, 1, 3]);
        const g1 = rng.pick([-6, -4, -2, 2, 4, 6]);
        const g2 = rng.pick([-6, -4, -2, 2, 4, 6]);
        const rate = rng.pick([0.25, 0.5]);
        const result = initial - rate * (g1 + g2);
        return {
          text: `
            In a small model the token “${word}” occurs twice. Its first coordinate starts at **${show(initial)}**. The two uses contribute **${show(g1)}** and **${show(g2)}** to the gradient of that same coordinate.

            The first coordinate for “${other}” starts at **${show(untouched)}**. Its gradient is zero.

            Take one plain gradient descent step at rate **${rate}**.
          `,
          template: `Total gradient for “${word}” [[${g1 + g2}]]

            New “${word}” coordinate [[${result}]]

            New “${other}” coordinate [[${untouched}]]`,
          hints: ['Both occurrences use the same row. The contributions belong to one loss.', 'For each coordinate subtract the learning rate times its total gradient.'],
          explain: `The two uses of “${word}” give a total gradient of ${show(g1 + g2)}. Subtract ${show(rate * (g1 + g2))} from ${show(initial)} to get ${show(result)}. The other row’s coordinate stays at ${show(untouched)} because its gradient is zero.`,
        };
      },
    },
    {
      id: 'table-size',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const tokens = rng.pick([20000, 30000, 40000, 50000]);
        const size = rng.pick([100, 200, 300, 500]);
        const answer = tokens * size;
        return {
          text: `
            A model has **${fmtInt(tokens)} tokens**, and each embedding is a list of **${size} numbers**.

            **How many weights does the embedding table hold?**
          `,
          answer,
          wrong: [
            [tokens + size, 'Every one of the tokens has its own full list of numbers, so the two counts multiply.'],
            [tokens, `That is one number per token. Each token has ${size} of them.`],
          ],
          hints: [`${fmtInt(tokens)} rows with ${size} numbers in each.`],
          explain: r`$${fmtInt(tokens).replace(/,/g, '{,}')} \times ${size} = ${fmtInt(answer).replace(/,/g, '{,}')}$ weights in this table alone. Reading the same token again reuses its row.`,
        };
      },
    },
    {
      id: 'analogy-by-hand',
      type: 'fill',
      review: true,
      title: 'Directions that mean something',
      text: r`
        Positions are not the whole story. The **step** from one word to another is a vector too:
        subtract, entry by entry. From cat $(3, 4)$ to dog $(4, 3)$ it is $(4 - 3,\ 3 - 4) = (1, -1)$.

        Now look at the arrow from "man" to "woman".

        | man | woman | king |
        |:-:|:-:|:-:|
        | $${vecTex(MAN)}$ | $${vecTex(WOMAN)}$ | $${vecTex(KING)}$ |

        **Work out the step from man to woman. Then take the same step starting from king.**
      `,
      figure: wordMap({
        select: false, static: true, line: false, offset: { from: 'man', to: 'woman' },
        alt: 'The map of twelve words with an arrow from man to woman.',
      }),
      template: r`
        woman − man $=$ ( [[${WOMAN[0] - MAN[0]}]] , [[${WOMAN[1] - MAN[1]}]] )

        king − man + woman $=$ ( [[${QUEEN_SPOT[0]}]] , [[${QUEEN_SPOT[1]}]] )
      `,
      hints: ['Subtract entry by entry: the first numbers, then the second numbers.', 'Add the step you found to king, entry by entry.'],
      explain: `
        The step from man to woman is ${pair([WOMAN[0] - MAN[0], WOMAN[1] - MAN[1]])}: two up. From king ${pair(KING)} that leads to ${pair(QUEEN_SPOT)},
        and that is exactly where “${nearestWord(QUEEN_SPOT)}” sits.

        On this map one **direction** stands for the difference between the two words of each pair. A direction can carry meaning.
      `,
    },
    {
      id: 'analogy-map',
      stretch: true,
      type: 'interact',
      attempts: 6,
      title: 'The same step, somewhere else',
      text: `
        The arrow runs from “cat” at (3, 4) to “kitten” at (4.5, 5.5). “Dog” sits at (4, 3).

        **Take the same step from “dog”: drag the square to dog − cat + kitten.**
      `,
      widget: wordMap({
        select: false, offset: { from: 'cat', to: 'kitten' }, probe: { at: [0, 0] },
        alt: 'The map of twelve words with an arrow from cat to kitten, and a square that can be dragged. The word nearest to the square is named.',
      }),
      check: (s) => {
        const [x, y] = s.probe;
        if (x === PUPPY_SPOT[0] && y === PUPPY_SPOT[1]) return true;
        if (x === KITTEN[0] && y === KITTEN[1]) return 'That is cat plus the step: the tip of the arrow. Take the same step again, starting from “dog”.';
        if (x === DOG[0] && y === DOG[1]) return `That is “dog” itself. Now add the step from cat to kitten: ${pair([KITTEN[0] - CAT[0], KITTEN[1] - CAT[1]])}.`;
        return `The square is at ${pair([x, y])}. The step from cat to kitten is ${pair([KITTEN[0] - CAT[0], KITTEN[1] - CAT[1]])}, and “dog” is at ${pair(DOG)}.`;
      },
      solution: { probe: PUPPY_SPOT },
      hints: [`The step is kitten − cat = ${pair([KITTEN[0] - CAT[0], KITTEN[1] - CAT[1]])}.`, `Add it to dog: ${pair(DOG)} plus ${pair([KITTEN[0] - CAT[0], KITTEN[1] - CAT[1]])}.`],
      explain: `
        ${pair(DOG)} plus ${pair([KITTEN[0] - CAT[0], KITTEN[1] - CAT[1]])} is ${pair(PUPPY_SPOT)}, and there sits “${nearestWord(PUPPY_SPOT)}”.

        We placed the four animal words so that these two arrows match. The same step from “bread” makes no such prediction.
      `,
    },
    {
      id: 'teach-trained',
      type: 'info',
      title: 'How well do the arrows transfer?',
      text: `
        We placed “king” and “queen” so that our sum lands exactly on “queen”. In some **word2vec** models trained on text, the result can fall near “queen”. The answer depends on the text, the similarity measure and the candidates we allow.

        Chen, Peterson and Griffiths compared vector models with people’s judgements of word relationships. Matching arrow directions worked better for some relationships than for others. For similarity itself, a short distance could matter more than a shared direction.

        We can do the arithmetic with any three words. What happens when the question has no clear answer?
      `,
      figure: wordMap({
        select: false, static: true, line: false, offset: { from: 'man', to: 'woman', at: 'king', copy: true },
        alt: 'The map of twelve words with an arrow from man to woman, and the same arrow drawn again starting at king. It ends on queen.',
      }),
    },
    {
      id: 'caveat',
      type: 'choice',
      title: 'When the answer repeats a word',
      text: `
        Consider “apple is to pear as bread is to … ?” The sum bread − apple + pear lands at ${pair(ODD_SPOT)}, the pink dot.

        **Which word is nearest by distance if all twelve words are allowed?**
      `,
      figure: wordMap({
        select: false, static: true, line: false, offset: { from: 'apple', to: 'pear', at: 'bread', copy: true }, probe: { at: ODD_SPOT },
        alt: 'The map of twelve words with an arrow from apple to pear, the same arrow drawn again starting at bread, and a pink dot where it ends.',
      }),
      options: [
        { text: 'bread', correct: true },
        { text: 'cheese', why: `“cheese” is ${show(dist(ODD_SPOT, vecOf('cheese')))} away from the dot. Another word is closer.` },
        { text: 'pear', why: `“pear” is ${show(dist(ODD_SPOT, vecOf('pear')))} away from the dot, a long way off.` },
        { text: 'None: the sum has no answer', why: 'Some word is always nearest. The arithmetic cannot say “that question makes no sense”.' },
      ],
      explain: `
        “bread”, ${show(dist(ODD_SPOT, BREAD))} away. The closest result is a word we started with.

        If we exclude the three words in the question, “cheese” becomes the nearest candidate. The arithmetic still gives a result. It cannot tell us whether the relationship makes sense.
      `,
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: `
        A model places “hot” and “cold” close together. Another pair of vectors points the same way, but one is twice as long.

        **Which statements follow?**
      `,
      options: [
        { text: 'Opposites can appear in similar contexts.', correct: true },
        { text: 'The second pair has cosine similarity 1.', correct: true },
        { text: 'The second pair must have distance zero.', why: 'Their directions match, but their lengths differ.' },
        { text: '“Hot” and “cold” are interchangeable in a recipe.', why: 'Try swapping them in “rinse in cold water”. Similar surroundings can hide a change in meaning.' },
        { text: 'A direction learned for one word pair must transfer to every pair.', why: 'A new set of words or a different training corpus can change the result.' },
      ],
      explain: 'Length affects distance, while cosine compares directions. A close pair of embeddings tells us about the model’s representation. Deciding whether two words can substitute for each other takes context.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        In “we sat on the bank” and “we paid the bank”, suppose “bank” has the same token ID both times.

        **What would be identical at lookup? What would need to change for the model to tell the uses apart?**
      `,
      model: 'The lookup returns the same row for “bank”. The words “sat on” suggest a river edge, while “paid” suggests a financial institution. Later layers need to use information from nearby tokens to produce different representations of “bank” in these sentences.',
    },
  ],
  recap: [
    'An **embedding** is a vector. Here a token ID selects a row of a table. Repeated uses of that row can all contribute to its gradient.',
    'Distance compares positions. A dot product depends on length and direction. Cosine uses only the directions of nonzero vectors.',
    'Shared contexts can bring even opposite words close together. A nearby vector need not be a synonym or a good answer to an analogy.',
  ],
  next: 'How can a model use the words around “bank” to change the vector it passes to the next layer?',
};
