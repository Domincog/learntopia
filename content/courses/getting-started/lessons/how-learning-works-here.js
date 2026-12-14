// Welcome to Learntopia · Lesson 1 · How Learntopia Helps You Learn

const INTERLEAVING_SVG = `
  <text x="12" y="18" class="fig-label-sm text-muted">Blocked: all one subject in a row</text>
  <rect x="12" y="28" width="56" height="32" rx="8" class="fill-blue-soft stroke-blue" stroke-width="2"/>
  <text x="40" y="49" text-anchor="middle" class="fig-label-sm text-blue">Math</text>
  <rect x="78" y="28" width="56" height="32" rx="8" class="fill-blue-soft stroke-blue" stroke-width="2"/>
  <text x="106" y="49" text-anchor="middle" class="fig-label-sm text-blue">Math</text>
  <rect x="144" y="28" width="56" height="32" rx="8" class="fill-blue-soft stroke-blue" stroke-width="2"/>
  <text x="172" y="49" text-anchor="middle" class="fig-label-sm text-blue">Math</text>
  <rect x="210" y="28" width="56" height="32" rx="8" class="fill-green-soft stroke-green" stroke-width="2"/>
  <text x="238" y="49" text-anchor="middle" class="fig-label-sm text-green">Body</text>
  <rect x="276" y="28" width="56" height="32" rx="8" class="fill-green-soft stroke-green" stroke-width="2"/>
  <text x="304" y="49" text-anchor="middle" class="fig-label-sm text-green">Body</text>
  <rect x="342" y="28" width="56" height="32" rx="8" class="fill-green-soft stroke-green" stroke-width="2"/>
  <text x="370" y="49" text-anchor="middle" class="fig-label-sm text-green">Body</text>

  <text x="12" y="92" class="fig-label-sm text-orange">Mixed (interleaving): Review &amp; Up Next</text>
  <rect x="12" y="102" width="56" height="32" rx="8" class="fill-blue-soft stroke-blue" stroke-width="2"/>
  <text x="40" y="123" text-anchor="middle" class="fig-label-sm text-blue">Math</text>
  <rect x="78" y="102" width="56" height="32" rx="8" class="fill-green-soft stroke-green" stroke-width="2"/>
  <text x="106" y="123" text-anchor="middle" class="fig-label-sm text-green">Body</text>
  <rect x="144" y="102" width="56" height="32" rx="8" class="fill-orange-soft stroke-orange" stroke-width="2"/>
  <text x="172" y="123" text-anchor="middle" class="fig-label-sm text-orange">World</text>
  <rect x="210" y="102" width="56" height="32" rx="8" class="fill-blue-soft stroke-blue" stroke-width="2"/>
  <text x="238" y="123" text-anchor="middle" class="fig-label-sm text-blue">Math</text>
  <rect x="276" y="102" width="56" height="32" rx="8" class="fill-orange-soft stroke-orange" stroke-width="2"/>
  <text x="304" y="123" text-anchor="middle" class="fig-label-sm text-orange">World</text>
  <rect x="342" y="102" width="56" height="32" rx="8" class="fill-green-soft stroke-green" stroke-width="2"/>
  <text x="370" y="123" text-anchor="middle" class="fig-label-sm text-green">Body</text>
`;

export default {
  id: 'how-learning-works-here',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Take a guess',
      text: 'You finish a lesson today. **What would help you remember it a month from now?**',
      shuffle: false,
      options: [
        { text: 'Re-reading the same lesson three times tonight' },
        { text: 'Trying to recall key ideas on several different days', correct: true },
        { text: 'Watching a long video from start to finish without pausing' },
      ],
      explain: 'Try recalling the idea several times, with days or weeks between attempts.',
    },
    {
      id: 'teach-lessons',
      type: 'info',
      title: 'Help during a lesson',
      text: `
        Try each idea after a short explanation. There are no lives to lose. Missed questions come back at the end.

        - Stuck? Tap **Hint** when it’s available. From the next screen, **Look back** opens earlier examples without losing your answer.
        - If your device supports speech, tap the speaker to hear a screen read aloud. Try tapping **alveoli** to hear how a dotted word sounds.
      `,
    },
    {
      id: 'try-balance',
      type: 'interact',
      graded: false,
      title: 'Try the algebra scales',
      text: 'Tap **Take 1 from each side** until the box is alone on the left pan. How many weights balance it?',
      widget: {
        type: 'balance',
        xValue: 4,
        left: { x: 1, ones: 2 },
        right: { x: 0, ones: 6 },
        ops: ['sub1'],
        alt: 'A balanced scale with one mystery box and two unit weights on the left pan, and six unit weights on the right pan.',
      },
      check: (s) => s.solved || (s.left.ones > 0 ? 'Tap "Take 1 from each side" until no yellow weights remain beside the box.' : false),
      solution: { left: { x: 1, ones: 0 }, right: { x: 0, ones: 4 } },
      hints: ['Press "Take 1 from each side" twice to remove the 2 weights beside the box.'],
      explain: 'Taking two weights off each side keeps the pans level. The box balances four weights.',
    },
    {
      id: 'teach-review',
      type: 'info',
      title: 'When to review',
      text: `
        **Review** saves questions from each lesson. Recalling an idea after a gap helps you remember it. Answer without help and the gap can grow from days to weeks. Your first try sets the date. If you miss a due question, use a hint or mark *Guessing*, it returns tomorrow.

        A new lesson can start with up to two questions due for review. You can skip this warm-up.
      `,
      figure: {
        type: 'memory-curve',
        days: 30,
        strength: 1,
        editable: false,
        reviews: [3, 10],
        alt: 'A forgetting curve over 30 days lifted back to 100 percent by reviews on days 3 and 10, falling more slowly after each review.',
        caption: 'In this example, the curve falls more slowly after each review.',
      },
    },
    {
      id: 'try-curve',
      type: 'interact',
      attempts: 6,
      title: 'Try timing a review',
      text: '**Tap the chart** to place one review. Keep the curve at or above **60%** through day 14.',
      widget: {
        type: 'memory-curve',
        days: 14,
        strength: 1,
        budget: 1,
        threshold: 0.6,
        alt: 'An interactive 14-day memory curve with a red 60 percent line.',
      },
      check: (s) => {
        if (s.ok && s.reviews.length === 1) return true;
        if (s.reviews.length === 0) return 'Tap somewhere on the chart to place your review.';
        if (s.reviews[0] <= 2) {
          return 'Too soon — reviewing right away gives a smaller boost, so recall dips under 60% before day 14. Drag the marker a little to the right.';
        }
        return 'Too late — recall already dropped under 60% before your review. Drag the marker earlier, around day 3 or 4.';
      },
      solution: { reviews: [4] },
      hints: [
        'Tap once on the chart and watch whether any part of the curve turns red below the 60% line.',
        'Days 1 and 2 are too early; day 5 or later is too late. Try placing your review on day 3 or day 4.',
      ],
      explain: 'In this example, reviewing on **day 3 or 4** keeps the curve above the line. In the app, the timing depends on your answers.',
    },
    {
      id: 'check-spacing',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [situation, answer, reason] = rng.pick([
          ['You missed a question in Review, then got it right at the end.', 'Tomorrow', 'The first attempt sets the date.'],
          ['You used a hint to get a due question right.', 'Tomorrow', 'A hint helped this time. Try again from memory tomorrow.'],
          ['You got a due question right but marked it Guessing.', 'Tomorrow', 'A guess calls for another try without help.'],
          ['You have answered a question correctly on several review days without help.', 'After a gap that can grow longer', 'Repeated recall can earn a longer gap.'],
        ]);
        return {
          text: `${situation} **When should you expect the next scheduled check?**`,
          options: [
            { text: answer, correct: true },
            answer === 'Tomorrow'
              ? { text: 'After several weeks', why: 'Longer gaps come after you can recall it without help.' }
              : { text: 'Every day from now on', why: 'After repeated success, the next check can be further away.' },
            { text: 'Only after repeating the lesson', why: 'Review brings back individual questions. You can leave the lesson finished.' },
          ],
          explain: reason,
        };
      },
    },
    {
      id: 'teach-interleaving',
      type: 'info',
      title: 'Mixing practice',
      text: `
        A sheet of addition problems tells you what to do. Mix in subtraction and you have to decide which to use. This is **interleaving**.

        **Review** can mix due questions across courses. On **Home**, **Up Next** rotates through your active courses. Use the gear to change priority or pause one.
      `,
      figure: {
        type: 'svg',
        viewBox: '0 0 410 144',
        maxWidth: 440,
        content: INTERLEAVING_SVG,
        alt: 'Two rows of subject tiles. The top row is blocked: three Math tiles followed by three Body tiles. The bottom row is mixed: Math, Body, World, Math, World, Body.',
      },
    },
    {
      id: 'check-interleaving',
      type: 'choice',
      review: true,
      text: '**Why mix topics** in a review session?',
      options: [
        { text: 'You practise choosing which idea fits', correct: true },
        { text: 'It cuts the number of review questions in half', why: 'Mixing changes the order. You can set the session size in Settings.' },
        { text: 'It only happens when you leave a course unfinished', why: 'Questions from finished courses still come up for review.' },
        { text: 'Because Review cannot filter by course', why: 'You can choose a single course on the Review page.' },
      ],
      explain: 'A question about a price could call for a percentage or a subtraction. Mixed practice makes you choose a method.',
    },
    {
      id: 'teach-exploring',
      type: 'info',
      title: 'Finding a lesson or puzzle',
      text: `
        - **Courses** lets you follow a path, browse by subject or search. No course is locked.
        - **Preview** or **Look through** opens lessons without changing progress.
        - **Puzzles** has a daily puzzle and four games.
      `,
    },
    {
      id: 'match-places',
      type: 'match',
      review: true,
      title: 'Find your way around',
      text: 'Match each task to its section.',
      pairs: [
        ['Practise questions due today', 'Review'],
        ['See your next lesson', 'Home'],
        ['Find a learning path', 'Courses'],
        ['Play a daily brain teaser', 'Puzzles'],
      ],
      explain: 'Use **Home** for the next lesson and **Review** for questions from lessons you finished.',
    },
    {
      id: 'check-lessons',
      type: 'multi',
      review: true,
      title: 'How lessons work',
      text: 'You’ve started an answer in Learntopia but lost track of the example. Which actions can help you continue?',
      options: [
        { text: 'Use Look back to check an earlier explanation', correct: true },
        { text: 'Open a hint if the question offers one', correct: true },
        { text: 'Play the prompt again if read-aloud is available', correct: true },
        { text: 'Restart the lesson to keep your draft', why: 'Restarting takes you to the beginning. Look back keeps your answer in place.' },
      ],
      explain: 'Look back opens earlier explanations while keeping your draft. Hint offers a clue for the current question. The speaker reads the prompt aloud.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      text: 'Which topic would you like to try first? Where would you look for it?',
      model: 'I want to read a map. I’ll search for “map” in **Courses** and preview a lesson.',
    },
  ],
  recap: [
    '**Look back** keeps your answer while you check an example.',
    '**Review** spaces questions according to your answers.',
    'Mixing topics helps you practise choosing a method.',
    '**Courses** lets you preview any lesson without changing progress.',
  ],
  next: 'Next you’ll see how to check a streak, change settings and keep a copy of your progress.',
};
