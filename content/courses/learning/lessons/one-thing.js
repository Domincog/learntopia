// How to Learn Anything · Lesson 7 · One Thing at a Time

export default {
  id: 'one-thing',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Sixteen taps, twice',
      text: `
        In a moment you will tap sixteen tiles, in two different orders.

        - **Round 1:** the numbers 1 to 8, then the letters A to H.
        - **Round 2:** the same tiles, but alternating: 1, A, 2, B, 3, C …

        You know your numbers and your alphabet equally well in both rounds.
        **How will round 2 compare with round 1?**
      `,
      shuffle: false,
      options: [
        { text: 'A little faster: I will have had practice' },
        { text: 'About the same' },
        { text: 'Clearly slower' },
      ],
      explain: 'Keep your guess in mind. The experiment is next, and you are the subject.',
    },
    {
      id: 'experiment',
      type: 'interact',
      graded: false,
      title: 'Run the experiment',
      text: '**Play both rounds.** Go as fast as you can without making mistakes.',
      widget: { type: 'switch-cost', alt: 'A tapping experiment with sixteen tiles, played in two rounds.' },
      check: (s) => s.done || 'Finish both rounds to see your result.',
      solution: { done: true, single: 9, switching: 13.5 },
      explain: 'Compare the two times and the number of mistakes. Did you trade speed for accuracy? The second round can even be faster if you are getting used to the tiles.',
    },
    {
      id: 'switching',
      type: 'info',
      title: 'The cost of switching',
      text: `
        Round two involved **dropping one sequence and picking up the other**. When you go from 4 to D, you have to keep your place in both sequences. Such **switches** can cost time or lead to errors.

        With a single pair of runs you cannot tell how much of the difference came from switching. You also got to practise tapping the tiles in round one.

        Try to spot a similar interruption while reading. After answering a message, do you have to read the last few lines again?
      `,
    },
    {
      id: 'lecture',
      type: 'choice',
      mode: 'predict',
      text: `
        In an experiment, some students in a lecture were asked to do small online tasks on their
        laptops while they took notes. Afterwards everyone was tested on the lecture.

        The multitaskers scored lower. **Who else did?**
      `,
      options: [
        { text: 'Students who could see a multitasker\'s screen from where they sat', correct: true },
        { text: 'Nobody else: it only affects the person doing it' },
        { text: 'Students who took notes on paper' },
        { text: 'Students at the back of the room' },
      ],
      explain: `
        Students who merely had a multitasker's screen **in view** scored clearly lower too
        (Sana, Weston & Cepeda, 2013). Paper notes and distance from the front were not the
        problem. A busy screen in view was.
      `,
    },
    {
      id: 'teach-remove',
      type: 'info',
      title: 'Reducing interruptions',
      text: `
        Decide in advance which interruptions you can remove. If a screen keeps drawing your eye, turning it away once may be easier than resisting it every few minutes.

        | Interruption | One possible change |
        |---|---|
        | Phone lighting up | Put it in another room or turn notifications off |
        | A thought you want to keep | Write it down to return to later |
        | Several tasks waiting | Choose one before you sit down |
        | Urge to check messages | Finish the problem first, then check |
      `,
    },
    {
      id: 'protect',
      type: 'bucket',
      review: true,
      text: 'Which of these **protect** your attention, and which **fragment** it?',
      buckets: ['Protects attention', 'Fragments attention'],
      items: [
        { text: 'Phone in another room while you study', bucket: 0 },
        { text: 'Notifications off for the next half hour', bucket: 0 },
        { text: 'Choosing one task before you sit down', bucket: 0 },
        { text: 'Jotting a stray thought on paper, then carrying on', bucket: 0 },
        { text: 'Replying to messages as they arrive', bucket: 1 },
        { text: 'A series playing in the background', bucket: 1 },
        { text: 'A chat window left open "just in case"', bucket: 1, why: 'Even unanswered, it invites a glance every few minutes, and every glance is a switch.' },
        { text: 'Checking your phone "for a second" between problems', bucket: 1, why: 'The second is rarely a second, and part of your attention stays with whatever you saw.' },
      ],
      explain: 'The protecting moves all work the same way: they remove the switch before it can happen, instead of asking you to resist it.',
    },
    {
      id: 'mixing',
      type: 'choice',
      title: 'When does the switch happen?',
      text: 'You want to practise choosing between two methods without interrupting your reasoning. Which plan gives you both?',
      options: [
        { text: 'Switch worksheets each minute, even halfway through a problem', why: 'A timer can interrupt a chain of thought. Use the end of a problem as the signal.' },
        { text: 'Finish one problem before taking a different kind', correct: true },
        { text: 'Do the same type throughout and check messages between steps', why: 'You lose the chance to choose a method and interrupt the working.' },
        { text: 'Start two problems and alternate one line of working on each', why: 'Now you have to remember two unfinished solutions.' },
      ],
      explain: 'In a mixed set, you finish a problem and then decide what the next one calls for. Switching in the middle of a calculation can cost you your place.',
    },
    {
      id: 'rest',
      type: 'info',
      title: 'Breaks and sleep',
      text: `
        If you keep losing your place, try a short **break**. One common routine is 25 minutes of work followed by five minutes away. Adjust it to the task. There is no special threshold at 25 minutes.

        Sleep can help you retain what you studied. In an early experiment, two people learnt lists of syllables and later tried to recall them. They forgot less across a period of **sleep** than across a similar time awake (Jenkins & Dallenbach, 1924).

        That comparison tells us about those lists. It cannot tell you the ideal length of your study session.
      `,
    },
    {
      id: 'night-before',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { event: 'an exam', when: 'nine tomorrow morning' },
          { event: 'a presentation', when: 'ten tomorrow morning' },
          { event: 'your driving theory test', when: 'eight tomorrow morning' },
          { event: 'a job interview with a technical quiz', when: 'nine tomorrow morning' },
        ]);
        const hour = rng.pick(['midnight', 'half past eleven', 'nearly midnight']);
        return {
          text: `It is ${hour}. You have been preparing all evening for ${scene.event} at ${scene.when}, and you are getting tired. **Which option protects both tonight’s rest and tomorrow’s attention?**`,
          options: [
            { text: 'Stop studying and get a normal night’s sleep', correct: true },
            { text: 'Use another three hours to re-read everything', why: 'At this hour the extra reading would cut into the time you have left for sleep.' },
            { text: 'Swap tonight’s sleep for rest after the event', why: 'A night without sleep hits attention and recall hard, which are exactly what tomorrow needs.' },
            { text: 'Set an alarm for an extra session in the night', why: 'That breaks up the rest you are trying to protect.' },
          ],
        };
      },
      explain: 'Sleep can help you retain what you studied. A very late session also costs you rest before the event. Stop here and leave one question to try in the morning.',
    },
    {
      id: 'fixes',
      type: 'match',
      text: 'Match each attention problem with the fix that fits it best.',
      pairs: [
        ['Your phone keeps lighting up', 'Put it in another room'],
        ['A worry keeps popping into your head', 'Write it down and deal with it later'],
        ['After 40 minutes you are reading without taking anything in', 'Take a short break away from the desk'],
        ['You want to check your messages in the middle of a problem', 'Finish the problem first, then check'],
      ],
      explain: 'None of these fixes needs more willpower. Each one changes the situation, so that less willpower is needed.',
    },
    {
      id: 'cost-sum',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const each = rng.pick([1, 2]);
        const times = rng.pick([6, 8, 10, 12, 15]);
        const answer = each * times;
        return {
          text: `
            Suppose every glance at your phone costs you **${each} minute${each === 1 ? '' : 's'}**
            to find your place in a calculation again.

            During one hour of study you glance at it **${times} times**.
            How many minutes of that hour go on getting back into the work?
          `,
          answer,
          unit: 'minutes',
          wrong: [
            [60 - answer, 'That is the time left over. The question asks for the time lost.'],
            [times, each === 1 ? null : `That counts the glances. Each one costs ${each} minutes.`],
          ].filter((w) => w[1]),
          hints: [`${times} glances, ${each} minute${each === 1 ? '' : 's'} each.`],
          explain: `${times} × ${each} = **${answer} minutes**, out of sixty. That is the cost of getting back to work alone. Time spent on the phone would be extra.`,
        };
      },
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'You practise two kinds of problem while messages arrive. Which observations would be consistent with a cost of switching, even if you finish every problem?',
      options: [
        { text: 'You often re-read the last line after a message', correct: true },
        { text: 'You lose your place in a calculation when you answer a call', correct: true },
        { text: 'A glance at a new message leads you to repeat a step', correct: true },
        { text: 'You decide to use a different method for the next problem', why: 'Choosing the next method is part of mixed practice. It shows no cost by itself.' },
        { text: 'You find an error while checking the final result', why: 'A check can reveal a mistake made for any number of reasons.' },
      ],
      explain: 'Look for evidence of having to start a piece of work again after an interruption. Trying a similar set with alerts off would make a stronger comparison.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        What is the **biggest thief of your attention** when you try to learn something?

        **Describe one change to your surroundings that would deal with it.** A change to the
        situation, not a promise to try harder.
      `,
      model: `
        For example:

        - *My phone. From now on it stays in the hallway while I study, and I check it in the break.*
        - *The open browser tabs. I will study in a separate window with only the one tab I need.*

        The best answers remove the temptation instead of relying on resisting it.
      `,
    },
  ],
  recap: [
    'Switching between demanding tasks can cost time or introduce mistakes.',
    'Try removing one interruption and compare your work.',
    'In mixed practice you choose a method between problems while giving each one your attention.',
    'A short break can help you refocus. Sleep can help you retain what you studied.',
  ],
  next: 'Use a cue and a small task to plan your next session.',
};
