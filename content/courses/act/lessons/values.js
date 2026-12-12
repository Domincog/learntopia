// Acceptance and Commitment Therapy · Lesson 7 · What Matters to You
//
// Driving question: what is all the making room for? Values as chosen directions of action, how they differ from
// goals, feelings, rules and outcomes, and what the (thin) evidence on values work shows.
// Every study named here has a row in ../helpers-doing.js (STUDIES) with its source and what is known since.
// General education about a therapy: nothing here asks for, scores or interprets anything about the learner.
import { NOOR } from '../helpers.js';
import {
  cite, FACTS, skill, NOT_THE_PLACE, VALUE_ITEMS, GOAL_ITEMS, VALUE_GOAL_BUCKETS, KIND_LABELS, KIND_ITEMS, QUALITIES,
  MARTA_POINT, NOOR_POINT, NOOR_KEY, NOOR_CARDS, noorFeedback, directionFigure,
} from '../helpers-doing.js';

const F = FACTS;
const qualityRows = [0, 1, 2, 3].map((i) => `| ${QUALITIES.slice(i * 3, i * 3 + 3).join(' | ')} |`).join('\n');

export default {
  id: 'values',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'What is it all for?',
      text: `
        Acceptance and commitment therapy (ACT) has so far given Noor four skills: stepping back from the thought "${NOOR.thought}", making room for the pounding heart, coming back to the meeting in front of her, and noticing "${NOOR.story}" as a story.

        All four take effort, and none of them promises that she will feel better.

        **So why would she bother?** What do you think ACT's answer is? This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'So that the fear finally goes away', why: 'That was her old plan: get confident first. Lesson 2 showed what it cost her. ACT does not promise it.' },
        { text: 'For the sake of something that matters to her', correct: true },
        { text: 'Because accepting things is good in itself', why: 'ACT does not treat acceptance as a virtue. Making room for a pounding heart for no reason would be pointless.' },
        { text: 'To prove to herself that she is strong', why: 'That would make the meeting a test of her. ACT points somewhere else: at what she cares about.' },
      ],
      explain: 'ACT\'s answer: the room is made **for the sake of something that matters**. Nobody needs to be willing to have a pounding heart for nothing. This lesson is about the something.',
    },
    {
      id: 'teach-values',
      type: 'info',
      title: 'Values: how you want to act',
      text: `
        In ACT, **values** are "chosen qualities" of action (${cite('hayes2006')}). In plain words: how you want to behave, and what you want to stand for, in the parts of life you care about.

        Noor's, from lesson 2: *${NOOR.value}*.

        | What makes it a value | For Noor |
        |---|---|
        | It is about **what she does** | Contributing, speaking up. Not what she feels, and not what others do |
        | It is **chosen** | Nobody handed it to her. It would matter to her with nobody watching |
        | It is **never finished** | There is no day on which "contributing" is done and ticked off |

        On the course map this skill is **${skill('values')}**.
      `,
    },
    {
      id: 'teach-direction',
      type: 'info',
      title: 'A direction and the places on the way',
      text: `
        A long-standing picture in ACT writing: a value is like **heading west**. You can travel west all your life and never arrive at "west".

        A **goal** is a town on the way. It can be reached, ticked off and left behind.

        The two need each other. Goals with no value behind them are a list of chores. A value with no goals stays a nice idea.
      `,
      figure: directionFigure(),
    },
    {
      id: 'sort-goal-value',
      type: 'bucket',
      review: true,
      title: 'Direction or town?',
      gen: (rng) => {
        const values = rng.sample(VALUE_ITEMS, 3);
        const goals = rng.sample(GOAL_ITEMS, 3);
        return {
          text: `
            In ACT, a **value** is a direction: a way of acting that is never finished. A **goal** is a place on the way: it can be reached and ticked off.

            **Sort these six.**
          `,
          buckets: VALUE_GOAL_BUCKETS,
          items: rng.shuffle([
            ...values.map((text) => ({ text, bucket: 0, why: 'There is no day on which this is finished. It describes how a person wants to act, for as long as they choose.' })),
            ...goals.map((text) => ({ text, bucket: 1, why: 'This can be done and ticked off. It is a place on the way, not the direction.' })),
          ]),
          hints: ['Ask of each one: could there be a day when this is done, and can be crossed off a list?'],
          explain: `Values: ${values.map((v) => `"${v}"`).join(', ')}. None can ever be crossed off. Goals: ${goals.map((g) => `"${g}"`).join(', ')}. Each has a finish line.`,
        };
      },
    },
    {
      id: 'teach-not-values',
      type: 'info',
      title: 'Three things that pass for values',
      text: `
        | It sounds like a value | What it is | Why it is not one |
        |---|---|---|
        | "To feel confident" | a **feeling** | A feeling cannot be chosen directly (lesson 2). A value can be acted on while feeling anything at all |
        | "I should be the strong one" | a **rule from outside** | A value is chosen, not handed down. A test: would it still matter if nobody ever knew? |
        | "To be loved" | an **outcome** | It depends on what other people do. Nobody can do "being loved". They can do **being loving** |

        The same words can be a value for one person and a rule for another. What counts is whether the person would freely choose it.
      `,
    },
    {
      id: 'kinds',
      type: 'match',
      review: true,
      title: 'Which is the value?',
      gen: (rng) => {
        const kinds = rng.shuffle(['value', 'feeling', 'rule', 'outcome']);
        return {
          text: `
            In ACT, a **value** is a chosen quality of a person's **own action**. A feeling, a rule handed down by others and an outcome that depends on other people can all be mistaken for one.

            **Match each statement to what it is.**
          `,
          pairs: kinds.map((k) => [rng.pick(KIND_ITEMS[k]), KIND_LABELS[k]]),
          hints: ['Ask of each: is this something the person can do, by their own choice, whatever they feel and whatever others do?'],
          explain: 'Only one of the four is something the person can do by their own choice. A feeling cannot be chosen directly, a rule from outside was not chosen at all, and an outcome is in other people\'s hands.',
        };
      },
    },
    {
      id: 'rewrite',
      type: 'fill',
      review: true,
      title: 'Turn it towards what you can do',
      text: `
        Behind a wish for a feeling or an outcome there is often a value. Finding it means turning the sentence towards something the person can **do**.

        **Complete the three rewrites.**
      `,
      template: `
        "I want to be loved" becomes: "I want to be [[admired|*loving|lucky]] towards the people close to me."

        "I want to feel confident at work" becomes: "I want to [[*speak up for what I care about|stop feeling nervous|feel sure of myself]], whatever I feel."

        "I should visit my father more" becomes: "I [[ought|am expected|*choose]] to be a caring daughter, and visiting is one way to do it."
      `,
      hints: ['In each one, pick the words that describe the person\'s own action or choice. Avoid the ones that name a feeling, luck or other people\'s wishes.'],
      explain: '**Loving** is something a person can do today. Being loved is not. **Speaking up** can be done while nervous. And "I choose" turns a rule handed down into a value, if it is true: only the person can say whether they would choose it.',
    },
    {
      id: 'teach-available',
      type: 'info',
      title: 'Always within reach',
      text: `
        Because a value is about what **you** do, it stays within reach when a goal does not.

        :::example After a setback
        Chidi failed an accountancy exam. The goal "pass this year" is gone. His value, *doing careful, honest work*, is open to him at his desk tomorrow morning.
        :::

        :::example In a situation nobody chose
        Marta's father now needs help every day. She did not choose that. Her value, *being a caring daughter*, is open to her on every visit, including the tired ones.
        :::

        A goal can be failed. A value can only be acted on, or not, in the next small moment.
      `,
    },
    {
      id: 'still-open',
      type: 'choice',
      review: true,
      title: 'Sofia\'s season',
      text: `
        In ACT, a value is a way of acting, and a goal is a result that can be reached or missed.

        Sofia plays football in a Sunday league. A knee injury means she cannot play this season. Her **goal**, "play in every match", is out of reach.

        One of her **values** is *being an encouraging presence for the younger players*. **What has the injury done to it?**
      `,
      columns: 1,
      options: [
        { text: 'Nothing: she can still act on it this week, in other ways', correct: true },
        { text: 'It is out of reach too, until the knee heals', why: 'The goal needed the knee. Encouraging younger players does not: she can do it from the touchline on Saturday.' },
        { text: 'It was never a real value, or it would have survived the injury', why: 'It has survived. A value is not a result, so an injury cannot cancel it. Only the ways of acting on it have changed.' },
        { text: 'It has to wait until she feels less disappointed', why: 'That is the "feel better first" plan again. She can encourage a young player while disappointed.' },
      ],
      explain: 'A goal can be put out of reach by events. A value is about how she acts, so some way of acting on it is nearly always open: turning up to training, a word after a match, helping the coach.',
    },
    {
      id: 'look',
      type: 'info',
      tone: 'sober',
      title: 'Try it: a look at a list (optional)',
      text: `
        Researchers ask about values by areas of life: family and friends, work and learning, health, community, leisure. One research questionnaire names ${F.vlq.areas} such areas (${cite('wilson2010')}). This course gives you no questionnaire.

        **Optional, and only in your head.** Pick one area of your life, a **mild and everyday** one, such as a hobby or how you are with neighbours. Does any quality below stand out as one you would choose there?

        | | | |
        |---|---|---|
        ${qualityRows}

        There are no right picks. Nothing is typed, kept or scored. Stop at any point. If you would rather not use your own life, read the list for Noor at work. ${NOT_THE_PLACE}
      `,
    },
    {
      id: 'teach-moves',
      type: 'info',
      title: 'Away moves and towards moves',
      text: `
        When a difficult moment arrives, a person can go one of two ways.

        - An **away move** is done to get away from a thought or feeling.
        - A **towards move** is done to act on a value.

        The diagram is called the **choice point** (${cite('bailey2014')}). Two things to notice. The thought and the feeling are there on **both** paths. And a move is "away" or "towards" because of what it is **for**, not what it looks like.

        Away moves are not wrong. Everyone makes them, and many are harmless. The question is workability.
      `,
      figure: MARTA_POINT,
    },
    {
      id: 'choice-point',
      type: 'interact',
      title: 'Noor\'s choice point',
      text: `
        Thursday's meeting. Noor has an idea, and the usual thought and feelings show up.

        **Sort her six possible moves**: away from the discomfort, or towards her value. Read what each move is **for**.
      `,
      widget: NOOR_POINT,
      check: (s) => {
        if (!s.complete) return `Place all six moves. ${NOOR_CARDS.length - s.count} still to go.`;
        return noorFeedback(s.placed) || true;
      },
      solution: { placed: NOOR_KEY },
      hints: [
        'An away move makes the pounding heart settle for now. A towards move takes her nearer to contributing, with the heart still pounding.',
        'Three moves belong on each path. Look for "so that she need not", "to let the moment pass" and "when I feel ready".',
      ],
      explain: `
        Three away, three towards. The away moves all work within the minute: the heart settles. That is why they are learned (lesson 2). Their cost comes later.

        In each towards move the thought and the pounding heart are still there. A towards move does not wait for them to leave.
      `,
    },
    {
      id: 'study-grades',
      type: 'choice',
      mode: 'predict',
      title: 'Does it change what people do?',
      text: `
        A test with ${F.chase.students} psychology students at one university in the United States (${cite('chase2013')}). They were put by chance into three groups:

        - **goals**: a short online training in setting goals for their studies;
        - **values and goals**: the same, plus a part on exploring their own personal values;
        - a **waiting list**: a comparison group who would get the training later.

        The training took 30 to 45 minutes. **Whose grades were better over the next term than the waiting group's?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'Both trained groups, about equally', why: 'A fair guess, since both set goals. The goals-only group did no better than the waiting list.' },
        { text: 'Only the values-and-goals group', correct: true },
        { text: 'Only the goals group', why: 'It went the other way: goal setting alone made no measurable difference.' },
        { text: 'Neither: 45 minutes is too short to matter', why: 'A reasonable doubt, but one group did improve.' },
      ],
      explain: `
        Only the values-and-goals group: a medium-sized improvement in grades. Goal setting alone made no measurable difference.

        Before leaning on it: this is one study, at one university, with psychology students, and its authors include one of ACT's developers.
      `,
    },
    {
      id: 'study-cold',
      type: 'info',
      title: 'A hand in cold water',
      text: `
        A laboratory study (${cite('branstetter2009')}): ${F.cold.students} students held a hand in very cold water for as long as they could. It hurts, and it is harmless.

        | Group | Beforehand | Hand kept in |
        |---|---|---|
        | Acceptance and values (${F.cold.groups.values}) | Acceptance training, plus two minutes imagining bearing pain for something they valued | Longest |
        | Acceptance (${F.cold.groups.acceptance}) | Acceptance training alone | In between |
        | No training (${F.cold.groups.none}) | Nothing | Shortest |

        The values group did not report less pain. The untrained group, who took the hand out soonest, rated the pain lowest. As in lesson 4: not less hurt, more done with it.

        An analysis that pooled the results of ${F.levin.studies} short laboratory studies of ACT's parts (lesson 3) also found an effect for values exercises (${cite('levin2012')}).
      `,
    },
    {
      id: 'what-shown',
      type: 'choice',
      title: 'How much do these studies show?',
      text: `
        One trial of grades at one university. One cold-water study with ${F.cold.students} students. A pooled analysis of short laboratory studies, by a team that includes one of ACT's developers.

        **Which is the fair summary of the evidence for values work by itself?**
      `,
      columns: 1,
      options: [
        { text: 'Promising, and thin: a few small, short studies, mostly with students', correct: true },
        { text: 'Proven: values training raises grades and makes pain easier to bear', why: 'Too strong. Each finding rests on a small study or on short laboratory tasks, and the grades study has not been repeated often enough to lean on.' },
        { text: 'Worthless: a laboratory cannot tell us anything about real life', why: 'Too harsh. The studies were fair tests with comparison groups. They are small and short, which limits them. It does not cancel them.' },
        { text: 'Values make pain hurt less', why: 'The values group did not report less pain. They kept the hand in longer with it.' },
      ],
      explain: 'Values work is hard to test alone, because in therapy it comes with the other five skills. The studies that isolate it are small and short. Lesson 9 looks at the trials of ACT as a whole.',
    },
    {
      id: 'cautions',
      type: 'info',
      title: 'Four cautions',
      text: `
        - **Not a stick.** The gap between a value and yesterday's behaviour is information about where to step next. It is not a verdict on the person.
        - **They can conflict.** Time for family against time for work: both matter. Choosing between them is part of having values, and there is no formula.
        - **They change.** What matters to someone at 20 may not be what matters at 50.
        - **They are yours.** Nobody else can say what your values are: not a family, not an employer, not a therapist, and not this course.
      `,
    },
    {
      id: 'caution-check',
      type: 'choice',
      title: 'Arjun\'s week',
      text: `
        Arjun wants to be a father who is there for his daughter. This week work ran late, and he missed three bedtimes. Driving home, the thought arrives: "Some father I am."

        **How would ACT have him read the gap between his value and his week?**
      `,
      columns: 1,
      options: [
        { text: 'As information: it shows where his next small step is', correct: true },
        { text: 'As proof that the value was never really his', why: 'The opposite. That the missed bedtimes sting is a sign that this matters to him.' },
        { text: 'As a reason to be harder on himself, so that he changes', why: 'That uses the value as a stick. Self-attack adds struggle, and people tend to avoid whatever makes them feel like a failure.' },
        { text: 'As a sign that work matters more, so the value should go', why: 'Two things he cares about collided this week. Which to favour next week is his choice. One hard week does not make it for him.' },
      ],
      explain: 'The gap is information, not a verdict. "Some father I am" is a thought (lesson 3). The value points at something he can do: one bedtime this week. Turning a value into a step like that is the next lesson.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      title: 'One direction',
      text: `
        Think of one ordinary area of your life: work, a friendship, a hobby, your street.

        **What is one quality you would like your actions there to have?** Thinking it is enough. Nothing you write here is checked or judged.
      `,
      model: `
        There is no right answer. One test of whatever came to mind: is it something you can **do**, whatever you happen to feel and whatever others do?

        Noor might say: "At work, I want to contribute." That is a direction, not a finish line. One question on Thursday would be a town on the way.
      `,
    },
  ],
  recap: [
    'In ACT, **values** are chosen qualities of action: how you want to behave and what you want to stand for. A value is a direction and is never finished. A **goal** is a place on the way that can be ticked off.',
    'A feeling ("to feel confident"), a rule handed down ("I should") and an outcome in other people\'s hands ("to be loved") are not values. A value is something you can do.',
    'Because a value is about your own action, it stays within reach after a setback and in a situation nobody chose.',
    'An **away move** is done to escape a thought or feeling. A **towards move** is done to act on a value, with the thought and feeling still there. What a move is for decides which it is.',
    'The evidence for values work alone is promising and thin: a few small studies, mostly with students. Values are not a stick, they can conflict, they change, and nobody else can tell you yours.',
  ],
  next: 'Next: turning a value into something done this week. Small steps, the barriers inside and outside, and what happens at Noor\'s Thursday meeting.',
};
