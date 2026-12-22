// How to Learn Anything · Lesson 8 · Build Your System
import { plural } from '../../../kit.js';

export default {
  id: 'build-your-system',
  steps: [
    {
      id: 'styles',
      type: 'choice',
      mode: 'predict',
      title: 'What kind of learner are you?',
      text: `
        Many people describe themselves as a *visual learner*, or as someone who learns best by
        *listening* or by *doing*.

        Researchers have tested the obvious prediction: teach people in their preferred style
        and they should learn more. **What do the experiments show?**
      `,
      shuffle: false,
      options: [
        { text: 'It works: matching the style clearly improves learning' },
        { text: 'It works, but only for visual learners' },
        { text: 'Matching the style makes no reliable difference', correct: true },
      ],
      explain: 'You may prefer pictures, sound or text. A review found little evidence for matching teaching to a fixed learning style (Pashler and colleagues, 2008). Choose a format that shows what you need. To learn the sound of a word, listen to it. To find two countries that share a border, use a map.',
    },
    {
      id: 'teach-myths',
      type: 'info',
      title: 'Popular is not the same as tested',
      text: `
        Some tasks depend more on one side of the brain. That gives us little reason to classify people as **left-brained or right-brained** learners.

        A large review of study techniques (Dunlosky and colleagues, 2013) rated each one by
        how well it held up when it was tested:

        | Rating | Techniques |
        |---|---|
        | **High** | Testing yourself, spreading practice out |
        | **Moderate** | Mixing, asking why, explaining to yourself |
        | **Low** | Re-reading, highlighting |

        Highlighting can help you find a passage. How will you check whether you remember it later?
      `,
    },
    {
      id: 'myths',
      type: 'bucket',
      text: 'You have met most of these during the course. **Sort the beliefs.**',
      buckets: ['Well supported', 'Popular, but not supported'],
      items: [
        { text: 'Spacing practice can help you remember next month', bucket: 0 },
        { text: 'Testing yourself strengthens memory', bucket: 0 },
        { text: 'Sleep helps to save what you learned', bucket: 0 },
        { text: 'Explaining an idea in your own words deepens understanding', bucket: 0 },
        { text: 'Teaching should match each person\'s learning style', bucket: 1 },
        { text: 'Re-reading and highlighting are the most effective ways to study', bucket: 1, why: 'A marked passage is easy to find again. A large review of study techniques rated both as low in usefulness.' },
        { text: 'People are either left-brained or right-brained learners', bucket: 1, why: 'A difference between tasks tells us little about whether a person needs one teaching style.' },
        { text: 'If studying feels easy, it is working', bucket: 1, why: 'It may feel easy because the answer is still in front of you. Check what you can do later.' },
      ],
      explain: 'A good question to ask of any claim about learning: what happened when somebody **tested** it?',
    },
    {
      id: 'teach-toolkit',
      type: 'info',
      title: 'One tool for each problem',
      text: `
        Suppose you can solve a problem with the book open. Do you forget a step tomorrow, or use the wrong method on a new question? Choose a way to practise based on where you get stuck.

        | The problem | The tool |
        |---|---|
        | It fades as the weeks pass | Spaced reviews (lesson 1) |
        | It will not come to mind when you need it | Retrieval practice (lesson 2) |
        | You cannot tell which method to use | Mixed practice (lesson 3) |
        | You know the rule but not the reason | Asking why (lesson 5) |
        | Too much is new at once | Small steps and worked examples (lesson 6) |
      `,
    },
    {
      id: 'diagnose',
      type: 'match',
      review: true,
      text: 'Five learners, five different problems. **Match each one with the tool that fits.**',
      pairs: [
        ['"I knew it last month. Now it is gone."', 'Reviews spread out over time'],
        ['"It makes sense when I read it, but my mind goes blank in the test."', 'Practise recalling it without notes'],
        ['"I can do each type of problem alone, but not when they are jumbled."', 'Mixed practice'],
        ['"I can recite the rule, but I cannot say why it works."', 'Ask why, and invent examples'],
        ['"I get lost as soon as there are more than two steps."', 'Smaller steps and worked examples'],
      ],
      explain: '“I forget after a month” points to when you practise. “I go blank without the book” points to what you do during practice. Those two learners could use the same textbook and need different changes.',
    },
    {
      id: 'teach-deadline',
      type: 'info',
      title: 'Plan backwards from the day',
      text: `
        You need to remember seven landmarks for a walking tour in 20 days. Try drawing the route tomorrow while you still remember most of it. Leave time to work on the missing turns. Put a final check close to the tour.

        :::example
        In this model, reviews on days **2, 7 and 17** give a low point of about 78% and a final value near 97%. Read both numbers under the graph.
        :::

        These percentages describe the **model**. In real life, missing the bridge twice would be a reason to check that turn sooner.
      `,
      figure: {
        type: 'memory-curve', days: 20, strength: 1, editable: false, reviews: [2, 7, 17],
        alt: 'A forgetting curve over 20 days with reviews on days 2, 7 and 17. The low point is about 78 percent. The curve ends near 97 percent on day 20.',
        caption: 'Growing gaps, and the last review three days before the test.',
      },
    },
    {
      id: 'exam-plan',
      type: 'interact',
      stretch: true,
      attempts: 8,
      title: 'Plan for a deadline',
      text: `
        An exam is **30 days away**, and you have time for exactly **three review sessions**.

        In the model, keep the lowest point at **60% or higher** and reach **90% or better** on day 30.
      `,
      widget: { type: 'memory-curve', days: 30, strength: 1, budget: 3, threshold: 0.6 },
      check: (s) => {
        if (s.reviews.length < 3) return `You have ${plural(3 - s.reviews.length, 'review')} left to place.`;
        if (!s.ok) {
          return s.reviews[0] > 4
            ? 'The first review comes too late: recall has dropped under 60% before it.'
            : 'The curve still dips under the 60% line somewhere. Adjust the gaps.';
        }
        if (s.final < 0.9) return `You stay above the line, but you arrive at the exam at ${Math.round(s.final * 100)}%. Move your last review closer to day 30.`;
        return true;
      },
      solution: { reviews: [3, 10, 24] },
      hints: [
        'Check the first dip in the curve. Try a review within the first few days.',
        'Watch the "day 30" number under the chart. The later your last review, the higher it is.',
        'Try reviews around days 3, 10 and 24.',
      ],
      explain: 'Days 3, 10 and 24 work. The lowest point is about 73% and the final value about 95%. Saving every review until the last week could give a high final value while letting the curve dip too far beforehand.',
    },
    {
      id: 'week',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const subject = rng.pick(['Italian', 'guitar practice', 'statistics', 'learning to code', 'human anatomy']);
        const [total, daily] = rng.pick([['three hours', 30], ['two hours', 20], ['four hours', 40]]);
        return {
          text: `You have **${total} a week** for ${subject}. You can follow along, but a day later you struggle to get started from memory. Which plan gives you several chances to spot and correct that problem?`,
          options: [
            { text: `Six days of ${daily} minutes. Start with a closed-book attempt and check it.`, correct: true },
            { text: `Six days of ${daily} minutes. Begin by going over yesterday’s notes together.`, why: 'This spreads out the practice but supplies the information before you try to remember it.' },
            { text: `One ${total.replace(' hours', '-hour')} session. Test yourself once at the end and check it.`, why: 'You check before you know what will have faded a day later.' },
            { text: `Six days of ${daily} minutes. Watch the next example and copy the steps.`, why: 'Copying lets you follow along. The problem happens when the model disappears.' },
          ],
        };
      },
      explain: 'Start each session by trying yesterday’s work from memory. Then look at the example and correct the first missing step. The other plans either keep the example in view or leave no check after a night away.',
    },
    {
      id: 'habit-time',
      type: 'choice',
      mode: 'predict',
      text: 'Researchers followed people trying to build a daily habit, such as drinking water with breakfast. What did they find about the time it took for a habit to feel automatic?',
      shuffle: false,
      options: [
        { text: 'It clustered tightly around three weeks' },
        { text: 'It varied from weeks to months', correct: true },
        { text: 'It took most people over a year' },
      ],
      explain: 'Lally and colleagues (2010) used people’s daily reports to estimate when a habit would feel about as automatic as it was going to get. The middle estimate was 66 days. Estimates ranged from 18 to 254 days, some beyond the study period. There’s no deadline for your habit. Missing one occasion made little difference on average.',
    },
    {
      id: 'teach-habit',
      type: 'info',
      title: 'A cue and a small target',
      text: `
        A cue is an event you can recognise, such as sitting down on the bus. Pair it with an action you can start straight away.

        **When X happens, I will do Y.** Psychologists call these **if-then plans**. “When I sit down on the bus, I’ll answer one review question” settles both decisions ahead of time.

        Choose a **small target** you can manage even on your worst day. If you miss the bus, try again on the next trip. Practising on separate days still counts as spacing.
      `,
    },
    {
      id: 'if-then',
      type: 'choice',
      review: true,
      text: 'A student forgets to review. Which plan specifies both a clear starting cue and the first thing to do?',
      options: [
        { text: 'After breakfast, I’ll answer two review questions', correct: true },
        { text: 'At the kitchen table, I’ll review when I have time', why: 'A place helps, but when exactly does the session begin?' },
        { text: 'After breakfast, I’ll try to be a better student', why: 'The cue is clear. What action comes next?' },
        { text: 'I’ll answer two review questions most mornings', why: 'The amount is clear. Which event tells the student to start?' },
      ],
      explain: 'Finishing breakfast is the cue. Answering two questions is a small action the student can start immediately.',
    },
    {
      id: 'small',
      type: 'choice',
      text: 'A learner usually has an hour on Saturday and just five minutes on most weekdays. Which minimum target can they practise on both kinds of day?',
      options: [
        { text: 'Answer one short review question after lunch', correct: true },
        { text: 'Start each day with a complete 20-minute lesson', why: 'This would rule out most weekdays.' },
        { text: 'Finish an hour of study every Saturday', why: 'The weekend block fits, but the plan leaves out weekday practice.' },
        { text: 'Complete all overdue questions at every sitting', why: 'A backlog might take longer than five minutes.' },
      ],
      explain: 'A minimum is the amount you want to be able to manage on a busy day. A longer Saturday session can still be useful.',
    },
    {
      id: 'session',
      type: 'fill',
      review: true,
      title: 'Design a session',
      text: 'Plan a session for a learner who can follow the examples, but forgets the steps and confuses similar methods on a test.',
      template: `
        Start by [[re-reading|*recalling]] what you covered last time.

        Take in the new material in [[*small steps|one long read]], and keep asking [[how to memorise the wording|*why each step works]].

        Once each method makes sense, try problems that are [[*mixed with older types|all of one type]].

        Before you stop, decide [[how many pages to read next|*when you will review this]].
      `,
      explain: 'The closed-book start reveals forgotten steps. Asking why helps rebuild them. Mixing similar cases makes you choose a method. Put a later check on the calendar to see what lasted.',
    },
    {
      id: 'in-lemma',
      type: 'match',
      text: 'Learntopia was built on the same ideas. **Match each feature with the principle behind it.**',
      pairs: [
        ['Review questions scheduled on different days', 'Spacing'],
        ['A question to answer straight after each idea is shown', 'Retrieval'],
        ['Review questions from different lessons in one session', 'Mixing'],
        ['The "How sure are you?" buttons', 'Calibration'],
        ['Short "Learn" screens with one small idea each', 'Limited working memory'],
      ],
      explain: 'Nothing here is secret or special to this site. You can use the same five ideas with a textbook, a notebook and a pencil.',
    },
    {
      id: 'truths',
      type: 'multi',
      review: true,
      text: 'A learner missed two planned sessions and now struggles to start a problem unaided. What would make a sensible next session?',
      options: [
        { text: 'Try a worked example, then finish a similar one with a step left out', correct: true },
        { text: 'Check the missed step again after a gap', correct: true },
        { text: 'Set a smaller task linked to an existing routine', correct: true },
        { text: 'Re-read the solution until its wording is familiar, then move on', why: 'That still leaves the first unsupported step untested.' },
        { text: 'Postpone the next session until there is time to catch up in full', why: 'A short attempt can identify the specific part that needs attention.' },
      ],
      explain: 'First locate the missing step. Next, practise supplying it. A small task tied to a familiar cue makes it easier to return and check the repair.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      title: 'Your system',
      text: `
        Plan a session for a specific skill. Include the following details.

        1. When and where will you start?
        2. What will you try without help? How will you check it?
        3. If that goes badly, what will you change next time?
      `,
      minChars: 30,
      model: `
        After breakfast at my desk, I’ll work out the sale price on an old receipt with the total covered. I’ll check against the receipt and explain which amount I took the percentage of.

        If I used the wrong price, I’ll mark the starting price in a worked example. Tomorrow I’ll try a different receipt without the mark.
      `,
    },
  ],
  recap: [
    'Choose a representation that fits the task. A preference alone tells you little about learning.',
    'Each learning problem has its own tool. Diagnose first, then choose.',
    'Start in time to find mistakes and leave room for a later check.',
    'Tie a small action to a cue. If you miss it, start again at the next opportunity.',
  ],
  next: 'Try your plan on the next topic you study.',
};
