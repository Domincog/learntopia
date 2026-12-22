// How AI Learns · Lesson 5 · Guess the Next Word
import { catModel } from '../helpers.js';

const LOOP = ['the', 'cat', 'sat', 'on', 'the', 'cat', 'sat', 'on'];

const TOKEN_DIAGRAM = {
  type: 'svg',
  viewBox: '0 0 360 136',
  maxWidth: 440,
  alt: 'One possible split. “the” is one token. “unbelievably” is split into three tokens, “un”, “believ” and “ably”.',
  content: `
    <text class="fig-label text-muted" x="62" y="16" text-anchor="middle">word</text>
    <text class="fig-label text-muted" x="248" y="16" text-anchor="middle">tokens</text>
    <g class="stroke-ink-3 fill-none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M122 50 H146 M140 45 L146 50 L140 55"/>
      <path d="M122 104 H146 M140 99 L146 104 L140 109"/>
    </g>
    <g class="stroke-ink" stroke-width="2.5">
      <rect class="fill-blue-soft" x="158" y="32" width="56" height="36" rx="10"/>
      <rect class="fill-violet-soft" x="158" y="86" width="42" height="36" rx="10"/>
      <rect class="fill-teal-soft" x="206" y="86" width="70" height="36" rx="10"/>
      <rect class="fill-pink-soft" x="282" y="86" width="60" height="36" rx="10"/>
    </g>
    <text class="fig-label" x="62" y="55" text-anchor="middle">the</text>
    <text class="fig-label" x="62" y="109" text-anchor="middle">unbelievably</text>
    <text class="fig-label" x="186" y="55" text-anchor="middle">the</text>
    <text class="fig-label" x="179" y="109" text-anchor="middle">un</text>
    <text class="fig-label" x="241" y="109" text-anchor="middle">believ</text>
    <text class="fig-label" x="312" y="109" text-anchor="middle">ably</text>
  `,
};

export default {
  id: 'predicting-words',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Finish the sentence',
      text: `
        In a thank-you note, which ending would you expect?

        > Thank you very …
      `,
      options: [
        { text: 'much', correct: true },
        { text: 'many' },
        { text: 'big' },
        { text: 'green' },
      ],
      explain: `
        “Much” fits a familiar phrase. But put the same word at the end of “In winter the house gets very …” and you might expect “cold”.

        Both gaps follow “very”. Can a model that only sees the last word tell the two apart?
      `,
    },
    {
      id: 'teach-counting',
      type: 'info',
      title: 'A model you can read',
      text: `
        We built a **one-word context** model from the five sentences below. For every word, we counted what came next, including the full stop.

        :::example After “cat”
        “cat” occurs 4 times in the training text. Next comes “sat” twice, “saw” once, and once the sentence ends.

        So after “cat” the model gives “sat” a chance of 2 in 4. That is 2 ÷ 4 = 0.5. Multiply by 100 to get a percentage: **50%**, or 50 times in 100.
        “saw” gets 1 in 4, or 25%.
        :::

        That table of counts **is** the model. Both phrases ending in “very” would use the same row if it existed. Here there is no row for “very”.
      `,
      figure: catModel({
        static: true, start: 'cat',
        alt: 'Five training sentences about a cat and a dog, and a bar for everything that follows “cat” in them: sat 2 of 4, saw 1 of 4, end of sentence 1 of 4.',
      }),
    },
    {
      id: 'read-the-bars',
      type: 'choice',
      text: `
        Look at the possible next words after “the”. Treat “mat” and “rug” as a pair: picking either one counts.

        **How likely is the pair, compared with “dog”?**
      `,
      figure: catModel({
        static: true,
        alt: 'Five training sentences about a cat and a dog, and a bar for each word that follows “the” in them: cat 4 of 10, dog 3 of 10, mat 2 of 10, rug 1 of 10.',
      }),
      options: [
        { text: 'Equally likely', correct: true },
        { text: 'Less likely than “dog”', why: 'Each alone is less likely. Add the two counts to find the chance of one or the other.' },
        { text: 'More likely than “dog”', why: 'The number of different words is two, but we need the number of times those words follow “the”.' },
      ],
      explain: '“Mat” follows twice and “rug” once. That’s 3 out of 10, the same as “dog”. “Cat” alone is still the most frequent, at 4 out of 10.',
    },
    {
      id: 'count-to-chance',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const set = rng.pick([
          { word: 'red', nexts: ['car', 'apple', 'light'] },
          { word: 'big', nexts: ['dog', 'house', 'city'] },
          { word: 'good', nexts: ['morning', 'idea', 'night'] },
          { word: 'my', nexts: ['friend', 'phone', 'bike'] },
        ]);
        const total = rng.pick([10, 20, 25, 50]);
        const c3 = rng.int(1, Math.floor(total / 5));
        const c2 = rng.int(c3 + 1, Math.floor((total - c3) / 2) - (((total - c3) % 2 === 0) ? 1 : 0));
        const counts = [total - c2 - c3, c2, c3];
        const which = rng.int(0, 2);
        const answer = Math.round((counts[which] * 100) / total);
        return {
          text: `
            A next-word model is built by counting. In its training text the word **“${set.word}”** occurs **${total} times**. It is followed by

            - “${set.nexts[0]}” ${counts[0]} times,
            - “${set.nexts[1]}” ${counts[1]} times,
            - “${set.nexts[2]}” ${counts[2]} ${counts[2] === 1 ? 'time' : 'times'}.

            **What chance does the model give “${set.nexts[which]}” after “${set.word}”?**
          `,
          answer,
          unit: '%',
          wrong: [
            [counts[which], `${counts[which]} is the count. The chance is that count as a share of all ${total} times “${set.word}” occurs.`],
            [100 / 3, 'The three words are not equally likely: the counts differ.'],
            ...(answer === 50 ? [] : [[100 - answer, `That is the chance of anything *except* “${set.nexts[which]}”.`]]),
          ],
          hints: [`How many of the ${total} times is “${set.word}” followed by “${set.nexts[which]}”?`, `All ${total} times together make 100%, so each time is worth 100 ÷ ${total} = ${100 / total}%. Now count ${counts[which]} of them.`],
          explain: `${counts[which]} ÷ ${total} = ${counts[which] / total}, and times 100 that is ${answer}%. A quick way by hand: each of the ${total} times is worth ${100 / total}%, and ${counts[which]} × ${100 / total} = ${answer}.`,
        };
      },
    },
    {
      id: 'write-something-new',
      type: 'interact',
      attempts: 6,
      title: 'Can a model write a new line?',
      text: `
        Tap a bar to add that word. “Model picks” draws one according to the chances on the bars.

        **Make a new line of at least four words, ending with a full stop.** It must differ from all five training sentences. You can use Undo to change a word.
      `,
      widget: catModel({
        temperature: false, starters: false,
        alt: 'The five training sentences, the text so far, and bars for the possible next words.',
      }),
      check: (s) => {
        if (s.novel && s.text.length >= 5) return true;
        if (s.novel) return 'That line is new. Undo the full stop and build a line with at least four words.';
        if (s.copied) return 'That sentence is in the training text, word for word. Use Undo to take a different turn.';
        if (s.full) return 'That one never reached a full stop. Start over.';
        return 'Keep adding words until the sentence ends with a full stop.';
      },
      solution: { text: ['the', 'dog', 'sat', 'on', 'the', 'rug', '.'] },
      hints: [
        'Follow one training sentence for a few words, then switch to another at a word they share, such as “the” or “sat”.',
        'For example: the · dog · sat · on · the · rug · end.',
      ],
      explain: `
        The model can write “the dog sat on the rug.” Only the cat sat on the rug in the training text. After “the”, either “mat” or “rug” is possible, whoever sat down.

        It can also write “the cat sat on the dog saw the mat.” Every pair of neighbours occurred in the training text. The one-word context loses track of how the sentence began.
      `,
    },
    {
      id: 'no-randomness',
      type: 'interact',
      graded: false,
      attempts: 6,
      title: 'Follow the most frequent word',
      text: `
        Set the randomness slider to **0**. This makes the model choose the most frequent next word each time. Moving the slider starts a fresh trial.

        **Press “Model picks” until the display reaches eight words.** Watch what happens after the second “the”.
      `,
      widget: catModel({
        temperature: { min: 0, max: 2, step: 0.5, value: 1 }, starters: false,
        maxWords: LOOP.length, pick: false, restartOnTemperature: true,
        alt: 'The toy language model with a slider for randomness.',
      }),
      check: (s) => {
        if (s.temperature !== 0) return 'Move the slider to 0. That restarts the trial.';
        if (s.full && s.modelPicks === LOOP.length - 1 && LOOP.every((w, i) => s.text[i] === w)) return true;
        return 'Keep pressing “Model picks” until you have eight words.';
      },
      solution: { temperature: 0, text: LOOP, modelPicks: LOOP.length - 1 },
      explain: `
        The model repeats “the cat sat on”. Each time it reaches “the” it makes the same decision. The app stops it at eight words. Left to this rule, this particular model would keep looping.

        A different table could lead straight to a full stop.
      `,
    },
    {
      id: 'teach-temperature',
      type: 'info',
      title: 'How to read the slider',
      text: `
        The randomness setting is called **temperature**. Start with “the”.

        - **At 0** this app always takes “cat”. This is called greedy decoding. If two words tie, the app uses the one seen first.
        - **At 1** we sample according to the counts. Across many trials, expect “cat” about 40 times in 100, “dog” about 30.
        - **Higher still**, the chances get closer together. “Rug” becomes more likely. A missing word still has a count of zero.

        In a chatbot, sampling can give different replies to the same **prompt**, the text you supply. Turning the temperature down does nothing to check the facts.
      `,
      figure: catModel({
        static: true,
        alt: 'The bars after “the” with the randomness at 1: cat 4 of 10, dog 3 of 10, mat 2 of 10, rug 1 of 10.',
      }),
    },
    {
      id: 'zero-randomness',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const set = rng.pick([
          { lead: 'The sky is', words: ['blue', 'grey', 'clear'] },
          { lead: 'I would like a cup of', words: ['tea', 'coffee', 'water'] },
          { lead: 'She opened the', words: ['door', 'window', 'box'] },
        ]);
        const [p1, p2, p3] = rng.pick([[60, 30, 10], [50, 40, 10], [70, 20, 10], [50, 30, 20]]);
        const words = rng.shuffle(set.words);
        const rows = rng.shuffle(words.map((word, i) => [word, [p1, p2, p3][i]]));
        const [asked, chance] = rng.bool() ? [words[0], p1] : rng.pick([[words[1], p2], [words[2], p3]]);
        const greedy = chance === p1 ? 100 : 0;
        return {
          text: `
            After “${set.lead}”, the model gives these chances at temperature 1.

            | Next word | Chance |
            |-----------|-------:|
            ${rows.map(([w, p]) => `| ${w} | ${p}% |`).join('\n            ')}

            **What is the chance of picking “${asked}” at each setting?** At 0 the app uses greedy decoding.
          `,
          template: `At 0 [[${greedy}]]%

            At 1 [[${chance}]]%`,
          hints: ['Greedy decoding always selects the most likely option. At 1, use the table.'],
          explain: `At 0, “${words[0]}” wins with the highest entry (${p1}%). The chance of picking “${asked}” is then ${greedy}%. Sampling at 1 gives “${asked}” its original ${chance}%.`,
        };
      },
    },
    {
      id: 'scale-up',
      type: 'info',
      title: 'How much of the sentence matters?',
      text: `
        Consider “thank you very …” and “the house gets very …”. A one-word table sees “very” both times. A two-word table can distinguish “you very” from “gets very”. But what if one phrase has never appeared in the training text?

        A table can fall back to a shorter match. If “gets very” is missing, it could use the row for “very”. That loses the clue we wanted.

        A neural language model uses learned weights to turn its **context**, the pieces of text available to it, into chances for what comes next. It can combine clues from different examples even when the exact phrase is new. The amount it can take in at once has a limit.
      `,
    },
    {
      id: 'why-not-a-table',
      type: 'choice',
      title: 'A phrase the table has never seen',
      text: `
        Suppose these are the only training lines.

        - we eat red apples
        - we eat red grapes
        - we eat green apples

        The model tries the last two words. If there’s no match, it uses the last word alone.

        **After “they like red”, what chance does it give “grapes”?**
      `,
      options: [
        { text: '0%, because “like red” is missing', why: 'Look at the fallback rule. Which shorter context does it try?' },
        { text: 'One third, from the three lines', why: 'Only two lines contain “red”. The model uses those two.' },
        { text: 'Half, from the two uses of “red”', correct: true },
        { text: '100%, because only grapes follow “red”', why: 'The first line puts “apples” after “red” too.' },
      ],
      explain: 'There’s no entry for “like red”. The row for “red” has one “apples” and one “grapes”. Using that row gives each a chance of 1 in 2. With no fallback, the model would have no prediction for this phrase.',
    },
    {
      id: 'teach-tokens',
      type: 'info',
      title: 'What counts as one piece?',
      text: `
        A **tokenizer** breaks text into pieces called **tokens**. A token can be a word, part of a word, a space or punctuation. The picture shows one possible split.

        For the next exercise our tokenizer uses a fixed list. It takes the longest piece that matches the start of what remains. With “un”, “believ”, “bel”, “iev” and “ably”, it splits “unbelievably” into **un · believ · ably**.

        Other tokenizers use different rules. Some can fall back to tiny pieces called bytes. Some use a special unknown token. The number of tokens in a sentence depends on the system and on the text, including the language.
      `,
      figure: TOKEN_DIAGRAM,
    },
    {
      id: 'tokens',
      type: 'fill',
      review: true,
      gen: (rng) => {
        // Every word is possible both ways. Only the named rule selects the key.
        const [word, short, rest, ending] = rng.pick([
          ['flurbish', 'fl', 'urb', 'ish'],
          ['unlocked', 'un', 'lock', 'ed'],
          ['paperback', 'pa', 'per', 'back'],
          ['replaying', 're', 'play', 'ing'],
          ['redescubre', 're', 'des', 'cubre'],
          ['Haustiere', 'Ha', 'us', 'tiere'],
        ]);
        const joined = rng.bool() ? short + rest : rest + ending;
        const separated = rng.bool();
        const list = rng.shuffle([short, rest, ending, ...(separated ? [] : [joined])]);
        const used = separated ? [short, rest, ending] :
          joined === short + rest ? [joined, ending] : [short, joined];
        const first = rng.shuffle([short, short + rest, rest, word]).map((t) => t === used[0] ? `*${t}` : t);
        const repeats = rng.int(2, 5);
        return {
          text: `
            Break **${word}** into tokens. At each step take the longest piece on the list that matches the start of what remains.

            **List** · ${list.join(' · ')}

            A message repeats this word **${repeats} times**, with one space between copies. Each space costs one extra token. Count the tokens for the entire message.
          `,
          template: `First token [[${first.join('|')}]]

            Tokens for one word [[${used.length}]]

            Message total [[${repeats * used.length + repeats - 1}]]`,
          hints: [
            'Cross off the letters of each token as you use it. Try the longest available match first.',
            'Two copies need one space. Three copies need two spaces.',
          ],
          explain: `The split is **${used.join(' · ')}**. Each word uses ${used.length} tokens. There are ${repeats - 1} gaps between ${repeats} copies. The total is ${repeats} × ${used.length} + ${repeats - 1} = ${repeats * used.length + repeats - 1}. Other tokenizers can split this differently.`,
        };
      },
    },
    {
      id: 'teach-lm-training',
      type: 'info',
      title: 'What does the network learn?',
      text: `
        A common first stage, **pretraining**, uses text as a source of prediction problems.

        :::example One prediction in “Thank you very much”
        1. Give the model “Thank you very”. Keep the next token hidden: “ much”, including the space.
        2. The model assigns probabilities to the next token. Say “ much” gets 20%.
        3. Score the prediction using the probability of the token that really followed. Giving it 20% incurs more loss, or training error, than giving it 80%.
        4. Average the losses for many predictions. Use gradient descent to update the network’s weights.
        :::

        This task rewards predicting the recorded text, even if it contains a factual mistake.

        During ordinary generation the model uses its trained weights to choose a token, adds it to the context and predicts again. It may produce a new sentence or repeat one it memorised.
      `,
    },
    {
      id: 'training-a-language-model',
      type: 'order',
      review: true,
      text: 'Arrange one training update for a model predicting the next token at many positions in a batch of text. Begin by preparing examples.',
      items: [
        'Pair each context with the token that follows it in the text',
        'Pass the contexts through the network to predict token probabilities',
        'Use the probabilities assigned to the observed tokens to compute average loss',
        'Calculate how that loss changes with each adjustable weight',
        'Use those slopes to update the weights',
      ],
      labels: ['First', 'Last'],
      explain: `
        The training text supplies the target tokens. Predictions let us measure loss. The loss lets us calculate slopes for the update.

        To turn such a model into a chatbot, developers often train it further on example conversations and on people’s ratings of its replies.

        When the trained network generates a reply, it has no answer key for the rest of your conversation. It can choose a new token without updating the weights.
      `,
    },
    {
      id: 'model-facts',
      type: 'multi',
      review: true,
      text: 'A chatbot uses a trained next-token model with no search tools. It writes two different replies to the same question. Which explanations or conclusions fit?',
      options: [
        { text: 'Sampling can give different first tokens at the same settings.', correct: true },
        { text: 'A different first token can change the probabilities for the second.', correct: true },
        { text: 'Different replies show that the model updated its weights between runs.', why: 'Training changes weights. Sampling can change a reply with the same weights.' },
        { text: 'An exact match to a book passage would rule out next-token generation.', why: 'A model can memorise passages. An exact match can also occur with common phrases.' },
        { text: 'A more likely next token must make the sentence more accurate.', why: 'A frequent error in the training text can be easy to predict.' },
      ],
      explain: 'A first reply might start with “Yes”, a second with “It”. From then on the two contexts differ. The words can change while the network’s weights stay fixed. Establishing which reply is accurate takes separate evidence.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A friend asks how a chatbot can give two different answers without learning anything new in between. Explain in two or three sentences. Include what stays fixed and what can change.',
      model: 'The network uses its learned weights to predict possible next tokens from the available text. Sampling can pick different tokens from those probabilities. Each pick becomes part of the next prediction’s context, so replies can diverge even with the same weights.',
    },
  ],
  recap: [
    'A count model may lack an entry for a new phrase. A neural model can combine clues learned from many contexts.',
    'A **token** is a piece of text. A word may use several tokens.',
    'Training adjusts weights to reduce prediction errors. Ordinary generation can produce different replies with fixed weights.',
    '**Temperature** changes how likely tokens are to be picked. It does not measure factual accuracy.',
  ],
  next: 'Next: why a machine that predicts so well can still be confidently wrong.',
};
