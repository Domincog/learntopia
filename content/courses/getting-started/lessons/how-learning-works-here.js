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
      title: 'Welcome aboard',
      text: `
        Before we explore Learntopia, take a quick guess — predictions here are never marked wrong.

        You finish a lesson today and want to still remember it a month from now. **Which habit works best?**
      `,
      shuffle: false,
      options: [
        { text: 'Re-reading the same lesson three times tonight' },
        { text: 'Testing yourself on key ideas later, with growing gaps between sessions', correct: true },
        { text: 'Watching a long video from start to finish without pausing' },
      ],
      explain: `
        Pulling an idea out of memory — spaced out over days and weeks — beats re-reading every time.
        Learntopia builds that rhythm right into the app so you do not have to plan it yourself.
      `,
    },
    {
      id: 'teach-lessons',
      type: 'info',
      title: 'Shown first, then tried',
      text: `
        Every lesson here follows one simple loop: **a short explanation, then you try it straight away**.

        - **Mistakes cost nothing.** There are no lives, no timers and no penalties. Anything you miss comes back gently at the end for a **second look**.
        - Tap **Hint** for a nudge. From the next screen, **Look back** at the top lets you revisit an example without losing your answer.
        - **Audio help.** Tap the speaker button at the top right to hear a screen read aloud, or tap a dotted word like alveoli to hear how it is pronounced.

        :::tip Try it now
        Tap **alveoli** above right now to see a pronunciation guide pop up.
        :::
      `,
    },
    {
      id: 'try-balance',
      type: 'interact',
      graded: false,
      title: 'Hands-on, not just reading',
      text: `
        Many lessons include live interactive figures you can push, drag and test — from balance scales and graphs to maps and simulations.

        Here is a quick taste from **Algebra Foundations**. Tap **Take 1 from each side** until the mystery box sits alone on the left pan.
      `,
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
      explain: `
        Taking 2 off both sides leaves the box balanced against 4. Across Learntopia, interactive steps let you feel how an idea works before relying on a rule.
      `,
    },
    {
      id: 'teach-review',
      type: 'info',
      title: 'Spaced review does the remembering for you',
      text: `
        New memories fade quickly at first. Each time you **recall** an idea just before it slips away, it snaps back to full strength and fades much more slowly next time.

        Every lesson saves a few key ideas for you. Learntopia tracks when each one is about to fade and brings it back in the **Review** tab — after a day, then days, then weeks.

        You may also see 1 or 2 quick **warm-up questions** from earlier lessons when you start a new lesson in the same course.
      `,
      figure: {
        type: 'memory-curve',
        days: 30,
        strength: 1,
        editable: false,
        reviews: [3, 10],
        alt: 'A forgetting curve over 30 days lifted back to 100 percent by reviews on days 3 and 10, falling more slowly after each review.',
        caption: 'Each well-timed review makes a memory last longer.',
      },
    },
    {
      id: 'try-curve',
      type: 'interact',
      attempts: 6,
      title: 'Try timing a review',
      text: `
        Give it a go. You have **1 review** to place on this 14-day memory curve.

        **Tap the chart** to add your review so recall stays **at or above 60%** all the way to day 14.
      `,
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
      explain: `
        A review on **day 3 or 4** catches the memory after it has faded a little — giving a big boost — without letting it drop below 60%.
        The **Review** tab times every saved idea like this automatically.
      `,
    },
    {
      id: 'check-spacing',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const subject = rng.pick([
          'Algebra Foundations',
          'World Geography',
          'Python Programming',
          'How Your Body Works',
        ]);
        return {
          text: `You finish a lesson in **${subject}** and its key ideas are saved to **Review**. When does Learntopia bring them back?`,
          options: [
            { text: 'Just before you are likely to forget them, with longer gaps each time you recall them', correct: true },
            { text: 'Every single day forever, even if you know them cold', why: 'Reviewing things you already know well wastes time. Each recall stretches the gap to the next check-in.' },
            { text: 'Only when you set a calendar reminder yourself', why: 'Learntopia schedules reviews automatically and shows a badge on the Review tab when ideas are ready.' },
            { text: 'Never — you have to redo the entire lesson from step 1', why: 'Finished lessons save their key ideas as short standalone questions in Review.' },
          ],
        };
      },
      explain: `
        Spaced review brings back each idea right as it starts to fade, stretching the gap from days to weeks to months.
      `,
    },
    {
      id: 'teach-interleaving',
      type: 'info',
      title: 'Mixing topics makes them stick',
      text: `
        Practising one topic in a long block feels smooth, but mixing topics — called **interleaving** — trains you to spot *which* idea fits each problem.

        Learntopia uses mixing in two places:

        - **Mixed Review sessions.** Review shuffles due questions across *all* your courses, and practice problems generate fresh numbers so you practise the skill, not a memorised answer.
        - **Your courses on Home.** You can take two or three courses at once. Home's **Up Next** card rotates through them for you — and the gear icon on any active course lets you set its priority (1 to 5) or pause it anytime.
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
      text: 'Your Review session mixes questions from two different courses instead of finishing all of one course before starting the next. **Why does Learntopia mix them?**',
      options: [
        { text: 'Switching between topics trains you to pick the right idea and builds stronger recall', correct: true },
        { text: 'It cuts the number of review questions in half', why: 'You answer the same number of questions; mixing them makes each recall do more work.' },
        { text: 'It only happens when you leave a course unfinished', why: 'Mixing across courses is built in on purpose — even for courses you have completely finished.' },
        { text: 'Because Review cannot filter by course', why: 'Review mixes by default because it works better, though you can still review a single course from the Review page if you like.' },
      ],
      explain: `
        Mixed practice (interleaving) feels slightly less smooth than doing one subject in a row, and that quick pause to recognise *what kind of problem this is* strengthens long-term learning.
      `,
    },
    {
      id: 'teach-exploring',
      type: 'info',
      title: 'Explore freely: Courses and Puzzles',
      text: `
        Nothing in Learntopia is ever locked. You are always free to explore at your own pace:

        - **Courses** lets you follow guided **Learning paths** from beginner to advanced, browse **By subject**, or search for any topic.
        - **Preview / Look through** on any course or lesson lets you skim the takeaways and figures first without touching your saved progress.
        - **Puzzles** offers a fresh **Daily puzzle** plus four arcade games (Lights, Target, Codebreaker and Nonogram) — playful thinking with no lesson needed.
        - **Start fresh anytime.** Revisit finished lessons whenever you want, or use **Reset progress** at the bottom of a course page.
      `,
    },
    {
      id: 'match-places',
      type: 'match',
      title: 'Find your way around',
      text: 'Match each thing you want to do with the section of Learntopia where you will find it.',
      pairs: [
        ['Strengthen saved ideas just before you forget them', 'Review'],
        ['See your next rotating lesson across active courses', 'Home'],
        ['Browse learning paths, search topics or preview a course', 'Courses'],
        ['Play a daily brain teaser with no lesson required', 'Puzzles'],
      ],
      explain: `
        The sidebar (or bottom bar on a phone) keeps all four sections one tap away — alongside **Progress** and **Settings**, which we will explore next.
      `,
    },
    {
      id: 'check-lessons',
      type: 'multi',
      title: 'How lessons work',
      text: 'Which of these are **true** about taking lessons in Learntopia?',
      options: [
        { text: 'Mistakes cost no lives and missed questions return at the end for a second look', correct: true },
        { text: 'You can open hints when stuck or tap the speaker icon to hear a screen read aloud', correct: true },
        { text: 'You can preview or start any course without unlocking earlier ones first', correct: true },
        { text: 'Getting a question wrong locks the lesson until tomorrow', why: 'There are no lives, timers or lockouts. Feedback explains why right away so you can try again.' },
      ],
      explain: `
        Working through a tricky question is where learning happens, so Learntopia removes penalties and keeps hints, explanations and audio close at hand.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      text: `
        Think about how you would like to use Learntopia this week.

        **Which one or two topics are you most curious to try first — and would you rather focus on one course or mix two together?**
      `,
      model: `
        There is no single right way. Starting with one course you are genuinely curious about — or pairing two contrasting subjects so Home rotates between them — is a great way to begin.
      `,
    },
  ],
  recap: [
    'Lessons teach one short idea, then let you practise straight away with live interactive figures, optional hints and no penalties.',
    '**Review** brings back key ideas just before you would forget them, with gaps that grow longer each time.',
    '**Interleaving** — mixing questions in Review and rotating active courses in **Up Next** — helps knowledge stick.',
    'Nothing is locked: browse **Courses**, preview any lesson before starting, or try a daily brain teaser in **Puzzles**.',
  ],
  next: 'Next (5 min): streaks, rest days, achievements, and the simple ways to sync with Dropbox or back up manually.',
};
