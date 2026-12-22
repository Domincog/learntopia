// Habits and Motivation · Lesson 5 · Built to Keep You Scrolling
//
// Driving question: why is it so much easier to carry on than to stop, and what does the evidence say about it?
// Every study named here has a row in ../helpers-keeping.js (STUDIES) with its source and replication status.
import {
  cite, n, FACTS, DESIGN, DEPENDENCE, STOPPING_FIGURE, CUE_BUCKETS, CUE_ITEMS, FEATURES, FEATURE_PAIRS,
  REFRESH_SIM, REFRESH_RUNS, VR_YES, VR_NO, CLAIM_BUCKETS, CLAIMS, USERS, APPS, CHANGES_GOOD, CHANGES_BAD,
} from '../helpers-keeping.js';

const F = FACTS;

export default {
  id: 'built-to-hook',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The next episode starts in 5 seconds',
      text: `
        On many video services the next episode starts by itself a few seconds after one ends. This is called **autoplay**.

        In a 2025 experiment, ${F.autoplay.people} viewers were split at random into two groups. One group switched autoplay off for a week or two. The other left it on.

        **What do you think happened to the viewing of the group that switched it off, compared with the other group?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'Nothing much: people watch what they have decided to watch', why: 'That is the natural guess. The experiment found a clear difference.' },
        { text: `They watched about ${F.autoplay.minutesLess} minutes a day less than the others`, correct: true },
        { text: 'They watched more than the others, because choosing for themselves was more fun', why: 'It went the other way: they watched less than the group that left it on.' },
      ],
      explain: `
        With autoplay off, people watched about **${F.autoplay.minutesLess} minutes a day less than the other group**, and each sitting was about ${F.autoplay.sessionShorter} minutes shorter (${cite('schaffner2025')}). Nobody had been told to watch less. The only change was that each next episode now needed a tap.

        It is one small study of volunteers on one service, so do not lean on the exact figure. This lesson is about what that one tap replaced.
      `,
    },
    {
      id: 'stopping-cue',
      type: 'info',
      title: 'The same idea, turned round',
      text: `
        The last lesson was about friction: the effort a first step takes. Take effort away and an action happens more often.

        A product can use the same rule on you. It can be built so that **carrying on takes no effort and stopping takes a decision**.

        The main tool is the **stopping cue**: a signal that a unit has ended. The end of a chapter. The bottom of a page. The credits of a film. At a stopping cue you have to choose to carry on, and often you choose not to.

        Take the cue away and there is no moment of choice. Carrying on is simply what happens.
      `,
      figure: STOPPING_FIGURE,
    },
    {
      id: 'sort-cues',
      type: 'bucket',
      review: true,
      buckets: CUE_BUCKETS,
      gen: (rng) => {
        const yes = rng.sample(CUE_ITEMS.filter((c) => c.has), 3);
        const no = rng.sample(CUE_ITEMS.filter((c) => !c.has), 3);
        return {
          text: `
            A **stopping cue** is a signal that a unit has ended, such as the last page or the closing credits. At a stopping cue, carrying on takes a decision.

            **Sort these.** Which still have a stopping cue, and which have had it removed?
          `,
          items: rng.shuffle([...yes, ...no]).map((c) => ({
            text: c.text, bucket: c.has ? 0 : 1,
            why: c.has ? 'Here something ends, and going on takes an action from you.' : 'Here the next thing arrives without any action from you, so there is no moment of choice.',
          })),
        };
      },
      hints: ['For each one ask: when this unit ends, do I have to do something to get more?'],
      explain: 'Where a unit ends and more needs an action from you, there is a stopping cue. Where more arrives by itself, the cue has been removed, and carrying on has become what happens if you do nothing.',
    },
    {
      id: 'features',
      type: 'info',
      title: 'Five features, and what each one does',
      text: `
        These are documented design choices. Aza Raskin, who designed infinite scroll in ${DESIGN.infiniteScrollYear}, has said publicly that he regrets what it led to.

        | Feature | What you see | What it does |
        |---|---|---|
        ${FEATURES.map((f) => `| **${f.name}** | ${f.what} | ${f.does} |`).join('\n        ')}
      `,
    },
    {
      id: 'match-features',
      type: 'match',
      text: '**Match each feature with the change that would undo its effect.**',
      pairs: FEATURE_PAIRS,
      hints: ['Ask what each feature does: takes away an end, starts the next one for you, sends a cue, or makes a miss costly. Then look for the change that reverses it.'],
      explain: `A "more" button puts back the bottom of the page. A still screen makes stopping the default. Without the red dot, no cue is sent from outside. With a total that never resets, a missed day costs nothing already built up. None of these features forces anyone: each one shifts effort, so that going on is the easy path.\n\nRegulators have begun to name these features. In December ${DESIGN.euDecisionYear} the European Commission fined the company behind one video app €1.91 billion over the way the app is designed, and named infinite scroll and autoplay among the features. The company says it will appeal.`,
    },
    {
      id: 'refresh',
      type: 'interact',
      graded: false,
      title: 'Pull to refresh',
      text: `
        The fifth feature works differently. Here is a model of a feed. On about **1 pull in 10**, at random, something good turns up. Each run pulls until that happens and records how many pulls it took.

        **Run it at least ${REFRESH_RUNS} times.** Watch how the number of pulls jumps about.
      `,
      widget: REFRESH_SIM,
      check: (s) => s.trials >= REFRESH_RUNS || `Keep going: ${REFRESH_RUNS - s.trials} more ${REFRESH_RUNS - s.trials === 1 ? 'run' : 'runs'}.`,
      solution: { trials: REFRESH_RUNS },
      explain: `
        Sometimes the first pull paid. Sometimes it took 20 or more. The average, which is the total number of pulls shared out equally among the runs, is about 10. But no single pull tells you anything about the next: after nine empty pulls, the tenth is exactly as likely to pay as the first was.

        So an empty pull is never a reason to stop. The next screen is about what that does to behaviour.
      `,
    },
    {
      id: 'variable-ratio',
      type: 'info',
      title: 'A reward you cannot predict',
      text: `
        In the 1950s B. F. Skinner and Charles Ferster tested rules like this one on pigeons that pecked a key for grain (${cite('ferster1957')}).

        - When **every** peck paid, the birds stopped soon after the grain stopped.
        - When grain came after a number of pecks that **kept changing**, the birds pecked fast and steadily, and went on pecking long after the grain had stopped.

        A reward that comes after an unpredictable number of actions is called a **variable-ratio schedule**. It lasts because "nothing this time" has always been followed, sooner or later, by a reward.

        Skinner pointed to the slot machine as the plainest human case. A feed takes no money, but when every pull deals a fresh set of posts, it pays out the same way: mostly nothing, sometimes something good.
      `,
    },
    {
      id: 'which-vr',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const yes = rng.pick(VR_YES);
        const no = rng.sample(VR_NO, 3);
        return {
          text: `
            A reward that comes after an **unpredictable number of actions** (a variable-ratio schedule) keeps behaviour going far longer than a reward that comes every time.

            **Which of these pays out that way?**
          `,
          options: rng.shuffle([{ text: yes, correct: true }, ...no.map((x) => ({ text: x.text, why: x.why }))]),
          explain: `"${yes.split(':')[0]}" pays after a number of tries that nobody can predict, so an empty try is never a signal to stop. The other three are predictable: every time, by a fixed count, or by the clock.`,
        };
      },
      hints: ['Look for the one where you cannot know which try will pay.'],
    },
    {
      id: 'correlation',
      type: 'info',
      title: 'Does it do harm? First, how could anyone know',
      text: `
        Lesson 1 described an experiment: change one thing for a group chosen at random, and compare. A survey cannot do that. It can only show what goes together, which is called a **correlation**.

        One of the largest survey analyses used three surveys of ${n(F.orben.people)} teenagers in the United Kingdom and the United States (${cite('orben2019')}). Teenagers who used screens more reported slightly lower well-being. The link was very small: screen use accounted for at most ${F.orben.percentMost} per cent of the differences in well-being between teenagers. Per cent means "in every hundred", so that is less than half of one part in a hundred.

        In one of those surveys, being bullied had a link about ${F.orben.bullyingTimes} times as strong.
      `,
    },
    {
      id: 'why-not-cause',
      type: 'choice',
      review: true,
      columns: 1,
      text: `
        A survey of many thousands of teenagers finds that those who use screens more report slightly lower well-being. A link like this, found without an experiment, is a correlation.

        **Why can the survey not show that screens lowered their well-being?**
      `,
      options: [
        { text: 'The link could run the other way, or something else could cause both', correct: true, why: 'A teenager who is unhappy may turn to a screen more. Or something else, such as trouble at home, may raise screen use and lower well-being together.' },
        { text: 'Many thousands of people is too few to find anything', why: 'It is a very large number. Size is not the weakness here: a huge survey still only shows what goes together.' },
        { text: 'A link that small must be an accident', why: 'With this many people the link is very unlikely to be an accident. It is real and small. What the survey cannot say is what causes what.' },
        { text: 'People never answer surveys honestly', why: 'Self-report has limits, but that is not the main problem. Perfectly honest answers would still not show which came first.' },
      ],
      explain: 'A correlation says that two things go together. It does not say which one leads, or whether a third thing drives both. To find a cause you need an experiment: change the screen use of a group chosen at random and see what follows.',
    },
    {
      id: 'experiment',
      type: 'info',
      title: 'An experiment: paid to leave',
      text: `
        In 2018 researchers found ${n(F.facebook.assigned)} Facebook users in the United States who said they would leave for a payment, and split them at random into two groups (${cite('allcott2020')}). Of these, ${F.facebook.paid} were paid \\$${F.facebook.payment} to stay off for ${F.facebook.weeks} weeks. The other ${n(F.facebook.notPaid)} carried on as usual.

        Those who left:

        - gained about an hour a day, spent mostly offline, some of it with family and friends;
        - knew less about the news, and were a little less divided from the other side in politics;
        - reported **slightly** higher well-being: a small improvement;
        - used the platform less afterwards.

        Limits: volunteers willing to be paid, one platform, one country, four weeks, and people who knew which group they were in.

        Researchers disagree about what the surveys and experiments add up to. Some see a serious harm, above all for teenagers. Others see a small effect among many larger ones. The question is open.
      `,
    },
    {
      id: 'claims',
      type: 'bucket',
      text: `
        You have seen two kinds of evidence: large surveys of teenagers, and an experiment that paid adults to leave one platform.

        **Sort these statements.** Which do those studies support, and which go beyond them?
      `,
      buckets: CLAIM_BUCKETS,
      items: CLAIMS.map((c) => ({ text: c.text, bucket: c.bucket, why: c.why })),
      hints: ['Watch for the words "main", "everyone", "anyone" and "much". The studies found small average effects.'],
      explain: 'The evidence supports small statements: a very small average link in surveys, and a small improvement in one experiment. It does not support "screens are the main cause", and it does not support "screens are harmless for everyone". Both go further than the studies do.',
    },
    {
      id: 'addiction-word',
      type: 'info',
      tone: 'sober',
      title: '"Addiction" is a medical word',
      text: `
        People say "I'm addicted to my phone". In medicine the word is used much more narrowly.

        | | In the World Health Organization's list of diagnoses? |
        |---|---|
        | Gambling disorder | Yes |
        | Gaming disorder | Yes, since 2022 |
        | "Social media addiction" | No: it is not a formal diagnosis |

        A diagnosis is not about hours. It needs loss of control, the activity taking priority over the rest of life, and carrying on despite serious harm, usually for a year or more. Heavy use on its own is not a diagnosis.

        ${DEPENDENCE}
      `,
    },
    {
      id: 'heavy-use',
      type: 'choice',
      tone: 'sober',
      columns: 1,
      text: `
        Lin watches a video app for three hours most evenings, enjoys it, and keeps up with work, sleep and friends. A colleague says: "You're addicted."

        **Which reply fits what you have seen?**
      `,
      options: [
        { text: 'Heavy use on its own is not a diagnosis. The app is built so that stopping takes effort, and that is a fact about the app.', correct: true },
        { text: 'Three hours is over the medical limit, so the colleague is right', why: 'There is no medical limit in hours. A diagnosis looks at loss of control and serious harm over months, not at a number on a clock.' },
        { text: '"Social media addiction" is an official diagnosis, so it depends on a test', why: 'It is not a formal diagnosis. Gambling disorder and gaming disorder are listed. Social media use is not.' },
        { text: 'Design has nothing to do with it: three hours is purely Lin\'s free choice', why: 'The autoplay experiment says otherwise: chance alone decided who switched autoplay off, and that one change made a difference of about 21 minutes a day between the groups.' },
      ],
      explain: 'Two things are true together. Products are designed so that carrying on is easy and stopping is hard, which raises use on average. And heavy use is not an illness. Nobody needs a label to decide they would like an evening to go differently.',
    },
    {
      id: 'what-helps',
      type: 'info',
      title: 'For anyone who wants to use a device less',
      text: `
        What has been tested is lesson 4 again: add friction and remove cues, **in advance**.

        | Change | Tested with | Found |
        |---|---|---|
        | Notifications in ${F.batching.timesADay} batches a day | ${F.batching.people} phone owners in India, ${F.batching.weeks} weeks (${cite('fitz2019')}) | Felt more in control and less stressed. Switching them all off made people anxious about missing something |
        | A tool for setting your own daily limits on apps | About ${n(F.limits.peopleAbout)} adults in the United States, ${F.limits.weeks} weeks (${cite('allcott2022')}) | About ${F.limits.minutesLess} minutes a day less on the six apps studied. About ${F.limits.keptInTen} in 10 kept the limits on |
        | Autoplay off | ${F.autoplay.people} viewers (this lesson's first screen) | About ${F.autoplay.minutesLess} minutes a day less than the group with autoplay on |

        A limit set in advance is a commitment device, from lesson 2. These are modest effects from short studies with volunteers.
      `,
    },
    {
      id: 'pick-change',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const who = rng.pick(USERS);
        const app = rng.pick(APPS);
        const good = rng.pick(CHANGES_GOOD.filter((c) => !c.only || c.only === app));
        const bad = rng.sample(CHANGES_BAD, 3);
        return {
          text: `
            Apps are built so that carrying on takes no effort and stopping takes a decision. ${who} would like to spend less time on ${app} in the evenings.

            **Which of these changes the situation in advance, by adding effort or removing a cue?**
          `,
          options: rng.shuffle([{ text: good.text, correct: true }, ...bad.map((x) => ({ text: x.text, why: x.why }))]),
          explain: `"${good.text}" is decided once, ahead of time. ${good.how}. The other three leave the app exactly as it was built and rely on a decision made in the moment.`,
        };
      },
      hints: ['Three of these happen inside the person\'s head. One changes the phone.'],
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'In your own words: how can removing a stopping cue make people use something for longer, although nobody decided to use it more?',
      model: 'A stopping cue is a moment where carrying on takes a decision, and at such moments people often stop. Remove it and carrying on becomes the default: what happens if you do nothing. No one chooses "more". The choice is simply never put to them. Putting a step back, such as switching off autoplay, brings the moment of choice back.',
    },
  ],
  recap: [
    'A **stopping cue** marks the end of a unit and makes carrying on a decision. Infinite scroll and autoplay remove it.',
    'A reward after an unpredictable number of actions (a **variable-ratio schedule**) keeps behaviour going longest. Pulling for a fresh set of posts pays out this way.',
    'Surveys show a very small link between screen use and well-being, and cannot show cause. One large experiment found a small improvement after leaving a platform. Researchers disagree about the whole.',
    'Heavy use is not a diagnosis. "Social media addiction" is not a formal one.',
    'What has evidence: friction and fewer cues, set up in advance. Batched notifications, self-set limits, autoplay off.',
  ],
  next: 'Next: one missed day turns into "what does it matter now?". Where that thought comes from, and what works better than blaming yourself.',
};
