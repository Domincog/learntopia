// Acceptance and Commitment Therapy · Lesson 6 · The Part of You That Notices
//
// Driving question: if thoughts, feelings, bodies and roles all change, who is it that notices them? The story
// about yourself, the noticing, and the place you notice from (self-as-context). The hardest idea in the course
// and the least tested one, and the lesson says both.
// Every study named here has a row in ../helpers-aware.js (STUDIES) with its source and what is known since.
// General education about a therapy: nothing here asks for, scores or interprets anything about the learner.
import {
  cite, FACTS, P, NOOR, YUSUF, DANIELA, LEILANI, PIOTR, SOURCES,
  TRY_OPTIONAL, TRY_MILD, TRY_NOT_THE_PLACE, TRY_UNSETTLING, SKY_FIGURE, mapFigure,
  SELF_BUCKETS, STORIES, NOTICINGS, STORY_WHY, NOTICING_WHY, HAVE_BUCKETS, HAVE_PAIRS,
  SELF_NOT_BUCKETS, SELF_YES, SELF_NO, DANIELA_AGES,
} from '../helpers-aware.js';

const F = FACTS;
const BOOK = SOURCES.hayes1999.cite;
const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);

export default {
  id: 'observing-self',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: '"I\'m just a quiet person"',
      text: `
        This lesson holds the hardest idea in the course, and the least tested one. It comes back to the evidence near the end.

        ${NOOR.name}, who ${NOOR.work}, has said the same thing about herself for years: "${NOOR.story}."

        Acceptance and commitment therapy (ACT) asks an unusual question about a sentence like that. **What do you think the question is?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'Is she the story, or the one who notices the story?', correct: true },
        { text: 'Is the story true or false?', why: 'A fair question, and checking a thought against the evidence is a respected method. ACT starts somewhere else: with who is hearing the story.' },
        { text: 'How can she become a louder person?', why: 'That swaps one description of her for another. ACT is interested in something that neither description covers.' },
        { text: 'Whose fault is it that she is quiet?', why: 'ACT does not look for someone to blame. Describing ourselves in a few words is something every mind does.' },
      ],
      explain: `If ${NOOR.name} **is** the story, Thursday's meeting is decided before it starts. If she is the one who **notices** the story, then the story is something she has, and Thursday is still open. This lesson is about that difference.`,
    },
    {
      id: 'three',
      type: 'info',
      title: 'Three things "I" can mean',
      text: `
        ACT separates three things that the word "I" can point to (${SOURCES.hayes2006.cite}).

        | What it is | ACT's term | For ${NOOR.name} |
        |---|---|---|
        | The **story about yourself** | the conceptualised self | "${NOOR.story}" |
        | The **noticing** of what is here now | self as process | "My heart is pounding" |
        | The **place you notice from** | **${P.self.term}** | the ${NOOR.name} who hears both of those sentences |

        The noticing changes from moment to moment, and even a story changes over a life. This lesson's claim is about the third, which the course map calls "${P.self.name}".
      `,
    },
    {
      id: 'sort-three',
      type: 'bucket',
      review: true,
      title: 'A story, or a noticing?',
      gen: (rng) => {
        const stories = rng.sample(STORIES, 3);
        const noticings = rng.sample(NOTICINGS, 3);
        return {
          text: `
            In ACT, a **story about yourself** sums up many past moments as what you are. **Noticing** reports what is being experienced at this moment.

            **Sort these six sentences.**
          `,
          buckets: SELF_BUCKETS,
          items: rng.shuffle([
            ...stories.map((text) => ({ text, bucket: 0, why: STORY_WHY })),
            ...noticings.map((text) => ({ text, bucket: 1, why: NOTICING_WHY })),
          ]),
          hints: ['Ask of each one: is it about what this person is like in general, or about what is happening at this moment?'],
          explain: `Stories: ${stories.join(', ')}. Each sums a person up, whether kindly or not. The other three report what is here at this moment, and a minute later the report may be different.`,
        };
      },
    },
    {
      id: 'stories',
      type: 'info',
      title: 'When the story is in charge',
      text: `
        A story about yourself is a useful summary. "I'm good with children" saves working it out afresh every morning.

        It becomes a trap when a person is **fused** with it, in lesson 3's word: caught up in it, and treating it as the plain truth or as an order. Then the story decides before the person does. "${NOOR.story}" settles Thursday's meeting on Monday.

        Flattering stories trap too. ${LEILANI}'s is "I'm the one who never needs help". She is proud of it, and it stopped her asking anyone for a hand on the day she moved flat.

        The trouble is not that a story is false. It is that the story is in charge.
      `,
    },
    {
      id: 'trap',
      type: 'choice',
      title: 'A story about numbers',
      text: `
        ${PIOTR}'s community garden needs a treasurer, and he cares about the garden. His story: "I'm no good with numbers."

        A friend tells him: "Just keep telling yourself that you are brilliant with numbers!"

        **What would ACT suggest instead?**
      `,
      columns: 1,
      options: [
        { text: 'See it as a story he has, and ask what the garden needs', correct: true },
        { text: 'Repeat the friend\'s sentence until it feels true', why: 'That swaps one story for another. A flattering story can take charge just as the old one did.' },
        { text: 'Agree that he is no good with numbers, and say no', why: 'That is the story deciding for him. He has not yet looked at what the job would involve.' },
        { text: 'Collect proof that the story is false', why: 'Checking a thought against the evidence is a respected method. ACT\'s move is a different one: the story may even be partly true, and still need not be in charge.' },
      ],
      hints: ['ACT does not try to replace the story or to obey it. Look for the option that leaves the story alone and looks elsewhere.'],
      explain: `ACT's move is to hold the story lightly: "there is the 'no good with numbers' story". Then ${PIOTR} can look at what the job needs and what matters to him, and decide. He may still say no. The difference is that he decides, and the story does not.`,
    },
    {
      id: 'ages',
      type: 'interact',
      graded: false,
      title: 'What changes, and what does not',
      text: `
        ${DANIELA} is 55.

        **Tap each of the three points** on the line, at ages 10, 30 and 55, and read what her body, her roles, her thoughts and her feelings were like at the time.
      `,
      widget: {
        type: 'timeline', from: 5, to: 60, step: 10, era: 'never', axisLabel: 'age in years', mode: 'explore',
        events: DANIELA_AGES.map((e) => ({ ...e, color: 'blue' })),
        alt: `A line of ${DANIELA}'s life, with three ages marked: 10, 30 and 55. Tapping an age shows what her body, roles, thoughts and feelings were like then`,
      },
      check: (s) => s.seenCount >= DANIELA_AGES.length || `Tap all three points. ${DANIELA_AGES.length - s.seenCount} still to read.`,
      solution: { seen: DANIELA_AGES.map((e) => e.id) },
      explain: `
        Body, roles, thoughts, feelings: every item on the list changed, and more than once. Yet ${DANIELA} would say of all three, "that was me".

        Something was there at 10, at 30 and at 55, noticing all of it. That is what ACT means by ${P.self.term}: ${lower(P.self.name)}.
      `,
    },
    {
      id: 'try-notice',
      type: 'info',
      title: 'Try it: who noticed?',
      text: `
        ${TRY_OPTIONAL} It takes under a minute, with eyes open, and uses only **${TRY_MILD}** things. Nothing is typed or checked.

        1. Look at something in the room. Notice that you are seeing it.
        2. Recall what you had for breakfast. Notice that you are remembering it.
        3. Catch a thought from a minute ago. Notice that you noticed it.

        Three different things were noticed. The one noticing was the same each time. If you would rather not use your own, picture ${DANIELA} doing the three steps at her kitchen table.

        This is a much shortened relative of the "observer exercise" in ${BOOK}. ${TRY_UNSETTLING} ${TRY_NOT_THE_PLACE}
      `,
      cta: 'Continue',
    },
    {
      id: 'have-are',
      type: 'info',
      title: 'Something you have, not something you are',
      text: `
        From the place you notice from, a thought or a feeling can be seen as something you **have**, and not something you **are**.

        | Said as something you are | Said as something you have or notice |
        |---|---|
        | "I am lonely" | "A feeling of loneliness is here" |
        | "I'm a bad parent" | "I'm having the thought that I'm a bad parent" |

        Nothing in the second column is smaller or nicer than in the first. What is different is that there is a person in the sentence who is larger than the feeling, and who can choose what to do next.

        Lesson 3 used the same wording to step back from thoughts. The two skills work together.
      `,
    },
    {
      id: 'have-sort',
      type: 'bucket',
      review: true,
      title: 'Am, or have?',
      gen: (rng) => {
        const pairs = rng.shuffle(HAVE_PAIRS);
        const am = pairs.slice(0, 3).map((p) => p.am);
        const have = pairs.slice(3, 6).map((p) => p.have);
        return {
          text: `
            In ACT, a thought or feeling can be said as something a person **is**, or as something a person **has or notices**.

            **Sort these six sentences by how they are said.**
          `,
          buckets: HAVE_BUCKETS,
          items: rng.shuffle([
            ...am.map((text) => ({ text, bucket: 0, why: 'This makes the experience into what the person is. Nobody is left over to notice it.' })),
            ...have.map((text) => ({ text, bucket: 1, why: 'There is a person here, and something that person has or notices. The two are not the same thing.' })),
          ]),
          hints: ['Look for a sentence that leaves room for someone doing the noticing: "I notice", "I\'m having", "is here", "has shown up".'],
          explain: `Said as something the person has or notices: ${have.join(', ')}. In each there is someone there besides the thought or the feeling. The other three leave nobody over.`,
        };
      },
    },
    {
      id: 'images',
      type: 'info',
      title: 'Two pictures of it',
      text: `
        **The sky and the weather**, an image made widely known in ACT by the trainer ${SOURCES.harris.cite}. Thoughts and feelings are weather, and they change by the hour. You are the sky. It has room for any weather, and it is still there after every storm.

        **The chessboard** (${BOOK}). The pieces are pleasant and unpleasant thoughts and feelings, forever at war. You are neither army. You are the board, which holds every piece and has no side to win.

        Both make one point: to step back from a thought (lesson 3) or make room for a feeling (lesson 4), there has to be somewhere to stand.
      `,
      figure: SKY_FIGURE,
    },
    {
      id: 'image-fill',
      type: 'fill',
      title: 'Use the pictures',
      text: `
        ${YUSUF} wakes in a heavy mood, with the thought "today is ruined".

        **Complete the two pictures for him.**
      `,
      template: `In the first picture, the heavy mood is [[the sky|*weather|the ground]], and ${YUSUF} is [[a storm|*the sky|the forecast]]. In the second, the thought "today is ruined" is [[the board|*a piece|a player]], and ${YUSUF} is [[the winning army|*the board|the losing army]].`,
      hints: ['In both pictures, what comes and goes is one thing, and what holds it is another.'],
      explain: `The mood and the thought are what comes and goes: weather, pieces. ${YUSUF} is what holds them: the sky, the board. The mood is no lighter for it. But a day with a heavy mood in it is not the same as a ruined day.`,
    },
    {
      id: 'not',
      type: 'info',
      tone: 'sober',
      title: 'What this is not',
      text: `
        - **Not a soul**, and nothing supernatural. It is an everyday observation: experiences change, and you are there noticing them.
        - **Not detachment or numbness.** The point is to be able to feel more of life, not less.
        - **Not a rule that your stories are false.** Many are true enough, and useful. The skill is to hold them lightly.
        - **Not feeling unreal or cut off from yourself.** That is a different experience, which professionals call dissociation. If it is frequent or distressing, it is something to raise with a doctor or mental health professional.
      `,
    },
    {
      id: 'not-check',
      type: 'bucket',
      review: true,
      tone: 'sober',
      title: 'What ACT means, and what it does not',
      gen: (rng) => {
        const yes = rng.sample(SELF_YES, 3);
        const no = rng.sample(SELF_NO, 3);
        return {
          text: `
            In ACT, "${lower(P.self.name)}" is the place from which thoughts and feelings are noticed. It is an everyday observation, not a claim about a soul, and not a way of feeling less.

            **Sort these six.**
          `,
          buckets: SELF_NOT_BUCKETS,
          items: rng.shuffle([
            ...yes.map((text) => ({ text, bucket: 0, why: 'A thought, feeling or story is noticed as something the person has, and the person carries on from there.' })),
            ...no.map((o) => ({ text: o.text, bucket: 1, why: o.why })),
          ]),
          hints: ['ACT\'s skill leaves a person feeling as much as before, and able to hold a story lightly. Nothing supernatural is claimed.'],
          explain: 'ACT means something modest: thoughts, feelings and stories can be noticed as things a person has. It does not mean numbness, a soul, or giving up every description of yourself. Feeling unreal or cut off from yourself, when it is frequent or distressing, is something to raise with a doctor or mental health professional.',
        };
      },
    },
    {
      id: 'evidence',
      type: 'info',
      title: 'How well tested is this?',
      text: `
        Less than any of the other five skills, as ACT researchers themselves say (${cite('zettle2025')}).

        - A review by ACT researchers of ${F.levin.studies} laboratory studies, which tested the skills one or a few at a time, reported benefits for several of them. This skill was not among those (${cite('levin2012')}).
        - A review of this skill alone found ${F.godbee.studies} studies, most of them questionnaires or single sessions, and only provisional, very limited evidence (${cite('godbee2020')}).
        - A first trial of ACT with and without this part had ${F.stockton.people} people: too few to show a difference (${cite('stockton2021')}).
        - When ${F.francis.people} adults answered questions about all six skills, their answers fell into ${F.francis.groups} groups, not six (${cite('francis2016')}).

        The idea rests more on ACT's theory of language, called relational frame theory, than on trials. It is still taught because ACT's developers hold that it supports the other skills, and because it was part of the whole therapy that the trials in lesson 9 tested.
      `,
    },
    {
      id: 'evidence-check',
      type: 'choice',
      title: 'A fair summary',
      text: `
        ${LEILANI} says: "So the part that notices is scientifically proven to help."

        **Which reply is fairest?**
      `,
      columns: 1,
      options: [
        { text: 'It is the least tested of the six. Trials tested ACT as a whole', correct: true },
        { text: `Yes: ${F.levin.studies} laboratory studies showed that it helps`, why: `The review of ${F.levin.studies} studies reported benefits for other skills. This one was not among them.` },
        { text: 'No: studies showed that it does not help', why: 'The studies are too few and too small to show that either. Not yet tested is different from tested and failed.' },
        { text: 'It cannot be tested, so evidence is beside the point', why: `It can be tested. A first small trial in 2021 compared ACT with and without it, in ${F.stockton.people} people.` },
      ],
      hints: ['Few studies, small ones, and a first trial too small to show a difference: what does that add up to?'],
      explain: 'The fair reply has two halves. Tested by itself, this skill has little evidence for or against. It was, though, part of the whole therapy that trials have tested, and lesson 9 looks at those.',
    },
    {
      id: 'noor',
      type: 'choice',
      title: `${NOOR.name}, on Thursday morning`,
      text: `
        On the way to work the old sentence turns up: "${NOOR.story}."

        **Which answer to herself uses the skill of this lesson?**
      `,
      columns: 1,
      options: [
        { text: '"There is the \'quiet person\' story again. It can come along"', correct: true },
        { text: '"No. From today I am a confident person"', why: 'A new story in place of the old one. If her heart pounds in the meeting, the new story breaks, and the old one is waiting.' },
        { text: '"It is true, so there is no point in trying"', why: 'That is the story in charge. Whether it is true matters less than whether it decides for her.' },
        { text: '"I must stop describing myself at all"', why: 'Nobody could, and nobody needs to. The skill is to hold a description lightly.' },
      ],
      hints: ['Look for the answer that neither obeys the story nor fights it.'],
      explain: `${NOOR.name} notices the story as a story, and does not argue with it. It may be with her all through the meeting. What it no longer does is decide. Thursday is still open, and what she does with it is still to come.`,
    },
    {
      id: 'map-so-far',
      type: 'info',
      title: 'Four skills on the map',
      text: `
        Four of the six skills are now on the map from lesson 1.

        - **Open up**: ${lower(P.defusion.name)}, and ${lower(P.acceptance.name)}.
        - **Be here**: ${lower(P.present.name)}, and ${lower(P.self.name)}.

        They work together. You notice where attention has gone, and come back. From the place you notice from, a thought or a feeling is something you have. From there you can step back from it, or make room for it.

        None of the four says what to do next. That is what the last two are for.
      `,
      figure: mapFigure(['defusion', 'acceptance', 'present', 'self']),
    },
    {
      id: 'map',
      type: 'match',
      title: 'Four skills so far',
      text: `
        Thursday's meeting, with four skills in play.

        **Match each thing ${NOOR.name} does to its skill.**
      `,
      pairs: [
        [`Hears "${NOOR.thought}" as a thought, not a fact`, P.defusion.name],
        ['Lets her heart pound, without fighting it', P.acceptance.name],
        ['Brings her attention back to a colleague\'s voice', P.present.name],
        [`Hears "${NOOR.story}" as a story she has`, P.self.name],
      ],
      hints: ['Two of these are about a thought and a story. One is about a feeling in the body, and one is about where attention is.'],
      explain: `Two skills for opening up and two for being here. None of the four tells ${NOOR.name} what to do with the meeting. That takes the last two on the map: ${lower(P.values.name)}, and ${lower(P.action.name)}.`,
    },
  ],
  recap: [
    `"I" can mean three things: the story about yourself, the noticing of what is here now, and the place you notice from. ACT's term for the third is **${P.self.term}**.`,
    'Stories about ourselves are useful summaries. They become traps when they are in charge, and flattering stories trap too.',
    'Thoughts, feelings, bodies and roles change, and something has been there noticing throughout. From there, a thought or feeling is something you **have**, not something you **are**.',
    'It is not a soul, not numbness, and not a rule that your stories are false. Feeling unreal or cut off from yourself, if frequent or distressing, is something to raise with a professional.',
    'This is the least tested of the six skills: the studies are few and small. It is taught because ACT\'s developers hold that it supports the others, and because it was part of the whole therapy that trials tested.',
  ],
  next: 'Next: what the four skills are for. Values, and how to tell a direction from a goal, a feeling or a rule.',
};
