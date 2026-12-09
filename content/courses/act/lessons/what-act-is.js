// Acceptance and Commitment Therapy · Lesson 1 · A Different Kind of Aim
//
// Driving question: what is this therapy trying to do, if not to make difficult thoughts and feelings go away?
// Education about a therapy, not therapy: the care note and the crisis pointers are on step 2.
// Every study named here has a row in ../helpers-idea.js (STUDIES) with its source and what is known since.
import { CARE_NOTE, crisisPointers, NOOR, FLEXIBILITY } from '../helpers.js';
import {
  cite, STUDIES, FACTS, FAIR_SUMMARY, EDGES, SYMPTOMS, PEOPLE,
  FLEX_CASES, FLEX_WHY, PAIN_BUCKETS, PAIN_CASES, PAIN_WHY, TRIAL_PROBLEMS, TRIAL_SIZES, TRIAL_MONTHS,
  skillsMap, painFigure, trialFigure, bachFigure,
} from '../helpers-idea.js';

const B = FACTS.bach;

export default {
  id: 'what-act-is',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The weekly meeting',
      text: `
        Noor ${NOOR.work}. In the weekly team meeting she has an idea that would help the tenants. Her heart starts to pound, her face goes hot, and a thought arrives: *"${NOOR.thought}."* She says nothing.

        This has gone on for years. Her plan has always been the same: get confident first, then speak.

        **What do you think would help Noor most?** There is no wrong answer here.
      `,
      columns: 1,
      options: [
        { text: 'Getting rid of the fear, so that she can speak', why: 'Most of us would say this, and it is Noor\'s own plan. This course is about a therapy that starts from a different aim.' },
        { text: 'Swapping the thought for a more positive one', why: 'A common answer. This lesson shows how the therapy in this course differs from positive thinking.' },
        { text: 'Learning to speak with her heart still pounding', why: 'That is close to the aim of the therapy this course is about.' },
        { text: 'Accepting that she is a quiet person', why: `The course comes back to this one. "${NOOR.story}" is a story Noor tells about herself, and lesson 6 looks at what such stories do.` },
      ],
      explain: 'Most of us choose the first: get rid of the fear, then act. It is how we fix nearly everything else. This course is about a talking therapy built on a different aim: to do what matters **with** the fear still there.',
    },
    {
      id: 'care',
      type: 'info',
      tone: 'sober',
      title: 'Before we go on',
      text: `
        ${CARE_NOTE}

        The people in the examples are made up, and nothing in this course is a test of you.

        If things are hard for you right now, you do not have to manage alone. Help works. With support, most people come through such a time.

        :::note Help at any hour
        ${crisisPointers()}. These lines are for anyone, including you.
        :::
      `,
    },
    {
      id: 'teach-act',
      type: 'info',
      title: 'A talking therapy with a different aim',
      text: `
        A **talking therapy** is a treatment for difficulties with thoughts, feelings and behaviour that works through planned conversations with a trained professional. There are many kinds.

        **Acceptance and commitment therapy** is one of them. It is written **ACT** and said as one word, "act". The American psychologist Steven Hayes began developing it in ${FACTS.act.begun}, and set it out in full in a ${FACTS.act.bookYear} book with Kirk Strosahl and Kelly Wilson.

        Most people expect a therapy to aim at fewer difficult thoughts and feelings. ACT aims at something else: helping a person **do what matters to them while having those thoughts and feelings**.

        That ability has a name: **${FLEXIBILITY}**. In plain words, it is being able to stay in contact with the present, and with what you think and feel, and to change or keep up what you are doing, in the service of what matters to you.
      `,
    },
    {
      id: 'flex',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const c = rng.pick(FLEX_CASES);
        const p = PEOPLE[c.who];
        return {
          text: `
            In acceptance and commitment therapy (ACT), **${FLEXIBILITY}** means being able to do what matters to you while difficult thoughts and feelings are present.

            ${c.setup}

            **Which response shows ${FLEXIBILITY}?**
          `,
          options: [
            { text: c.yes, correct: true },
            { text: c.wait, why: FLEX_WHY.wait },
            { text: c.fight, why: FLEX_WHY.fight },
            { text: c.calm, why: FLEX_WHY.calm },
          ],
          hints: ['Look for the response in which the feeling is still there and the thing that matters gets done.'],
          explain: `${c.yes}. The feeling is still there, and ${p.name} acts on what matters to ${p.him}. Waiting for the feeling to go, fighting it, and not having it at all are three other things.`,
        };
      },
    },
    {
      id: 'teach-pain',
      type: 'info',
      title: 'Pain, and what we add to it',
      text: `
        ACT separates two things that usually go by one name.

        **Pain** is what life brings: fear before a risk, grief after a loss, a harsh thought, an aching back. No life is without it, and nobody chooses it.

        **Struggle** is what we add by fighting the pain: the hours spent arguing with a thought, the things given up so as not to feel afraid, the anger at ourselves for feeling it at all.

        Noor's pain is ${NOOR.feeling}. Her struggle is years of silence in meetings, spent waiting to "get confident first".

        ACT's claim is that the struggle often costs more than the pain, and that it is the part a person can do something about. The diagram shows the idea. Its sizes measure nothing.
      `,
      figure: painFigure(),
    },
    {
      id: 'sort-pain',
      type: 'bucket',
      review: true,
      buckets: PAIN_BUCKETS,
      gen: (rng) => {
        const cases = rng.sample(PAIN_CASES, 3);
        const items = [];
        for (const c of cases) {
          items.push({ text: rng.pick(c.pain), bucket: 0, why: PAIN_WHY.pain });
          items.push({ text: rng.pick(c.struggle), bucket: 1, why: PAIN_WHY.struggle });
        }
        return {
          text: `
            Acceptance and commitment therapy (ACT) separates **pain**, the difficult thoughts and feelings that life brings, from **struggle**, which is what a person adds by fighting them.

            Three made-up people, two items each. **Sort each item.**
          `,
          items: rng.shuffle(items),
          hints: ['Ask of each item: did this arrive by itself, or is it something the person does so as not to feel it?'],
          explain: 'A feeling, a memory or a thought that turns up by itself is pain. What a person then does in order not to have it (cancelling, avoiding, lying awake fighting it) is struggle, and it brings costs of its own.',
        };
      },
    },
    {
      id: 'teach-name',
      type: 'info',
      tone: 'sober',
      title: 'The two words in the name',
      text: `
        The name holds the whole approach.

        **Accept** what you cannot control directly inside you: thoughts, feelings, body sensations, urges, memories. To accept is to make room for them. It does not mean liking them, wanting them, approving of them, giving up, or "thinking positive".

        **Commit** to action: do what matters to you, with your hands, feet and voice.

        :::warn Where acceptance stops
        ${EDGES}

        ${SYMPTOMS}
        :::
      `,
    },
    {
      id: 'name-check',
      type: 'choice',
      columns: 1,
      text: `
        Ingrid is learning to drive. Like most learners she is nervous. Her instructor shouts at her and mocks her mistakes, and she has started to dread every lesson.

        A friend says: "Isn't there a therapy that's all about acceptance? Just accept it."

        **What would ACT actually say?**
      `,
      options: [
        { text: 'Change the situation: find another instructor. Acceptance is for the nerves of learning, not for being shouted at', correct: true },
        { text: 'Accept the shouting: ACT is about putting up with what is hard', why: 'This is the most common misreading of the name. Acceptance in ACT is about thoughts and feelings inside a person. Being shouted at is a situation, and a situation that can and should be changed calls for action.' },
        { text: 'Think more positively about the instructor', why: 'ACT is not positive thinking, and a kinder view of the instructor would leave the shouting as it is.' },
        { text: 'Wait until she feels calm, then decide what to do', why: 'ACT does not ask a person to feel calm before acting. She can act on this today, nervous or not.' },
      ],
      hints: ['Which part of Ingrid\'s trouble is inside her skin, and which part is outside it?'],
      explain: 'Two different things are going on. The shouting is outside Ingrid and can be changed, so the "commit" half applies: she can find another instructor. The nervousness of learning something new is inside her and would come along to any car, and that is the part acceptance is about.',
    },
    {
      id: 'teach-map',
      type: 'info',
      title: 'The map of this course',
      text: `
        ACT trains **six skills**, in three pairs. Together they make up ${FLEXIBILITY}.

        - **Open up** to what you think and feel.
        - **Be here**, aware of what is happening now.
        - **Do what matters**, engaged in what you care about.

        Each skill has a lesson of its own, where you will also meet its technical name. Lessons 3 to 8 work through the map, and lesson 9 looks hard at the evidence.

        ACT books draw the six as a six-sided diagram that they call the **hexaflex**.
      `,
      figure: skillsMap(),
    },
    {
      id: 'map-sort',
      type: 'bucket',
      text: `
        Here are six things Noor might learn to do. **Sort each into its part of the map.**
      `,
      buckets: ['Open up', 'Be here', 'Do what matters'],
      items: [
        { text: 'Seeing "I\'ll sound stupid" as a thought, and not as a fact', bucket: 0, why: 'Stepping back from a thought is one of the two "open up" skills.' },
        { text: 'Letting her heart pound without fighting it', bucket: 0, why: 'Making room for a feeling is the other "open up" skill.' },
        { text: 'Bringing her attention back to what a colleague is saying', bucket: 1, why: 'Coming back to now is a "be here" skill.' },
        { text: 'Noticing that a worry is something she has, not something she is', bucket: 1, why: 'This is the part of her that notices: the second "be here" skill.' },
        { text: 'Working out what kind of colleague she wants to be', bucket: 2, why: 'Knowing what matters comes first in "do what matters".' },
        { text: 'Asking one question in Thursday\'s meeting', bucket: 2, why: 'A step taken with hands, feet or voice is doing what matters.' },
      ],
      hints: ['"Open up" is about thoughts and feelings. "Be here" is about attention and noticing. "Do what matters" is about direction and action.'],
      explain: 'Open up: stepping back from thoughts, and making room for feelings. Be here: coming back to now, and the part of you that notices. Do what matters: knowing what matters, and doing it.',
    },
    {
      id: 'teach-not',
      type: 'info',
      title: 'What ACT is not',
      text: `
        The name invites some wrong guesses. ACT is **not**:

        - **positive thinking.** Nobody is asked to swap a dark thought for a bright one.
        - **giving up, or "just accept it".** Acceptance is for feelings, not for situations, and it comes with action.
        - **relaxation.** The skills are not for calming down. Feeling calmer sometimes follows, and it is not the aim.
        - **a religion.** It is a psychological therapy, tested in trials, and it asks for no belief.
        - **a claim that thoughts do not matter.** Some thoughts need acting on at once. ACT asks whether a thought is useful to act on, which lesson 3 takes up.
      `,
    },
    {
      id: 'teach-cbt',
      type: 'info',
      title: 'A close relative: CBT',
      text: `
        You may have heard of **cognitive behavioural therapy (CBT)**, one of the most widely used and most studied talking therapies. ACT and CBT are relatives in the same family. They differ most in what they do with a difficult thought.

        | | Classic CBT | ACT |
        |---|---|---|
        | With "I'll sound stupid" | examine it: what is the evidence? Is there a fairer way to put it? | notice it as a thought, leave it undisputed, and choose what to do |
        | What changes | what the thought says | how the person relates to it |

        Both are legitimate, and modern CBT uses acceptance methods too. In trials the two come out about equally helpful. Which one suits a person is a matter for them and a professional.
      `,
    },
    {
      id: 'not-check',
      type: 'multi',
      columns: 1,
      text: `
        A friend has read a little about ACT and says these five things. **Which are accurate?** Choose all that apply.
      `,
      options: [
        { text: 'Its aim is to help a person do what matters while difficult feelings are present', correct: true },
        { text: 'Its acceptance is about thoughts and feelings, not about putting up with bad treatment', correct: true },
        { text: 'It teaches people to replace negative thoughts with positive ones', why: 'That is positive thinking. ACT leaves the thought as it is and works on how a person relates to it.' },
        { text: 'It has shown that CBT is wrong', why: 'ACT and CBT are relatives, both are legitimate, and in trials they come out about equally helpful.' },
        { text: 'Its skills are a way to relax', why: 'Feeling calmer sometimes follows, and it is not the aim. The aim is doing what matters.' },
      ],
      explain: 'Two are accurate: the aim (doing what matters with difficult feelings present) and the limit on acceptance (inside the skin only). ACT is not positive thinking, not relaxation, and not a verdict against CBT.',
    },
    {
      id: 'teach-trial',
      type: 'info',
      title: 'How would anyone know it helps?',
      text: `
        People often feel better after a therapy. That alone proves little: many would have felt better anyway, with time.

        A **trial** is a planned test. Researchers take people with the same problem and split them into two groups.

        - One group gets the new treatment. The other, the **comparison group**, gets something else: often the care they would have had anyway.
        - Who goes into which group is decided by chance, like the toss of a coin. This is **random assignment**. It makes the two groups alike at the start, so a difference at the end can be put down to the treatment.

        Then the same things are measured in both groups.
      `,
      figure: trialFigure({ people: B.people }),
    },
    {
      id: 'fair-test',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const n = rng.pick(TRIAL_SIZES);
        const problem = rng.pick(TRIAL_PROBLEMS);
        const months = rng.pick(TRIAL_MONTHS);
        return {
          text: `
            A clinic wants to know whether a new talking therapy helps people with ${problem}. It has ${n} people willing to take part.

            **Which plan is a trial with random assignment and a comparison group?**
          `,
          options: [
            { text: `Split the ${n} people by chance into two groups of ${n / 2}. One group gets the new therapy and the other gets the usual care. Measure both groups after ${months} months`, correct: true },
            { text: `Give the new therapy to all ${n} people, and count how many feel better after ${months} months`, why: 'With no comparison group there is no way to tell how many would have felt better anyway.' },
            { text: `Let each of the ${n} people choose the new therapy or the usual care, then compare the two groups after ${months} months`, why: 'There are two groups, but choice made them. People who pick a new therapy may differ from those who do not, for instance in how unwell they are. Chance is what makes the groups alike.' },
            { text: `Ask the therapists which of their ${n} patients improved over ${months} months`, why: 'Therapists hope their therapy works, and there is still nothing to compare it with.' },
          ],
          hints: ['Two things are needed: a second group that does not get the therapy, and chance deciding who is in which group.'],
          explain: `A trial needs a comparison group, so that people who would have improved anyway are counted on both sides, and random assignment, so that the two groups of ${n / 2} are alike at the start. Only the first plan has both.`,
        };
      },
    },
    {
      id: 'bach-predict',
      type: 'choice',
      mode: 'predict',
      tone: 'sober',
      title: 'An early trial',
      shuffle: false,
      text: `
        In ${STUDIES.bach2002.year} Patricia Bach and Steven Hayes reported a trial at a state psychiatric hospital in Nevada, in the United States. The ${B.people} patients who took part had **psychotic symptoms** when they came into hospital: they heard voices that other people could not hear, or held beliefs that others found impossible.

        By chance, ${B.perGroup} got the hospital's usual care. The other ${B.perGroup} got the usual care and **${B.sessions} sessions of ACT**, each of 45 to 50 minutes. The sessions did not try to stop the voices or disprove the beliefs. Patients practised noticing them as thoughts, and working towards their own goals with them present.

        Over the ${B.months} months after leaving hospital, ${B.followed} people in each group could be followed up. **Which group more often said they still had symptoms?** This is a guess.
      `,
      options: [
        { text: 'The ACT group', correct: true },
        { text: 'The usual-care group', why: 'A reasonable guess: we expect a therapy to reduce symptoms. This one was aiming at something else.' },
        { text: 'About the same in both', why: 'A reasonable guess. The groups did differ, and not in the direction most people expect.' },
      ],
      explain: `The ACT group: ${B.symptomsAct} of the ${B.followed} said they still had symptoms, against ${B.symptomsUsual} of the ${B.followed} with usual care. The next screen shows why the researchers did not count that as failure.`,
    },
    {
      id: 'bach-result',
      type: 'info',
      tone: 'sober',
      title: 'What the trial found, and how far to trust it',
      text: `
        Within ${B.months} months, **${B.backAct} of the ${B.followed}** people in the ACT group were back in hospital (${B.per100Act} in every 100), against **${B.backUsual} of the ${B.followed}** with usual care (${B.per100Usual} in every 100): half the rate (${cite('bach2002')}).

        More of the ACT group **said** they had symptoms, and they rated those symptoms as less believable. That fits ACT's aim: not fewer symptoms, but a life less run by them.

        **How far to trust it.** One small trial, run by ACT's developer and a trainee, with symptoms measured only by what patients said. A follow-up still found fewer returns to hospital after a year. A second small trial in 2006 leaned the same way, but its difference could have been chance. Reviews disagree: a 2020 review of ${FACTS.jansen.studies} trials of acceptance- and mindfulness-based therapies reported benefits, though some of its figures were questioned. A 2021 review that pooled ${FACTS.brown.trials} trials of ACT alone found no clear effect on symptoms, and rated the trials as weak.
      `,
      figure: bachFigure(),
    },
    {
      id: 'evidence-check',
      type: 'choice',
      tone: 'sober',
      columns: 1,
      text: `
        The wider picture, which lesson 9 goes through trial by trial: ${FAIR_SUMMARY}. (A waiting list means people who are still waiting for treatment.)

        **Which of these is a fair summary of the evidence in this lesson?**
      `,
      options: [
        { text: 'One small early trial was striking, and across many trials ACT helps about as much as established therapies, not more', correct: true },
        { text: 'The 2002 trial proves that ACT works better than other therapies', why: 'It compared ACT with usual care, not with another therapy, and it had only 80 people. Across many trials ACT does about as well as established therapies, not better.' },
        { text: 'ACT failed in the 2002 trial, because more of its group reported symptoms', why: 'Fewer symptoms was never the aim. Half as many people in the ACT group went back into hospital.' },
        { text: 'ACT is now a proven treatment for psychosis', why: 'The reviews disagree, and the trials are few: one review of six trials of ACT alone found no clear effect on the symptoms of psychosis and rated the trials as weak. Treatment for psychosis is a matter for a doctor or a mental health professional.' },
      ],
      explain: 'A single small trial, however striking, is a beginning. The fair summary is the modest one: ACT does better than no treatment or usual care for a range of problems, and about as well as established therapies such as CBT.',
    },
  ],
  recap: [
    'Acceptance and commitment therapy (ACT, said "act") aims to help a person do what matters to them while difficult thoughts and feelings are present. That ability is called **psychological flexibility**.',
    '**Pain** is what life brings. **Struggle** is what fighting it adds.',
    'Acceptance is for what happens inside the skin. It is never for mistreatment, danger, or a situation that can and should be changed.',
    'The map: six skills in three parts. **Open up**, **be here**, **do what matters**.',
    'A **trial** uses **random assignment** and a **comparison group**. In trials ACT helps about as much as established therapies such as CBT, not more.',
  ],
  next: 'Next: try not to think of a white bear, and find out why control that works so well on the world outside is so unreliable inside.',
};
