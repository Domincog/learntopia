// Habits and Motivation · Lesson 3 · How a Habit Forms
//
// Driving question: what turns an action into a habit, and how long does it take?
// Every study named here has a row in ../helpers-forming.js (STUDIES) with its source and replication status.
// Agrees with fitness/habits on the habit study (96 volunteers, 66 days, 18 to 254) and on where "21 days" comes from.
import {
  cite, who, grouped, FACTS, DEPENDENCE, automaticity,
  CUE_KINDS, LOOPS, LOOP_PARTS, BREAK_BUCKETS, BREAK_ITEMS, HABIT_LOOP,
} from '../helpers-forming.js';

const HABIT = 'an action that a situation sets off with little thought, because it has been repeated in that situation and rewarded';
const [FAST, SLOW] = FACTS.habitRange;
const at21 = (d) => Math.round(automaticity(FACTS.mythDays, d));

export default {
  id: 'how-habits-form',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Free popcorn, a week old',
      text: `
        Researchers handed people a free box of popcorn on their way into a cinema. For some it was fresh. For others it had been popped **a week earlier** and was stale. Afterwards, the people who got the stale popcorn said they disliked it.

        Some of these people always ate popcorn at the cinema. **What do you think they did with the stale popcorn?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'Ate about as much of it as others ate of the fresh', correct: true },
        { text: 'Ate much less of it', why: 'That is what people without the cinema-popcorn habit did. The regulars did something else.' },
        { text: 'Left it almost untouched', why: 'They disliked it, so this would make sense. It is not what happened.' },
      ],
      explain: `
        They ate about as much of the stale popcorn as of the fresh, while disliking it. Something other than wanting it was moving their hands. This lesson is about what that something is, and it tells the study in full further on.
      `,
    },
    {
      id: 'teach-habit',
      type: 'info',
      title: 'What researchers mean by a habit',
      text: `
        In everyday talk a habit is anything a person does often. Researchers mean something narrower. A **habit** is ${HABIT}.

        Two things follow from that.

        - **Often is not enough.** A person who weighs up every Friday where to shop, and decides afresh, has a routine but not a habit in this sense. The deciding is still being done.
        - **The situation does the starting.** Fastening a seat belt, locking the door on the way out, reaching for the light switch in a dark room: the situation sets the action off, and it is under way before any decision is made.

        That is useful. Nobody could get through a morning if every small action needed a decision.
      `,
    },
    {
      id: 'which-habit',
      type: 'choice',
      text: `
        **Which of these is a habit in the researchers' sense?**
      `,
      columns: 1,
      options: [
        { text: 'When Sunil gets into his car, his seat belt is on before he has noticed doing it', correct: true },
        { text: 'Every Friday, Marta weighs up the market against the supermarket and decides afresh', why: 'Marta does this often, but she decides each time. In a habit the situation sets the action off without a decision.' },
        { text: 'Petra plays chess every week and thinks hard about each move', why: 'Regular, but full of thought. A habit runs with little thought.' },
        { text: 'Leo tried a dance class once, on holiday', why: 'Done once, in a place he does not return to. A habit is built by repeating an action in the same situation.' },
      ],
      explain: `
        Getting into the car sets the seat belt off, and Sunil does not have to decide anything. Doing something often is not what makes a habit. What matters is who starts the action: a decision, or the situation.
      `,
    },
    {
      id: 'teach-loop',
      type: 'info',
      title: 'Cue, action, reward',
      text: `
        A habit has three parts.

        - The **cue** is what sets it off: a place, a time, the action just before, a feeling, or other people.
        - The **action** is what the person does.
        - The **reward** is something good that follows the action: a taste, relief, a small satisfaction.

        The place and moment in which this happens is the **context**. Each time the action follows the cue in the same context and is rewarded, the link grows a little. At first the person does it because they *intend* to. After many repetitions the cue starts the action, and the intention is no longer needed.
      `,
      figure: HABIT_LOOP,
    },
    {
      id: 'cue-kinds',
      type: 'match',
      text: `
        A cue can be one of five kinds. **Match each kind with an example.**
      `,
      pairs: CUE_KINDS,
      explain: `
        Places, times, the action just before, feelings and people can all set an action off. The most dependable cues are things that happen every day without fail, such as finishing a meal. Lesson 4 uses this.
      `,
    },
    {
      id: 'teach-popcorn',
      type: 'info',
      title: 'The popcorn study in full',
      text: `
        A habit shows in two ways: it runs **with little attention**, and it runs **even when the goal has changed**. Driving your usual route on a day you meant to go elsewhere is both at once.

        ${who('neal2011')} tested the second sign. ${FACTS.popcornCinema} people came to a campus cinema to rate film trailers. Each got a free box of popcorn. Chance decided whether it was fresh, popped an hour before, or ${FACTS.popcornStaleDays} days old. After 15 minutes of trailers the researchers measured how much of each box was gone.

        - Everyone rated the stale popcorn as worse.
        - People who rarely ate popcorn at the cinema ate much less of the stale.
        - People with a **strong habit** of cinema popcorn ate about the same share of the stale as of the fresh.

        Then the researchers ran it again with ${FACTS.popcornRoom} more people, who watched music videos in a **meeting room**.
      `,
    },
    {
      id: 'meeting-room',
      type: 'choice',
      text: `
        In the meeting room there was a screen and a box of popcorn, but no cinema.

        **If the cinema itself is the cue for the habit, what should the people with the strong cinema-popcorn habit do with stale popcorn there?**
      `,
      columns: 1,
      options: [
        { text: 'Eat less of it, as anyone would who disliked it', correct: true },
        { text: 'Eat as much as they did in the cinema', why: 'That would follow if the habit lived in the person and went everywhere with them. The idea being tested is that the context sets it off.' },
        { text: 'Eat more of it than in the cinema', why: 'Nothing in the idea predicts that. Without the cue, the habit does not start, and taste decides.' },
      ],
      hints: ['What sets a habit off? Is that thing present in the meeting room?'],
      explain: `
        That is roughly what happened. Away from the cinema, the people with the strong habit ate less of the stale popcorn than of the fresh, like everyone else, though for them the difference was less clear-cut. Without the cue, what they liked had a say again. In a second study, cinema regulars who had to eat with the hand they do not normally use also went by taste.

        **How solid is it?** Two studies from one laboratory, with students. Nobody has repeated it on a large scale. It fits a wider body of work in which habits follow the context and not the person's current wishes.
      `,
    },
    {
      id: 'how-much',
      type: 'slider',
      mode: 'predict',
      title: 'How much of a day is habit?',
      text: `
        In two studies, students wore a watch that chimed once an hour. Each time, they wrote down what they were doing. The researchers counted an action as habitual if the student did it almost every day and usually in the same place.

        **Out of every 100 actions written down, how many do you think were habitual by that measure?** This is a guess.
      `,
      min: 0, max: 100, step: 5, start: 0, answer: 40, tolerance: 10,
      explain: `
        About **${FACTS.diaryShare[0]} in every 100** in the first study (${FACTS.diaryPeople[0]} students) and **${FACTS.diaryShare[1]} in every 100** in the second (${FACTS.diaryPeople[1]} students): between a third and a half (${cite('wood2002')}). During those actions the students were often thinking about something else.

        The measure is rough, the reports are the students' own, and they all studied at one university in the United States. The fair conclusion is that a large part of an ordinary day runs on cues.
      `,
    },
    {
      id: 'teach-lally',
      type: 'info',
      title: 'How long does it take?',
      text: `
        The best-known study of this, run in London, followed **${FACTS.habitVolunteers} volunteers** (${cite('lally2010')}). Each chose one small eating, drinking or activity behaviour to do every day after the same cue, for example after breakfast. For ${FACTS.habitWeeks} weeks they rated each day how automatic it felt.

        - Automatic feeling **rose quickly at first and then levelled off**, each person at their own ceiling.
        - ${FACTS.habitAnalysed} people gave enough data. The levelling-off curve fitted well for **${FACTS.habitFitted}** of them.
        - For those ${FACTS.habitFitted}, the time to come close to the ceiling ranged **from ${FAST} to ${SLOW} days**. The middle person took **${FACTS.habitMedian} days**: half were quicker, half slower.
        - Missing **one** day made no measurable difference.

        It is a small study, the ratings are the volunteers' own, and the longest times are estimates that run past its ${FACTS.habitWeeks} weeks.
      `,
    },
    {
      id: 'curve',
      type: 'interact',
      title: 'Day 21 on three different curves',
      text: `
        This curve has the shape the study found. It is a teaching model: the slider sets how many days the action takes to level off, from the quickest person in the study (${FAST} days) to the slowest (${SLOW}). The dashed line marks **day 21**.

        At ${FAST} days, the saying "a habit takes 21 days" looks right. **Move the slider until the action is less than half-way to its ceiling on day 21** (the readout shows below 50%).
      `,
      widget: {
        type: 'plot', height: 250, x: [0, 260], y: [0, 110], xStep: 30, yStep: 20, xLabel: 'days of repeating it', yLabel: 'how automatic (% of its ceiling)',
        params: { d: { min: FAST, max: SLOW, step: 2, value: FAST, label: 'levels off after', unit: 'days', color: 'orange' } },
        fns: [{ expr: '100*(1 - exp(-3*x/d))', color: 'blue' }],
        hlines: [{ y: 50, dashed: true, color: 'gray' }],
        points: [{ id: 'T', x: FACTS.mythDays, on: 0, color: 'ink', label: false }],
        segments: [{ from: 'T', to: [FACTS.mythDays, 0], dashed: true, color: 'ink' }],
        labels: [{ x: 44, y: 8, text: 'day 21', color: 'ink' }, { x: 222, y: 56, text: 'half-way', color: 'gray' }],
        readouts: [{ label: 'how automatic on day 21', expr: `f0(${FACTS.mythDays})`, digits: 0, unit: '%' }],
        alt: 'A curve of how automatic an action feels, as a percentage of its ceiling, against days of repeating it. It rises steeply at first and then flattens. A slider sets how many days it takes to level off, from 18 to 254. A dashed vertical line and a dot mark day 21 on the curve, and a readout gives the height of the curve there.',
      },
      check: (s) => {
        const v = at21(s.d);
        if (v < 50) return true;
        if (s.d <= 24) return `With ${s.d} days to level off, the action is already at ${v}% on day 21. Slide towards the slower end.`;
        return `With ${s.d} days to level off, the action is at ${v}% on day 21: more than half-way. Slower still.`;
      },
      solution: { d: 120 },
      hints: ['Slide to the right and watch the readout fall.', 'Anything from about 94 days upwards puts day 21 below 50%.'],
      explain: `
        In this model, an action that levels off after ${FAST} days, like the quickest person's in the study, is at about ${at21(FAST)}% of its ceiling on day 21. One that takes ${FACTS.habitMedian} days, like the middle person's, is at about ${at21(FACTS.habitMedian)}%, and one that takes ${SLOW} days, like the slowest person's, at about ${at21(SLOW)}%. Day 21 is nowhere special on any of these curves.

        Two more things show. The early repetitions add the most. And there is no finishing line: the curve flattens, it does not switch.
      `,
    },
    {
      id: 'teach-21',
      type: 'info',
      title: 'Where "21 days" comes from',
      text: `
        The number comes from a self-help book of ${FACTS.mythYear} by a plastic surgeon, Maxwell Maltz. He had the impression that patients needed "a minimum of about 21 days" to get used to a changed face. It was an observation, not a study, and it was not about habits. Retold over the years, "a minimum of about" dropped away.

        Later research agrees with the London study and not with the saying.

        - A review of ${FACTS.reviewStudies} studies with ${grouped(FACTS.reviewPeople)} people found typical times of about two months, and individual people anywhere from ${FACTS.reviewRange[0]} to ${FACTS.reviewRange[1]} days (${cite('singh2024')}).
        - Records of millions of gym visits and hospital hand-washes showed that going to the gym took **months** to become regular, and hand-washing **weeks** (${cite('buyalskaya2023')}).

        Simple actions settle sooner than demanding ones. There is no single number.
      `,
    },
    {
      id: 'reply-21',
      type: 'choice',
      review: true,
      text: `
        A friend says: "It takes 21 days to form a habit."

        **Which reply fits the research best?**
      `,
      columns: 1,
      options: [
        { text: 'There is no fixed number. In studies it took from a few weeks to most of a year: often about two months, less for simple actions', correct: true },
        { text: 'Yes. That figure was measured in a large experiment', why: 'It comes from a surgeon\'s impression of his patients in a 1960 self-help book. Nobody measured it.' },
        { text: 'No. It always takes 66 days', why: 'In the best-known study, 66 days was the middle of a range from 18 to 254. It is not a rule either.' },
        { text: 'Yes, and one missed day means starting the count again', why: 'There is no count to restart. In the study, missing one day made no measurable difference.' },
      ],
      explain: `
        Studies that measured habit formation found a wide spread: 18 to 254 days in the best-known one, with a middle value of 66. Simple actions settle sooner than demanding ones, automatic feeling rises fastest at the start, and one missed day does not undo it. "21 days" was never a finding.
      `,
    },
    {
      id: 'teach-break',
      type: 'info',
      tone: 'sober',
      title: 'Why habits are hard to drop',
      text: `
        Helpful and unhelpful habits form in the same way, and both are hard to drop for the same reason: **the cue still fires**. Deciding to stop changes the intention, and the habit no longer runs on intention.

        ${who('wood2005')} asked ${FACTS.transferStudents} students about exercising, reading the newspaper and watching television, a month before and a month after they moved to a new university. Where the setting of a habit stayed the same, the habit survived. Where it changed, the habit broke, and what the students did followed what they now intended. It is one study, with the students' own reports.

        So two approaches go with the grain: **remove or change the cue**, or **put a new action on the same cue**. Facing the cue and resisting each time is the hardest.

        ${DEPENDENCE}
      `,
    },
    {
      id: 'sort-break',
      type: 'bucket',
      review: true,
      text: `
        Elif wants to read in the evenings. But every evening she sits down on the sofa (the cue) and switches on the television (the action).

        **Sort what she could try.**
      `,
      buckets: BREAK_BUCKETS,
      items: BREAK_ITEMS.map((x) => ({ text: x.text, bucket: x.bucket })),
      hints: ['The cue is sitting down on the sofa, facing the television. Does the idea change that moment, give it a new action, or leave both as they are?'],
      explain: `
        Turning the sofa or sitting elsewhere means the old cue never arrives. A book on the cushion gives the same cue a new action. Sitting in front of the television and trying not to reach for the remote leaves cue and action in place, and asks Elif to win the same contest every evening.
      `,
    },
    {
      id: 'loop-parts',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const loop = rng.pick(LOOPS);
        const part = rng.pick(Object.keys(LOOP_PARTS));
        return {
          text: `
            A habit has three parts: the **cue** sets the action off, the **action** is what the person does, and the **reward** is the good thing that follows.

            ${loop.story}

            **Which is ${LOOP_PARTS[part].ask}?**
          `,
          options: Object.keys(LOOP_PARTS).map((p) => (p === part
            ? { text: loop[p], correct: true }
            : { text: loop[p], why: `That is ${LOOP_PARTS[p].ask}: ${LOOP_PARTS[p].gloss}. You are looking for ${LOOP_PARTS[part].ask}: ${LOOP_PARTS[part].gloss}.` })),
          explain: `
            The cue: ${loop.cue.toLowerCase()}. The action: ${loop.action.toLowerCase()}. The reward: ${loop.reward.toLowerCase()}. Repeated in the same context, the cue comes to start the action without a decision.
          `,
        };
      },
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Emre moves to a new flat next month. For years he has dropped onto the same sofa after work and scrolled on his phone until dinner. He would like to go for a short walk at that time instead.

        **Using this lesson, explain why the weeks after the move are a good moment to start, and how he should set the new routine up.**
      `,
      model: `
        The old habit was set off by a cue: coming home to that sofa in that room. In the new flat the cue is gone, so for a while what he does will follow what he intends. That is what the study of students changing university found.

        To build the walk as a habit he needs the three parts. A cue that comes every day, such as hanging up his keys. The same small action each time: shoes back on and out of the door. Something good straight after, perhaps the tea he likes when he gets back. Then repetition in that same context, for weeks or months and not 21 days, with no harm done if one day is missed.
      `,
    },
  ],
  recap: [
    'A **habit** is an action that a situation sets off with little thought, because it has been repeated there and rewarded. Doing something often is not enough.',
    'Its parts are a **cue**, an action and a **reward**. Repetition in the same **context** hands the starting from intention to the cue.',
    'A habit runs with little attention and even against what the person wants now: in the cinema, regulars ate as much stale popcorn as fresh, and in a meeting room they ate less of it.',
    'Forming one took from 18 to 254 days in the best-known study, with a middle value of 66. "21 days" comes from a 1960 self-help book, not from research, and one missed day does no measurable harm.',
    'To drop a habit, remove or change the cue, or put a new action on the same cue. Resisting in front of the cue is the hard way.',
  ],
  next: 'Next: how the effort of the very first step decides whether an action happens, and a kind of plan that needs no decision in the moment.',
};
