// Habits and Motivation · Lesson 1 · Why We Put Things Off
//
// Driving question: if it is not laziness and not bad planning, what is procrastination?
// Every study named here has a row in ../helpers-forming.js (STUDIES) with its source and replication status.
import { NOTE, cite, who, FACTS, CASES, CASE_BUCKETS, TASK_SETS, EVIDENCE_TERMS, MOOD_LOOP } from '../helpers-forming.js';

const DEFINITION = 'voluntarily delaying something you intend to do, although you expect to be worse off for the delay';

export default {
  id: 'why-we-delay',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'A free afternoon',
      text: `
        ${NOTE}

        Dana has a free afternoon and one thing that matters: a job application that closes on Friday. By six o'clock the kitchen is spotless, the cupboards are sorted, and the application has not been opened.

        **Which explanation do you think fits best?** This is a guess. The lesson looks at the evidence.
      `,
      columns: 1,
      options: [
        { text: 'Dana is lazy', why: 'Hold that thought, and notice that she scrubbed a kitchen for three hours.' },
        { text: 'Dana is bad at planning her time', why: 'She knew what was due and when. The lesson looks at what planning can and cannot fix.' },
        { text: 'Opening the application felt bad, and cleaning made the feeling go away', correct: true },
        { text: 'Dana does not really want the job', why: 'She may want it very much. People put off things they care about, as you will see.' },
      ],
      explain: `
        The feeling fits best, and research on putting things off supports that. Dana worked hard all afternoon, so "lazy" is a poor fit. She knew the deadline, so planning was not the gap. What the cleaning did was take an uncomfortable feeling away, for now.

        This lesson shows the evidence for that, and what follows from it.
      `,
    },
    {
      id: 'teach-define',
      type: 'info',
      title: 'What researchers mean by it',
      text: `
        Putting things off has a long name, **procrastination**, and researchers use it in a narrow sense (${cite('steel2007')}):

        > ${DEFINITION}.

        All three parts are needed.

        | Part of the definition | So this is *not* procrastination |
        |---|---|
        | The delay is **voluntary** | Waiting for a document that has not arrived |
        | You **intend** to do the thing | Deciding not to do it after all |
        | You **expect to be worse off** | Resting when worn out, or doing a more urgent thing first |

        Dana chose the delay, meant to apply, and knew that Thursday night would be harder. All three.
      `,
    },
    {
      id: 'sort-cases',
      type: 'bucket',
      review: true,
      buckets: CASE_BUCKETS,
      gen: (rng) => {
        const yes = rng.sample(CASES.filter((c) => c.is), 3);
        const no = rng.sample(CASES.filter((c) => !c.is), 3);
        return {
          text: `
            **Procrastination** is ${DEFINITION}. Rest, a more urgent thing done first, a change of mind and a wait you cannot help are something else. **Sort these people.**
          `,
          items: rng.shuffle([...yes, ...no]).map((c) => ({ text: c.text, bucket: c.is ? 0 : 1, why: c.is ? 'This person chose the delay, still means to do the thing, and expects the delay to cost them: all three parts.' : c.why })),
        };
      },
      hints: ['For each person ask three things: did they choose the delay, do they still mean to do it, and do they expect to be worse off?'],
      explain: `
        In each case of procrastination the person chose the delay, still meant to do the thing, and expected the delay to cost them. Take away any one of the three and it is something else: rest, putting first things first, a change of mind, or a wait that is not their choice.
      `,
    },
    {
      id: 'how-common',
      type: 'slider',
      mode: 'predict',
      title: 'How common is it?',
      text: `
        Surveys have asked adults whether they put things off again and again, in a way that causes them trouble.

        **Out of every 100 adults, how many do you think say that they do?** This is a guess.
      `,
      min: 0, max: 100, step: 5, start: 0, answer: 20, tolerance: 5,
      explain: `
        About **${FACTS.adultsChronic[0]} to ${FACTS.adultsChronic[1]} in every 100** adults, that is ${FACTS.adultsChronic[0]}% to ${FACTS.adultsChronic[1]}% ("per cent" means "in every hundred"). Among students the figures are much higher: ${FACTS.studentsWhoDelay[0]}% to ${FACTS.studentsWhoDelay[1]}% say they procrastinate, and about half say it is a regular problem. These numbers come from surveys collected in a large **review** of the research: a paper that gathers the results of many earlier studies (${cite('steel2007')}).

        Read them with care. They are people's own reports, mostly from older surveys in North America, and the answer shifts with the way the question is put. What they do show is that putting things off is ordinary.
      `,
    },
    {
      id: 'teach-not-lazy',
      type: 'info',
      title: 'Two explanations that fall short',
      text: `
        Two explanations are popular. Neither is enough.

        **"Lazy."** Laziness would mean not wanting to make an effort. But people who are putting something off are often busy: Dana cleaned for three hours. And in the eight studies the review found on this point, people who procrastinate a lot **intended to work as hard as anyone else**. The intention was there. The start was missing.

        **"Bad at managing time."** There is something in this one: on average, less organised people put more off. But Dana knew what was due, and when. By definition, a person who procrastinates expects the delay to cost them. Knowing is not the missing piece.
      `,
    },
    {
      id: 'not-lazy',
      type: 'choice',
      text: `
        Kofi has a report due on Friday. On Wednesday evening he does not start it. Instead he spends two hours sorting every file on his computer into folders.

        **Which detail fits the "lazy" explanation worst?**
      `,
      columns: 1,
      options: [
        { text: 'He sorted files for two hours', correct: true },
        { text: 'The report is due on Friday', why: 'The deadline shows that he knew the date. That speaks against "bad at planning", not against "lazy".' },
        { text: 'He did not start the report', why: 'Not starting is the thing to be explained. It fits every explanation equally well.' },
        { text: 'It was Wednesday evening', why: 'The day of the week says nothing about effort.' },
      ],
      explain: `
        A lazy person avoids effort. Kofi made plenty of effort, on the wrong thing. Whatever kept him from the report, it was not a wish to do nothing.
      `,
    },
    {
      id: 'teach-mood',
      type: 'info',
      title: 'What is being avoided',
      text: `
        One well-supported explanation is about feelings (${cite('sirois2013')}).

        Thinking about the task brings up something unpleasant: boredom, doubt, fear of doing it badly, resentment at having to do it. Turning to something else makes that feeling go away **at once**. Researchers call this **short-term mood repair**.

        The relief is a reward, and it comes straight after the turning away. Actions that are rewarded get repeated, so the delay is *learned*. The cost comes later. The diagram shows the loop, and why nothing inside it stops it.
      `,
      figure: MOOD_LOOP,
    },
    {
      id: 'loop-order',
      type: 'order',
      text: `
        On Monday Dana opens her laptop to write the application. **Put what happens in order**, as the mood-repair explanation describes it.
      `,
      items: [
        'She pictures the empty form and feels a knot of doubt',
        'She shuts the laptop and starts on the kitchen',
        'Within a minute the knot is gone',
        'By Wednesday, turning away from the form is her first move',
        'On Thursday night the form is still empty, and the doubt is back',
      ],
      labels: ['First', 'Last'],
      hints: ['The feeling comes before the turning away, and the relief straight after it.', 'The cost is the last thing to arrive.'],
      explain: `
        An unpleasant feeling, a turning away, relief: the relief comes within a minute and the bill comes on Thursday. That order is the whole problem. A reward that arrives at once teaches more strongly than a cost that arrives days later.
      `,
    },
    {
      id: 'teach-experiment',
      type: 'info',
      title: 'How could anyone test that?',
      text: `
        A story like Dana's proves nothing. To test an idea, researchers run an **experiment**: they change one thing on purpose and measure what follows.

        - **Random assignment.** Chance, such as a coin toss, decides who goes into which group, so that the groups are alike in everything else.
        - **Control group.** One group is measured in the same way but does not get the change, for comparison.

        ${who('tice2001')} did this with university students who were about to sit a test. They had time to practise for it, with puzzles and games within reach. Some had first been put into a low mood. And some, picked by chance, had been led to believe that their mood was fixed for the time being: nothing they did would change it.
      `,
    },
    {
      id: 'mood-frozen',
      type: 'choice',
      text: `
        Suppose people put things off **in order to feel better**. Some students in the experiment believed that, for now, nothing could change their mood.

        **If the idea is right, what should those students do?**
      `,
      columns: 1,
      options: [
        { text: 'Stop putting the practice off', correct: true },
        { text: 'Put the practice off even more', why: 'More delay makes sense only if delay still pays. For these students it could not: their mood was fixed, as far as they knew.' },
        { text: 'Behave just like everyone else', why: 'That is what would happen if mood had nothing to do with it. The idea being tested says that mood is the point.' },
      ],
      hints: ['What does a person get out of putting the practice off, according to the idea? Can these students still get it?'],
      explain: `
        If delay can no longer buy relief, there is no reason for it, so these students should stop. That is also what happened. Students in a low mood who thought their mood could change turned to the amusements and left the practice until the last minute. Those who believed their mood was fixed did not: the extra procrastination disappeared.

        **How solid is it?** It is one laboratory's result with small groups of students, and no large team has repeated it. It agrees with many survey and diary studies in which putting things off goes together with escaping a bad feeling. So the explanation is well supported. It is not proven.
      `,
    },
    {
      id: 'teach-replication',
      type: 'info',
      title: 'Run it again',
      text: `
        One study is weak evidence, however famous. So researchers ask for a **replication**: the study is run again, ideally by other people, to see whether the result holds.

        This field has a fresh example. A much-quoted study of 2002 reported that people who set their own deadlines did better than people with one final deadline. In 2026 two researchers ran one of its two experiments again, with new participants, and found that the deadlines made almost no difference (${cite('hyndman2026')}). Checks of the original data files also found signs that numbers had been altered, and the journal withdrew the paper.

        So this course does not teach that result. For every study it does teach, it says who took part and how well the finding has held up.
      `,
    },
    {
      id: 'evidence-words',
      type: 'match',
      review: true,
      text: `
        A library wants to know whether a text message brings books back on time. **Match each word about evidence with what it looks like here.**
      `,
      pairs: EVIDENCE_TERMS,
      explain: `
        An **experiment** changes one thing on purpose. **Random assignment** lets chance form the groups, so that they are alike in everything else. The **control group** shows what happens without the change. A **replication** runs the whole study again, because one result can be luck or error.
      `,
    },
    {
      id: 'teach-future-self',
      type: 'info',
      title: 'Who pays',
      text: `
        The relief is felt now. The cost is paid later, by "future me".

        There is some evidence that people think of their future selves a little as they think of **other people**. In four small experiments with students, ${who('pronin2008')} found that the choices people made for their future selves were like the choices they made for someone else, and unlike the choices they made for themselves right now. One choice was how much of a nasty-tasting drink to swallow for a study: people signed their later selves up for more than they would swallow today.

        This is an idea with some support, not a settled fact. It would explain why handing Thursday's Dana a hard evening feels so easy on Monday.
      `,
    },
    {
      id: 'future-self',
      type: 'choice',
      text: `
        **Which of these thoughts treats the future self most like another person**, someone who can be handed the work?
      `,
      columns: 1,
      options: [
        { text: '"I will have more energy on Sunday. Sunday-me can do it."', correct: true },
        { text: '"This task is so boring."', why: 'That is the unpleasant feeling itself. It says nothing about the future self.' },
        { text: '"I do not want that job after all."', why: 'That is a change of mind about the goal, not a hand-over to a later self.' },
        { text: '"The urgent thing first. This one tomorrow at nine, which still leaves two days."', why: 'That is putting first things first, with the later self\'s time counted honestly.' },
      ],
      explain: `
        "Sunday-me can do it" passes the task on as if to a helpful stranger with more energy and more time. Sunday-me will be the same person, with the same feelings about the task and fewer days left.
      `,
    },
    {
      id: 'teach-which-tasks',
      type: 'info',
      title: 'Which tasks get put off',
      text: `
        Not every task is put off equally. The review of the research found three features that predict it most reliably (${cite('steel2007')}):

        - **The task is unpleasant**: boring, frustrating or simply disliked.
        - **The pay-off or the deadline is far away.** A reward in six weeks pulls weakly today. The next lesson is about why.
        - **The person doubts that they can do it well.** Doubt is itself a feeling to escape from.

        A task with all three is the likeliest to be left. A quick, pleasant task with someone waiting for it hardly ever is.
      `,
    },
    {
      id: 'which-task',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const set = rng.pick(TASK_SETS);
        return {
          text: `
            Research on procrastination finds that the tasks most often put off are **unpleasant**, have a **pay-off or deadline that is far away**, and are ones the person **doubts they can do well**.

            ${set.who} has three things to do. **Which is most likely to be put off?**
          `,
          options: [
            { text: set.risky, correct: true },
            ...set.others.map((text) => ({ text, why: 'This one is quick or pleasant. Its moment is close, and there is little to doubt.' })),
          ],
          explain: `
            It is unpleasant, and its deadline is the furthest away: together, that predicts delay. A task that is only unpleasant, but quick and due today, is more likely to get done. That does not make ${set.who} lazy. It marks the task where the uncomfortable feeling is strongest and the cost is furthest off.
          `,
        };
      },
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        On Thursday night Dana says: "I always do this. I am just lazy."

        **Using what you have learned, what would you say to her?**
      `,
      model: `
        "Lazy" does not fit: she worked all afternoon, and people who put things off intend to work as hard as anyone. What she got away from was a feeling, probably doubt about the application. Cleaning took it away for a while, and that relief taught the delay.

        So the useful question is not "why am I lazy?" but **"what is the feeling here, and what would make starting smaller?"** Opening the form and filling in only her name might be small enough to begin.

        (If getting started is hard with nearly everything, and has been for a long time, that can be a health matter, and a doctor is the right person to ask.)
      `,
    },
  ],
  recap: [
    '**Procrastination** is voluntarily delaying something you intend to do, although you expect to be worse off. Rest, putting first things first and changing your mind are different things.',
    'It is common, and "lazy" and "bad at planning" do not explain it on their own: people who put things off intend to work as hard as anyone, and they know what is due.',
    'One well-supported explanation is **short-term mood repair**: turning away removes an unpleasant feeling at once, the relief rewards the delay, and the cost lands on the future self.',
    'An **experiment** with **random assignment** and a **control group** tests an idea, and a **replication** tests the result. One famous study of deadlines did not survive being repeated.',
  ],
  next: 'Next: why does a reward that is weeks away pull so weakly today, and can that be turned to your advantage?',
};
