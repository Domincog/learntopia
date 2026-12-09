// Habits and Motivation · Lesson 6 · After a Slip
//
// Driving question: why does one missed day so often end a routine, and what works better than self-blame?
// Every study named here has a row in ../helpers-keeping.js (STUDIES) with its source and replication status.
import {
  cite, FACTS, DEPENDENCE, EATING, CARE_CLAUSE, TOMAS_LOOP, calendarFigure, SLIP_PEOPLE, SLIP_PLANS,
  THOUGHT_BUCKETS, THOUGHTS, AFTER_GOOD, AFTER_BAD,
} from '../helpers-keeping.js';

const F = FACTS;

export default {
  id: 'after-a-slip',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Day 12',
      text: `
        Tomás is learning the guitar. His rule: ten minutes after dinner, **every day, no exceptions**. He manages eleven days in a row.

        On day 12 he works a late shift and misses. By the weekend he has stopped altogether.

        **What do you think did most of the damage?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'The missed day: it broke the habit he was building', why: 'It feels that way. The lesson looks at what one missed day really does to a habit.' },
        { text: 'What Tomás told himself about the missed day', correct: true },
        { text: 'Eleven days was too short to count for anything', why: 'Eleven days of practice is real practice. The lesson looks at how habits build.' },
        { text: 'He never really wanted to play', why: 'He played eleven evenings running. Wanting was not the gap.' },
      ],
      explain: 'The studies in this lesson point at the second answer. One missed day costs very little. The explanation a person gives for it can cost everything that was still to come.',
    },
    {
      id: 'loop',
      type: 'interact',
      graded: false,
      title: 'One morning, three thoughts',
      text: `
        It is the morning after. The missed evening is a fact and cannot be changed. What Tomás tells himself about it is not fixed.

        **Try all three thoughts**, and follow each one round the loop.
      `,
      widget: TOMAS_LOOP,
      check: (s) => s.seenCount >= 3 || `Try the other ${3 - s.seenCount === 1 ? 'thought' : 'thoughts'} too.`,
      solution: { seen: ['person', 'ruined', 'cause'] },
      explain: `
        The same missed evening led to three different weeks. Two thoughts ended the guitar. One led to day 13.

        Notice what the harsh thought does. It makes the guitar itself a source of bad feeling, and lesson 1 showed what people do with a task that feels bad: they put it off, because that removes the feeling at once.
      `,
    },
    {
      id: 'cost',
      type: 'info',
      title: 'What the missed day cost, and what the thought cost',
      text: `
        Lesson 3 described the study of ${F.lally.people} people who each built one small daily habit (${cite('lally2010')}). Missing a single day made no measurable difference to how the habit built up.

        Suppose Tomás had set himself 21 days to begin with. Count them.

        :::example
        Days done before the miss: 11. The miss itself: 1 day.
        That leaves $21 - 11 - 1 = 9$ days still to come.
        **The miss cost 1 day. Stopping cost 9.**
        :::
      `,
      figure: calendarFigure(11, 21),
    },
    {
      id: 'count-cost',
      type: 'numeric',
      review: true,
      unit: 'days',
      gen: (rng) => {
        const p = rng.pick(SLIP_PEOPLE);
        const total = rng.pick(SLIP_PLANS);
        const done = rng.int(8, 15);
        const lost = total - done - 1;
        return {
          text: `
            In a study of habit formation, missing a single day made no measurable difference. Stopping is what costs.

            ${p.who} plans to ${p.does} every day for **${total} days**. The first **${done} days** go to plan. The next day is missed, and ${p.who} never starts again.

            The missed day cost 1 day. **How many more of the planned days did stopping cost?**
          `,
          answer: lost,
          // a slip that happens to equal the answer, or an earlier slip, is left out
          wrong: [
            [total - done, `That counts the missed day as well. Take off the ${done} days done and the 1 day missed.`],
            [done, `${done} is the number of days done. The question is about the days that were still to come.`],
            [done + 1, `${done + 1} days had passed. Take those away from ${total}.`],
          ].filter(([v], i, all) => v !== lost && all.findIndex(([w]) => w === v) === i),
          hints: [`${done} days were done and 1 was missed. How many of the ${total} had passed?`, `Take ${done + 1} away from ${total}.`],
          explain: `$${total} - ${done} - 1 = ${lost}$. The miss cost 1 day and stopping cost ${lost}. The size of the loss was set by what happened after the miss.`,
        };
      },
    },
    {
      id: 'milkshake',
      type: 'info',
      tone: 'sober',
      title: 'The milkshake experiment',
      text: `
        The classic experiment on this is about eating. It is told here as a study of how rules break. It is not advice about food.

        Female students each drank no milkshake, one milkshake or two. Then each did an ice-cream "taste test" and could eat as much as she liked (${cite('herman1975')}).

        - Students who were **not** restricting what they ate had less ice cream after a milkshake. They were fuller.
        - Students who **were** restricting what they ate had **more** ice cream after a milkshake than after none.

        The researchers' reading: the milkshake had broken the rule, so for that day the rule no longer applied. Janet Polivy and Peter Herman later named this the **"what-the-hell" effect**. In plainer words: "what does it matter now?"

        Later student studies found it again, though not in every group. ${EATING}
      `,
    },
    {
      id: 'why-more',
      type: 'choice',
      tone: 'sober',
      columns: 1,
      text: 'In the milkshake experiment, students who were restricting what they ate had **more** ice cream after a milkshake than after none. **Which explanation fits the results?**',
      options: [
        { text: 'Their rule was all or nothing. Once it was broken, it no longer held them back that day', correct: true },
        { text: 'The milkshake made them hungrier', why: 'The other students ate less after the same milkshake. It filled people up, as you would expect.' },
        { text: 'They were people with less willpower', why: 'The same students ate little while their rule was intact. What changed was the state of the rule, not the kind of person.' },
        { text: 'They did not notice how much they had already had', why: 'Nothing in the study suggests that. The pattern depended on having a rule, and on the rule having been broken.' },
      ],
      explain: 'An all-or-nothing rule has two states: kept and broken. Once it is broken, it says nothing more about the rest of the day. That is the same shape as Tomás\'s "every day, no exceptions".',
    },
    {
      id: 'ave',
      type: 'info',
      tone: 'sober',
      title: 'The same pattern in smoking and drinking',
      text: `
        A **lapse** is one slip. A **relapse** is a return to the old pattern. Alan Marlatt and Judith Gordon described how one can become the other and called it the **abstinence violation effect**: a lapse, then guilt and "I have no willpower", then giving up (${cite('marlatt1985')}).

        The evidence supports part of this. In one study, people who relapsed had blamed their first slip on something lasting in themselves (${cite('curry1987')}). A later study followed ${F.kirchner.smokers} smokers through ${new Intl.NumberFormat('en').format(F.kirchner.lapses)} lapses as they happened. Nothing about the reaction to the first lapse predicted relapse. Over the later lapses, what predicted a quicker next lapse was **falling confidence** ("I cannot do this"). Guilt on its own did not, and taking the blame for one lapse even went with a slightly slower next one (${cite('kirchner2012')}).

        So what seems to matter is less whether a person feels responsible than what the explanation does to confidence. Explanations come in two kinds.

        | After a slip | Example |
        |---|---|
        | **Global and fixed**: the whole person, for good | "I am the kind of person who gives up" |
        | **Specific and changeable**: one cause, this time | "I had no plan for a late shift" |

        ${DEPENDENCE}
      `,
    },
    {
      id: 'sort-thoughts',
      type: 'bucket',
      review: true,
      buckets: THOUGHT_BUCKETS,
      gen: (rng) => {
        const a = rng.sample(THOUGHTS.filter((t) => !t.fixed), 3);
        const b = rng.sample(THOUGHTS.filter((t) => t.fixed), 3);
        return {
          text: `
            After a missed day, an explanation can be about one cause this time (**specific and changeable**) or about the whole person for good (**global and fixed**).

            Six people each missed a day of a new routine. **Sort what they told themselves.**
          `,
          items: rng.shuffle([...a, ...b]).map((t) => ({
            text: t.text, bucket: t.fixed ? 1 : 0,
            why: t.fixed ? 'This is about the whole person, for all time. It offers nothing to change.' : 'This names one cause on one day. A cause like that can be planned for.',
          })),
        };
      },
      hints: ['Words such as "never", "always" and "the kind of person" point at the whole person. A named cause points at one day.'],
      explain: 'A specific explanation names something that can be planned for next time. A global one names nothing to change, and is likely to take confidence with it. Confidence is the part that the smoking study linked to the next lapse.',
    },
    {
      id: 'kind-or-harsh',
      type: 'choice',
      mode: 'predict',
      columns: 1,
      text: `
        Students took a hard vocabulary test and did badly: ${F.breines.right} right out of ${F.breines.outOf} on average. Then, in three groups chosen at random, they read one of these on the screen.

        - **Kind:** "It's common for students to have difficulty with tests like this. If you feel bad about how you did, try not to be too hard on yourself."
        - **Praise:** a line saying that they must be intelligent to have got into their university.
        - Nothing extra.

        After that, each could study for a second test for as long as they liked. **Which group do you think studied longest?** This is a guess.
      `,
      options: [
        { text: 'The group that read the kind message', correct: true },
        { text: 'The group that read the praise', why: 'Praise came second, about a minute behind.' },
        { text: 'The group that read nothing extra', why: 'This group studied for the shortest time.' },
        { text: 'There was no difference', why: 'There was one, of about a minute and a half between longest and shortest.' },
      ],
      explain: `
        The kind message came first: about ${F.breines.kindMinutes} minutes of study, against about ${F.breines.praiseMinutes} minutes after praise and about 3 and a half after nothing (${cite('breines2012')}).

        ${F.breines.analysed} students at one university, and minutes of study on one afternoon: a small study. But it points away from the idea that going easy on yourself makes you try less.
      `,
    },
    {
      id: 'kindness',
      type: 'info',
      tone: 'sober',
      title: 'Self-compassion and self-forgiveness',
      text: `
        **Self-compassion** means treating your own lapse as you would a friend's: honest about what happened, without the insults. **Self-forgiveness** means letting go of the self-blame once you have admitted the lapse to yourself.

        | Study | Who | What was found |
        |---|---|---|
        | ${cite('wohl2010')} | ${F.wohl.analysed} first-year students | Those who forgave themselves for putting off study before one exam put off less before the next |
        | ${cite('adams2007')} | ${F.adams.people} female students | After a "forbidden" food, a few kind sentences from the experimenter removed the extra eating that otherwise followed |

        These are small studies with students, and the first is a survey, so it shows only what went together.

        Neither idea means "it did not matter". ${CARE_CLAUSE}
      `,
    },
    {
      id: 'fear',
      type: 'choice',
      columns: 1,
      text: `
        Aiko missed two days of her language practice. She says: "If I go easy on myself, I'll stop trying. I need to be hard on myself."

        **What do the studies you have just seen suggest?**
      `,
      options: [
        { text: 'In these small studies it went the other way: people who met a failure with kindness tried more afterwards', correct: true },
        { text: 'She is right: the harshest groups kept going longest', why: 'No study in this lesson found that. Harsh, global explanations went with giving up.' },
        { text: 'Kindness means telling herself that the missed days did not matter', why: 'Self-compassion is honest about the miss. It leaves out the insult and keeps the facts.' },
        { text: 'The studies prove that self-kindness always works', why: 'They are small studies with students. They point one way, and that is all.' },
      ],
      explain: 'The fear is common, and the evidence so far does not support it. Students who read a kind message studied longer. Students who forgave themselves put off less next time. Small studies, pointing the same way.',
    },
    {
      id: 'rules',
      type: 'info',
      title: 'A rule with room for a bad day',
      text: `
        | Rule | What a missed day means |
        |---|---|
        | "Every day, no exceptions" | The rule is broken. It says nothing about tomorrow |
        | "Most days, and never two misses in a row" | The rule is still running. It says exactly what to do next |

        "Never miss twice" is a rule of thumb. No study has tested it as such, but it fits what the studies show: one miss costs little, and a rule that survives the miss keeps confidence intact.

        The miss can have its own if-then plan, the tool from lesson 4:

        > If I miss an evening, then I play for two minutes the next morning.
      `,
    },
    {
      id: 'rewrite',
      type: 'fill',
      title: 'Rewrite the plan',
      text: '**Rewrite Tomás\'s plan** so that a missed day has a next step written into it.',
      template: `
        I play the guitar for ten minutes after dinner, [[every day, no exceptions|*on most days|when I feel like it]].

        If I miss a day, then I play [[again next month|double for a week|*two minutes next morning]].

        A missed day means that [[I lack discipline|*something got in the way|the plan has failed]].
      `,
      hints: ['The rule needs room for an exception. The miss needs a small next step. The explanation needs to name a cause.'],
      explain: '"On most days" survives a late shift. "Two minutes next morning" is small enough to do on the day after a bad day. And "something got in the way" sends Tomás looking for a cause he can plan for.',
    },
    {
      id: 'next-step',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const p = rng.pick(SLIP_PEOPLE);
        const good = rng.pick(AFTER_GOOD);
        const bad = rng.sample(AFTER_BAD, 3);
        return {
          text: `
            ${p.who} set out to ${p.does} every day, and yesterday missed a day for the first time.

            **Which response gives ${p.who} the best chance of carrying on?**
          `,
          options: rng.shuffle([{ text: good, correct: true }, ...bad.map((x) => ({ text: x.text, why: x.why }))]),
          explain: 'A single miss costs very little. What matters is the explanation, which should name a cause that can be planned for, and the next step, which should be small and soon.',
        };
      },
      hints: ['Which one names a cause and has a small next step?'],
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A friend tells Tomás: "You broke your streak, so you are back to square one." In your own words, what would you tell him instead?',
      model: 'Eleven evenings of practice are still eleven evenings: one miss made no measurable difference in the habit study. What matters now is the explanation and the next step. "I had no plan for a late shift" names something to fix. Two minutes tomorrow morning keeps the routine alive. The only thing that could send him back to square one is deciding that he is already there.',
    },
  ],
  recap: [
    'One missed day costs almost nothing: in the habit study it made no measurable difference. Stopping is what costs.',
    'An all-or-nothing rule, once broken, stops applying: "what does it matter now?"',
    'After a slip, a **global and fixed** explanation ("I am the kind of person who...") names nothing to change and can drain confidence. A **specific and changeable** one names something to plan for.',
    'In small studies, **self-compassion** and **self-forgiveness** went with trying more afterwards, not less.',
    'Give the rule room for a bad day, and give the miss its own next step.',
  ],
  next: 'Next: is willpower a muscle that tires? Two of the most famous studies in psychology, and what happened when they were run again.',
};
