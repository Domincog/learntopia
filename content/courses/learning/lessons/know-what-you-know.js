// How to Learn Anything · Lesson 4 · Know What You Know
import { r } from '../../../kit.js';

export default {
  id: 'know-what-you-know',
  steps: [
    {
      id: 'quiz',
      type: 'interact',
      graded: false,
      title: 'How sure are you?',
      text: `
        A quick experiment. Eight statements, each true or false.

        For each one, give your answer **and say how sure you are**. Be honest: the confidence
        is the interesting part.
      `,
      widget: {
        type: 'calibration',
        alt: 'A confidence quiz of eight true-or-false statements.',
        items: [
          { text: 'Venus takes longer to spin once on its axis than to orbit the Sun.', answer: true, why: 'Venus takes about 243 Earth days to spin once, but only about 225 to orbit the Sun.' },
          { text: 'Humans use only about 10% of their brains.', answer: false, why: 'Brain scans show activity throughout the brain. The 10% figure is a myth.' },
          { text: 'An octopus has three hearts.', answer: true, why: 'Two pump blood through the gills and one pumps it around the body.' },
          { text: 'Lightning never strikes the same place twice.', answer: false, why: 'Tall buildings are struck many times a year.' },
          { text: 'Botanically speaking, a banana is a berry.', answer: true, why: 'To a botanist, bananas are berries — and strawberries are not.' },
          { text: 'The Great Wall of China is easy to see from the Moon with the naked eye.', answer: false, why: 'From the Moon no individual human structure can be seen with the naked eye.' },
          { text: 'Sound travels faster through water than through air.', answer: true, why: 'Roughly 1,480 metres per second in water, against about 340 in air.' },
          { text: 'Goldfish have a memory of only a few seconds.', answer: false, why: 'Goldfish can be trained and remember what they learned for months.' },
        ],
      },
      check: (s) => s.done || 'Answer all eight statements to see your results.',
      solution: { done: true },
      explain: 'Compare each confidence rating with the fraction you got right. With only eight questions, one mistake can change a bar a lot. Is there an answer you were sure of that surprised you?',
    },
    {
      id: 'calibration',
      type: 'info',
      title: 'Calibration',
      text: `
        Someone is **well calibrated** when their confidence matches their results over many attempts. Of the things they feel 90% sure about, around 90% turn out right.

        **Overconfidence** means your confidence runs ahead of your results. If you skip every question that feels familiar, the ones you regularly get wrong may never get another look.
      `,
    },
    {
      id: 'zipper-before',
      type: 'choice',
      mode: 'predict',
      title: 'A second experiment',
      text: 'Picture a zip on a coat or a bag. **How well do you understand how a zip works?**',
      shuffle: false,
      options: [
        { text: 'Well — I could explain it step by step' },
        { text: 'Roughly — I get the general idea' },
        { text: 'Not really' },
      ],
    },
    {
      id: 'zipper-explain',
      type: 'reflect',
      text: `
        Then explain it. **Exactly what does the slider do to the two rows of teeth**
        to lock them together — and to pull them apart again?
      `,
      placeholder: 'Describe the mechanism step by step…',
      model: `
        Each tooth has a small bump on top and a matching hollow underneath. The slider is a
        Y-shaped channel: the two rows enter the wide end at an angle, and the narrowing channel
        presses each tooth into the gap between two teeth on the other side, so every bump sits
        in the hollow of the tooth above it. Once straight, the teeth cannot separate. Unzipping
        runs a wedge inside the slider between the rows, tilting the teeth apart one at a time.
      `,
    },
    {
      id: 'zipper-after',
      type: 'choice',
      mode: 'predict',
      text: 'After trying to explain it, **how well do you understand how a zip works?**',
      shuffle: false,
      options: [
        { text: 'Well — I could explain it step by step' },
        { text: 'Roughly — I get the general idea' },
        { text: 'Not really' },
      ],
      explain: 'Compare your two ratings. If you got stuck, was it at the point where the teeth meet, or when they come apart? The gap tells you what to look at next.',
    },
    {
      id: 'teach-depth',
      type: 'info',
      title: 'Familiar is not the same as understood',
      text: `
        Familiar things feel understood until we try to explain them. Psychologists call this
        the **illusion of explanatory depth** (Rozenblit & Keil, 2002).

        **Recognising** a diagram tells you that you’ve seen it before. **Producing** a description of what moves and why, with the diagram out of sight, is a better test of whether you could explain it to someone else.

        | Only a feeling | Real evidence |
        |---|---|
        | "I have seen this before" | You recall it with your notes closed |
        | "This makes sense as I read it" | You explain it, or use it on a new problem |

        Trying to explain is a test you can run on yourself at any time.
      `,
    },
    {
      id: 'best-test',
      type: 'choice',
      review: true,
      text: 'You can follow an example of a discount calculation. What gives you the strongest evidence that you can use it yourself?',
      options: [
        { text: 'Work out a new price and explain it with the example closed', correct: true },
        { text: 'Recognise the formula when it appears beside the price', why: 'A familiar formula may be the wrong one for this question.' },
        { text: 'Follow the teacher’s solution and see why each line works', why: 'This is a useful first step. Next supply the steps yourself.' },
        { text: 'Read yesterday’s notes and spot the most important line', why: 'Can you produce that line when you need it without the page?' },
      ],
      explain: 'With a different price and the example closed, you have to choose the operation and carry it out. Explaining the result helps expose a lucky answer.',
    },
    {
      id: 'evidence',
      type: 'bucket',
      review: true,
      text: 'Which examples show someone using an idea without the study material in view?',
      buckets: ['Used it independently', 'Still need a check'],
      items: [
        { text: 'You solved a new problem with your notes closed', bucket: 0 },
        { text: 'You answered a friend’s questions from memory', bucket: 0 },
        { text: 'You drew the diagram from memory a week later', bucket: 0 },
        { text: 'The page looks familiar', bucket: 1, why: 'Familiarity comes from seeing something before, not from being able to use it.' },
        { text: 'You have read it three times', bucket: 1 },
        { text: 'The worked example made sense', bucket: 1, why: 'Understanding a solution is easier than finding one.' },
        { text: 'You solved ten problems with the worked example beside you', bucket: 1, why: 'The example could be supplying the method. Try one with it out of sight.' },
      ],
      explain: 'Evidence means you **did** something with the knowledge while it was out of sight. Ten right answers with the example beside you still leave open what happens without it.',
    },
    {
      id: 'teach-percent',
      type: 'info',
      title: 'Put a number on it',
      text: r`
        You can measure your own calibration. Take the answers you gave at one confidence
        level and work out what share of them were right.

        :::example
        You marked 40 answers "fairly sure", and 24 of them were right.

        $24 \div 40 = 0.6$. Multiply by 100 to turn that into a percentage: **60%**, which
        means 60 right in every 100.

        Suppose you meant 75% by "fairly sure". Your 60% result fell 15 percentage points
        below that prediction. You were **overconfident** on this set.
        :::

        One short set can be misleading. Look for a pattern across many answers.
      `,
      figure: {
        type: 'bars', yMax: 100, yStep: 25, unit: '%', yLabel: 'answers correct',
        data: [
          { label: 'Your\nprediction', value: 75, color: 'gray' },
          { label: 'What you\nscored', value: 60, color: 'orange' },
        ],
        alt: 'Two bars. Predicted score of 75 percent. What you scored: 60 percent correct.',
      },
    },
    {
      id: 'percent',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const total = rng.pick([10, 20, 50]);
        const right = Math.round(total * rng.pick([0.6, 0.7, 0.8]));
        const pct = Math.round((right / total) * 100);
        return {
          text: `
            A learner expects to get 95% right when feeling "almost certain". Over a week they marked **${total}** answers that way.
            **${right}** of them were right.

            What percentage of those answers were correct?
          `,
          answer: pct,
          unit: '%',
          wrong: [[100 - pct, 'That is the percentage you got *wrong*.']],
          hints: [`Think of it out of 100. ${total} goes into 100 exactly ${100 / total} times, so multiply the number right by ${100 / total}.`],
          explain: r`$${right} \div ${total} = ${right / total}$, and $${right / total} \times 100 = ${pct}$, so ${pct}%. That falls below the predicted 95%. Look at the confident misses and see whether the gap persists on later sets.`,
        };
      },
    },
    {
      id: 'teach-sweet-spot',
      type: 'info',
      title: 'What to try after a practice set',
      text: `
        Two students score 10 out of 10. One copied the pattern from a worked example. The other solved unfamiliar problems a week later. The scores match, but the second set tells you more about independent use.

        | What happened | What to try next |
        |---|---|
        | You could not start | Study a worked example, then supply one missing step |
        | One mistake keeps returning | Explain that step and try a similar case |
        | A familiar set went smoothly | Try an unfamiliar case after a gap |

        A useful check depends on what you were trying to learn. No single score tells you to move on.
      `,
    },
    {
      id: 'sweet-spot',
      type: 'choice',
      text: 'You got all ten questions right, each with the same diagram and the same method printed above it. How could you check whether you can choose the method yourself?',
      options: [
        { text: 'Time a second attempt on the same set', why: 'Speed on familiar questions leaves the method on the page.' },
        { text: 'Draw each diagram in more detail before applying the rule', why: 'A clearer diagram might help, but the method is still supplied.' },
        { text: 'Mix in unfamiliar cases and remove the headings', correct: true },
      ],
      explain: 'A new case without a method label requires a decision. If that still goes well after a gap, the original score is more convincing.',
    },
    {
      id: 'in-lemma',
      type: 'info',
      title: 'Compare confidence with results',
      text: `
        During **Review** you can say how sure you are before you check an answer. **Progress** shows how often you were right at each confidence level.

        If you miss several questions you marked *Certain*, look for what they have in common. For example, do you keep dividing by the new price instead of the original one?
      `,
    },
    {
      id: 'habits',
      type: 'multi',
      review: true,
      text: 'Lee recognises every worked example but cannot choose a method on a mixed test. Which changes would help Lee practise the missing decision or find out whether it has improved?',
      options: [
        { text: 'Mix similar problems without method labels', correct: true },
        { text: 'Explain the choice before doing the calculation', correct: true },
        { text: 'Try a fresh mixed set next week without notes', correct: true },
        { text: 'Read every solution until the steps look familiar', why: 'The steps already look familiar. Lee needs to decide when to use them.' },
        { text: 'Label each problem with its method before testing Lee', why: 'That supplies the very decision Lee needs to make.' },
      ],
      explain: 'The weakness appears when the method label disappears. A delayed mixed set makes Lee choose again. Explaining each choice shows where it goes wrong.',
    },
    {
      id: 'plan',
      type: 'reflect',
      text: 'Think of a topic that feels familiar. What could you do tomorrow, without your notes, to check your understanding? What mistake would tell you where to start again?',
      placeholder: 'I could check by…',
      minChars: 6,
      model: 'I’ll draw the route from home to the station from memory, then compare it with the map. If I leave out the turn after the bridge, I’ll check the landmark and draw that part again the next day.',
    },
  ],
  recap: [
    'Feeling sure and being right are different. Calibration is how well they match.',
    'Familiar things feel understood until you try to explain them.',
    'Real evidence of knowing: you can recall it, explain it or use it with the source out of sight.',
    'A perfect score on familiar questions is a reason to try a fresh case.',
  ],
  next: 'How can you tell whether an explanation adds anything to the original sentence?',
};
