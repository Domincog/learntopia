// Acceptance and Commitment Therapy · Lesson 2 · When Fighting It Makes It Worse
//
// Driving question: why is control, which works so well on the world outside, so unreliable inside, and
// when does the fight with a feeling cost more than the feeling?
// The white-bear step is something to try, never a test: it can be skipped, nothing is scored, and the
// tally is shown as a count only. Every study named here has a row in ../helpers-idea.js (STUDIES).
import { NOOR } from '../helpers.js';
import {
  cite, FACTS, OPTIONAL, PEOPLE, BEAR_WIDGET, wegnerFigure,
  CONTROL_BUCKETS, CONTROL_ITEMS, CONTROL_WHY, AVOIDANCE_FORMS, WORK_CASES, LIMIT_BUCKETS, LIMIT_ITEMS,
} from '../helpers-idea.js';

const W = FACTS.wegner;

export default {
  id: 'the-struggle',
  steps: [
    {
      id: 'bear',
      type: 'interact',
      graded: false,
      title: 'Half a minute, one rule',
      text: `
        This lesson starts with something to try. ${OPTIONAL}

        **For the next half minute, try not to think of a white bear.** Each time one comes to mind anyway, tap the button.

        Nothing here is scored, and there is no good or bad number. To leave it out, press "Skip the timer".
      `,
      widget: BEAR_WIDGET,
      check: (s) => s.done || 'Start the half minute, or press "Skip the timer".',
      solution: { done: true, skipped: true },
      explain: 'Whatever happened, keep it in mind. The next screen describes the experiment this comes from, and what the students in it found.',
    },
    {
      id: 'wegner',
      type: 'info',
      title: 'The white bear study',
      text: `
        That was a short version of an experiment published in 1987 by the psychologist Daniel Wegner and three colleagues.

        **Who.** ${W.students} university students in Texas, one at a time, alone in a room.

        **What they did.** Each said aloud everything that came to mind, and rang a bell at every thought of a white bear. By chance, half were first told **not** to think of a white bear for ${W.minutes} minutes, and then told to think of one for ${W.minutes} minutes. The other half did the two in the opposite order.

        **What was found.** While trying not to, students still had the thought about ${W.whileSuppressing} times: more than once a minute. And once free to think of it, the students who had held it off first thought of it **more** (about ${W.afterSuppressing} times) than those who were free from the start (about ${W.fromTheStart}). That second result is called the **rebound**.
      `,
      figure: wegnerFigure(),
    },
    {
      id: 'rebound-check',
      type: 'choice',
      columns: 1,
      text: `
        **In the 1987 study, what was the rebound?**
      `,
      options: [
        { text: 'After a spell of holding the thought off, students had it more often than students who had never held it off', correct: true },
        { text: 'Students thought of the bear more while trying not to than while trying to', why: `This is how the study is often retold, and it is not what happened. While trying not to, the count was about ${W.whileSuppressing} in five minutes. While free to think of it, it was ${W.fromTheStart} or more. Holding the thought off lowered the count. The cost came afterwards.` },
        { text: 'Holding the thought off worked completely while it lasted', why: `It did not: the bear still turned up about ${W.whileSuppressing} times in five minutes.` },
        { text: 'The thought faded away once students were allowed to have it', why: `The opposite: the students who had held it off thought of it about ${W.afterSuppressing} times, against about ${W.fromTheStart} for the others.` },
      ],
      hints: ['Compare the two bars for "free to think of it".'],
      explain: `Two findings, and the rebound is the second. First, suppression was never complete (about ${W.whileSuppressing} bear thoughts in five minutes). Second, afterwards the thought came more often to those who had suppressed (about ${W.afterSuppressing}) than to those who had not (about ${W.fromTheStart}).`,
    },
    {
      id: 'since',
      type: 'info',
      title: 'Has it held up?',
      text: `
        One study of ${W.students} students settles little. Many similar experiments followed, and two **meta-analyses** (reviews that pool the results of many studies) have added them up.

        | Review | The rebound it found |
        |---|---|
        | 2001 | small to moderate. No bigger in people with a diagnosis, though few studies included them |
        | 2020, ${FACTS.wang.studies} studies | small. After correcting for the way striking results get published more easily, it could not be told apart from zero |

        The 2020 review also found that **while** people hold a thought off, it comes less often, unless they are mentally busy with something else: then it comes more often.

        And in a 2023 study, ${FACTS.mamat.adults} adults practised for ${FACTS.mamat.days} days pushing away thoughts of events they feared. The thoughts did not rebound, and the adults reported less anxiety afterwards. That is one study, which other teams have yet to repeat.

        **The fair reading:** "a thought you push away always comes back stronger" is not established. Pushing a thought away is not useless, and it is not a switch either: the bear still turned up, most of all in a busy mind.
      `,
    },
    {
      id: 'since-check',
      type: 'choice',
      columns: 1,
      text: `
        **Which statement fits the evidence on pushing a thought away?**
      `,
      options: [
        { text: 'It can make a thought come less often for a while, it is unreliable when the mind is busy, and a strong rebound afterwards is not established', correct: true },
        { text: 'A thought that is pushed away always comes back stronger', why: 'This is the popular version of the white bear study. Pooled over 31 studies the rebound was small, and after correction it could not be told apart from zero.' },
        { text: 'Pushing a thought away never works at all', why: 'While people held a thought off with nothing else to do, it came less often. The trouble is that it still came, and came more in a busy mind.' },
        { text: 'The later studies show that thoughts can be switched off at will', why: 'None shows that. Even in the original study the bear turned up more than once a minute during suppression.' },
      ],
      explain: 'The honest summary has three parts: suppression lowers how often a thought comes, it fails most when the mind is busy, and the famous rebound is small at best. What no study shows is a thought being switched off to order.',
    },
    {
      id: 'teach-control',
      type: 'info',
      title: 'Why control is so tempting',
      text: `
        If pushing a thought away is so unreliable, why does everyone try it? Because control is how we deal with nearly everything else.

        **Outside the skin, control works.** A dripping tap: change the washer. A cold room: shut the window. A dog that looks dangerous: cross the road. Find the cause, then remove it or leave.

        So we expect the same rule to work **inside the skin**, and from childhood we are told that it should: "Don't cry." "Calm down." "Just don't think about it."

        Inside, the rule is far less reliable. You can decide what your hands, feet and voice do. You cannot decide to stop feeling afraid, to lose a memory, to fall asleep this minute, or not to blush. At best such things can be held off for a while, at a cost in effort.
      `,
    },
    {
      id: 'sort-control',
      type: 'bucket',
      review: true,
      buckets: CONTROL_BUCKETS,
      gen: (rng) => {
        const items = [
          ...rng.sample(CONTROL_ITEMS.direct, 3).map((text) => ({ text, bucket: 0, why: CONTROL_WHY.direct })),
          ...rng.sample(CONTROL_ITEMS.not, 3).map((text) => ({ text, bucket: 1, why: CONTROL_WHY.not })),
        ];
        return {
          text: `
            Control works well on what your hands, feet and voice do. It works far less well on what happens inside the skin: feelings, memories, the next thought, the body's own reactions.

            **Sort each item.**
          `,
          items: rng.shuffle(items),
          hints: ['Could you do it right now, simply by deciding to? Then it is under direct control.'],
          explain: 'What you do, say and where you go answer to a decision. Whether a feeling, a memory, a thought, sleep or a blush turns up does not: it can be held off briefly, with effort, and it cannot be ordered.',
        };
      },
    },
    {
      id: 'teach-ea',
      type: 'info',
      title: 'Experiential avoidance',
      text: `
        Trying to control what is inside has a name in ACT: **experiential avoidance**. It means working to escape or get rid of inner experiences (thoughts, feelings, body sensations, memories) even when doing so costs you. The term comes from a 1996 paper by Steven Hayes and colleagues.

        | Form | For example |
        |---|---|
        | Avoiding a situation | not going to the party |
        | Distraction | scrolling on a phone to drown out a worry |
        | Numbing | eating or drinking to dull a feeling |
        | Putting off | "I'll deal with it tomorrow" |
        | Seeking reassurance | asking "are you sure it's fine?" again and again |
        | Arguing with a thought | hours spent trying to prove it wrong |

        All of these are normal and human, and all of them **work in the short run**: the feeling drops at once. That relief acts as a reward, and what is rewarded gets repeated. This is how avoidance is learned. Nobody is weak for learning it.
      `,
    },
    {
      id: 'forms',
      type: 'match',
      review: true,
      text: `
        **Experiential avoidance** means working to get rid of unwanted thoughts and feelings, even at a cost. It takes several forms.

        **Match what each person does with the form it takes.**
      `,
      pairs: AVOIDANCE_FORMS,
      hints: ['Putting off has a "tomorrow" in it. Seeking reassurance needs another person. Arguing with a thought happens inside one head.'],
      explain: 'Staying away is avoiding a situation. Drowning a thought out is distraction. "Tomorrow" is putting off. Asking again and again is seeking reassurance. Trying to prove a thought wrong for hours is arguing with it. Each brings quick relief, which is why each is repeated.',
    },
    {
      id: 'noor-ledger',
      type: 'info',
      title: 'Noor\'s ledger',
      text: `
        Here is what Noor has tried in the weekly meeting, with what each has done for her.

        | What she does | In the short run | Over the years |
        |---|---|---|
        | Stays silent | Her heart slows within minutes | The fear is back every week, and her ideas go unheard |
        | Sends the idea to one colleague by message afterwards, or not at all | No risk of sounding stupid in front of the team | She was passed over to lead a project she wanted |
        | Tells herself to calm down and "get confident first" | It feels like a plan | The confidence has not come, and calming down has become a fight of its own |

        Every row works at once and fails over time. The costs are of three kinds: **the life shrinks**, **the feeling comes back**, and there is now **a struggle on top of the pain**.
      `,
    },
    {
      id: 'ledger',
      type: 'fill',
      text: `
        Kwame lost his job three months ago. Each email about a job brings a sinking feeling, so he keeps his inbox closed for days at a time.

        **Complete his ledger.**
      `,
      template: `
        Keeping the inbox closed is [[laziness|*experiential avoidance|a rebound]]: its job is to get rid of a feeling.

        At once, the sinking feeling [[*eases|gets worse|stays the same]]. That relief acts as a [[*reward|punishment|trial]], so he does it again.

        Over the weeks, the feeling [[has gone for good|*keeps coming back]], and two invitations to interview go [[*unanswered|well]].
      `,
      hints: ['Follow Noor\'s ledger: what happens at once, and what happens over time?'],
      explain: 'Closing the inbox is experiential avoidance, not laziness: it is done to stop a feeling, and it works at once. The relief rewards it, so it is repeated. Over time the feeling returns and the life shrinks: two interviews missed.',
    },
    {
      id: 'workability',
      type: 'info',
      title: 'ACT\'s yardstick: workability',
      text: `
        How does ACT judge what a person does about a thought or a feeling? Not by asking "Is this thought true?" or "Is this feeling bad?". It asks one practical question, and calls it **workability**.

        :::key Workability
        Does what I am doing about it work, **over time**, for the life I want?
        :::

        Staying silent works for Noor for ten minutes. Over the years it does not work for the life she wants, which includes ${NOOR.value}. So by this yardstick her silence is **unworkable**, however sensible it feels in the moment.

        Workability is a question a person asks about their own life. Nobody else can answer it for them.
      `,
    },
    {
      id: 'workable',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const c = rng.pick(WORK_CASES);
        const p = PEOPLE[c.who];
        const good = c.verdict === 'workable';
        return {
          text: `
            In ACT, **workability** asks: does what a person is doing about a difficult thought or feeling work, over time, for the life they want?

            ${c.text}

            **By the yardstick of workability, how does what ${p.name} does come out?**
          `,
          options: [
            { text: `Workable: whatever it feels like now, over time it takes ${p.him} towards the life ${p.he} wants`, correct: good, ...(good ? {} : { why: `Look at where it has taken ${p.him} over time. The relief is real, and the life ${p.he} wants is further off.` }) },
            { text: `Unworkable: it may bring relief now, and over time it takes ${p.him} away from the life ${p.he} wants`, correct: !good, ...(good ? { why: `There is no relief here, and that is not the test. Over time, what ${p.he} does is taking ${p.him} towards the life ${p.he} wants.` } : {}) },
            good
              ? { text: `Unworkable: ${c.feeling} is still there, and a feeling that stays means it has failed`, why: 'Workability does not ask whether the feeling has gone. It asks where the action leads over time.' }
              : { text: `Workable: ${c.feeling} eases every time, and that is the test`, why: 'That is the short run. Workability asks what happens over time, for the life the person wants.' },
            { text: `It cannot be judged until we know whether ${p.his} feeling is reasonable`, why: 'Workability does not rule on whether a feeling is reasonable or a thought is true. It asks only where the action leads.' },
          ],
          hints: ['Ignore how it feels in the moment. Where has it taken this person over the months?'],
          explain: good
            ? `Workable. ${p.He} still has ${c.feeling}, and what ${p.he} does is taking ${p.him} towards the life ${p.he} wants. Workability judges where an action leads over time, not how it feels and not whether the feeling goes.`
            : `Unworkable. What ${p.he} does makes ${c.feeling} ease at once, which is why ${p.he} keeps doing it, and over time it takes ${p.him} away from the life ${p.he} wants. This is not a judgement of ${p.name}: avoidance is learned because it brings relief.`,
        };
      },
    },
    {
      id: 'limits',
      type: 'info',
      title: 'Not all avoidance is a problem',
      text: `
        None of this makes avoidance bad. The authors of the 1996 paper said so themselves (${cite('hayes1996')}): their concern was only avoidance that carries on when it is costly, useless or distorts a life.

        - Looking away during a blood test is fine.
        - Leaving a place that is dangerous is wise.
        - An evening of television after a hard day costs very little.

        Avoidance becomes a problem when it is **rigid** (the only thing a person ever does with a feeling) and **costly** (it keeps taking things out of their life). The test is workability, not a rule.

        **How sure is this?** Less sure than it sounds. Much of the evidence that avoidance leads to poor mental health comes from questionnaires filled in at a single time. Those show that the two go together. They cannot show which causes which. Lesson 9 returns to how avoidance is measured.
      `,
    },
    {
      id: 'limits-sort',
      type: 'bucket',
      text: `
        **Sort each case by ACT's yardstick.** Is the avoidance flexible and cheap, or rigid and costly?
      `,
      buckets: LIMIT_BUCKETS,
      items: LIMIT_ITEMS,
      hints: ['Ask what it costs over time, and whether it is the only thing the person ever does with that feeling.'],
      explain: 'Avoiding a feeling for a moment, or leaving real danger, costs little. The same move repeated for months, while a life gets smaller or a health problem waits, is where avoidance turns into a problem.',
    },
    {
      id: 'images',
      type: 'info',
      title: 'Two pictures of the struggle',
      text: `
        ACT teaches a good deal through images. Here are two that ACT therapists use widely, in this course's own words. The tug of war comes from the 1999 book by Hayes, Strosahl and Wilson; the quicksand image is credited to the same tradition.

        **Tug of war with a monster.** You are in a tug of war with a monster, and between you is a pit. You pull as hard as you can, and it pulls back. There seem to be two endings: win, or be dragged in. There is a third: **drop the rope**. The monster is still there. Your hands are free.

        **Quicksand.** In the image, a person who thrashes about in quicksand sinks faster. What keeps them up feels wrong: lying back and letting more of the body touch the sand.

        Neither image is evidence. Each is a picture of an option that is easy to miss: to stop fighting a feeling without either beating it or being beaten by it.
      `,
    },
    {
      id: 'rope-check',
      type: 'choice',
      columns: 1,
      text: `
        Suppose Noor "drops the rope" in her tug of war with the fear of speaking.

        **What would that look like?**
      `,
      options: [
        { text: 'She stops trying to get rid of the fear first, and puts her effort into what she wants to say', correct: true },
        { text: 'She finally beats the fear by trying harder to stay calm', why: 'That is pulling harder on the rope: the first ending, winning.' },
        { text: 'She agrees with the fear and stops going to meetings', why: 'That is being dragged into the pit: the second ending, losing. Dropping the rope is neither.' },
        { text: 'The fear goes away once she stops fighting it', why: 'In the image the monster is still there after the rope is dropped. What changes is that her hands are free.' },
      ],
      explain: 'Dropping the rope does not mean winning, losing, or the monster leaving. Noor\'s heart may still pound. The effort that went into the fight is now free for speaking. How that is done is the rest of this course.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        A friend says: "If a thought bothers you, just don't think about it."

        **In two or three sentences, what would you tell them?** Use anything from this lesson.
      `,
      model: 'Thoughts cannot be switched off to order: in the white bear study, students who tried still had the thought more than once a minute. Fighting what is inside tends to bring quick relief and slow costs. A more useful question than "how do I stop this thought?" is workability: does what I am doing about it work, over time, for the life I want?',
    },
  ],
  recap: [
    'Control works on the world outside the skin. Inside it is unreliable: a thought or feeling can be held off for a while, and cannot be switched off to order.',
    'The white bear study (1987) found a **rebound** after suppression. Later reviews found it small at best, so "it always comes back stronger" is not established.',
    '**Experiential avoidance** is working to get rid of inner experiences even at a cost. It is learned because it brings quick relief.',
    '**Workability** is ACT\'s yardstick: does what I am doing about it work, over time, for the life I want?',
    'Not all avoidance is a problem. It becomes one when it is rigid and costly.',
  ],
  next: 'Next: the first of the six skills. How to step back from a thought without arguing with it or pushing it away.',
};
