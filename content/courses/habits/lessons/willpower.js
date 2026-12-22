// Habits and Motivation · Lesson 7 · What Willpower Is and Is Not
//
// Driving question: is self-control a fixed trait, or a store that runs down? What the famous studies showed,
// and what happened when they were run again.
// Every study named here has a row in ../helpers-keeping.js (STUDIES) with its source and replication status.
import {
  cite, n, FACTS, LEGEND_BUCKETS, LEGEND_ITEMS, RUNGS, RUNG_ORDER, LADDER_CASES, LADDER_GEN,
  ladderCards, ladderFigure, ladderCheck, CLAIM_PAIRS,
} from '../helpers-keeping.js';

const F = FACTS;

export default {
  id: 'willpower',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'One marshmallow now, or two later',
      text: `
        A child of about four sits alone with one marshmallow. An adult has said: wait until I come back, and you get two. The longest wait is ${F.kidd.maxWait} minutes.

        In a 2013 experiment the adult first made a small promise about art materials. For half the children the adult **kept** it. For the other half the adult came back empty-handed and **broke** it.

        Children whose adult had kept the promise waited ${F.kidd.keptMinutes} minutes on average. **How long do you think the others waited?** This is a guess.
      `,
      min: 0, max: F.kidd.maxWait, step: 1, start: 8, answer: F.kidd.brokenMinutes, unit: 'minutes',
      explain: `
        About **${F.kidd.brokenMinutes} minutes**, against ${F.kidd.keptMinutes} (${cite('kidd2013')}). After a kept promise, ${F.kidd.keptFull} of ${F.kidd.perGroup} children lasted the full ${F.kidd.maxWait} minutes. After a broken one, ${F.kidd.brokenFull} of ${F.kidd.perGroup} did.

        It was a small study, ${F.kidd.children} children in all. But the children were alike and the marshmallow was the same. What differed was whether waiting made sense. That is an odd result if waiting measures a fixed amount of "willpower" inside a child, and this lesson is about that idea.
      `,
    },
    {
      id: 'test',
      type: 'info',
      title: 'The marshmallow test, and the legend',
      text: `
        The test comes from Walter Mischel and colleagues at Stanford University's nursery school in California, around 1970. A child of about four could have one treat now, or two for waiting alone until the adult returned.

        Years later the researchers followed some of the children up (${cite('shoda1990')}). Those who had waited longer at four had higher test scores as teenagers, and their parents rated them as more capable.

        From this grew a legend: *willpower at four predicts how your life goes.*

        Look at who was studied: **fewer than 100 children**, all from one university's nursery school, most with parents who worked or studied there.
      `,
    },
    {
      id: 'sample',
      type: 'choice',
      columns: 1,
      text: 'The famous follow-up rested on fewer than 100 children from one university\'s nursery school. **Why is that a reason for care?**',
      options: [
        { text: 'So few children, from such similar families, may not stand for children in general', correct: true },
        { text: 'A study from the 1970s is too old to be true', why: 'Age does not make a result wrong. What matters is who was studied and whether the result holds when the study is run again.' },
        { text: 'Children of four are too young to be studied in a scientific way', why: 'They can be studied, and were. The difficulty is the size and the make-up of this group.' },
        { text: 'The researchers did not measure the waiting time carefully enough', why: 'They measured it carefully. The open question was whether the link to later life would hold in a larger and more varied group.' },
      ],
      explain: 'Children of university families are alike in many ways that also help at school. With fewer than 100 of them, a link can look strong by chance, and nobody can tell what would happen in other families. The check is a replication: running the study again, as lesson 1 described.',
    },
    {
      id: 'replication',
      type: 'info',
      title: 'Run again, with 918 children',
      text: `
        In 2018 the test was repeated with ${F.watts.children} children from families of many backgrounds across the United States (${cite('watts2018')}). They were tested at four and a half, with a wait of up to ${F.watts.maxWait} minutes, and their school results were measured at ${F.watts.laterAge}.

        - The link between waiting and later results was **about half as strong** as in the original.
        - Once the family's background, the home and the child's early abilities were taken into account, it shrank by about two thirds more.

        So most of what the test "predicted" was already there in the child's circumstances and early abilities. Some researchers argue that this adjustment removes too much, and the exact size of what is left is still debated. The legend is not.
      `,
      figure: {
        type: 'bars', yMax: 100, yStep: 25, yLabel: 'strength of the link (original = 100)', height: 240,
        data: [
          { label: 'Original', value: 100, color: 'gray' },
          { label: '2018', value: 50, color: 'blue' },
          { label: '2018, similar children', value: 17, color: 'orange' },
        ],
        alt: 'Bar chart of the strength of the link between waiting at four and later school results, with the original study set to 100. The 2018 study: about 50. The 2018 study comparing children of similar background and early ability: about 17.',
        caption: 'A diagram of "half as strong" and "two thirds smaller again", not exact measurements.',
      },
    },
    {
      id: 'what-they-did',
      type: 'info',
      title: 'What the children who waited were doing',
      text: `
        Mischel's own experiments already held the more useful finding (${cite('mischel1972')}).

        - With the treats **in view**, children gave up quickly.
        - With the treats **covered**, or with something else to think about, they waited much longer.

        And the children who lasted did not sit and stare the marshmallow down. They covered their eyes, rested their heads on their arms, sang, talked to themselves and made up games.

        They changed the situation and where their attention went. And, as the first screen showed, they waited when waiting could be trusted to pay.
      `,
    },
    {
      id: 'sort-legend',
      type: 'bucket',
      review: true,
      buckets: LEGEND_BUCKETS,
      gen: (rng) => {
        const a = rng.sample(LEGEND_ITEMS.filter((x) => x.legend), 3);
        const b = rng.sample(LEGEND_ITEMS.filter((x) => !x.legend), 3);
        return {
          text: `
            The marshmallow test offered young children one treat now, or two if they waited. A popular legend grew from it. Larger and later studies tell a different story.

            **Sort these statements.**
          `,
          items: rng.shuffle([...a, ...b]).map((x) => ({
            text: x.text, bucket: x.legend ? 0 : 1,
            why: x.legend ? 'This is the popular version. The studies do not support it.' : 'This is what a study found.',
          })),
        };
      },
      hints: ['The legend says waiting is a fixed strength inside the child that decides the future. The studies point at the situation, attention, trust and family background.'],
      explain: 'The original follow-up had fewer than 100 children from one nursery school. With 918 children the link was about half as strong and mostly explained by background and early ability. Children waited longer when the treat was covered and far less after a broken promise. Waiting depended heavily on the situation.',
    },
    {
      id: 'depletion',
      type: 'info',
      title: 'The radish experiment',
      text: `
        The second famous idea is about adults. In 1998, ${F.radish.students} hungry students came to a room that smelled of fresh baking (${cite('baumeister1998')}). On the table: chocolate, and a bowl of radishes.

        - One group had to eat **radishes** and leave the chocolate.
        - One group could eat the **chocolate**.
        - One group saw **no food**.

        Then everyone got a puzzle that, unknown to them, could not be solved. The measure: minutes until they gave up.

        The researchers' reading: resisting the chocolate had used up a limited store of self-control. They called this **ego depletion**. It became "willpower is a muscle that tires", and hundreds of studies followed.
      `,
      figure: {
        type: 'bars', yMax: 24, yStep: 6, yLabel: 'minutes before giving up', unit: ' min', showValues: true, height: 240,
        data: [
          { label: 'Radishes only', value: F.radish.radish, color: 'orange' },
          { label: 'Chocolate', value: F.radish.chocolate, color: 'blue' },
          { label: 'No food', value: F.radish.noFood, color: 'gray' },
        ],
        alt: `Bar chart of minutes before giving up on the puzzle. Radishes only: about ${F.radish.radish} minutes. Chocolate allowed: about ${F.radish.chocolate}. No food: about ${F.radish.noFood}.`,
      },
    },
    {
      id: 'registered',
      type: 'info',
      title: 'Then it was tested properly',
      text: `
        Lesson 4 described publication bias: studies that find an effect get published more easily than studies that find none.

        A **registered replication** guards against that. Many laboratories run the same experiment, and the method and the analysis are published **before** any data is collected. Whatever comes out is reported.

        | Study | Laboratories | People | Result |
        |---|---|---|---|
        | ${cite('hagger2016')} | ${F.hagger.labs} | ${n(F.hagger.people)} | Close to zero |
        | ${cite('dang2021')} | ${F.dang.labs} | ${n(F.dang.people)} | Very small, but above zero |
        | ${cite('vohs2021')} | ${F.vohs.labs} | ${n(F.vohs.people)} | Very small: too small to tell from zero |

        The claim that a sugary drink refills willpower fared no better: a re-examination found too little evidence for it (${cite('vadillo2016')}).

        Feeling tired after effort is real. A store of willpower that one act drains for the next is not established.
      `,
    },
    {
      id: 'depletion-check',
      type: 'choice',
      review: true,
      columns: 1,
      text: `
        A famous idea says that willpower is like a muscle: each act of self-control uses up a store, leaving less for the next.

        **What happened when this was tested in large studies, planned in advance and run across many laboratories?**
      `,
      options: [
        { text: 'The effect was close to zero', correct: true },
        { text: 'It was confirmed, and turned out stronger than first thought', why: 'That was the picture from the early published studies. The large registered replications found almost nothing.' },
        { text: 'It held, but only for people who had not had sugar', why: 'The sugar claim did not hold up either: a re-examination found too little evidence for it.' },
        { text: 'They showed that effort never makes anyone tired', why: 'Nobody showed that. Tiredness after effort is real. What failed was the claim of a store that one act of self-control drains for the next.' },
      ],
      explain: 'Across 23 laboratories and 2,141 people the effect was close to zero, and across 36 laboratories and 3,531 people it was too small to tell from zero. A third study, with 12 laboratories, found a very small effect. Feeling tired is real. A store of willpower that runs down act by act is not established.',
    },
    {
      id: 'who-resists',
      type: 'choice',
      mode: 'predict',
      columns: 1,
      text: `
        Researchers gave ${F.hofmann.adults} adults a beeper for a week. At random moments it asked: are you feeling a desire right now? Does it clash with a goal of yours? Are you trying to resist it?

        Some of these people had scored high on a questionnaire about self-control. **What do you think set them apart?** This is a guess.
      `,
      options: [
        { text: 'They resisted more often, and won more of the fights', why: 'That is the picture most of us have of self-control. The reports showed something else.' },
        { text: 'They reported less inner conflict, and less resisting', correct: true },
        { text: 'They hardly felt any desires at all', why: 'They reported desires about as often as everyone else.' },
      ],
      explain: `
        People who scored high on self-control reported **less** conflict and **less** resisting. Their desires were a little weaker, though not fewer (${cite('hofmann2012')}).

        Good self-control, on this evidence, does not look like winning more fights. It looks like having fewer of them.
      `,
    },
    {
      id: 'ladder',
      type: 'info',
      title: 'Acting earlier',
      text: `
        How do people come to have fewer fights? One set of studies points to habits: what scored as "self-control" worked largely through routines for study and sleep that ran with little effort (${cite('galla2015')}). The beeper study was mostly students in one German city reporting on themselves, so both are pointers.

        A review put the possible moves in order of **when** they act (${cite('duckworth2016')}). An impulse grows over time, so the earlier you act, the less there is to push against. Resisting comes last.

        The diagram shows the five steps, with one example each for Mira.
      `,
      figure: ladderFigure('mira'),
    },
    {
      id: 'place',
      type: 'interact',
      title: 'Place Diego\'s options',
      text: `
        Here are five things Diego could do. Each belongs to one of the five steps.

        **Put each option on its step.** Tap an option, then the step. With a keyboard: focus an option and use the down and up arrows.
      `,
      widget: { type: 'strategy-ladder', who: LADDER_CASES.diego.who, rungs: RUNGS, cards: ladderCards('diego'), alt: 'Five steps at which Diego can act, from earliest to latest, and five options to place on them.' },
      check: ladderCheck,
      solution: { placed: Object.fromEntries(RUNG_ORDER.map((id) => [id, id])) },
      hints: [
        'Ask of each option: is the TV in the room at all? If it is, has Diego changed anything about the room?',
        'The last three leave the room as it is. In one Diego changes where he looks, in one what he tells himself, and in one he simply holds out.',
      ],
      explain: 'At the hall there is no TV: he chose the situation. The remote in a drawer changes the situation at home. Keeping his eyes on the music is attention. "It will still be there" is rethinking. On the sofa with the series on screen, only resisting is left, and by then the pull is at its strongest.',
    },
    {
      id: 'earliest',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const key = rng.pick(LADDER_GEN);
        const c = LADDER_CASES[key];
        const drop = rng.pick(RUNG_ORDER);
        const shown = RUNG_ORDER.filter((id) => id !== drop);
        const first = shown[0];
        const label = (id) => RUNGS.find((x) => x.id === id).label.toLowerCase();
        return {
          text: `
            Ways of handling a temptation can be put in order of when they act: **choose the situation, change the situation, direct attention, rethink, resist**. The earlier ones meet a weaker pull.

            ${c.who}

            **Which of these comes first in that order?**
          `,
          options: rng.shuffle(shown.map((id) => (id === first
            ? { text: c.options[id], correct: true }
            : { text: c.options[id], why: `This is "${label(id)}". It comes later: by then the temptation is ${id === 'change' ? 'already in the same place' : 'already there and unchanged'}.` }))),
          explain: `"${c.options[first]}" is "${label(first)}", the earliest step on offer here. The others act later, when the pull is stronger.`,
        };
      },
      hints: ['For each option ask: is the temptation present yet? If it is, has anything about it been changed?'],
    },
    {
      id: 'claims-match',
      type: 'match',
      text: '**Match each famous claim with what larger or later studies found.**',
      pairs: CLAIM_PAIRS,
      hints: ['Two of these were tested in studies with thousands of people. One was a re-examination of published studies. One came from the beeper study.'],
      explain: 'Each claim is the popular version of a real study. The marshmallow link shrank and was mostly background and early ability. The draining store came out close to zero. The sugar claim lacked evidence. And people with good self-control turned out to resist less, not more.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: 'A friend says: "I just need more willpower." In your own words, what would be a more useful question to ask, going by this lesson?',
      model: 'Something like: "Where could I act earlier?" The studies do not show a store of willpower to build up. They show that people who do well are in fewer fights. So the useful questions are about the situation: can I be somewhere the temptation is not, can I move it or add effort to it, can I turn my attention elsewhere? Holding out is the last step, and the hardest.',
    },
  ],
  recap: [
    'The **marshmallow test**: with 918 children the link to later results was about half as strong, and mostly explained by family background and early ability. Children waited by changing the situation and their attention, and waited far less after a broken promise.',
    '**Ego depletion**, "willpower as a muscle that tires": large **registered replications** found an effect close to zero.',
    'People who score high on self-control report less conflict and less resisting. They are in fewer fights.',
    'In order of time: choose the situation, change the situation, direct attention, rethink, resist. Earlier is easier.',
  ],
  next: 'Next, the last lesson: goals, why plans run late, and how to build a plan that still works on a bad day.',
};
