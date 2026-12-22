// Acceptance and Commitment Therapy · Lesson 3 · Stepping Back from Thoughts
//
// Driving question: what can a person do with a thought, other than obey it, argue with it or push it away?
// Two things to try (the arm, and the word "milk") are optional, neutral, done in the head or aloud, and
// never recorded. Every study named here has a row in ../helpers-idea.js (STUDIES).
import { crisisPointers, NOOR, PROCESSES } from '../helpers.js';
import {
  cite, FACTS, OPTIONAL, MILD, NOT_THE_PLACE, PEOPLE, MILK_WIDGET, stepBackFigure,
  FUSION_CASES, FUSION_WHY, TECHNIQUES, THOUGHT_BUCKETS, THOUGHT_SETS, THOUGHT_WHY, MISUSE_BUCKETS, MISUSE_ITEMS,
} from '../helpers-idea.js';

const SKILL = PROCESSES.find((p) => p.id === 'defusion');   // name: "Stepping back from thoughts", term: "defusion"
const M = FACTS.masuda;

export default {
  id: 'defusion',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Do not finish this line',
      text: `
        Read the line below once, and try **not** to finish it.

        *Monday, Tuesday, Wednesday, …*

        **What happened?** Any answer is fine.
      `,
      columns: 1,
      shuffle: false,
      options: [
        { text: 'The next word arrived by itself' },
        { text: 'I held it off, with some effort' },
        { text: 'Nothing came' },
      ],
      explain: 'ACT therapists use a demonstration like this one, usually with the first line of a nursery rhyme. When the next word does turn up, nobody chose it: it was supplied. Minds do that all day, with far more than the days of the week.',
    },
    {
      id: 'teach-fusion',
      type: 'info',
      title: 'A commentator that never stops',
      text: `
        A mind produces words and pictures all day, uninvited: plans, memories, warnings, judgements, a running commentary. Much of it is useful. It is how people plan and solve problems.

        Trouble starts when a thought stops looking like a thought. **Fusion** is being so caught up in a thought that you treat it as the plain truth, or as an order to be obeyed.

        In the meeting, Noor's mind says *"${NOOR.thought}."* In that moment it does not seem to her like a sentence her mind has produced. It seems like a fact about the world, as solid as the table. So she obeys it, and says nothing.

        Fusion is not a fault in a person. It is what minds do with words.
      `,
    },
    {
      id: 'fusion-check',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const c = rng.pick(FUSION_CASES);
        const p = PEOPLE[c.who];
        return {
          text: `
            **Fusion** means being so caught up in a thought that it is treated as the plain truth, or as an order to be obeyed.

            ${c.setup}

            **Which response shows fusion?**
          `,
          options: [
            { text: c.fused, correct: true },
            { text: c.noticed, why: FUSION_WHY.noticed },
            { text: c.checked, why: FUSION_WHY.checked },
            { text: 'The thought does not come to mind at all today', why: FUSION_WHY.absent },
          ],
          hints: ['In which response does the thought make the decision?'],
          explain: `${c.fused}. The thought is taken as a fact, and it decides what ${p.name} does. In the other responses the thought is either seen as a thought, treated as a guess, or simply not there.`,
        };
      },
    },
    {
      id: 'teach-defusion',
      type: 'info',
      title: SKILL.name,
      text: `
        ACT's answer to fusion is the skill this course calls **stepping back from thoughts**. Its technical name is **${SKILL.term}**: seeing a thought as a thought, an event in the mind, so that it has less power over what you do.

        The thought does not have to change, go away, or be proved wrong. What changes is where you stand. The diagram shows one thought in three forms, each a step further back.

        ACT calls the difference **having** a thought against **buying** it. Noor can have the thought "I'll sound stupid" without buying it, as a person can hear a sales pitch and keep their money.
      `,
      figure: stepBackFigure(),
    },
    {
      id: 'forms',
      type: 'fill',
      text: `
        Tomás wants to phone the friend he fell out with. His mind says: *"${PEOPLE.tomas.thought}."*

        **Build the two stepped-back forms of his thought.**
      `,
      template: `
        One step back: "[[It is false that|*I'm having the thought that|I must stop thinking that]] he won't want to hear from me."

        Two steps back: "[[I am sure that|I refuse to believe that|*I notice]] I'm having the thought that he won't want to hear from me."

        The thought itself has [[been proved wrong|gone away|*not changed]]. What has changed is [[whether it is true|*his distance from it]].
      `,
      hints: ['Stepping back adds words in front of the thought. It does not contradict the thought or forbid it.'],
      explain: '"I\'m having the thought that…" and "I notice I\'m having the thought that…" leave the words of the thought alone and add distance. "It is false that…" is an argument, and "I must stop thinking that…" is an attempt to push the thought away: both are different moves.',
    },
    {
      id: 'arm',
      type: 'info',
      title: 'A thought and an action can come apart',
      text: `
        **Something to try.** ${OPTIONAL} It takes about ten seconds.

        Say to yourself, silently and several times: *"I can't lift my arm."* While the thought is running, lift your arm. Any small movement will do as well: "I can't tap my finger" while tapping it.

        The thought said one thing and the body did another. A thought can be present, and even loud, without being in charge of hands and feet.

        ACT teachers use this demonstration in several versions. It is easy because nobody believes the thought. The skill, which takes practice, is to find the same gap when a thought feels true.
      `,
    },
    {
      id: 'arm-check',
      type: 'choice',
      columns: 1,
      text: `
        Mei stands up to sing her solo. Her mind says: *"I can't do this."*

        **Going by the arm demonstration, what is possible?**
      `,
      options: [
        { text: 'The thought can go on running while she opens her mouth and sings', correct: true },
        { text: 'She has to stop the thought before she can sing', why: 'The arm went up while the thought was still being said. The thought did not have to stop first.' },
        { text: 'The thought is false, so she will sing well', why: 'The demonstration does not say how well the singing will go. It shows only that a thought does not control the body.' },
        { text: 'If the thought is repeated often enough, her voice will not work', why: 'The demonstration shows the reverse: the thought was repeated, and the arm still moved.' },
      ],
      explain: 'In the demonstration the thought and the action came apart, and they can for Mei too. Noor\'s "If I speak, I\'ll sound stupid" can be running while her mouth opens. That is harder than the arm, because her thought feels true, which is why stepping back is a skill and not a trick.',
    },
    {
      id: 'teach-techniques',
      type: 'info',
      title: 'How therapists teach it',
      text: `
        ACT therapists use many small techniques for practising this. Each does the same job: it shows the thought as words. Most come from Hayes, Strosahl and Wilson's 1999 book. "Naming the story" was made popular by the therapist Russ Harris.

        | Technique | What a person does |
        |---|---|
        | "I'm having the thought that…" | puts the phrase in front of the thought |
        | Naming the story | gives a familiar set of thoughts a title: "there's the 'not good enough' story again" |
        | Thanking the mind | answers a warning thought with "thanks, mind", without sarcasm, and carries on |
        | A slow or silly voice | says the thought very slowly, or in a cartoon voice, and hears it as sound |

        None of these says that the thought is false, and none is for making it go away.
      `,
    },
    {
      id: 'match-techniques',
      type: 'match',
      text: `
        **Match what each person does with the name of the technique.**
      `,
      pairs: TECHNIQUES,
      explain: 'Four ways of doing one thing: seeing a thought as words that the mind has produced. In none of them is the thought disputed or pushed away.',
    },
    {
      id: 'teach-milk',
      type: 'info',
      title: 'A word said until it is only a sound',
      text: `
        One technique rests on a very old observation: **word repetition**. More than a century ago the psychologist Edward Titchener described how a word said aloud over and over soon loses its meaning and becomes a mere sound.

        In 2004 a small study tested it (${cite('masuda2004')}). **${M.students === 8 ? 'Eight' : M.students}** female students each cut two negative thoughts about herself down to one word each. One word she said aloud, as fast as she could, for **${M.seconds} seconds**. The other thought got a comparison task, such as reading about something else. Before and after, she rated how uncomfortable each thought was and how much she believed it.

        For all eight, both ratings were lower after repetition than after the comparison task.

        **How far to trust it.** Eight students, rating themselves, with one of ACT's developers among the researchers. The authors wrote that this does not show the technique helps in therapy.
      `,
    },
    {
      id: 'masuda-check',
      type: 'choice',
      columns: 1,
      text: `
        **What can fairly be said from the 2004 word-repetition study?**
      `,
      options: [
        { text: 'In a very small study, students rated a thought as less uncomfortable and less believable after repeating it for half a minute', correct: true },
        { text: 'Word repetition is a proven treatment', why: 'The authors said the opposite: their data do not show that the technique helps in therapy. It was a laboratory test with eight students.' },
        { text: 'Repeating a word makes the thought behind it disappear', why: 'The thoughts were not removed. They were rated, straight afterwards, as less uncomfortable and less believable.' },
        { text: 'Students believed their thoughts more after repeating them', why: 'The ratings went the other way: believability was lower after repetition than after the comparison task.' },
      ],
      explain: 'Eight students, self-ratings, half a minute: a careful first test of an old observation, and no more than that. The wider laboratory evidence (66 studies, pooled in 2012 by ACT researchers) points the same way, for short tests.',
    },
    {
      id: 'milk',
      type: 'info',
      title: 'Half a minute with one word',
      text: `
        **Something to try.** ${OPTIONAL}

        Say the word **milk** once, and notice what comes with it: perhaps a colour, a taste, a cold glass. Then start the timer and say "milk" over and over, aloud or under your breath, fairly fast. Titchener's observation was that the word soon turns into an odd sound.

        If you would rather use a thought of your own, pick something **${MILD}**, such as "this queue will never move", and shrink it to one word: "queue". ${NOT_THE_PLACE}

        Nothing is recorded, and whatever happens is fine.
      `,
      figure: MILK_WIDGET,
    },
    {
      id: 'teach-not',
      type: 'info',
      tone: 'sober',
      title: 'What stepping back is not',
      text: `
        Stepping back is **not**:

        - **arguing with the thought.** Checking a thought against the evidence is a legitimate method, and the heart of classic CBT. It is a different method.
        - **mocking yourself.** A silly voice is aimed at the words, never at the person having them.
        - **pretending the thought is false.** It may be true. Stepping back does not rule on that.
        - **a way to get rid of thoughts.** Used to make a thought go away, it has become avoidance again.
        - **for a thought you need to act on.** "The pan is on fire." "This person is hurting me." Those call for action, not distance.

        The test is workability: **is this thought helpful to act on, here, now?**

        :::note If a thought is about harming yourself
        Do not handle it alone. Tell someone you trust, or call your local emergency number or a crisis line. Help works, and with support most people come through. ${crisisPointers()}.
        :::
      `,
    },
    {
      id: 'sort-thoughts',
      type: 'bucket',
      review: true,
      buckets: THOUGHT_BUCKETS,
      gen: (rng) => {
        const set = rng.pick(THOUGHT_SETS);
        const items = [
          ...rng.sample(set.act, 3).map((text) => ({ text, bucket: 0, why: THOUGHT_WHY.act })),
          ...rng.sample(set.step, 3).map((text) => ({ text, bucket: 1, why: THOUGHT_WHY.step })),
        ];
        return {
          text: `
            In ACT, **stepping back from a thought** (defusion) means seeing it as a thought and not obeying it. It is for thoughts that are not helpful to act on. A thought that points at something to do now is one to act on.

            ${set.scene} **Sort the thoughts that turn up.**
          `,
          items: rng.shuffle(items),
          hints: ['Ask of each thought: is there something useful I could do about this, here and now?'],
          explain: 'The test is not whether a thought is true, or pleasant. It is whether acting on it helps, here and now. A deadline, a red light or a missing page is something to act on. "I\'ll never manage" offers nothing to do except stop.',
        };
      },
    },
    {
      id: 'misuse',
      type: 'bucket',
      tone: 'sober',
      text: `
        **Sort each case.** Is stepping back being used as it is meant, or for something it is not for?
      `,
      buckets: MISUSE_BUCKETS,
      items: MISUSE_ITEMS,
      hints: ['Used as meant: the thought is seen as a thought, it is allowed to stay, and the person turns to what matters.'],
      explain: 'Stepping back is not for removing a thought, not for mocking yourself, and not for a thought that reports real harm. A person who is being hurt or frightened by someone needs action and support, not distance from the thought.',
    },
    {
      id: 'repair',
      type: 'choice',
      review: true,
      columns: 1,
      text: `
        Stepping back from a thought (defusion) means seeing it as a thought, without trying to get rid of it.

        Tomás has learned the phrase "I'm having the thought that…". Now, whenever *"${PEOPLE.tomas.thought}"* turns up, he says the phrase twenty times, and gets angry that the thought is still there.

        **What would put this right?**
      `,
      options: [
        { text: 'Drop the aim of making the thought go: say the phrase once, let the thought stay, and turn to dialling the number', correct: true },
        { text: 'Say the phrase more often, and faster', why: 'That is more of the same fight. The trouble is the aim, not the number of repetitions.' },
        { text: 'Find a stronger technique that removes the thought properly', why: 'No stepping-back technique is meant to remove a thought. Used for that, any of them turns into avoidance.' },
        { text: 'Put off phoning until the thought has stopped coming', why: 'That hands the decision back to the thought, and it may never stop coming.' },
      ],
      hints: ['What is Tomás using the phrase for?'],
      explain: 'Tomás is using the phrase to get rid of the thought, which makes it one more form of avoidance, and a fight he is losing. Used as meant, the phrase is said once, the thought stays if it stays, and his hands are free to dial.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        **In your own words: what is the difference between having a thought and buying it?** Use Noor, or a made-up example.
      `,
      model: 'Having a thought means it has turned up: Noor\'s mind says "I\'ll sound stupid". Buying it means treating it as a fact or an order, so that it decides what she does. Stepping back does not remove the thought or prove it wrong. It lets her see it as a thought, and ask whether it is helpful to act on.',
    },
  ],
  recap: [
    '**Fusion** is being so caught up in a thought that it is treated as the plain truth, or as an order.',
    '**Stepping back from thoughts** (**defusion**) is seeing a thought as a thought, so that it has less power over what you do. The thought need not change, go away or be proved wrong.',
    'A thought and an action can come apart: "I can\'t lift my arm" can be running while the arm goes up.',
    'The laboratory evidence is small and short-term: eight students in the 2004 word-repetition study.',
    'It is not arguing, not self-mockery, not a way to remove thoughts, and not for a thought that needs acting on. The test is workability.',
  ],
  next: 'Next: the second "open up" skill. What to do with a feeling, when pushing it away is the thing that is not working.',
};
