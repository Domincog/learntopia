// Habits and Motivation · Lesson 8 · Plans That Survive a Bad Day
//
// Driving question: what does a plan need so that it still works when a day goes badly?
// The last lesson of the course: it pulls the earlier seven together.
// Every study named here has a row in ../helpers-keeping.js (STUDIES) with its source and replication status.
import {
  cite, n, FACTS, OUTSIDE_PEOPLE, GOAL_BUCKETS, GOALS, GOAL_WHY, WOOP_STEPS, MOTIVE_PAIRS,
  BAD_DAY, BAD_DAY_WRONG, LENA_PLAN, LENA_PAIRS,
} from '../helpers-keeping.js';

const F = FACTS;
const T = F.thesis;

export default {
  id: 'goals-and-plans',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'When will it be finished?',
      text: `
        ${T.students} university students were close to finishing a long piece of written work, a thesis. Researchers asked each one to predict, as accurately as possible, how many days it would still take.

        The average prediction was **${T.predicted} days**.

        **How many days do you think it took them, on average?** This is a guess.
      `,
      min: 20, max: 90, step: 1, start: T.predicted, answer: T.took, unit: 'days',
      explain: `
        It took **${T.took} days** on average, against a prediction of ${T.predicted} (${cite('buehler1994')}). Only ${T.onTime} of the ${T.students} finished by the date they had named.

        These were not careless students. They knew the work well and were asked to be accurate. This lesson is about why plans run late all the same, and what a plan needs so that it survives.
      `,
    },
    {
      id: 'fallacy',
      type: 'info',
      title: 'The planning fallacy',
      text: `
        The researchers also asked for two more guesses: how long if everything went **as well as it possibly could**, and how long if everything went **as badly as it possibly could**.

        Even the worst-case guess, ${T.worst} days, was shorter than the ${T.took} days the work took.

        This is the **planning fallacy**: we underestimate how long our own tasks will take, even when we know that similar tasks ran late before. When we plan, we picture this task going step by step. The picture has no room for what has not happened yet: an illness, a missing book, a slow reply.

        Later studies found the same pattern for many kinds of task.
      `,
      figure: {
        type: 'bars', yMax: 60, yStep: 20, yLabel: 'days', showValues: true, height: 250,
        data: [
          { label: 'Best-case guess', value: T.best, color: 'gray' },
          { label: 'Prediction', value: T.predicted, color: 'blue' },
          { label: 'Worst-case guess', value: T.worst, color: 'gray' },
          { label: 'What it took', value: T.took, color: 'orange' },
        ],
        alt: `Bar chart in days. Best-case guess ${T.best}, prediction ${T.predicted}, worst-case guess ${T.worst}, what it took ${T.took}.`,
      },
    },
    {
      id: 'outside',
      type: 'info',
      title: 'The outside view',
      text: `
        The remedy with evidence behind it is to stop looking at this task's plan and look at **how long similar tasks took before**. This is called the **outside view**.

        In another study by the same researchers, ${F.assignment.students} students predicted when they would finish an assignment. Those who first recalled when they had finished similar work before, and said how that applied this time, predicted ${F.assignment.recallPredicted} days and took ${F.assignment.recallTook}. Students who were given no such instruction predicted five and a half days and took nearly seven.

        :::example
        Noor's last three reports took 6, 9 and 7 days. She feels sure this one will take 4.
        Put the past times in order: 6, 7, 9. Take the middle one.
        **Plan for 7 days.** Her feeling of 4 is the picture of a perfect week.
        :::
      `,
    },
    {
      id: 'middle',
      type: 'numeric',
      review: true,
      unit: 'days',
      gen: (rng) => {
        const p = rng.pick(OUTSIDE_PEOPLE);
        const mid = rng.int(6, 12);
        const low = mid - rng.int(1, 3);
        const high = mid + rng.int(1, 4);
        const feel = low - rng.int(1, 2);
        const shown = rng.shuffle([low, mid, high]);
        return {
          text: `
            People underestimate how long their own tasks will take. The outside view corrects this: look at how long similar tasks took before.

            ${p.who}'s last three ${p.tasks} took **${shown[0]}, ${shown[1]} and ${shown[2]} days**. ${p.who} feels sure that the next ${p.one} will take ${feel === 1 ? '1 day' : `${feel} days`}.

            Using the outside view, **how many days should ${p.who} plan for?** Give the middle one of the three past times.
          `,
          answer: mid,
          wrong: [
            [feel, `${feel} is the feeling about this ${p.one}: the inside view. Use the three past times.`],
            [low, `${low} is the shortest of the three, the best case. Put the three in order and take the middle one.`],
            [high, `${high} is the longest of the three. Planning for it would be cautious, but the question asks for the middle one.`],
          ],
          hints: ['Ignore the feeling. Put the three past times in order, smallest first.', `In order: ${low}, ${mid}, ${high}.`],
          explain: `In order the past times are ${low}, ${mid} and ${high}. The middle one is **${mid} days**. The feeling of ${feel === 1 ? '1 day' : `${feel} days`} is shorter than every one of them, which is the planning fallacy at work.`,
        };
      },
    },
    {
      id: 'goals',
      type: 'info',
      title: 'What kind of goal',
      text: `
        **Goal setting** is one of the most tested ideas in work psychology. A summary of ${F.goals.years} years of studies, with more than ${n(F.goals.people)} people on more than ${F.goals.tasks} kinds of task, found that a **specific, difficult** goal led to better results than "do your best" (${cite('locke2002')}).

        It worked when the person accepted the goal and could see how they were doing. It worked less well for new, complicated tasks, and for goals handed down with no reason given.

        One more distinction decides whether a goal can be acted on today.

        | | Example | In your control? |
        |---|---|---|
        | **Outcome goal**: a result | "Play a whole piece at the June concert" | Partly |
        | **Process goal**: an action | "Practise 15 minutes after dinner, five days a week" | Yes |
        | A vague wish | "Get better at music" | Nothing to do |

        A process goal with a cue is an if-then plan, from lesson 4.
      `,
    },
    {
      id: 'sort-goals',
      type: 'bucket',
      review: true,
      buckets: GOAL_BUCKETS,
      gen: (rng) => {
        const picked = [0, 1, 2].flatMap((k) => rng.sample(GOALS.filter((g) => g.kind === k), 2));
        return {
          text: `
            An **outcome goal** names a result. A **process goal** names an action you will take, with a time or place. A vague wish names neither.

            **Sort these six.**
          `,
          items: rng.shuffle(picked).map((g) => ({ text: g.text, bucket: g.kind, why: GOAL_WHY[g.kind] })),
        };
      },
      hints: ['Could the person do it today, and know tonight whether it was done? Then it is a process goal.'],
      explain: 'An outcome goal gives a direction. A process goal is the part you can do today and check tonight. A vague wish has nothing in it to do or to check. A working plan usually has one outcome and one or two process goals under it.',
    },
    {
      id: 'fantasy',
      type: 'info',
      title: 'Daydreaming about success',
      text: `
        A popular piece of advice says: picture your success vividly, and you will reach it. One study followed ${F.jobs.students} students who were about to graduate and look for work (${cite('oettingen2002')}). It asked them two different things.

        - **Expectation:** how likely they thought it was that they would find a job.
        - **Fantasy:** how often they daydreamed happily about having one.

        ${F.jobs.yearsLater} years later the researchers reached ${F.jobs.reached} of them. Those who had **expected** to succeed had more job offers and higher pay. Those who had **daydreamed** most had sent fewer applications, had fewer offers and earned less.

        It is a small survey, so it shows only what went together. The researchers' reading: a happy daydream lets you enjoy the result now, and it skips the obstacles.
      `,
    },
    {
      id: 'fantasy-check',
      type: 'choice',
      columns: 1,
      text: `
        Two students are about to look for work.

        - **Rosa** often pictures, in happy detail, the day the job offer arrives.
        - **Jan** judges from his results so far that he is likely to get an offer, and thinks about what could get in the way.

        **Going by the study of ${F.jobs.students} graduates, which of them is likely to send more applications?**
      `,
      options: [
        { text: 'Jan: expecting to succeed went with more effort and more offers', correct: true },
        { text: 'Rosa: picturing success is what drives effort', why: 'That is the popular advice. In the study, the students who daydreamed most sent fewer applications.' },
        { text: 'Neither: thoughts about the future made no difference', why: 'Both kinds of thought were linked to results, in opposite directions.' },
      ],
      explain: 'An expectation is a judgement from experience, and it went with more applications and more offers. A happy daydream went with fewer. Thinking about the future helps when it includes what stands in the way.',
    },
    {
      id: 'woop',
      type: 'info',
      title: 'Mental contrasting',
      text: `
        The same research group turned this into a method. **Mental contrasting** means picturing the result you want and then, straight away, the main obstacle **in yourself** that stands in the way. An if-then plan for that obstacle follows.

        The four steps are known as WOOP.

        | Step | Ines, who wants to read more |
        |---|---|
        | **W**ish | "Read one book a month" |
        | **O**utcome | She pictures calm evenings, and talking about the books with her sister |
        | **O**bstacle | "After dinner I pick up my phone, and the evening is gone" |
        | **P**lan | "If I have finished dinner, then I put the phone in the hall and open the book" |

        A pooled analysis, which adds together the results of many studies, covered ${F.woop.studies} studies with ${n(F.woop.people)} people and found a small to medium benefit (${cite('wang2021')}). It also found signs of publication bias, and much of the research comes from the group that devised the method. Promising, not proven.
      `,
    },
    {
      id: 'woop-order',
      type: 'order',
      text: 'Kofi wants to learn Spanish. Here are his four steps of mental contrasting, without their labels. **Put them in order: wish, outcome, obstacle, plan.**',
      items: WOOP_STEPS,
      labels: ['First', 'Last'],
      hints: ['The wish is what he wants. The outcome is the picture of having it. The obstacle is in himself. The plan starts with "if".'],
      explain: 'Wish: a conversation by the summer. Outcome: the picture of chatting with his neighbour. Obstacle: sitting down "for a minute". Plan: an if-then plan aimed at exactly that obstacle. The order matters: the obstacle comes after the happy picture, and the plan answers the obstacle.',
    },
    {
      id: 'motives',
      type: 'info',
      title: 'Why you are doing it',
      text: `
        Not all motivation lasts equally well. **Self-determination theory** names three needs that keep people going (${cite('ryan2000')}).

        | Need | Meaning |
        |---|---|
        | **Autonomy** | It is your own choice |
        | **Competence** | You can see yourself getting better at it |
        | **Relatedness** | It connects you with other people |

        A review of ${F.motives.studies} studies of exercise found that people who did it because they valued or enjoyed it kept it up more than people who did it under pressure (${cite('teixeira2012')}). Most of those studies were surveys.

        An outside reward can even get in the way. In one experiment with ${F.lepper.children} nursery children who liked drawing, some were promised a prize for a drawing. Afterwards those children chose to draw about half as much as children who had been promised nothing (${cite('lepper1973')}). How much this matters in adult life is still debated.
      `,
    },
    {
      id: 'motive-match',
      type: 'match',
      text: '**Match each person with what is keeping them going.**',
      pairs: MOTIVE_PAIRS,
      hints: ['Ask what would be left if the prize, the list or the friends were taken away.'],
      explain: 'Ana chose it (autonomy). Ben can see progress (competence). Carla shares it (relatedness). Dev is there for the prize alone, and the theory expects his walks to stop when the prize does.',
    },
    {
      id: 'bad-day',
      type: 'info',
      title: 'Keeping track, and the bad-day version',
      text: `
        **Monitoring** means keeping track of what you did. A pooled analysis of ${F.monitoring.studies} experiments with ${n(F.monitoring.people)} people found that it helped people reach goals by a small to medium amount, and more when the record was written down or shown to someone (${cite('harkin2016')}).

        Last, the bad day. Lesson 6 showed that a plan breaks where it has no room for one. So a plan can carry its own smaller version, decided in advance.

        | | Ines's plan |
        |---|---|
        | Normal day | Read for 20 minutes after dinner |
        | **Bad-day version** | Read one page after dinner |
        | After a miss | One page the next morning |

        The bad-day version keeps the cue and shrinks the action. It is a practical idea that fits the evidence on friction (lesson 4) and on slips (lesson 6). It has not been tested as a rule of its own.
      `,
    },
    {
      id: 'bad-day-pick',
      type: 'choice',
      review: true,
      columns: 1,
      gen: (rng) => {
        const p = rng.pick(BAD_DAY);
        const bad = rng.sample(BAD_DAY_WRONG, 3);
        return {
          text: `
            A plan can carry a **bad-day version**: the smallest form of the action that still counts, at the same cue, decided in advance.

            ${p.who} plans to ${p.plan}. **Which is a bad-day version of that plan?**
          `,
          options: rng.shuffle([{ text: p.tiny, correct: true }, ...bad.map((x) => ({ text: x.text, why: x.why }))]),
          explain: `"${p.tiny}" keeps the cue and shrinks the action until it is hard to refuse. The routine carries on through a hard day, and no restart is needed.`,
        };
      },
      hints: ['Same cue, much smaller action.'],
    },
    {
      id: 'repair',
      type: 'match',
      title: 'Repair a plan',
      text: `
        Lena's plan:

        > ${LENA_PLAN}

        **Match each part of her plan with a repair.** There is one from each part of this course.
      `,
      pairs: LENA_PAIRS,
      hints: ['Ask of each part: is it vague, is it far away, does it break at the first miss, does it wait for a feeling, or does it lean on resisting?'],
      explain: 'A vague wish becomes a process goal with a cue (lessons 4 and 8). The loft becomes a stand in the living room (lesson 4). "No exceptions" gets room for a miss (lesson 6). Waiting for the feeling gives way to a start too small to put off (lesson 1). Willpower gives way to acting earlier (lesson 7). The repaired plan asks no more effort of Lena. It asks less.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      text: 'If you like, think of one thing you would like to do more regularly. You do not need to write down what it is. What could its bad-day version be, and what would be the next step after a miss?',
      model: 'A bad-day version keeps the cue and shrinks the action: one page, two minutes, to the corner and back. The step after a miss is small and soon: the same tiny version at the next chance. And an honest explanation of the miss names a cause that can be planned for.',
    },
  ],
  recap: [
    'The **planning fallacy**: we underestimate our own tasks, even in the worst-case guess. The outside view corrects it: how long did similar tasks take before?',
    'Specific goals beat "do your best". A **process goal** names an action you can do today. An outcome goal gives it a direction.',
    'Happy daydreams about success went with less effort. **Mental contrasting** adds the obstacle and an if-then plan for it.',
    'Motivation lasts when the action is your choice, you can see progress and you share it. **Monitoring** helps, more when written down.',
    'Give every plan a bad-day version and a next step after a miss.',
  ],
  next: 'That is the course. You can now look at a plan that failed and say where it broke: a feeling at the start, the pull of now, a missing cue, too much friction, a rule with no room for a slip. Then you can change the plan. None of it was ever about trying harder. The path goes on with Acceptance and Commitment Therapy: what to do with the difficult thoughts and feelings that turn up on the way.',
};
