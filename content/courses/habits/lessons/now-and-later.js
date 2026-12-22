// Habits and Motivation · Lesson 2 · Now Against Later
//
// Driving question: why does a reward that is weeks away pull so weakly today, and how do people use that on purpose?
// Every study named here has a row in ../helpers-forming.js (STUDIES) with its source and replication status.
// The two opening choices are polls: nothing is scored, stored or labelled.
import {
  cite, who, FACTS, DEPENDENCE, K, CURVE,
  REVERSALS, NO_REVERSALS, STRUCTURES, STRUCTURE_BUCKETS, CHOICE_SETTERS, DEVICES, NOT_DEVICES,
} from '../helpers-forming.js';

const REVERSAL = 'choosing the larger, later reward while both are far away, and switching to the smaller, sooner one when it comes close';
const DEVICE = 'a choice made now that binds the later choice, or makes the tempting option cost more';

export default {
  id: 'now-and-later',
  steps: [
    {
      id: 'poll-now',
      type: 'choice',
      mode: 'predict',
      title: 'A choice',
      text: `
        Lesson 1 ended on a reward that pulls weakly because it is far away. This lesson starts with two choices of your own. There is no right answer, and nothing is scored or kept.

        Imagine the offer is real. **Which would you take?**
      `,
      shuffle: false,
      columns: 1,
      options: [
        { text: '\\$50 today' },
        { text: '\\$60 in one month' },
      ],
      explain: `
        Keep your choice in mind. The next question is its twin.
      `,
    },
    {
      id: 'poll-later',
      type: 'choice',
      mode: 'predict',
      title: 'The same choice, further off',
      text: `
        Now both rewards are moved a year into the future. **Which would you take?**
      `,
      shuffle: false,
      columns: 1,
      options: [
        { text: '\\$50 in twelve months' },
        { text: '\\$60 in thirteen months' },
      ],
      explain: `
        Both questions ask the same thing: is \\$10 more worth one more month of waiting?

        Put to groups of people, pairs like these get different answers. Many people take the money now in the first, and wait the extra month in the second. If you chose the same way both times, that is common too. People differ a great deal here, and no choice is the wrong one.
      `,
    },
    {
      id: 'teach-reversal',
      type: 'info',
      title: 'The same month, two answers',
      text: `
        Taking \\$50 today and also preferring \\$60 in thirteen months looks harmless. Now let a year pass. The second pair has *become* the first pair: \\$50 today or \\$60 in a month. The person who planned to wait now takes the \\$50.

        That switch is a **preference reversal**: ${REVERSAL}. Nothing about the rewards has changed. Only the distance has.

        ${who('kirby1995')} tested it with ${FACTS.kirbyAll} people and real rewards. Each person met the same pair, a smaller reward sooner or a larger one later, at different distances: the same delay was added to both. **${FACTS.kirbySwitched} of the ${FACTS.kirbyAll}** chose differently depending on the distance. Reversals like this have been found many times, in people and in animals. How strong they are differs from person to person.
      `,
    },
    {
      id: 'spot-reversal',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const yes = rng.pick(REVERSALS);
        const no = rng.sample(NO_REVERSALS, 3);
        return {
          text: `
            A **preference reversal** is ${REVERSAL}. The rewards stay the same. Only their distance changes.

            **Which of these people shows one?**
          `,
          options: [
            { text: yes, correct: true },
            ...no.map((n) => ({ text: n.text, why: n.why })),
          ],
          explain: `
            A reversal needs the same pair of options seen twice: once from far off, once from close up, with a different choice each time. Being impatient every time, or patient every time, is not a reversal. Neither is a single choice.
          `,
        };
      },
      hints: ['Look for one person who meets the same two options twice, from far away and from close up, and chooses differently.'],
    },
    {
      id: 'teach-discounting',
      type: 'info',
      title: 'What a wait takes off',
      text: `
        A reward is worth less to us the further away it is. Researchers call this **delay discounting** ("discount" as in a price cut).

        The curve shows \\$60 that is some days away, and what it feels worth *today*. It is a **teaching model**: here a wait of 100 days halves the value. Real people differ widely.

        **Drag the point.** The first 30 days of waiting take off about \\$14. The 30 days from day 360 to day 390 take off less than \\$1. The value falls steeply at first and then slowly. That shape is called **hyperbolic**, and it is what makes a reversal possible.
      `,
      figure: {
        type: 'plot', height: 250, x: [0, 400], y: [0, 70], xStep: 50, yStep: 10, xLabel: 'days to wait', yLabel: 'feels worth today',
        fns: [{ expr: `60/(1 + ${K}*x)`, color: 'blue' }],
        points: [{ id: 'P', x: 100, on: 0, drag: 'x', snap: 10, color: 'orange' }],
        readouts: [
          { label: 'days to wait', expr: 'Px', digits: 0 },
          { label: 'feels worth today, in dollars', expr: 'f0(Px)', digits: 0 },
        ],
        alt: 'A curve of what 60 dollars feels worth today against the number of days until it arrives. It starts at 60 for no wait, falls steeply to about 46 at 30 days and 30 at 100 days, then flattens: about 13 at 360 days and 12 at 390 days. A point can be dragged along the curve.',
      },
    },
    {
      id: 'find-crossing',
      type: 'interact',
      title: 'Watch a preference reverse',
      text: `
        Ines is owed a bonus: **\\$${CURVE.soon.amount} on day ${CURVE.soon.day}**, or **\\$${CURVE.late.amount} on day ${CURVE.late.day}** if she waits a month longer. Each curve shows what one reward feels worth on the days before it arrives, in the same teaching model.

        First drag "today" all the way to day ${CURVE.soon.day} and watch which reward leads. Then **bring "today" back to the day on which the two feel worth exactly the same.**
      `,
      widget: {
        type: 'discount-curve', soon: CURVE.soon, late: CURVE.late, k: K, step: CURVE.step, today: 0,
        alt: `Two rewards on a time line: ${CURVE.soon.amount} dollars on day ${CURVE.soon.day} and ${CURVE.late.amount} dollars on day ${CURVE.late.day}, each with a curve of what it feels worth on earlier days. The curves cross`,
      },
      check: (s) => {
        if (s.prefers === 'late') return `Seen from day ${s.today}, the \\$${CURVE.late.amount} still feels worth more. Move "today" closer to the rewards.`;
        if (s.prefers === 'soon') return `Seen from day ${s.today}, the \\$${CURVE.soon.amount} is already ahead. The two were level a little earlier.`;
        if (!s.swapped) return 'This is the day. Before you check, take "today" on to day 90 once and watch which reward leads from there.';
        return true;
      },
      solution: { today: 40, seen: ['late', 'equal', 'soon'] },
      hints: ['On day 0 the larger, later reward leads. Near day 90 the smaller, sooner one does. The day you want lies between.', 'Arrow keys move "today" five days at a time. Try the days around 40.'],
      explain: `
        On **day 40** both feel worth about \\$333. Before that day the \\$${CURVE.late.amount} leads, and Ines plans to wait. After it the \\$${CURVE.soon.amount} leads, and she takes it.

        She did not learn anything new on day 40, and neither reward changed. The sooner reward simply came close enough for the steep part of its curve to lift it past the other. Seen from day 0, Ines can know that this will happen.
      `,
    },
    {
      id: 'teach-present-bias',
      type: 'info',
      title: 'Extra weight on right now',
      text: `
        The steep part of the curve is the part nearest to today. So whatever happens **right now** gets extra weight, compared with the same thing a little later. This is **present bias**.

        It works on costs as well as on rewards. An hour of effort due *now* feels heavier than the same hour next week. That gives two patterns, and most of this course lives in them.

        | Pattern | Examples | What present bias does |
        |---|---|---|
        | **Effort now, benefit later** | Exercise, study, saving | The effort looms, the benefit is marked down: it gets put off |
        | **Pleasure now, cost later** | One more episode, buying on credit | The pleasure looms, the cost is marked down: it gets taken |
      `,
    },
    {
      id: 'sort-structures',
      type: 'bucket',
      review: true,
      buckets: STRUCTURE_BUCKETS,
      gen: (rng) => {
        const cost = rng.sample(STRUCTURES.filter((x) => x.now === 'cost'), 3);
        const pleasure = rng.sample(STRUCTURES.filter((x) => x.now === 'pleasure'), 3);
        return {
          text: `
            **Present bias** gives extra weight to whatever happens right now. So it matters which part of an action comes first: the effort or the pleasure.

            **Sort each action by what comes now and what comes later.**
          `,
          items: rng.shuffle([...cost, ...pleasure]).map((x) => ({ text: x.text, bucket: x.now === 'cost' ? 0 : 1 })),
        };
      },
      hints: ['For each one ask: what do I feel in the first minutes, and what arrives days or weeks afterwards?'],
      explain: `
        Where the effort comes first and the benefit later, present bias pushes towards "not today". Where the pleasure comes first and the cost later, it pushes towards "yes, now". Both are the same lean towards the present.
      `,
    },
    {
      id: 'teach-snacks',
      type: 'info',
      title: 'Choosing for next week, choosing for now',
      text: `
        ${who('read1998')} went to workplaces in Amsterdam and asked ${FACTS.snackPeople} employees to choose a free snack, to be brought **in a week's time**: fruit, or a chocolate bar or salty snack.

        - Choosing a week ahead, **${FACTS.snackFruitFirst} of the ${FACTS.snackPeople}** asked for fruit.
        - A week later the researchers came back with the snacks and said that anyone could still change. About **7 in every 10** of those who had asked for fruit switched to chocolate or a salty snack. Of the other ${FACTS.snackPeople - FACTS.snackFruitFirst}, about ${FACTS.snackSwitchedToFruit} switched to fruit.

        Hunger at the moment of choosing mattered as well. It is one study, but a second one found the same pattern with films: people picked more "worthy" films for later evenings than for tonight (${cite('read1999')}).
      `,
    },
    {
      id: 'spot-bias',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const setter = rng.pick(CHOICE_SETTERS);
        return {
          text: `
            **Present bias** is the extra weight people give to right now. In one study, about half of the people choosing a free snack for next week asked for fruit. When the snacks came and they could still change, about 7 in every 10 of those switched to chocolate or a salty snack.

            ${setter} **Going by that study, when should it ask people to choose?**
          `,
          options: [
            { text: 'A week ahead, and then the choice stands', correct: true },
            { text: 'A week ahead, and anyone may still change on the day', why: 'That is what the study did, and most of those who had asked for fruit switched.' },
            { text: 'On the day itself, at the last moment', why: 'By then the choice is about right now, and right now gets extra weight.' },
            { text: 'It makes no difference: people like what they like', why: 'The same people chose differently for next week and for now. Only the distance had changed.' },
          ],
          explain: `
            From a week away, the option that is better in the long run looks better. Close up, the easy or tasty one gets extra weight. Asking early helps only if the early choice still holds on the day. It is one study, so this is a good guess and not a rule.
          `,
        };
      },
      hints: ['When does the easy, pleasant option pull hardest? And what happened in the study when people could still change?'],
    },
    {
      id: 'teach-next-month',
      type: 'info',
      title: 'Why knowing it is not a cure',
      text: `
        You might think that anyone who knows about present bias is safe from it. There is a second problem: people misjudge their future selves.

        In a series of seven experiments, ${who('zauberman2005')} asked people how much spare time and spare money they had today and expected to have in a month. People expected **more spare time in a month than today**. They believed it more strongly about time than about money.

        Next month looks empty because its demands are not yet visible. When it arrives, it is usually about as full as this one. So "I will do it when I have more time" rests on a month that never comes. These are people's own ratings, collected by one research group, and they fit a wider finding that plans run late (lesson 8).
      `,
    },
    {
      id: 'october',
      type: 'choice',
      text: `
        In March, Aroha is asked to give a talk in October. Her calendar for October is empty, so she says yes at once.

        **What is October most likely to be like?**
      `,
      columns: 1,
      options: [
        { text: 'About as full as her March is now', correct: true },
        { text: 'Quiet, as the calendar shows', why: 'The calendar is empty because October\'s demands have not been written into it yet, not because there will be none.' },
        { text: 'Far busier than any other month', why: 'Nothing suggests that. New demands keep arriving at about the usual rate, so the safest guess is a month much like this one.' },
      ],
      hints: ['What did people in the studies expect about their spare time a month ahead, and why does a far-off month look empty?'],
      explain: `
        An empty calendar is not spare time: in October the talk will be as hard to fit in as it would be today. A fair test for a far-off request is: **would I say yes if it were next week?**
      `,
    },
    {
      id: 'teach-commitment',
      type: 'info',
      title: 'Using the reversal instead of fighting it',
      text: `
        From far away you still prefer the later, larger reward, and you can see the reversal coming. So act while you still prefer it. A **commitment device** is ${DEVICE}.

        ${who('ashraf2006')} tested one at a rural bank in the Philippines. Chance decided which clients were offered an account that stayed locked until a date or a sum they had picked. It paid no extra interest.

        - About **${FACTS.seedTakeUp} in every 100** of those offered the account opened one. They chose to tie their own hands.
        - After a year, savings in the group that got the offer had grown much more than in the comparison group.

        It is one experiment with one bank, and about half of those who opened an account paid nothing more into it.
      `,
    },
    {
      id: 'teach-stakes',
      type: 'info',
      tone: 'sober',
      title: 'A harsher device, and its cost',
      text: `
        Some commitment devices put money at stake. ${who('gine2010')} offered one to smokers in the Philippines, picked by chance. Those who signed paid their own money into an account for six months. If a test then showed no nicotine, they got it back. If not, it went to charity.

        - About **${FACTS.caresTakeUp} in every 100** of those offered it signed.
        - Among all the smokers offered it, about **${FACTS.caresPoints} more in every 100** passed the test than in the comparison group.
        - About **${FACTS.caresFailedShare}** of those who signed did not pass, and lost their money.

        So the device helped a few and cost most of its users. Nothing in this course recommends staking money. ${DEPENDENCE}
      `,
    },
    {
      id: 'spot-device',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const yes = rng.pick(DEVICES);
        const no = rng.sample(NOT_DEVICES, 3);
        return {
          text: `
            A **commitment device** is ${DEVICE}. It is set up in advance, while the later reward still looks better.

            **Which of these is a commitment device?**
          `,
          options: [
            { text: yes, correct: true },
            ...no.map((n) => ({ text: n.text, why: n.why })),
          ],
          explain: `
            A commitment device changes the later choice itself: an option is taken away, or made to cost something. A promise to oneself, a hope, a feeling of guilt or a piece of information leaves the later choice exactly as open as before.
          `,
        };
      },
      hints: ['Ask of each one: when the tempting moment comes, is anything actually different because of what the person did earlier?'],
    },
    {
      id: 'teach-bundling',
      type: 'info',
      title: 'Tying a treat to a chore',
      text: `
        A gentler device is **temptation bundling**: a pleasure you enjoy now is allowed only together with an effort that pays later.

        ${who('milkman2014')} tried it with ${FACTS.bundlePeople} students and staff at a university in the United States, put by chance into groups. One group could listen to gripping audiobooks **only at the gym**: the player was kept there.

        - At first that group went to the gym about **half as often again** as the comparison group (${FACTS.bundleMore}% more visits).
        - The difference shrank over the following weeks. After a holiday break it had gone.
        - Afterwards about ${FACTS.bundlePay} in every 100 said they would pay to have their audiobooks kept at the gym.

        That is the honest picture of these devices: only some people take them up, they help somewhat, and the help often fades.
      `,
    },
    {
      id: 'stake',
      type: 'choice',
      text: `
        Viktor says: "I will bet a friend \\$200 that I go swimming three times a week. With that much at stake I am certain to go."

        **What do the studies in this lesson suggest?**
      `,
      columns: 1,
      options: [
        { text: 'It may help a little, and he could well lose the money', correct: true },
        { text: 'He is right: a large enough penalty makes failure impossible', why: 'In the smoking study about two thirds of the people who staked their own money still did not pass. A penalty raises the cost of failing. It does not remove the pull of the moment.' },
        { text: 'It cannot help: commitment devices do not work', why: 'They did help in each study, modestly: more savings, a few more people passing the test, more gym visits for a while.' },
        { text: 'It will work as long as he truly wants to swim', why: 'Wanting it is where he starts from. The preference reversal is exactly that a person who truly wants the later reward still switches when the moment comes.' },
      ],
      hints: ['What happened to most of the people who signed the contract with their own money?'],
      explain: `
        Most people who staked money in the smoking study lost it. A commitment device shifts the odds. It does not make anything certain, and a harsh one falls hardest on the person who does not manage. A device that costs nothing when a day goes wrong, such as a fixed meeting with a friend, keeps the benefit without the damage.
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        Every morning Ines decides to be in bed by eleven. Every night at eleven she watches one more episode.

        **Explain what is happening, using an idea from this lesson, and suggest one commitment she could set up in the morning that puts no money at stake.**
      `,
      model: `
        In the morning both things are far away, and the sleep looks better. At eleven the episode is *now* and the rested morning is still hours off: present bias, and the preference reverses. Morning-Ines can see this coming.

        So the morning is the time to act, while she still prefers the sleep. She could set the television or the router to switch off at eleven, or leave the remote in another room after dinner, or arrange an early walk with a neighbour so that a late night lets someone down. None of these makes it certain. Each one changes what the choice at eleven looks like.
      `,
    },
  ],
  recap: [
    'A reward is worth less to us the further away it is (**delay discounting**). The value falls steeply at first and then slowly.',
    'That shape allows a **preference reversal**: from far off the larger, later reward looks better, and close up the smaller, sooner one takes over.',
    '**Present bias** is the extra weight on right now. It pushes "effort now, benefit later" into the future and pulls "pleasure now, cost later" into today.',
    'Knowing this is not a cure, partly because people expect next month to be freer than it will be.',
    'A **commitment device** binds or prices the later choice in advance. In studies only some people took one up, the effects were modest and often faded, and devices that stake money hurt those who fail.',
  ],
  next: 'Next: what turns an action into a habit, and does it really take 21 days?',
};
