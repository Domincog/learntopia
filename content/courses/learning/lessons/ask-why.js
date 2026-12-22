// How to Learn Anything · Lesson 5 · Ask Why

// One line, so it can be dropped into the indented step texts below.
const PASSAGE = '> First the container is filled, though not to the top. Then comes a wait, which ends with a click or a whistle. What was dry goes in next, usually wrapped in something that holds it together. Now timing matters: too short and the result is weak, too long and it turns bitter. Some people add a splash of white at the end. Others think that ruins it.';

export default {
  id: 'ask-why',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Three ways to learn a fact',
      text: `
        Students were given a list of odd little facts to learn, such as:

        > The hungry man got into the car.

        - **Group A** simply read each sentence.
        - **Group B** read each sentence with a reason attached: *…to drive to a restaurant.*
        - **Group C** got no reason. They had to answer one question about each sentence: *"Why would that man do that?"*

        Later, everyone was asked which man did what. **Which group remembered the most?**
      `,
      shuffle: false,
      options: [
        { text: 'Group A, who just read the sentences' },
        { text: 'Group B, who were given a reason' },
        { text: 'Group C, who had to think of a reason', correct: true },
        { text: 'All three did about the same' },
      ],
      explain: 'The students who thought of their own reasons remembered more in this experiment (Pressley and colleagues, 1987). Thinking about the restaurant connects being hungry to driving. The story is one possible link. Check a source before accepting a reason as fact.',
    },
    {
      id: 'passage',
      type: 'info',
      title: 'Read this once',
      text: `
        Read this short passage **once**, at your normal speed. You will be asked about it.

        ${PASSAGE}
      `,
      cta: 'I have read it',
    },
    {
      id: 'passage-rate',
      type: 'choice',
      mode: 'predict',
      text: 'No looking back. **How much of that passage could you repeat to someone right now?**',
      shuffle: false,
      options: [
        { text: 'Most of it' },
        { text: 'Some of it' },
        { text: 'Hardly any of it' },
      ],
      explain: 'What did you think was in the container? Keep that answer in mind as you read the passage with a title.',
    },
    {
      id: 'passage-title',
      type: 'info',
      title: 'Now read it again',
      text: `
        The passage has a title: **Making a cup of tea.**

        ${PASSAGE}

        “A splash of white” may now suggest milk. Connecting a detail to a familiar routine gives it a meaning you can use to remember it.

        In an experiment with an ambiguous passage, knowing the topic **before** reading helped people remember more (Bransford & Johnson, 1972). Here you also read the passage twice, so a change in your own memory could have more than one cause.
      `,
    },
    {
      id: 'baker',
      type: 'choice',
      text: `
        Two groups are shown the same photo of a stranger.

        - One group is told: *his name is Baker.*
        - The other is told: *he is a baker.*

        Later they see the photo again. Think about which version of the word has more to
        attach to. **Which group is more likely to remember the word?**
      `,
      options: [
        { text: 'The group told that he is a baker', correct: true },
        { text: 'The group told that his name is Baker', why: 'A name may remind you of someone. Which meaning brings several clues about a stranger’s work?' },
        { text: 'No difference: it is the same word', why: 'Same word, very different results. What differs is how many other things the word connects to.' },
      ],
      explain: 'People often remember the job better than the name (McWeeny and colleagues, 1987). A baker brings to mind flour, ovens and early mornings. Any of those could help you find the word again. The same word as a surname may give you fewer clues.',
    },
    {
      id: 'elaboration',
      type: 'info',
      title: 'Elaboration',
      text: `
        Building those connections on purpose is called **elaboration**. Here are questions to try.

        - **Why** is this true? Why this way and not another?
        - **How** does it connect to something I already know?
        - What would be an **example** from my own life?
        - What would happen **if** I changed one part?

        You can ask them of a single fact, of each line of a text, or of each step of a
        worked solution.

        Check your answer against the text or another reliable source. It is possible to invent a convincing reason that happens to be wrong.
      `,
    },
    {
      id: 'sort',
      type: 'bucket',
      review: true,
      text: 'Which activities require you to add a connection? Which can you do using just the wording on the page?',
      buckets: ['Builds connections', 'Uses supplied words'],
      items: [
        { text: 'Asking yourself why a rule works', bucket: 0 },
        { text: 'Inventing your own example of a new idea', bucket: 0 },
        { text: 'Comparing a new idea with one you already know', bucket: 0 },
        { text: 'Explaining each step of a worked solution to yourself', bucket: 0 },
        { text: 'Writing a definition out three times', bucket: 1, why: 'You can copy a sentence perfectly without thinking about what it means.' },
        { text: 'Reading the summary again', bucket: 1 },
        { text: 'Highlighting the key terms', bucket: 1 },
        { text: 'Memorising the textbook wording exactly', bucket: 1, why: 'You might understand every word. Reciting them alone does not show how the ideas connect.' },
      ],
      explain: 'The connecting habits all make you produce something the page did not give you: a reason, an example, a comparison.',
    },
    {
      id: 'teach-self-explain',
      type: 'info',
      title: 'Explain it to yourself',
      text: `
        Stopping after a step to ask how it follows is called **self-explanation**. In a study of a text about the heart, students prompted to explain sentences understood more than those who read the text twice (Chi and colleagues, 1994).

        A useful explanation **adds something the text did not say**. Give a reason, then check that the extra link makes sense.

        :::example
        *A wet towel dried faster when it was spread out.*

        - “Spreading it out made it dry sooner” **restates** the observation.
        - “More of the wet cloth was exposed to air, so water could evaporate from more of it at once” **explains** it. That reason also suggests why a folded towel might stay damp inside.
        :::
      `,
    },
    {
      id: 'heart',
      type: 'choice',
      title: 'Tracing the blood supply',
      text: `
        Muscles use oxygen carried by blood. In the lungs, blood picks up oxygen from the air we breathe.

        > Blood returning from the body enters the right side of the heart, which pumps it to the lungs. It returns to the left side, which pumps it out to the body.

        Which sentence explains **why the trip to the lungs matters**?
      `,
      options: [
        { text: 'It replaces oxygen the body has used', correct: true },
        { text: 'It takes blood from the right side to the left', why: 'That traces the route. What changes in the blood on the way?' },
        { text: 'The lungs sit close to the heart in the chest', why: 'Location alone cannot explain the purpose of this trip.' },
        { text: 'It brings oxygen from the muscles to the lungs', why: 'The muscles use oxygen. Check which way the oxygen moves in the lungs.' },
      ],
      explain: 'Connect two facts. The muscles take oxygen from the blood. In the lungs, oxygen moves into the blood again. That explains why simply sending the blood straight back to the muscles would be a problem.',
    },
    {
      id: 'best-move',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          {
            fact: 'that metal expands when it is heated',
            move: 'Ask why a metal jar lid might loosen under hot water',
          },
          {
            fact: 'that the French word for "book" is *livre*',
            move: 'Picture a library full of *livres*',
          },
          {
            fact: 'that plants take in carbon dioxide from the air',
            move: 'Ask where the carbon in a growing tree comes from',
          },
          {
            fact: 'that yeast makes bread dough rise by giving off gas',
            move: 'Ask what made the small holes in a slice of bread',
          },
        ]);
        return {
          text: `You have just read ${scene.fact}. **Which move connects the new information to something else you know?**`,
          options: [
            { text: scene.move, correct: true },
            { text: 'Read the sentence again until it feels familiar', why: 'Familiar is not the same as learned: nothing new is being connected.' },
            { text: 'Copy the sentence under the heading for this lesson', why: 'You can copy it without finding a connection.' },
            { text: 'Mark the key words and read the sentence aloud', why: 'That draws attention to the words. What other fact or example helps explain them?' },
          ],
        };
      },
      explain: 'A useful link gives you another route back to the fact. Ask whether you have seen an example, know a related word or can say why it happens.',
    },
    {
      id: 'teach-expect',
      type: 'info',
      title: 'Study as if you had to teach it',
      text: `
        What happens if you prepare to teach a passage but never give the lesson?

        In one experiment, two groups studied the same passage for the same time.

        - One group was told they would be **tested** on it.
        - The other was told they would have to **teach** it to someone else.

        In the end nobody taught anything: both groups simply took the same test. The group
        that had **expected to teach** remembered more of the passage, and in better order
        (Nestojko and colleagues, 2014).
      `,
    },
    {
      id: 'teach',
      type: 'choice',
      text: 'Priya has 20 minutes to study a chapter and nobody to teach. **Which start copies what helped readers in the experiment?**',
      options: [
        { text: 'Read it as if she must explain it to a friend tomorrow', correct: true },
        { text: 'Read it as if she will be tested on it tomorrow', why: 'That is what the other group expected. They remembered less of the passage.' },
        { text: 'Ask a friend to explain the chapter to her first', why: 'Nobody explained anything in the experiment. What differed was what the readers expected to do.' },
        { text: 'Give herself twice as long to read it', why: 'Both groups had the same study time.' },
      ],
      explain: 'The group that expected to teach remembered more, even though nobody taught in the end. While she reads, Priya can ask what she would say first and what her friend might ask. The experiment does not show exactly why expecting to teach helped.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A handbook says that a wider snowshoe spreads the same weight over a larger area. Which notes **use that link** to explain or predict something?',
      options: [
        { text: 'For the same person, a narrow heel concentrates weight on fewer patches', correct: true },
        { text: 'A wider snowshoe has a larger surface in contact with the snow', why: 'This restates the change in area. What follows from having the same weight on a larger surface?' },
        { text: 'With less weight on each patch of snow, the shoe should sink less', correct: true },
        { text: 'Snowshoes must spread the weight because they are used in snow', why: 'Where a shoe is worn does not explain how its width changes the load.' },
      ],
      explain: 'Imagine marking off equal squares under the shoe. The same weight is shared by more squares, so each square supports less. That helps explain the heel comparison and predicts how far the shoe sinks in the same snow.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Pick one fact or idea you have learned recently, in any subject.

        **Write one "why" or "how" question about it, and answer it as well as you can.**
      `,
      model: 'Why does a metal jar lid sometimes loosen under warm water? Heating can make the lid expand slightly. I’d check whether the lid and glass warm up or expand at different rates before claiming that explains this jar.',
    },
  ],
  recap: [
    'Connecting a new idea to something familiar can give you another way to remember it.',
    'Try explaining a step in your own words. See what your explanation predicts if one condition changes.',
    'Practise explaining the idea to someone new. Check any links you had to guess.',
  ],
  next: 'Try remembering twelve letters, first in a row and then in familiar words.',
};
