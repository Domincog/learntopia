// How to Learn Anything · Lesson 1 · Why We Forget
import { plural } from '../../../kit.js';

export default {
  id: 'forgetting-curve',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A week without practice',
      text: `
        You can say 20 new words from memory tonight. You leave them alone for a week.

        How many do you think you could still recall?
      `,
      shuffle: false,
      options: [
        { text: 'Nearly all 20' },
        { text: 'Around 15' },
        { text: '10 or fewer' },
      ],
      explain: `
        A list of familiar words in a new language and a list of invented sounds could give very different results. To tell how much you remember, cover the list in a week and try.

        For now, look at *when* the steepest drop happens.
      `,
    },
    {
      id: 'curve',
      type: 'info',
      title: 'The forgetting curve',
      text: `
        In the 1880s, Hermann Ebbinghaus learnt lists of nonsense syllables. Hours or days later, he measured how much work he saved when he learnt the same list again. Forgetting was rapid at first and then slowed.

        This **model** shows a similar pattern using the chance of recall. Its numbers are invented for the exercise. Your own curve depends on the material and how you practise.
      `,
      figure: {
        type: 'memory-curve', days: 14, strength: 1, editable: false,
        alt: 'A curve that starts at 100 percent recall, drops steeply during the first days and then flattens out.',
        caption: 'Estimated recall in the model, with no review after day 0.',
      },
    },
    {
      id: 'read-curve',
      type: 'choice',
      text: 'In this model, **when does the chance of recall fall fastest?**',
      figure: { type: 'memory-curve', days: 14, strength: 1, editable: false, alt: 'A model of recall on days 0 to 14. Recall is 100% at the start, 73% on day 3, 48% on day 7 and 23% on day 14.' },
      options: [
        { text: 'Right after learning', correct: true, why: 'The curve is steepest at the very start.' },
        { text: 'After about a week', why: 'By then the curve has flattened: what is left fades slowly.' },
        { text: 'It is the same speed throughout', why: 'A constant speed would be a straight line. This curve bends.' },
      ],
      explain: 'The steepest part is on the left. A day near the beginning costs more recall here than a day near the end. That is a reason to check a new idea early.',
    },
    {
      id: 'teach-cues',
      type: 'info',
      title: 'Why a name can be hard to find',
      text: `
        At your first choir rehearsal you meet Ana, the only person in a red jumper. Next week you try to remember her name. “Red jumper” used to help. Now half the choir wears red.

        A clue that helps you remember something is a **retrieval cue**. When several people fit the same clue, their names can compete. Try “the person who lent me a pencil” if Ana was the only one who did.

        A failed attempt can mean the clue was too general. A different clue may still bring the name back (Lu & Goh, 2009).
      `,
    },
    {
      id: 'distinctive-cue',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const names = rng.shuffle(['Ari', 'Rae', 'Sam']);
        const i = rng.int(0, 2);
        const shifts = [
          ['Monday', 'Front desk', 'Posters'],
          ['Monday', 'Side desk', 'Tickets'],
          ['Friday', 'Front desk', 'Tickets'],
        ];
        const options = shifts[i].map((text, k) => {
          const other = shifts.findIndex((row, j) => j !== i && row[k] === text);
          return other < 0 ? { text, correct: true } : { text, why: `${names[other]} also fits that clue. Check the other rows.` };
        });
        const clue = options.find((o) => o.correct).text;
        return {
          text: `
            You’re trying to remember volunteers’ names. Which **single clue** points to **${names[i]}** without also bringing another volunteer to mind?

            | Name | Day | Place | Job |
            |---|---|---|---|
            ${shifts.map((row, j) => `| ${names[j]} | ${row.join(' | ')} |`).join('\n            ')}
          `,
          options,
          explain: `Only ${names[i]} matches “${clue}”. Each of the other clues could remind you of two people. When you mix names up, try to recall one detail that sets the person apart.`,
        };
      },
    },
    {
      id: 'try-review',
      type: 'interact',
      graded: false,
      title: 'Try one review',
      text: '**Add a review** on any day. Compare the slope of the curve just after your review with the slope on day 0.',
      widget: { type: 'memory-curve', days: 30, strength: 1, budget: 1 },
      check: (s) => s.reviews.length === 1 || 'Tap somewhere on the chart to place a review.',
      solution: { reviews: [3] },
      explain: 'Look at the jump on the day you chose, then follow the line for a few more days. The two parts of the graph tell you different things.',
    },
    {
      id: 'teach-review',
      type: 'info',
      title: 'What a review does',
      text: `
        For a **review**, put the list away and try to say the words. Check what you missed. Relearning a missing word can take less work than learning it the first time.

        The graph assumes a successful review brings recall **back to 100%**. The next part of the curve is **flatter**, so recall falls more slowly.

        Real reviews can be partial. If you remember 12 words, the other eight deserve another try soon.
      `,
      figure: {
        type: 'memory-curve', days: 30, strength: 1, editable: false, reviews: [3],
        alt: 'A forgetting curve with one review on day 3. Recall jumps back to 100 percent, and afterwards the curve falls more slowly than before.',
        caption: 'One review on day 3: back to the top, then a slower fall.',
      },
    },
    {
      id: 'timing',
      type: 'choice',
      text: 'In these two simulations you recall the word successfully once. **Which plan ends with a higher chance of recall on day 30?**',
      figure: [
        { type: 'memory-curve', days: 30, strength: 1, editable: false, reviews: [1], caption: 'A. Reviewed on day 1', alt: 'One review on day 1. The curve reaches about 18% recall by day 30.' },
        { type: 'memory-curve', days: 30, strength: 1, editable: false, reviews: [5], caption: 'B. Reviewed on day 5', alt: 'One review on day 5. The curve reaches about 38% recall by day 30.' },
      ],
      shuffle: false,
      options: [
        { text: 'A — the early review', why: 'Compare the right-hand ends of the two curves: B finishes higher.' },
        { text: 'B — the later review', correct: true },
        { text: 'They end up the same', why: 'Look closely at day 30: the curves end at different heights.' },
      ],
      hints: ['Read off the height of each curve at the far right, day 30.'],
      explain: 'B ends higher in the model. It assumes you could still recall the word on day 5. If you couldn’t, you would need to check the answer and try it again sooner.',
    },
    {
      id: 'teach-spacing',
      type: 'info',
      title: 'Space it out',
      text: `
        **Spacing** means returning to an idea in separate sessions. For a month of vocabulary practice, you might try a few words tomorrow, again at the weekend and again the following week.

        **Equal gaps can work too.** If you can still recall a word without a clue, the next check can wait longer. If you miss it, check the answer and shorten the next gap.

        Both graphs use three reviews. Which plan covers more of the 20 days?
      `,
      figure: [
        { type: 'memory-curve', days: 20, strength: 1, editable: false, reviews: [1, 2, 3], caption: 'Bunched: days 1, 2 and 3', alt: 'Curve with reviews on days 1, 2 and 3. After day 3 it falls steadily and ends day 20 at about 63 percent.' },
        { type: 'memory-curve', days: 20, strength: 1, editable: false, reviews: [2, 6, 15], caption: 'Spaced: days 2, 6 and 15', alt: 'Curve with reviews on days 2, 6 and 15. It never falls below about 81 percent and ends day 20 at about 94 percent.' },
      ],
    },
    {
      id: 'plan',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { what: 'a history exam', unit: 'study sessions' },
          { what: 'a driving theory test', unit: 'practice sessions' },
          { what: 'a talk you must give from memory', unit: 'rehearsals' },
          { what: 'a vocabulary quiz', unit: 'study sessions' },
        ]);
        const total = rng.pick([12, 14, 16]);
        return {
          text: `You have **${scene.what} in ${total} days** and time for exactly three ${scene.unit}. Which plan gives you two chances to check what you still remember after several days?`,
          options: [
            { text: 'All three today, back to back', why: 'There is no later check to find out what you forgot.' },
            { text: 'Today, tomorrow and the day after', why: 'You do get a day between sessions, then more than a week without a check.' },
            { text: `Today, in 4 days, and on day ${total - 2}`, correct: true },
            { text: `All three on day ${total - 1}, the night before`, why: 'This may help in the short term. There is no time to find and repair a gap a few days later.' },
          ],
        };
      },
      explain: 'After the first session, leave a gap and check what faded. A third session near the end lets you try those parts again.',
    },
    {
      id: 'keep-alive',
      type: 'interact',
      stretch: true,
      attempts: 8,
      title: 'Keep the curve above the line',
      text: `
        Place **three reviews** so this model stays at or above **70%** for 30 days.

        Check the lowest point as well as the final number. The curve turns red below the line.
      `,
      widget: { type: 'memory-curve', days: 30, strength: 1, budget: 3, threshold: 0.7 },
      check: (s) => {
        if (s.ok && s.reviews.length <= 3) return true;
        if (s.reviews.length < 3) return `You have ${plural(3 - s.reviews.length, 'review')} left to place.`;
        if (s.reviews[0] > 3) return 'The first review comes too late: recall has already fallen under 70% before it.';
        if (s.reviews[2] - s.reviews[1] <= s.reviews[1] - s.reviews[0]) return 'Check the long stretch after your last review. Try moving it later while keeping the curve above the line.';
        return 'Close. Somewhere the curve still dips under the line — stretch or shrink a gap.';
      },
      solution: { reviews: [3, 10, 28] },
      hints: [
        'Start with the first review. With no reviews, the curve crosses 70% a little after day 3.',
        'After each review the curve falls more slowly, so the next gap can be longer than the one before.',
        'Try gaps that roughly triple: reviews around days 3, 10 and 28.',
      ],
      explain: 'One solution uses days 3, 10 and 28. The lowest point is about 71%. The longer later gaps work here because each successful review slows the next drop in this model.',
    },
    {
      id: 'gaps',
      type: 'choice',
      review: true,
      text: 'You review ten new terms every four days. After two rounds, eight come back readily and two still need a clue. What change would help most?',
      options: [
        { text: 'Double the gap for the whole list', why: 'Two terms still need help. Eight successes can hide those misses.' },
        { text: 'Bring the two difficult terms back sooner', correct: true },
        { text: 'Repeat all ten immediately, then stop', why: 'An immediate repeat can feel easy while the answer is fresh. Check again after a gap.' },
        { text: 'Re-read only the two answers every evening', why: 'Reading gives you the answer before you find out whether you can recall it.' },
      ],
      explain: 'Check the two missed terms and try them again tomorrow without clues. Equal gaps can work. Let the results for each item guide changes to its schedule.',
    },
    {
      id: 'doubling',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const start = rng.pick([1, 2, 3]);
        const n = rng.pick([3, 4, 5]);
        const answer = start * Math.pow(2, n);
        return {
          text: `
            A practice calendar starts with a gap of about **${plural(start, 'day')}**.
            For this exercise it **doubles** the gap after each successful review.

            After **${n} reviews**, about how many days can it go without one?

            (For example, starting from 5 days: 10 after one review, 20 after two.)
          `,
          answer,
          unit: 'days',
          wrong: [
            [start * 2 * n, 'That adds the same amount each time. Doubling *multiplies*: each review doubles the previous length.'],
            [start * Math.pow(2, n - 1), `That is ${n - 1} doublings. Count again: one doubling per review.`],
            [start + n, 'Doubling is much faster than adding one day per review.'],
          ],
          hints: [`After 1 review: ${start * 2}. After 2: ${start * 4}. Keep doubling.`],
          explain: `Double once for each of the ${n} reviews: ${Array.from({ length: n + 1 }, (_, i) => start * Math.pow(2, i)).join(' → ')} days. That is the rule for this calendar. Actual review dates depend on how the questions go.`,
        };
      },
    },
    {
      id: 'lemma',
      type: 'info',
      title: 'Finding the next question',
      text: `
        After each lesson, Learntopia saves a few questions in **Review**. It estimates a date for each one from your answers.

        Try a question without help. If you miss it, need a hint or mark *Guessing*, look for it again tomorrow. A correct answer without help can earn a longer gap.

        The date is an estimate. When you’re caught up, choose **Practise early** for an extra check.
      `,
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A study group wants to remember new material next month. **Which claims about review hold up?**',
      options: [
        { text: 'A later check can reveal a gap that was hard to see on the first day', correct: true },
        { text: 'A successful review can make a longer gap practical', correct: true },
        { text: 'A plan with equal gaps needs replacing even if recall is good', why: 'Spacing includes equal intervals. Look at recall before changing the plan.' },
        { text: 'Forgetting a word means learning it again will take as much work as before', why: 'Try relearning it. Earlier study can still save time even when unaided recall fails.' },
      ],
      explain: 'Try to recall first and compare with the answer. A miss suggests what to practise next. Over time you can adjust the gaps separately for easy and difficult material.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'Plan three chances to recall something you want to remember next month. **What would you change after a miss?**',
      model: 'For a new bus route I could draw it from memory tomorrow, on Saturday and the next Saturday. If I leave out the transfer stop, I’ll check the map and try that part again the next day.',
    },
  ],
  recap: [
    'Forgetting is often fastest soon after learning.',
    'If a clue fits several answers, look for a detail that sets the right one apart.',
    'Try to recall first. Check your answer and give missed parts another chance soon.',
    'Spread practice over time. Equal gaps and growing gaps can both work.',
    'A review date is an estimate. What you can recall is the test.',
  ],
  next: 'What happens if you close the book before you review?',
};
