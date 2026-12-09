// Acceptance and Commitment Therapy · Lesson 8 · Small Steps, Kept Up
//
// Driving question: how does a value become something done this week, and what happens when the step is not taken?
// Committed action, willingness as part of the plan, inside and outside barriers, coming back after stopping,
// and Noor's Thursday. Every study named here has a row in ../helpers-doing.js (STUDIES).
// General education about a therapy: nothing here asks for, scores or interprets anything about the learner.
import { NOOR, PROCESSES, FLEXIBILITY } from '../helpers.js';
import {
  cite, FACTS, grouped, skill, NOT_THE_PLACE, STEP_ITEMS, NOT_STEP_ITEMS, STEP_BUCKETS, BARRIERS,
  INSIDE_OUTSIDE, INSIDE_OUTSIDE_BUCKETS, AFTER_STOPPING, AFTER_RIGHT, AFTER_WRONG, NOOR_MAP,
} from '../helpers-doing.js';

const F = FACTS;
const BARRIER_SKILLS = ['defusion', 'acceptance', 'present', 'self'];

export default {
  id: 'committed-action',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Two months of meaning to',
      text: `
        Marta knows what matters to her: being a caring daughter. For two months she has meant to "do more" for her father. She thinks about it most days. Nothing has changed.

        **What is most likely missing?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'A step small and definite enough to do this week', correct: true },
        { text: 'Enough love for her father', why: 'She thinks about him most days. Caring is not what is missing.' },
        { text: 'More willpower', why: 'A common answer. But "do more" gives willpower nothing to push on: no action, no day, no place.' },
        { text: 'The right mood: she should wait until she is less tired', why: 'Waiting to feel ready is the plan that has already used up two months.' },
      ],
      explain: 'A value gives a direction. It does not say what to do on Tuesday. This lesson is about the last of the six skills: turning a value into steps, and keeping them up.',
    },
    {
      id: 'teach-committed',
      type: 'info',
      title: 'From a value to a step',
      text: `
        In acceptance and commitment therapy (ACT), **committed action** is doing what a value points to: in steps, again and again, including after stopping. On the course map it is **${skill('action')}**.

        :::example Arjun, from value to step
        **Value:** being a father who is there for his daughter.

        **Goal:** home for bedtime twice a week this month.

        **Next step:** leave work at half past five this Thursday.

        **When and where:** Thursday, at his desk, when the alarm on his phone goes.
        :::

        The step is something his **hands and feet** can do: close the laptop, walk out. Lesson 2 called that the part of life that can be controlled directly. "Feel less guilty" is not a step.
      `,
    },
    {
      id: 'build',
      type: 'fill',
      title: 'Build Sofia\'s plan',
      text: `
        Sofia cannot play this season because of a knee injury. Her value: *being an encouraging presence for the younger players*.

        **Complete her plan.** A goal can be ticked off. A step is small enough for this week. When and where is a time and a place, not a mood.
      `,
      template: `
        **Goal:** [[be a more supportive person|*help at four training sessions|feel part of the team again]].

        **Next step:** [[*message the coach tonight|become the club's best mentor|stop feeling left out]].

        **When and where:** [[when the disappointment passes|as soon as she feels up to it|*at seven, on the sofa]].
      `,
      hints: ['In each list, one choice is something that can be done and checked. The others are a feeling, a quality with no finish line, or something far too big.'],
      explain: '"Help at four training sessions" can be ticked off. "Message the coach tonight" takes two minutes and is done by hand. "At seven, on the sofa" is a time and a place. The other choices wait for a feeling, or name nothing she can do.',
    },
    {
      id: 'hands-feet',
      type: 'bucket',
      review: true,
      title: 'Can it be done?',
      gen: (rng) => {
        const steps = rng.sample(STEP_ITEMS, 3);
        const not = rng.sample(NOT_STEP_ITEMS, 3);
        return {
          text: `
            In ACT, a step in a plan is something that **hands, feet or voice can do**, at a time or in a place. A feeling, or a result that depends on other people, is not a step.

            Six lines from different people's plans. **Sort them.**
          `,
          buckets: STEP_BUCKETS,
          items: rng.shuffle([
            ...steps.map((text) => ({ text, bucket: 0, why: 'This names an action and a time or place. A person can do it whatever they happen to feel.' })),
            ...not.map((n) => ({ text: n.text, bucket: 1, why: n.why })),
          ]),
          hints: ['Could a camera film the person doing it? If so, it is a step.'],
          explain: `Steps: ${steps.map((t) => `"${t}"`).join(', ')}. Each could be filmed. The other three name a feeling, a thought, a result in other people's hands, or nothing definite at all.`,
        };
      },
    },
    {
      id: 'teach-barriers',
      type: 'info',
      title: 'Many barriers are inside',
      text: `
        The key move in ACT: when a planned step is not taken, the barrier is often **inside**: a thought, a feeling, a story. And the four earlier skills are ACT's answer to those barriers.

        Chidi sits down to study for the exam he failed last year.

        | What shows up | The skill that meets it |
        |---|---|
        | ${BARRIERS.defusion[0]} | **${skill('defusion')}** (lesson 3) |
        | ${BARRIERS.acceptance[0]} | **${skill('acceptance')}** (lesson 4) |
        | ${BARRIERS.present[0]} | **${skill('present')}** (lesson 5) |
        | ${BARRIERS.self[0]} | **${skill('self')}** (lesson 6) |

        None of the four has to go away before he reads page one.
      `,
    },
    {
      id: 'match-barriers',
      type: 'match',
      review: true,
      title: 'Which skill meets it?',
      gen: (rng) => {
        const order = rng.shuffle(BARRIER_SKILLS);
        return {
          text: `
            In ACT, four skills meet the inner barriers to a step: a thought is met by stepping back from it, a feeling by making room for it, drifting attention by coming back to now, and a story about oneself by the part that notices.

            Chidi sits down to study for an exam he failed last year. **Match what shows up to the skill that meets it.**
          `,
          pairs: order.map((id) => [rng.pick(BARRIERS[id]), skill(id)]),
          hints: ['First say what kind of thing each one is: a thought, a feeling or urge in the body, attention gone to the past or future, or a story about what kind of person he is.'],
          explain: 'A thought that says "not yet" is stepped back from. A feeling or an urge is given room. Attention that has gone to the past or the future is brought back. A story about what kind of person he is gets noticed as a story.',
        };
      },
    },
    {
      id: 'teach-willingness',
      type: 'info',
      title: 'Willingness goes into the plan',
      text: `
        Noor expects the pounding heart on Thursday. So she writes it into the plan, using **willingness** from lesson 4:

        > "I am willing to have the pounding heart, in order to ask my question."

        The discomfort is named in advance. When it arrives, it is expected company, not a signal to stop.

        Then she fixes the moment with an **if-then plan**, which ties a small action to a clear moment in advance: "If it is Thursday's meeting and we reach item two, then I will ask my question."

        A review of **${F.ifThen.studies} studies** with more than ${grouped(F.ifThen.people)} people found that those who made an if-then plan reached their goal more often than those who only held the goal: a medium to large difference (${cite('gollwitzer2006')}). Many of those studies were short and used students, and the reviews come from the researchers who proposed the idea.
      `,
    },
    {
      id: 'try-willing',
      type: 'info',
      tone: 'sober',
      title: 'Try it: one willing sentence (optional)',
      text: `
        **Optional, in your head, and under a minute.**

        Think of something **mild and everyday** that keeps being put off because it is slightly uncomfortable: returning a parcel, a dull phone call, the washing-up.

        Say the sentence silently, with your own words in the gaps:

        > "I am willing to have ... in order to ..."

        The sentence does not promise that the discomfort will go. It says what the discomfort is for.

        Nothing is typed or kept. Stop at any point. If you would rather not use anything of your own, say Noor's sentence instead. ${NOT_THE_PLACE}
      `,
    },
    {
      id: 'noor-thursday',
      type: 'choice',
      title: 'Noor\'s Thursday',
      text: `
        Thursday. Item two. The thought arrives on time: "${NOOR.thought}". Her heart pounds and her face is hot.

        She notices all of it, looks at the question in her notebook, and asks it. Her voice shakes a little. A colleague answers, and the meeting moves on. Her heart is still going as she sits back.

        **In ACT's terms, what happened?**
      `,
      columns: 1,
      options: [
        { text: 'She acted on her value with the fear still present', correct: true },
        { text: 'She has overcome her fear', why: 'The story does not say that. Her heart pounded before, during and after, and it may pound next Thursday too.' },
        { text: 'It does not count, because she was still afraid', why: 'Being unafraid was never the aim. The aim was to contribute, and she did.' },
        { text: 'She got rid of the thought by ignoring it', why: 'She noticed the thought. It stayed. What changed is that she did not obey it.' },
      ],
      explain: 'She asked her question **with** her heart pounding, and that is the point. This course does not say the fear went away. It may ease with practice, or it may not. Either way, the tenants\' side was heard on Thursday.',
    },
    {
      id: 'teach-outside',
      type: 'info',
      tone: 'sober',
      title: 'Some barriers are outside',
      text: `
        Not every barrier is a thought or a feeling. Marta's plan to visit on Sundays fails for a plain reason: the last bus home leaves at four.

        No skill for handling thoughts moves a bus. Outside barriers, such as money, time, transport, health and other people, call for **problem-solving**: another day, a lift, a phone call instead, asking her brother to share the visits.

        Acceptance has the same edge here as in lesson 4. It is for what happens **inside the skin**. It is never for putting up with mistreatment, danger, or a situation that can and should be changed. Changing those is committed action too.
      `,
    },
    {
      id: 'inside-outside',
      type: 'bucket',
      tone: 'sober',
      title: 'Meet it, or solve it?',
      text: `
        Six barriers from six different people's plans.

        **Sort them**: inside the skin, to be met with one of the skills, or outside, to be solved or planned round.
      `,
      buckets: INSIDE_OUTSIDE_BUCKETS,
      items: INSIDE_OUTSIDE.map((x) => ({ text: x.text, bucket: x.bucket, why: x.why || 'This is a thought, a feeling or a story: something inside the skin. It can be there while the step is taken.' })),
      hints: ['Would it still be there if the person felt completely calm and confident? Then it is outside.'],
      explain: 'A thought, a knot in the stomach and a story are inside: they can come along. A fee, a timetable and a manager who shouts are facts of the world. They need solving, and being shouted at is never something to accept.',
    },
    {
      id: 'evidence-action',
      type: 'info',
      tone: 'sober',
      title: 'What research says about action',
      text: `
        **Behavioural activation** is a therapy for depression built on this lesson's subject: planning activities that matter to the person and doing them step by step, without waiting for the mood to lift first.

        A trial in England put ${F.cobra.adults} adults with depression, by chance, into behavioural activation from junior mental health workers or cognitive behavioural therapy (CBT) from psychological therapists (${cite('richards2016')}). After ${F.cobra.months} months the two groups' average depression scores were the same, as judged by assessors who did not know who had which therapy. There was no untreated group, so the trial shows "as good as CBT", not how much either helped.

        **Exposure**, approaching what is feared in planned steps, is among the best-supported methods for anxiety problems: for a strong fear of one thing, such as heights or spiders, a review of ${F.wolitzky.trials} trials found it did better than no treatment, a dummy treatment or other talking therapies (${cite('wolitzky2008')}). ACT frames it as practising willingness for the sake of a value. Planned exposure for a phobia, obsessive-compulsive disorder or trauma is work to do with a trained therapist.
      `,
    },
    {
      id: 'evidence-check',
      type: 'choice',
      tone: 'sober',
      title: 'Reading the trial',
      text: `
        In that trial, ${F.cobra.activation} adults with depression had behavioural activation from junior mental health workers and ${F.cobra.cbt} had CBT from psychological therapists. A year on, the average scores were the same.

        **What does it show?**
      `,
      columns: 1,
      options: [
        { text: 'A therapy of planned, valued activity did as well as CBT for these adults', correct: true },
        { text: 'A person with depression should just keep busy', why: 'The trial tested a structured therapy, with a trained worker, over many sessions. It did not test advice to keep busy alone. Depression is something to talk over with a doctor or mental health professional.' },
        { text: 'Behavioural activation cures depression', why: 'Average scores fell in both groups, but an average is not a cure for everyone, and with no untreated group the trial cannot say how much of the change was due to the therapy.' },
        { text: 'CBT does not work', why: 'The opposite reading is fairer. CBT is a well-tested therapy, and a simpler therapy matched it.' },
      ],
      explain: 'Action that matters to the person, planned in steps and done before the mood lifts, is a tested therapy for depression when delivered by trained people. It is one of several, alongside other talking therapies and medicines, and which suits a person is worked out with a doctor or mental health professional.',
    },
    {
      id: 'teach-after-stopping',
      type: 'info',
      title: 'After stopping',
      text: `
        Commitment in ACT is not a promise never to slip. It is **coming back**, as many times as it takes: **notice, be kind, choose again**.

        | | Sofia has missed two Saturdays |
        |---|---|
        | **Notice** | "I've missed two. And there is the thought: I've blown it." |
        | **Be kind** | She speaks to herself as she would to a team-mate. Researchers call this self-compassion. The World Health Organization's stress guide (lesson 9) calls it "being kind" |
        | **Choose again** | A step for this week |

        A common reason a step is not taken is that it was **too big**. The repair is a smaller step: not four sessions, one message to the coach.
      `,
    },
    {
      id: 'pick-next',
      type: 'choice',
      review: true,
      title: 'What next?',
      gen: (rng) => {
        const who = rng.pick(AFTER_STOPPING);
        const wrong = rng.sample(AFTER_WRONG, 3);
        return {
          text: `
            In ACT, committed action includes coming back after stopping.

            ${who.story} The thought arrives: "${who.thought}"

            **What would ACT suggest next?**
          `,
          columns: 1,
          options: rng.shuffle([{ text: AFTER_RIGHT, correct: true }, ...wrong.map((w) => ({ text: w.text, why: w.why }))]),
          explain: `Notice, be kind, choose again. "${who.thought}" is a thought, and it can be there while ${who.name} takes a smaller step: ${who.small}.`,
        };
      },
    },
    {
      id: 'map',
      type: 'match',
      title: 'The whole of ACT in one meeting',
      text: `
        Noor's Thursday used all six skills from the course map. **Match each skill to its moment.**
      `,
      pairs: PROCESSES.map((p) => [p.name, NOOR_MAP.find(([id]) => id === p.id)[1]]),
      hints: ['Two are about opening up to a thought and to a feeling. Two are about attention and about the story of who she is. Two are about what matters and what she does.'],
      explain: `
        Open up: she let the thought be a thought, and the pounding heart be there. Be here: she came back to the room, and saw her story as a story. Do what matters: she remembered the tenants, and asked.

        Together the six are what ACT calls **${FLEXIBILITY}** (lesson 1).
      `,
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      title: 'The smallest version',
      text: `
        Think of one small, ordinary thing that matters to you and that could be done this week.

        **What would be the smallest version of it, and when and where would it happen?** Thinking it is enough. Nothing you write here is checked or judged.
      `,
      model: `
        There is no right answer. Three checks on any step: can hands, feet or voice do it? Is it small enough for this week? Does it have a time and a place?

        If some discomfort is likely, it can be named in advance: "I am willing to have ... in order to ...". And if the step does not happen: notice, be kind, choose a smaller one.
      `,
    },
  ],
  recap: [
    '**Committed action** is doing what a value points to, in steps, again and again. A step is something hands, feet or voice can do, at a time and in a place.',
    'The barriers are often inside, and the earlier skills meet them: stepping back from a thought, making room for a feeling, coming back to now, noticing a story about yourself.',
    '**Willingness** goes into the plan: "I am willing to have the pounding heart in order to ask my question." Noor asked with her heart pounding. The course does not say the fear went away.',
    'Outside barriers, such as money, time and other people, call for problem-solving. Acceptance is never for putting up with mistreatment or danger.',
    'Commitment is coming back after stopping: notice, be kind, choose again. When a step is not taken, a smaller step is often the repair.',
  ],
  next: 'Next: does ACT work? What its trials show and what they were compared with, where the evidence is weak, what self-help can and cannot do, and how to find real help.',
};
