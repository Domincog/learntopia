// Habits and Motivation · Lesson 4 · Make the First Step Small
//
// Driving question: why does the effort of the very first step decide so much, and how can a plan remove the
// need to decide in the moment?
// Every study named here has a row in ../helpers-forming.js (STUDIES) with its source and replication status.
// Country figures appear only in the ungraded opening guess and in a chart that names the countries and the year.
import {
  cite, who, grouped, FACTS, donorChart,
  ROOM_BUCKETS, ROOM_ITEMS, PLAN_FAULTS, PLANS, STEP_SIZES,
} from '../helpers-forming.js';

const GERMANY = FACTS.donorOptIn.find(([name]) => name === 'Germany')[1];
const AUSTRIA = FACTS.donorOptOut.find(([name]) => name === 'Austria')[1];
const EXP = FACTS.donorExperiment;
const FAULT_KEYS = ['cue', 'action', 'place', 'none'];
// Feedback for choosing a fault that this plan does not have.
const NOT_THE_FAULT = {
  cue: 'The cue in this plan is a moment you could point to. Look at the rest of it.',
  action: 'The action in this plan is small and exact enough to begin. Look at the rest of it.',
  place: 'Place is not the trouble in this plan. Look at the cue and at the size of the action.',
  none: 'Something is wrong with it. Check the cue first, then the action, then whether the two can meet.',
};

export default {
  id: 'make-it-easy',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'Two neighbours',
      text: `
        Around the year 2000, about **${GERMANY} in every 100** people in Germany were on record as willing to donate their organs after death. In Germany a person had to sign up to be a donor.

        Next door, in Austria, the rule was the other way round: a person was a donor unless they signed out.

        **Out of every 100 people in Austria, how many do you think were on record as willing donors?** This is a guess.
      `,
      min: 0, max: 100, step: 5, start: 50, answer: 100, tolerance: 5,
      explain: `
        Nearly all of them: **${AUSTRIA} in every 100** (${cite('johnson2003')}). The two countries are alike in many ways. The difference lay in what happened to a person who did nothing.
      `,
    },
    {
      id: 'teach-default',
      type: 'info',
      title: 'What happens if you do nothing',
      text: `
        The outcome a person gets by doing nothing is called the **default**. The chart shows the two kinds of rule in eleven European countries, with figures from around 2000 (the sign % reads "in every 100").

        One caution comes from the researchers themselves. Being on a register is not the same as donating. They estimated that actual donations were about **${FACTS.donationGain}% higher** in the countries of the second group: a real difference, and far smaller than the gap between the bars.
      `,
      figure: donorChart(),
    },
    {
      id: 'people-or-form',
      type: 'choice',
      text: `
        Countries differ in many ways. So the same researchers ran an experiment (one thing changed on purpose, with chance deciding who gets which version). ${EXP.people} people were asked online whether they would be donors.

        - Version A: "You are **not** a donor. Confirm or change." **${EXP.optIn} in every 100** ended up as donors.
        - Version B: "You **are** a donor. Confirm or change." **${EXP.optOut} in every 100** did.

        Changing the answer took one click. **What does this add to the chart?**
      `,
      columns: 1,
      options: [
        { text: 'The wording itself moves people: similar groups, split by chance, ended up far apart', correct: true },
        { text: 'Nothing new: it repeats the chart', why: 'The chart compares countries, which differ in history, law and much else. Here chance formed the groups, so only the wording differed.' },
        { text: 'The people who saw version B were more generous', why: 'Chance decided who saw which version, so the two groups were alike in generosity and everything else.' },
        { text: 'Version B left people no choice', why: 'Both versions offered the same two answers, one click apart. Nobody was forced.' },
      ],
      hints: ['What was the only thing that differed between the two groups?'],
      explain: `
        About twice as many people ended up as donors when that was the default. Because chance formed the groups, the default itself did it. And because changing took a single click, effort cannot be the whole reason.
      `,
    },
    {
      id: 'teach-friction',
      type: 'info',
      title: 'Why a default sticks',
      text: `
        Researchers give three reasons why people stay with a default. It looks like the **recommended** choice. Changing it means **giving something up**. And staying takes **no effort**, while changing takes some.

        The third reason has its own name. **Friction** is the effort that the first step of an action takes at the moment it has to be done: a form to find, a password to remember, a case to open. A default is the extreme case, where the first step is no step at all.

        ${who('madrian2001')} studied one large company in the United States that changed its pension plan. Before, new staff had to sign up to save. Afterwards they were enrolled unless they said no. The share of new staff who were saving rose by about **${FACTS.pensionRisePoints} in every 100**, to more than 8 in 10. But most stayed at the low saving rate the company had picked for them. The finding was repeated at other companies.
      `,
    },
    {
      id: 'both-ways',
      type: 'choice',
      text: `
        Another company starts enrolling its new staff in the pension plan automatically, at a **low** saving rate. Anyone may leave the plan or change the rate at any time.

        **Going by the study, what is most likely to happen?**
      `,
      columns: 1,
      options: [
        { text: 'Many more people save, and most of them save at exactly the low rate that was set', correct: true },
        { text: 'Many more people save, and most soon raise the rate to one that suits them', why: 'In the study most people stayed at the rate chosen for them. The default stuck twice: for joining, and for how much.' },
        { text: 'About as many save as before, since anyone who wanted to could always sign up', why: 'That is what one would expect if a form were no obstacle. The share of savers rose by about 48 in every 100.' },
        { text: 'Most people leave the plan, because they did not choose it', why: 'Leaving was open to everyone, and few left. Staying needs no effort.' },
      ],
      hints: ['Joining was one default. What was the other?'],
      explain: `
        A default sticks in whatever direction it points. It brought many people into saving, and it kept many at a rate lower than they might have picked themselves. Whoever sets a default carries a responsibility.
      `,
    },
    {
      id: 'teach-surroundings',
      type: 'info',
      title: 'The same idea at home',
      text: `
        Nobody sets a national rule for themselves. But everyone's surroundings are full of small defaults: what lies within reach, what is already switched on, what takes a search.

        Kwabena wants to practise the guitar in the evenings. The guitar is in its case under the bed: pull out the case, open it, tune, find the music. The games console sits by the sofa and starts at one press. Most evenings he games. No lack of will is needed to explain that.

        The friction idea suggests two moves:

        - **Take steps away** from the start of what you want more of.
        - **Add steps** to the start of what you want less of.

        This applies the evidence about effort to one person's room. It is a sensible idea, not a tested law.
      `,
    },
    {
      id: 'sort-room',
      type: 'bucket',
      review: true,
      buckets: ROOM_BUCKETS,
      gen: (rng) => {
        const picked = [0, 1, 2].flatMap((b) => rng.sample(ROOM_ITEMS.filter((x) => x.bucket === b), 2));
        return {
          text: `
            **Friction** is the effort that the first step of an action takes. Kwabena wants to practise the guitar in the evenings and games instead. His guitar is in its case under the bed. His console sits by the sofa.

            **Sort these changes by what they do to the first step.**
          `,
          items: rng.shuffle(picked).map((x) => ({ text: x.text, bucket: x.bucket, ...(x.why ? { why: x.why } : {}) })),
        };
      },
      hints: ['For each change, count the steps between Kwabena on the sofa and the first note, or the first minute of the game. Has either count changed?'],
      explain: `
        The changes in the first group take steps away from the start of practising. Those in the second add steps to the start of gaming. The last two may change what Kwabena thinks or how the room looks, and they leave both first steps exactly as they were.
      `,
    },
    {
      id: 'teach-nudges',
      type: 'info',
      title: 'How big are these effects, honestly?',
      text: `
        Small changes to how a choice is set up, with every option left open, are called **nudges**. A review of more than ${FACTS.nudgeStudies} studies found a small to medium effect on average. Changing the set-up, defaults above all, did more than giving information or reminders (${cite('mertens2022')}).

        Then came a correction. **Publication bias** means that a study which finds an effect is more likely to be published than one which finds nothing. So the published studies, taken together, overstate the truth.

        A second team re-analysed the same studies with a correction for this (${cite('maier2022')}). Little evidence of any *average* effect was left. For information and reminders, the corrected data pointed to no average effect. For defaults, it left the question open. Results varied so much that some nudges may work well and others not at all.

        So: defaults are the sturdiest, reminders and information the weakest, and the average nudge is smaller than its fame.
      `,
    },
    {
      id: 'drawer',
      type: 'choice',
      text: `
        Thirty teams each test the same poster: "Take the stairs". In 27 tests, nothing changes, and those reports stay in a drawer. In 3 tests, more people take the stairs, perhaps by luck, and those 3 are published.

        **What will a reader of the published studies conclude?**
      `,
      columns: 1,
      options: [
        { text: 'That the poster works, although the full set of 30 tests says it mostly does not', correct: true },
        { text: 'That the poster works, and fairly so, since three studies agree', why: 'The three agree only because the 27 that disagree were never seen. Agreement among published studies is not the whole count.' },
        { text: 'That the poster fails', why: 'The reader sees only the three successes. The failures are in the drawer.' },
        { text: 'That nothing can be learned from studies at all', why: 'That goes too far. The cure is to count the unpublished results as well, which is what a correction for publication bias tries to do.' },
      ],
      hints: ['Which of the thirty results can the reader see?'],
      explain: `
        This is publication bias in miniature. Every published study may be honest, and the picture they give together is still too rosy. It is why this course tells you when a finding rests on a review that corrected for it, and when it does not.
      `,
    },
    {
      id: 'teach-if-then',
      type: 'info',
      title: 'A plan that decides in advance',
      text: `
        Friction is partly in the room and partly in the head: at the moment of acting, someone has to *decide* to act. A psychologist, Peter Gollwitzer, proposed a way to take that step out. An **if-then plan** has the form:

        > **If** (or when) *this cue happens*, **then I will** *do this action*.

        Compare "I want to drink more water" with "**When** I sit down to breakfast, **I will** drink the glass of water by my plate." The first is a wish. The second ties the action to a cue (lesson 3) in advance, so that nothing needs deciding when the moment comes.

        A plan like this needs two things.

        - A **cue you cannot miss**: a clear moment that is sure to come, not "when I have time".
        - An **action that is small and possible right there**, with what it needs within reach.
      `,
    },
    {
      id: 'build-plan',
      type: 'fill',
      review: true,
      text: `
        Mateo wants to drink a glass of water with his breakfast and keeps forgetting. **Build him an if-then plan** by choosing the best piece for each gap.
      `,
      template: `
        The evening before, I [[try harder|*put a glass by my plate|read about water]].

        **When** I [[have a spare moment|*sit down to breakfast|feel thirsty enough]], **I will** [[live more healthily|drink more water|*drink that glass first]].
      `,
      hints: ['The cue has to be a moment that comes every day and cannot be missed.', 'The action has to be small and exact, and what it needs must already be there.'],
      explain: `
        "When I sit down to breakfast" is a clear moment that comes every day. "Drink that glass first" is small and exact. And the glass set out the evening before removes the last bit of friction: nothing has to be fetched. "A spare moment", "more water" and "try harder" give Mateo nothing to act on.
      `,
    },
    {
      id: 'teach-evidence',
      type: 'info',
      title: 'What the evidence says',
      text: `
        If-then plans have been tested many times.

        - A review of **${FACTS.ifThenStudies} studies** with more than ${grouped(FACTS.ifThenPeople)} people found that those who made an if-then plan reached their goal more often than those who only held the goal: a medium to large difference (${cite('gollwitzer2006')}).
        - One example: ${FACTS.milnePeople} students were put by chance into three groups. Reading about the benefits of exercise raised their *intention* to exercise, but not how much they said they did over the next two weeks. Adding a written plan of when and where raised that a great deal (${cite('milne2002')}).

        The limits: many of the studies were short and used students, exercise was often the person's own report, and the reviews come from the researchers who proposed the idea. Their latest, of ${FACTS.ifThenLaterTests} tests, found effects from small to fairly large, depending on what was measured (${cite('sheeran2024')}). Publication bias has not been ruled out.
      `,
    },
    {
      id: 'repair-plan',
      type: 'choice',
      review: true,
      shuffle: false,
      columns: 1,
      gen: (rng) => {
        const plan = rng.pick(PLANS);
        return {
          text: `
            An **if-then plan** ties a small action to a cue in advance. It needs a cue that is a clear moment, and an action that is small and can be done in that place.

            Someone writes this plan: "${plan.text}"

            **What, if anything, is wrong with it?**
          `,
          options: FAULT_KEYS.map((key) => (key === plan.fault
            ? { text: PLAN_FAULTS[key].label, correct: true }
            : { text: PLAN_FAULTS[key].label, why: NOT_THE_FAULT[key] })),
          explain: PLAN_FAULTS[plan.fault].fix,
        };
      },
      hints: ['Check the cue first: could you point to the exact moment? Then the action: is it small, and can it be done where the cue happens?'],
    },
    {
      id: 'teach-tiny',
      type: 'info',
      title: 'Smaller than seems worth it',
      text: `
        Two practical ideas follow from this lesson. Both fit the evidence about effort. Neither has been proved as a law.

        **Start tiny.** Shrink the action until its first step is hard to refuse: "play one scale", not "practise for an hour". The small version gets the cue and the action meeting every day, which is what builds a habit (lesson 3). Playing on after the scale is welcome and is not part of the plan.

        **Stack it on a routine you already have.** The most dependable cue is something you do every day anyway: pouring a coffee, hanging up a coat, brushing your teeth. "After I hang up my coat, I will play one scale" borrows a cue that already works.
      `,
    },
    {
      id: 'order-sizes',
      type: 'order',
      text: `
        Here are four versions of the same intention. **Put them in order, from the easiest to start on to the hardest.**
      `,
      items: STEP_SIZES,
      labels: ['Easiest to start', 'Hardest to start'],
      explain: `
        Each version asks for more before anything has happened. On a tired evening the first is still possible, and the last is the one that gets put off: an effort now for a benefit later (lesson 2).
      `,
    },
    {
      id: 'more-willpower',
      type: 'choice',
      text: `
        Kwabena says: "The guitar is not the problem. I just need more willpower."

        **Which reply uses what this lesson has shown?**
      `,
      columns: 1,
      options: [
        { text: 'Keep the guitar on a stand by the sofa, and plan: "When I put my plate in the sink, I will play one scale"', correct: true },
        { text: 'Put up a note that says "Practise!" where he will see it', why: 'A reminder gives information. In the reviews, information and reminders were the weakest kind of change, and the case is still under the bed.' },
        { text: 'Wait for an evening when he really feels like playing', why: 'A feeling is a cue that may not come. A plan needs a moment that is sure to arrive.' },
        { text: 'Agree that effort of will is what the studies found to matter', why: 'None of these studies measured will. The same kinds of people acted very differently when the first step was made easier.' },
      ],
      hints: ['Which reply changes the first step itself, and ties it to a moment?'],
      explain: `
        Fewer steps to the first note, and a cue that arrives every evening: both changes are in the situation and neither asks Kwabena to be a different person. Lesson 7 looks at what "willpower" is and what the research on it found.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Amara means to clear her desk at the end of each working day. By the time she remembers, she is already on the bus.

        **Write her an if-then plan, and suggest one change to her surroundings that takes a step away.**
      `,
      model: `
        The cue has to be a clear moment that comes every working day, and it has to happen at the desk. For example: "**When** I shut down my computer, **I will** put every loose paper into the tray." Shutting down is unmissable, and the action is small enough to do before the coat goes on.

        To take a step away: keep an empty tray on the desk, so that "clearing" means one movement and no decisions about where things go. If even that proves too much on some days, a smaller version still counts: three papers into the tray.
      `,
    },
  ],
  recap: [
    '**Friction** is the effort of an action\'s first step. A **default**, what happens if you do nothing, is the extreme case, and it sticks in whichever direction it points.',
    'Registers of organ donors and pension enrolment show very large default effects. The effect on actual donations was real and much smaller.',
    'Take steps away from what you want more of, and add steps to what you want less of. Posters and promises change neither.',
    '**Publication bias** makes published results look stronger than the truth. After correcting for it, defaults hold up best, and reminders and information worst.',
    'An **if-then plan** ties a small action to a cue you cannot miss, so that nothing has to be decided in the moment. The evidence is good but mostly short-term.',
  ],
  next: 'Next: the same tools in other hands. How apps and feeds are built so that carrying on takes no effort and stopping does.',
};
