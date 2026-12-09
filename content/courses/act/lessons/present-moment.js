// Acceptance and Commitment Therapy · Lesson 5 · Coming Back to Now
//
// Driving question: where is attention when it is not here, and can it be brought back on purpose? Contact with
// the present moment, mindfulness as ACT uses it, attention as a torch that wanders, and the trial evidence on
// mindfulness courses with its unwanted effects.
// Every study named here has a row in ../helpers-aware.js (STUDIES) with its source and what is known since.
// The figures for the review of mindfulness trials are those of the Sleep, Stress and Mental Health course.
// General education about a therapy: nothing here asks for, scores or interprets anything about the learner.
import {
  cite, n, FACTS, MINDFULNESS, P, NOOR, DANIELA, LEILANI, PIOTR, SOURCES,
  TRY_OPTIONAL, TRY_MILD, TRY_NOT_THE_PLACE, TRY_UNSETTLING, TORCH_FIGURE,
  WHEN_BUCKETS, WHEN_ITEMS, WHEN_WHY, WANDER_CASES, COUNT_WORDS, NOW_BUCKETS, NOW_YES, NOW_NO,
} from '../helpers-aware.js';

const F = FACTS;
const K = F.killingsworth;
const range = (count) => Array.from({ length: count }, (_, i) => i);
const list = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`);

export default {
  id: 'present-moment',
  steps: [
    {
      id: 'hook',
      type: 'slider',
      mode: 'predict',
      title: 'Where is the mind?',
      text: `
        A phone application asked ${n(K.people)} adults the same questions at random moments of their day (${cite('killingsworth2010')}). What are you doing? And are you thinking about something other than what you are doing?

        **Out of every 100 answers, in how many do you think the mind was on something else?** This is a guess.
      `,
      min: 0, max: 100, step: 1, start: 0, answer: K.elsewherePercent, tolerance: 10, unit: 'in every 100',
      explain: `**${K.elsewherePercent} in every 100** (${K.exactPercent}, to be exact). Close to half the time, people's attention was somewhere other than on what they were doing.`,
    },
    {
      id: 'study',
      type: 'info',
      title: 'A wandering mind',
      text: `
        The ${n(K.people)} adults had all signed up with one kind of phone. ${K.usPercent} in every 100 lived in the United States, and their average age was ${K.meanAge}.

        When their minds were elsewhere, they rated how they felt about **${K.pointsLower} points lower**, on a scale from 0 to 100, than when their minds were on what they were doing.

        What this cannot show: there was no comparison group, so it is a link and not a proven cause. The authors argued that the wandering came first. A study of ${F.poerio.people} people found sadness coming first (${cite('poerio2013')}). A study of ${F.gross.people} people found the link again, and traced most of it to **what** the thoughts were about (${cite('gross2025')}).
      `,
      figure: {
        type: 'grid', rows: 10, cols: 10, shape: 'circle', colors: ['blue'], cell: 30, on: range(K.elsewherePercent), locked: range(100),
        alt: `A square of 100 dots, ${K.elsewherePercent} of them filled in: the ${K.elsewherePercent} in every 100 answers in which the mind was on something other than what the person was doing.`,
        caption: `Each dot is one answer in a hundred. The ${K.elsewherePercent} filled dots: the mind was on something else.`,
      },
    },
    {
      id: 'what-follows',
      type: 'choice',
      title: 'Read the headline',
      text: `
        ${PIOTR} sees a headline: "Study proves that a wandering mind makes you unhappy."

        **Going by the three studies, which reading is fairest?**
      `,
      columns: 1,
      options: [
        { text: 'The two go together. Which causes which is not settled', correct: true },
        { text: 'A wandering mind causes unhappiness', why: 'A study with no comparison group can show a link, not a cause. One later study found the sadness coming first.' },
        { text: 'A wandering mind has nothing to do with mood', why: 'The link was found again by another team in 2025. What it means is the open question.' },
        { text: 'People should stop their minds from wandering', why: 'None of the studies tested that, and no mind can be held still to order.' },
      ],
      hints: ['One study said the wandering came first, one said the low mood came first, and one pointed at what the thoughts were about.'],
      explain: 'Minds wander a great deal, and wandering goes with feeling less good. Whether the wandering lowers mood, low mood sets the mind wandering, or unpleasant thoughts do both, is not settled.',
    },
    {
      id: 'time-travel',
      type: 'info',
      title: 'Replaying and rehearsing',
      text: `
        Much wandering is **replaying** the past or **rehearsing** the future. That is no fault: it is how people learn from yesterday and plan tomorrow.

        The trouble starts when attention gets stuck there. Going over the past again and again is often called ruminating, and rehearsing bad futures is worrying. This site's course on sleep, stress and mental health says more about both.

        So the aim in acceptance and commitment therapy (ACT) is not to stop the mind travelling. It is to be able to come back **on purpose**.

        ACT calls the skill **${P.present.term}**: paying attention, flexibly and on purpose, to what is here now, inside you and outside you. On the course map it is "${P.present.name}".
      `,
      figure: TORCH_FIGURE,
    },
    {
      id: 'where',
      type: 'bucket',
      review: true,
      title: 'Where is attention?',
      gen: (rng) => {
        const past = rng.sample(WHEN_ITEMS.past, 2);
        const now = rng.sample(WHEN_ITEMS.now, 2);
        const future = rng.sample(WHEN_ITEMS.future, 2);
        return {
          text: `
            Attention can be on a replay of the past, on a rehearsal of the future, or on what is here to be seen, heard or felt at this moment.

            **Sort these six by where attention is.**
          `,
          buckets: WHEN_BUCKETS,
          items: rng.shuffle([
            ...past.map((text) => ({ text, bucket: 0, why: WHEN_WHY.past })),
            ...now.map((text) => ({ text, bucket: 1, why: WHEN_WHY.now })),
            ...future.map((text) => ({ text, bucket: 2, why: WHEN_WHY.future })),
          ]),
          hints: ['Ask of each one: has it already happened, is it happening at this moment, or has it not happened yet?'],
          explain: `Here, now: "${now[0]}" and "${now[1]}". The present includes what is inside a person as well as what is outside. The other four are replays and rehearsals: useful at times, and not where the person is.`,
        };
      },
    },
    {
      id: 'torch',
      type: 'info',
      title: 'Attention as a torch',
      text: `
        Picture attention as the beam of a torch.

        | The beam can be | Which means it is on |
        |---|---|
        | **narrow** | one thing: one voice, one line of a page |
        | **wide** | the whole scene: the room and all its sounds |
        | **outward** | what can be seen, heard and touched |
        | **inward** | sensations, thoughts and feelings |

        No setting is the right one. Being flexible means being able to move the beam as the moment needs.

        And the beam **wanders**, in every mind, again and again. Noticing that it has wandered and bringing it back is not a failure of an attention exercise. It **is** the exercise.
      `,
    },
    {
      id: 'torch-match',
      type: 'match',
      title: 'Set the beam',
      text: `
        **Match each moment to the setting of the torch.**
      `,
      pairs: [
        ['Threading a needle', 'Narrow and outward'],
        ['Keeping an eye on a whole playground', 'Wide and outward'],
        ['Noticing that your jaw is clenched', 'Narrow and inward'],
        ['Taking stock of how your whole body feels after a walk', 'Wide and inward'],
      ],
      hints: ['First decide: is it inside the person, or outside? Then: one thing, or the whole scene?'],
      explain: 'Outward is what can be seen, heard and touched. Inward is sensations, thoughts and feelings. Narrow is one thing, wide is the whole scene. None is better than another, and a flexible mind can use all four.',
    },
    {
      id: 'mindfulness',
      type: 'info',
      title: 'The word "mindfulness"',
      text: `
        **Mindfulness** means paying attention to the present moment, on purpose, without judging what turns up (after ${SOURCES.kabatZinn1994.cite}). It has roots in Buddhist practice, and is taught here in a secular form.

        How ACT uses it:

        - in **short, practical** exercises: seconds or minutes, with no need for long meditation
        - often with the **eyes open**, in the middle of ordinary life
        - as a skill **for action**: so that you can choose what to do next

        It is not a way to relax. Feeling calmer sometimes follows and is not the aim. It is not emptying the mind, and it does not switch thoughts off.
      `,
    },
    {
      id: 'try-outward',
      type: 'info',
      title: 'Try it: the room you are in',
      text: `
        ${TRY_OPTIONAL} It is a **${TRY_MILD}** exercise of under a minute, with eyes open, and nothing is typed or checked.

        - Find **five things you can see**. Rest your eyes on each for a moment.
        - Listen for one sound **near** you and one **far away**.
        - Feel your **feet on the floor**.

        When your mind goes elsewhere, notice where it went and bring it back to the room. If you would rather not try it, picture ${LEILANI} doing the three things on a bus.

        The World Health Organization's guide for people under stress calls this kind of exercise "grounding" (${SOURCES.who2020.cite}).
      `,
      cta: 'Continue',
    },
    {
      id: 'wandered',
      type: 'choice',
      review: true,
      title: '"My mind would not stay"',
      gen: (rng) => {
        const c = rng.pick(WANDER_CASES);
        const count = rng.pick([2, 3, 4]);
        const drifts = rng.sample(c.drifts, count);
        const times = COUNT_WORDS[count];
        return {
          text: `
            ACT uses short attention exercises: choose something to attend to, and come back to it when the mind wanders.

            ${c.who} ${c.task}. In two minutes ${c.her} mind goes to ${list(drifts)}. Each time, ${c.she.toLowerCase()} notices and comes back to ${c.anchor}.

            Afterwards ${c.she.toLowerCase()} says: "I am hopeless at this. My mind would not stay."

            **What would ACT say?**
          `,
          columns: 1,
          options: rng.shuffle([
            { text: `${c.she} did the exercise ${times}: each return was one go at the skill`, correct: true },
            { text: `${c.she} should try harder to hold ${c.her} mind still`, why: 'No mind can be held still by force. The skill is in the coming back, not in never leaving.' },
            { text: 'The exercise does not suit people with busy minds', why: 'Every mind wanders. A busy one gives more chances to practise the return.' },
            { text: 'It only counts when the mind does not wander at all', why: 'There would be nothing to practise. Noticing and returning is the exercise.' },
          ]),
          hints: ['Count how many times the mind left, and how many times it was brought back.'],
          explain: `${c.who}'s mind left ${times} and was brought back ${times}. Noticing that attention has wandered and bringing it back is the exercise, so that is ${times} that the skill was practised. Nothing failed.`,
        };
      },
    },
    {
      id: 'try-inward',
      type: 'info',
      title: 'Try it, if you like: ten breaths',
      text: `
        ${TRY_OPTIONAL} Plenty of people skip this one, and the lesson works without it.

        Keep your eyes open if you prefer. Follow **ten breaths**, feeling each at the nostrils or the belly, without changing how you breathe. When your mind wanders, notice where it went and come back to the next breath. It is meant to be **${TRY_MILD}**: ten ordinary breaths, about a minute.

        If you would rather keep your attention outside, count ten sounds instead.

        ${TRY_UNSETTLING}

        ${TRY_NOT_THE_PLACE}
      `,
      cta: 'Continue',
    },
    {
      id: 'evidence',
      type: 'info',
      title: 'What trials of mindfulness courses found',
      text: `
        A review led from Johns Hopkins University gathered **${MINDFULNESS.goyalTrials} trials** with ${n(F.goyal.people)} adults (${cite('goyal2014')}). It counted only trials with random assignment in which the comparison group was also given something to do.

        | Question | What the review found |
        |---|---|
        | Anxiety, low mood, pain | Moderate evidence that mindfulness courses eased them, by a **small to moderate** amount |
        | Stress, sleep, attention | Only weak evidence, or too little to say |
        | Against other active treatments, such as exercise, medicines or other therapies | **No evidence that it did better** |

        These were structured courses lasting weeks, with results measured after about 8 weeks: far more than the short exercises ACT uses, or the two in this lesson.
      `,
    },
    {
      id: 'side',
      type: 'choice',
      mode: 'predict',
      tone: 'sober',
      title: 'Is it pleasant for everyone?',
      shuffle: false,
      text: `
        One study asked with unusual care (${cite('britton2021')}). ${F.britton.people} adults with depression, most of it mild to moderate, had finished a mindfulness course of ${F.britton.weeks} weeks. An interviewer who had not taught them then asked about ${F.britton.items} possible effects of meditating, one at a time.

        **Out of every 100, how many do you think reported at least one effect that felt unpleasant?** This is a guess.
      `,
      options: [
        { text: 'About 2', why: `Far more: ${F.britton.unpleasant} in every 100.` },
        { text: 'About 15', why: `More: ${F.britton.unpleasant} in every 100.` },
        { text: `About ${F.britton.unpleasant}`, correct: true },
        { text: 'About 95', why: `Fewer: ${F.britton.unpleasant} in every 100.` },
      ],
      explain: `
        **${F.britton.unpleasant} in every 100** reported at least one effect of meditating that was unpleasant while it lasted. For ${F.britton.inTheWay} in 100, an effect got in the way of daily life for a time. For ${F.britton.lastingMonth} in 100, a bad effect lasted more than a month.

        One study, from one research group. Its authors conclude that such effects are about as common as with other psychological treatments.
      `,
    },
    {
      id: 'unpleasant',
      type: 'info',
      tone: 'sober',
      title: 'What to make of that',
      text: `
        - A review of ${F.farias.studies} studies of meditation, with ${n(F.farias.people)} people, counted whatever each study had recorded as an unwanted effect (${cite('farias2020')}). About **${F.farias.per100} in every 100** people had one, most often anxiety or depression. Some had no earlier mental health problem.
        - ${F.farias.per100} in 100 in that review, where each study counted in its own way; ${F.britton.unpleasant} in 100 when each effect was asked about one by one: the more carefully a study asks, the more it finds.
        - Both looked at meditation courses and regular practice, which are much longer than the exercises in this lesson.

        Healthdirect Australia, a public health information service, advises anyone who has experienced psychosis to talk to a doctor or mental health professional before practising mindfulness. The United States Department of Veterans Affairs advises people with schizophrenia or post-traumatic stress disorder to talk with their health care team before meditating.

        And for anyone: if an attention exercise feels bad, stopping is a sensible response, not a failure.
      `,
    },
    {
      id: 'claims',
      type: 'multi',
      tone: 'sober',
      title: 'What the evidence supports',
      text: `
        ${DANIELA} is reading about mindfulness courses online.

        **Which of these claims does the evidence in this lesson support?** Choose every one that it does.
      `,
      columns: 1,
      options: [
        { text: 'Courses eased anxiety and low mood by a small to moderate amount', correct: true },
        { text: 'Courses worked better than exercise or other therapies', why: `The review of ${MINDFULNESS.goyalTrials} trials found no evidence that mindfulness did better than other active treatments.` },
        { text: 'Some people have unpleasant effects from meditating', correct: true },
        { text: 'Meditating is free of risk, so nobody needs advice first', why: 'Unwanted effects were found in every careful count, and some people are advised to talk to a professional first.' },
      ],
      hints: ['Two of the four are supported. One overstates the benefit, and one understates the risk.'],
      explain: 'A fair summary: mindfulness courses helped by a small to moderate amount, with no evidence that they do better than other active approaches. A share of people find the practice unpleasant, and stopping is a sensible response.',
    },
    {
      id: 'why-act',
      type: 'info',
      title: 'Why ACT needs this skill',
      text: `
        - You cannot step back from a thought you have not noticed (lesson 3), or make room for a feeling you have not noticed (lesson 4).
        - You cannot choose what to do in a moment you are not in.

        ${NOOR.name}, in the weekly meeting: a colleague is explaining the new repairs rota. ${NOOR.name}'s attention is on "${NOOR.thought}" and on her heartbeat. By the time it returns, the talk has moved on, and the moment for her idea has gone with it.

        Coming back to now does not remove the thought or the heartbeat. It puts her colleague's voice back in the beam, alongside them.
      `,
    },
    {
      id: 'noor',
      type: 'order',
      title: `${NOOR.name} comes back`,
      text: `
        ${NOOR.name} practises the skill in Thursday's meeting.

        **Put the four moments in the order in which they happen.**
      `,
      items: [
        'Her attention is on what her colleague is saying',
        'It drifts to the thought and her heartbeat',
        'She notices that it has drifted',
        'She brings it back to her colleague\'s voice',
      ],
      labels: ['First', 'Last'],
      hints: ['Attention cannot be brought back until someone has noticed that it left.'],
      explain: `
        The third moment is the hinge. Until ${NOOR.name} notices that her attention has drifted, there is nothing she can do about it.

        The thought and the heartbeat may still be there after the fourth. And within a minute the whole cycle will probably run again. That is how the skill is practised.
      `,
    },
    {
      id: 'mixed',
      type: 'bucket',
      review: true,
      title: 'How ACT uses it',
      gen: (rng) => {
        const yes = rng.sample(NOW_YES, 3);
        const no = rng.sample(NOW_NO, 3);
        return {
          text: `
            In ACT, "${P.present.name}" is the skill of noticing where attention is and bringing it back, on purpose, to what is here.

            **Sort these six statements about it.**
          `,
          buckets: NOW_BUCKETS,
          items: rng.shuffle([
            ...yes.map((text) => ({ text, bucket: 0, why: 'This is how ACT uses attention exercises: short, practical, and about the coming back.' })),
            ...no.map((o) => ({ text: o.text, bucket: 1, why: o.why })),
          ]),
          hints: ['ACT uses short, practical exercises, often with the eyes open. The skill is the coming back, and calm is not the aim.'],
          explain: `How ACT uses it: ${yes.map((t) => `"${t}"`).join('; ')}. The other three are common misunderstandings: the skill is neither a way to relax nor a way to switch the mind off, and it is not pleasant for everybody.`,
        };
      },
    },
  ],
  recap: [
    `Minds wander a great deal: in one phone study they were on something else in ${K.elsewherePercent} of every 100 moments sampled. Wandering goes with lower mood, and which causes which is not settled.`,
    `Replaying the past and rehearsing the future are useful. ACT's skill, **${P.present.term}**, is noticing where attention is and bringing it back on purpose to what is here, inside and outside.`,
    'Attention is like a torch: narrow or wide, inward or outward. It wanders in every mind. Noticing and coming back is the exercise, not a failure of it.',
    '**Mindfulness**, as ACT uses it, is short, practical and often done with the eyes open. It is not relaxation, not an empty mind and not a switch for thoughts.',
    'Trials of mindfulness courses found small to moderate help with anxiety, low mood and pain, no better than other active treatments. Some people find inward attention unpleasant: stopping is sensible, and some are advised to ask a professional first.',
  ],
  next: 'Next: the hardest idea in the course. If thoughts and feelings come and go, who is it that notices them?',
};
