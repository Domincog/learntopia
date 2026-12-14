// How to Learn Anything · Lesson 2 · Pull, Don't Push

export default {
  id: 'retrieval',
  steps: [
    {
      id: 'hook',
      type: 'interact',
      mode: 'predict',
      title: 'Read it again, or close the book?',
      text: `
        Two groups of students studied the same short science text.

        - **Group A** read it four times.
        - **Group B** read it once, then closed it and wrote down everything they could remember — three times.

        A week later both groups took a test. **Drag the bars** to show how much you think each group remembered.
      `,
      widget: {
        type: 'bars', adjust: true, step: 5, yMax: 100, yStep: 20, unit: '%', yLabel: 'remembered after a week',
        data: [
          { label: 'A: read it\n4 times', value: 50, color: 'gray' },
          { label: 'B: read once,\nrecalled 3 times', value: 50, color: 'orange' },
        ],
        alt: 'Two adjustable bars: group A, who read the text four times, and group B, who read it once and recalled it three times.',
      },
      check: (s) => s.values[0][1] > s.values[0][0],
      solution: { values: [[40, 60]] },
      explain: `
        In the original experiment (Roediger & Karpicke, 2006) the re-readers remembered about **40%**.
        The students who practised *recalling* remembered about **61%**. Those are group averages on a test a week later.
      `,
    },
    {
      id: 'twist',
      type: 'info',
      title: 'When was the test?',
      text: `
        The researchers also tested some students after **five minutes**. At that point the re-readers were *ahead*.

        Compare the bars for the test a week later. The group that had practised recalling the text now remembered more. Which test would you use to judge how well the methods lasted?
      `,
      figure: {
        type: 'bars', yMax: 100, yStep: 20, unit: '%', yLabel: 'remembered',
        categories: ['After 5 minutes', 'After 1 week'],
        series: [
          { name: 'Read 4 times', color: 'gray', values: [83, 40] },
          { name: 'Read once, recalled 3 times', color: 'orange', values: [71, 61] },
        ],
        alt: 'Bar chart. After 5 minutes: re-readers 83 percent, recallers 71 percent. After 1 week: re-readers 40 percent, recallers 61 percent.',
        caption: 'Results from Roediger & Karpicke (2006), Experiment 2.',
      },
    },
    {
      id: 'confidence',
      type: 'choice',
      text: 'The re-readers had just seen every sentence four times. Students who tried to recall the passage with the book closed could see which details they had missed. Which group might expect a higher score if they judged by how familiar the passage felt?',
      options: [
        { text: 'Group A, the re-readers', correct: true },
        { text: 'Group B, who practised recalling', why: 'Recalling felt hard, so these students felt *less* sure, even though they had learned more.' },
        { text: 'Both were equally confident', why: 'There was a clear difference, and it pointed the wrong way.' },
      ],
      explain: 'The re-readers expected to do better. Seeing a sentence again can make it feel easy to remember. Psychologists call this the *illusion of fluency*. Try finishing the sentence with the page covered.',
    },
    {
      id: 'words',
      type: 'info',
      title: 'Try it on yourself',
      text: `
        Here are four made-up words. Read them **once**, carefully. You will need them in a moment.

        - **blick** — a spark too small to see
        - **wug** — a bird that walks backwards
        - **dax** — to sneeze very quietly
        - **fep** — the smell of rain on warm ground
      `,
      cta: 'I have read them',
    },
    {
      id: 'recall-1',
      type: 'match',
      graded: false,
      text: 'No peeking. **Match each word to its meaning.**',
      pairs: [
        ['blick', 'a spark too small to see'],
        ['wug', 'a bird that walks backwards'],
        ['dax', 'to sneeze very quietly'],
        ['fep', 'the smell of rain on warm ground'],
      ],
      explain: `
        Which pairs came to mind straight away? Which took a moment?
        The original list was hidden, so you had to look for each pair in your memory.
      `,
    },
    {
      id: 'teach-pull',
      type: 'info',
      title: 'Pull, don’t push',
      text: `
        Pulling an answer out of your own memory is called **retrieval practice**.
        It is the learning strategy Group B used each time they closed the book.
        If you had to search for a word, that is normal. Recalling it can make it easier to find next time.

        | | What happens | Example |
        |---|---|---|
        | **Pull** | The answer is hidden and you produce it | Cover the page, say what was on it, then check |
        | **Push** | The answer goes past your eyes again | Read the page once more |

        Group A kept the answers in view. Which row describes their study sessions?
      `,
    },
    {
      id: 'sort',
      type: 'bucket',
      review: true,
      text: 'Some study habits **pull** knowledge out of your head. Others just **push** it past your eyes again. Sort these.',
      buckets: ['Pull (retrieval)', 'Push (re-exposure)'],
      items: [
        { text: 'Close the book and write down what you remember', bucket: 0 },
        { text: 'Answer practice questions', bucket: 0 },
        { text: 'Explain it to a friend from memory', bucket: 0 },
        { text: 'Flashcards: answer before you flip', bucket: 0 },
        { text: 'Re-read the chapter', bucket: 1 },
        { text: 'Highlight the key sentences', bucket: 1, why: 'Highlighting keeps your eyes on the page, but nothing is being recalled.' },
        { text: 'Copy out your notes neatly', bucket: 1, why: 'Copying can be done without thinking about the meaning at all.' },
        { text: 'Watch the lecture a second time', bucket: 1 },
      ],
      explain: 'The pull habits all have one thing in common: for a moment, the answer is **not in front of you** and you have to produce it.',
    },
    {
      id: 'teach-errors',
      type: 'info',
      title: 'What to do after a miss',
      text: `
        What if your answer is **wrong**? An attempt followed by feedback can help you remember better than another reading. The important part is to **see the correct answer**, find where you went off course and try again later.

        For example, you put an event in the wrong century. Check its date, connect it to another event you know and put both on a timeline tomorrow with your notes closed.

        :::note Trying a problem before instruction
        A different approach asks people to explore a problem, then teaches them how to solve it. A review found benefits for understanding and transfer, with little or no benefit for procedures or for younger pupils in the studies examined (Sinha & Kapur, 2021).
        :::

        Most lessons here open with **one** guess. This is ungraded. Look for a short "Learn" screen before you are asked to apply a new idea.
      `,
    },
    {
      id: 'errors',
      type: 'choice',
      review: true,
      text: 'When listing three causes of an event from memory you replace one with a later consequence. What would help you correct the mix-up and check that the correction has lasted?',
      options: [
        { text: 'Copy the correct list twice with your notebook open', why: 'A copy can be accurate while the confusion is still there.' },
        { text: 'Check the timeline, then rebuild it tomorrow from memory', correct: true },
        { text: 'Repeat your list tomorrow before consulting a source', why: 'That leaves the mistake uncorrected until tomorrow. Check it now.' },
        { text: 'Read the account until all four events look familiar', why: 'You could recognise every event and still mix up causes and consequences.' },
      ],
      explain: 'Find out which event came afterwards and why it cannot have caused the earlier one. Then close the source. Recreating the order after a gap tests whether the correction stuck.',
    },
    {
      id: 'plan',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { topic: 'chapter 5', event: 'tomorrow’s quiz' },
          { topic: 'a list of 20 vocabulary words', event: 'a test on Friday' },
          { topic: 'the steps of a lab procedure', event: 'a practical exam' },
          { topic: 'your notes on the French Revolution', event: 'an essay test' },
        ]);
        const mins = rng.pick([20, 30, 40]);
        return {
          text: `You have **${mins} minutes** to prepare for ${scene.event} on ${scene.topic}. Which plan shows you what you can already produce without prompts and helps you fix gaps?`,
          options: [
            { text: 'Read twice, pausing to mark unfamiliar phrases', why: 'You have identified hard passages. What can you recall with the text covered?' },
            { text: 'Read, cover, recall and check your answer', correct: true },
            { text: 'Highlight each key point and compare it with the text', why: 'The key points remain visible the whole time.' },
            { text: 'Write from memory, then move to a new topic', why: 'That tests recall, but how will you find and correct a mistake?' },
          ],
        };
      },
      explain: 'Read once, then **retrieve and check**. The checking matters: it tells you exactly what to look at again.',
    },
    {
      id: 'recall-2',
      type: 'short',
      text: 'From memory, type the made-up word that meant **“to sneeze very quietly”**.',
      answers: ['dax', 'to dax'],
      hints: ['It starts with d and has three letters.'],
      wrong: {
        blick: 'A *blick* was a spark too small to see. Try the verb.',
        wug: 'A *wug* was a bird that walks backwards. Try the verb.',
        fep: '*Fep* was the smell of rain on warm ground. Try the verb.',
      },
      explain: 'The word was *dax*. Earlier you saw the words and matched them to their meanings. This time the meaning was your only starting clue.',
    },
    {
      id: 'number',
      type: 'choice',
      text: 'A trainee needs to name a part when a customer describes what it does. She can already match all twelve names to a list of descriptions. What would be the closest check a week from now?',
      options: [
        { text: 'Give her each name and ask what the part does', why: 'That tests the reverse direction. What will the customer actually give her?' },
        { text: 'Read a new description and ask for the name', correct: true },
        { text: 'Ask her to match the names to a shuffled list', why: 'The list still supplies the names. She can get the last pair by elimination.' },
        { text: 'Ask her to list all twelve names from memory', why: 'She could recall all the names and still choose the wrong part.' },
      ],
      explain: 'Start with the clue she’ll get at work. A new description tests whether she can recognise the function in different words and retrieve the name without a list.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A study group compares recall practice with re-reading. **Which conclusions are reasonable?**',
      options: [
        { text: 'A quiz can change how much you remember later', correct: true },
        { text: 'A passage can feel familiar while key ideas are hard to recall', correct: true },
        { text: 'The best score five minutes later identifies the best method for next week', why: 'The order can reverse after a longer delay.' },
        { text: 'An incorrect guess makes the correct answer harder to learn even with feedback', why: 'An attempt followed by a correction can help. Check again after a gap.' },
      ],
      explain: 'For a fair comparison, give both groups a new test after the delay you care about. Check what they can produce without the passage in front of them.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Think of something you are learning right now.

        **What is one way you could turn re-reading it into retrieval?**
      `,
      model: `
        Anything where the answer is hidden for a moment: cover your notes and write down the main points;
        turn headings into questions and answer them aloud; do the practice problems with your notes
        closed; explain the idea to someone else. Then check what you missed.
      `,
    },
  ],
  recap: [
    'Recalling an idea strengthens it far more than reading it again.',
    'Re-reading feels effective because the page looks familiar. Familiar is not the same as learned.',
    'A wrong attempt followed by the right answer still helps you learn.',
    'Good habits hide the answer for a moment: self-quizzing, practice problems, explaining from memory.',
  ],
  next: 'Next: why practice that feels messy can beat practice that feels smooth.',
};
