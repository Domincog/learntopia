// Acceptance and Commitment Therapy · Lesson 4 · Making Room for Feelings
//
// Driving question: if a feeling cannot be switched off, what else can a person do with it? Acceptance, or
// willingness: what it is, where it stops, and what laboratory studies found (people could do more with the same
// hurt; they did not reliably report less of it).
// Every study named here has a row in ../helpers-aware.js (STUDIES) with its source and what is known since.
// General education about a therapy: nothing here asks for, scores or interprets anything about the learner.
import {
  cite, FACTS, P, NOOR, YUSUF, DANIELA, LEILANI, PIOTR, SOURCES,
  TRY_OPTIONAL, TRY_MILD, TRY_NOT_THE_PLACE, CARE_CLAUSE, SYMPTOMS, STRUCTURAL, WAVE_FIGURE,
  WILLING_CASES, WILLING_WHY, EDGE_BUCKETS, INSIDE, OUTSIDE, INSIDE_WHY, NOT_BUCKETS, WILLING_YES, WILLING_NO,
} from '../helpers-aware.js';

const F = FACTS;
const BOOK = SOURCES.hayes1999.cite;

export default {
  id: 'acceptance',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'An evening with a knot in it',
      text: `
        ${YUSUF} had a job interview on Tuesday. The answer comes tomorrow.

        All evening there is a knot of anxiety in his stomach, and all evening he works on it. He tells himself to calm down. He scrolls on his phone. He argues that it will be fine. Each time, the knot is back within minutes.

        Acceptance and commitment therapy (ACT, said as the word "act") would say his evening holds **two** things. What do you think they are? This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'The anxiety, and the fight with the anxiety', correct: true },
        { text: 'The anxiety, and too little willpower', why: `${YUSUF} has used willpower all evening. The knot came back each time. Effort is not what is missing.` },
        { text: 'A real worry, and an imagined one', why: 'Nothing here is imagined. The result matters to him, and the knot is real.' },
        { text: 'A bad feeling, and a wrong way of thinking', why: 'ACT does not call the anxiety bad or his thinking wrong. Being anxious about something you care about is ordinary.' },
      ],
      explain: `Lesson 1 called them **pain** and **struggle**. The anxiety is pain: it comes with caring about the job. The evening-long fight is struggle, added on top. Lesson 2 showed how unreliable that fight is. This lesson is about what ${YUSUF} could do instead.`,
    },
    {
      id: 'dials',
      type: 'interact',
      graded: false,
      title: 'Two dials',
      text: `
        An image from the book that first set out ACT (${BOOK}), where it is two scales, redrawn here as two dials. One dial is ${YUSUF}'s anxiety. It has **no handle**. The other is how **willing** he is to have the anxiety, and that one can be turned. The bar is his evening.

        **Try three things:**

        1. Push the anxiety down.
        2. Turn willingness up to 8 or more.
        3. Let two hours pass, and watch which dial moves by itself.
      `,
      widget: {
        type: 'two-dials', who: YUSUF, feeling: 'anxiety', span: 'evening', series: [7, 8, 6, 9, 7, 5], willingness: 1,
        alt: `Two dials for ${YUSUF}, a made-up person: his anxiety, which has no handle, and his willingness to have it, which can be turned. A bar of 20 squares shows how much of his evening the anxiety and the struggle with it take`,
      },
      check: (s) => {
        if (s.pushes < 1) return 'First try pushing the anxiety down, and watch both dials.';
        if (s.willingness < 8) return 'Now turn willingness up to 8 or more, and watch the bar.';
        if (s.willingTicks < 2) return 'Leave willingness at 8 or more and let two hours pass.';
        return true;
      },
      solution: { pushes: 1, willingness: 10, ticks: 2, willingTicks: 2 },
      hints: ['The Willingness slider turns the right-hand dial. One button pushes the anxiety down, and the other lets an hour pass.'],
      explain: `
        Pushing did nothing lasting to the anxiety, and it cost ${YUSUF} room. Turning willingness up did nothing to the anxiety **either**: it went on rising and falling by itself.

        What changed was the struggle, and so the room in his evening for everything else. That is the whole claim. ACT does not say that willingness turns a feeling down.
      `,
    },
    {
      id: 'define',
      type: 'info',
      title: 'Willingness',
      text: `
        ACT's name for the second dial is **acceptance**. Many ACT therapists prefer the word **willingness**. On the course map it is "${P.acceptance.name}".

        It means actively making room for a feeling, a sensation or an urge, as it is, without trying to change it, **for the sake of something that matters to you** (${SOURCES.hayes2006.cite}).

        | Willingness is | It is not |
        |---|---|
        | something you **do** | something you feel |
        | making room for a feeling | liking it, wanting it or approving of it |
        | for the sake of acting | giving up, or "thinking positive" |

        A person can be fully willing to have a feeling and still dislike it.
      `,
    },
    {
      id: 'willing',
      type: 'choice',
      review: true,
      title: 'Which one is willingness?',
      gen: (rng) => {
        const c = rng.pick(WILLING_CASES);
        return {
          text: `
            In ACT, **willingness** (also called acceptance) means making room for a feeling as it is, for the sake of something that matters.

            ${c.scene}

            **Which response is willingness?**
          `,
          columns: 1,
          options: rng.shuffle([
            { text: c.willing, correct: true },
            { text: c.fight, why: WILLING_WHY.fight },
            { text: c.avoid, why: WILLING_WHY.avoid },
            { text: c.wait, why: WILLING_WHY.wait },
          ]),
          hints: ['Look for the response in which the feeling is still there and the thing that matters gets done.'],
          explain: `"${c.willing}." The feeling is neither fought nor obeyed, and what matters to ${c.who} gets done with the feeling present. Nothing says the feeling has to be liked.`,
        };
      },
    },
    {
      id: 'edges',
      type: 'info',
      tone: 'sober',
      title: 'Where acceptance stops',
      text: `
        ACT's acceptance is about what happens **inside the skin**: thoughts, feelings, sensations, urges, memories. Lesson 2 showed that these cannot be switched off directly.

        It is **never** about putting up with mistreatment, abuse, discrimination, danger, or a situation that can and should be changed. Those call for action, which is what the "Do what matters" part of this course is about.

        ${LEILANI}'s manager belittles her in front of the team. Nothing in ACT says to accept that. What she may need willingness for is one thing only: feeling afraid **while** she writes down what happened and makes a complaint.

        ${STRUCTURAL}
      `,
    },
    {
      id: 'edges-sort',
      type: 'bucket',
      review: true,
      tone: 'sober',
      title: 'Make room, or act?',
      gen: (rng) => {
        const inside = rng.sample(INSIDE, 3);
        const outside = rng.sample(OUTSIDE, 3);
        return {
          text: `
            In ACT, acceptance is for what happens **inside the skin**: feelings, sensations, urges, memories. Mistreatment, danger and any situation that can and should be changed call for **action**, never for acceptance.

            **Sort these six.**
          `,
          buckets: EDGE_BUCKETS,
          items: rng.shuffle([
            ...inside.map((text) => ({ text, bucket: 0, why: INSIDE_WHY })),
            ...outside.map((o) => ({ text: o.text, bucket: 1, why: o.why })),
          ]),
          hints: ['Ask of each one: is this happening inside a person, or is it something in the world that someone could and should change?'],
          explain: `Inside the skin: ${inside.map((t) => `"${t}"`).join(', ')}. The other three are situations in the world, and acceptance is never the answer to those. A person may need willingness to feel nervous **while** they act on them.`,
        };
      },
    },
    {
      id: 'anatomy',
      type: 'info',
      title: 'What a feeling is made of',
      text: `
        Looked at closely, a feeling comes apart into three kinds of thing:

        - **sensations** in the body: a hot face, a knot in the stomach, shaky hands
        - an **urge**: to leave, to hide, to check, to snap
        - a **thought** about it: "I can't stand this"

        Sensations and urges that are not fought often **rise, crest and fall**, like a wave. Often, not always, and not on a timetable.

        :::note
        ${SYMPTOMS}
        :::
      `,
      figure: WAVE_FIGURE,
    },
    {
      id: 'parts',
      type: 'bucket',
      title: 'Take one apart',
      text: `
        ${DANIELA} calls a new colleague by the wrong name in front of the whole team. A wave of embarrassment follows.

        **Sort what happens in the next ten seconds** into the three things a feeling is made of.
      `,
      buckets: ['Sensation', 'Urge', 'Thought'],
      items: [
        { text: 'Her face goes hot', bucket: 0 },
        { text: 'A pull to leave the room', bucket: 1 },
        { text: '"They all think I\'m an idiot"', bucket: 2 },
        { text: 'Her stomach drops', bucket: 0 },
        { text: 'A pull to explain at length', bucket: 1 },
        { text: '"I always do this"', bucket: 2 },
      ],
      hints: ['A sensation is felt in the body. An urge is a pull to do something. A thought comes in words.'],
      explain: `
        Taken apart, the wave is two sensations, two urges and two thoughts. The thoughts are ones to step back from (lesson 3). The sensations and urges are where willingness comes in: they can be felt without being obeyed.
      `,
    },
    {
      id: 'room',
      type: 'interact',
      title: 'Clean and dirty',
      text: `
        ${PIOTR}'s closest friend left this morning to live abroad. Sadness comes in waves all Sunday.

        The 1999 book has two names for what the day holds. **Clean discomfort** is the sadness itself, which comes with caring about a friend: lesson 1's **pain**. **Dirty discomfort** is what the fight adds, such as being angry with himself for being sad, or forcing a smile all day: lesson 1's **struggle**.

        **Let time pass until the sadness is at its highest, 9. Then set the dials so that only clean discomfort is left.**
      `,
      widget: {
        type: 'two-dials', who: PIOTR, feeling: 'sadness', span: 'Sunday', series: [6, 8, 7, 9, 6], willingness: 1, controls: ['time'],
        alt: `Two dials for ${PIOTR}, a made-up person: his sadness, which has no handle, and his willingness to have it, which can be turned. A bar of 20 squares shows how much of his Sunday the sadness and the struggle with it take`,
      },
      check: (s) => {
        if (s.feeling < 9) return `The sadness is at ${s.feeling}. It has no handle: let time pass until it stands at 9.`;
        if (s.struggle > 0) return `There is still a struggle of ${s.struggle} on top of the sadness. Which dial can be turned?`;
        return true;
      },
      solution: { ticks: 3, willingness: 10 },
      hints: [
        'Press "An hour passes" until the sadness dial shows 9.',
        'The struggle is the red hatched piece of the bar. It shrinks as willingness goes up, and it is gone at 10.',
      ],
      explain: `
        The sadness is still at 9. Nothing was done to it, and nothing needed to be: it is what caring about a friend feels like on the day he leaves.

        What went is the struggle, which at the start of the day took nearly as much of ${PIOTR}'s Sunday as the sadness did. Clean discomfort cannot be avoided in a life with friends in it. Dirty discomfort can be put down.
      `,
    },
    {
      id: 'co2',
      type: 'choice',
      mode: 'predict',
      tone: 'sober',
      title: 'Does it hold when the feeling is strong?',
      text: `
        A laboratory test (${cite('levitt2004')}). ${F.levitt.people} patients with panic disorder were put by chance into three groups. For ${F.levitt.tapeMinutes} minutes each group heard a different recording: advice to **accept** their feelings, advice to **suppress** them, or a neutral story.

        Then, with research staff present, everyone breathed air with extra carbon dioxide for ${F.levitt.co2Minutes} minutes. Researchers use this because it brings on bodily sensations like those of panic for a short time.

        **What do you think the acceptance group reported, compared with the other two?** This is a guess.
      `,
      columns: 1,
      options: [
        { text: 'Less anxiety, and more willingness to do it again', correct: true },
        { text: 'Fewer panic sensations, and a calmer body', why: 'Neither. The panic symptoms people reported, and the measures taken from their bodies, were the same in all three groups.' },
        { text: 'More anxiety, since nothing held it back', why: 'The other way round: the acceptance group reported less anxiety than either other group.' },
        { text: 'The same as the others in every way', why: 'The bodily measures were the same. What people reported about anxiety, and what they were willing to do next, was not.' },
      ],
      explain: `
        The acceptance group reported **less anxiety** during the test and was **more willing to go through it a second time**. The panic symptoms people reported and the bodily measures did **not** differ between the groups.

        One session in a laboratory. It shows what an instruction did for a quarter of an hour, and says nothing about weeks of therapy.
      `,
    },
    {
      id: 'lab',
      type: 'info',
      tone: 'sober',
      title: 'Three more tests',
      text: `
        | Study | Who took part | What was found |
        |---|---|---|
        | ${cite('eifert2003')} | ${F.eifert.people} women students with a strong fear of bodily sensations. None was a patient | The carbon dioxide test again. Dropped out: **none** of ${F.eifert.perGroup} trained in acceptance, ${F.eifert.droppedBreathing} of ${F.eifert.perGroup} trained to control their breathing, ${F.eifert.droppedNothing} of ${F.eifert.perGroup} with no training. Heart rate did not differ |
        | ${cite('campbellSills2006')} | ${F.campbellSills.people} people with anxiety or mood disorders | Told to accept or to suppress their emotions during an upsetting film. Distress during it was about the same. Afterwards, the acceptance group felt less bad |
        | ${cite('kohl2012')} | A review of ${F.kohl.studies} experiments comparing acceptance with other strategies | Acceptance helped people **keep going longer** with a painful task. There was no reliable difference in **how much** pain or bad feeling they reported |

        All of these are single short sessions. They test an instruction, not a therapy. Lesson 9 has the trials of ACT as a whole.
      `,
    },
    {
      id: 'kohl',
      type: 'choice',
      tone: 'sober',
      title: 'Read the headline',
      text: `
        ${LEILANI} sees a headline: "Science proves that accepting pain makes it hurt less."

        **Going by the review of ${F.kohl.studies} experiments, which correction is fair?**
      `,
      columns: 1,
      options: [
        { text: 'People kept going longer. They did not reliably report less pain', correct: true },
        { text: 'Acceptance made no difference to anything', why: 'It made a difference to one thing: how long people kept going with a painful task.' },
        { text: 'Acceptance made the pain worse, and people got used to it', why: 'The review found no reliable difference in reported pain in either direction.' },
        { text: 'It only works for people who have a diagnosis', why: 'Nothing in these studies shows that. The tests in this lesson found the same kind of result in students who were not patients and in people with a diagnosis.' },
      ],
      hints: ['The review looked at two kinds of result: how long people kept going, and how much pain or bad feeling they reported.'],
      explain: `
        The finding is not "acceptance makes it hurt less". It is closer to "**people can do more with the same hurt**".

        That is what the two dials showed: the feeling did what it did, and the room for everything else grew.
      `,
    },
    {
      id: 'steps',
      type: 'info',
      title: 'Making room, step by step',
      text: `
        How ACT therapists commonly teach it, in this course's words:

        1. **Notice** where the feeling is in the body.
        2. **Name** it: "here is anxiety", "this is an urge to leave".
        3. **Breathe round it**, as if giving it space. Not to push it out.
        4. **Let it be there**, as it is, for as long as it stays.
        5. **Turn back** to what you were doing, or to what matters next.

        Step 5 is what the other four are for. And this is not a way to relax: feeling calmer sometimes follows and is not the aim.
      `,
    },
    {
      id: 'try-urge',
      type: 'info',
      title: 'Try it: an urge that passes',
      text: `
        ${TRY_OPTIONAL} It takes under a minute, it is done in your head, and nothing is typed or checked.

        Pick something **${TRY_MILD}**: an itch you could scratch, or the urge to check your phone. If you would rather not use anything of your own, picture ${YUSUF} with an itch on his nose and follow along.

        For half a minute, do not obey it. Notice where it is. Watch whether it grows, holds steady or fades. Then do as you like.

        Watching an urge rise and fall without acting on it is known as "urge surfing", a name from the psychologist ${SOURCES.marlatt.cite}.

        ${TRY_NOT_THE_PLACE}
      `,
      cta: 'Continue',
    },
    {
      id: 'noor',
      type: 'fill',
      title: `${NOOR.name}, on Thursday`,
      text: `
        ${NOOR.name}, from lesson 1, ${NOOR.work}. In the weekly meeting she has ideas and says nothing. What she feels is ${NOOR.feeling}. Her old plan was to get confident first.

        **Complete the plan that ACT would suggest.**
      `,
      template: `${NOOR.name} does not have to [[like|*make room for|get rid of]] the pounding heart. She can be willing to have it [[until it goes away|*in order to speak|so that it stops]]. If she asks her question and her heart is still pounding, the plan has [[failed|*worked|been wasted]].`,
      hints: ['Willingness is not liking, and it is not a way to make a feeling leave. It is for the sake of doing something.'],
      explain: `
        Willingness is for the sake of something. For ${NOOR.name} that is ${NOOR.value}.

        So the test of the plan is whether she spoke, not what her heart did. Whether she does is still to come.
      `,
    },
    {
      id: 'lookalikes',
      type: 'info',
      title: 'Four things that pass for acceptance',
      text: `
        | What it looks like | What it is |
        |---|---|
        | "There is no point. I will always be like this" | **Resignation**: giving up on what matters |
        | Sitting it out with a clenched jaw | **Gritted teeth**: still a fight with the feeling |
        | Going over and over how bad it feels | **Wallowing**: absorbed in the feeling, with nothing done |
        | "I accept it", then checking whether it has gone | **A trick**: the old fight in new clothes |

        A test for the last one: if you are accepting it in order to get rid of it, it is not acceptance.

        And none of the four is something a person is failing at. They are what most of us were taught to do with feelings.
      `,
    },
    {
      id: 'not',
      type: 'bucket',
      review: true,
      title: 'Willingness, or a lookalike?',
      gen: (rng) => {
        const yes = rng.sample(WILLING_YES, 3);
        const no = rng.sample(WILLING_NO, 3);
        return {
          text: `
            In ACT, **willingness** means making room for a feeling as it is, in order to do something that matters. Giving up, gritting your teeth, wallowing, trying to like the feeling, and "accepting" it so that it will leave are all something else.

            **Sort these six.**
          `,
          buckets: NOT_BUCKETS,
          items: rng.shuffle([
            ...yes.map((text) => ({ text, bucket: 0, why: 'The feeling is allowed to be there, and the thing that matters gets done. That is willingness.' })),
            ...no.map((o) => ({ text: o.text, bucket: 1, why: o.why })),
          ]),
          hints: ['Two questions for each one. Is the feeling being allowed to be there, as it is? And is something that matters getting done?'],
          explain: `Willingness: ${yes.map((t) => `"${t}"`).join('; ')}. In each, the feeling stays and the person acts. The other three leave out one half or the other: the feeling is still being fought, or nothing that matters is being done.`,
        };
      },
    },
    {
      id: 'reflect',
      type: 'reflect',
      personal: true,
      title: 'In your own words',
      text: `
        A friend hears about this lesson and says: "So ACT just tells people to put up with things."

        **What would you say back, in a sentence or two?** Thinking it is enough. Nothing you write here is checked or kept.
      `,
      model: `
        One way to put it: "No. It is about feelings, not situations. If something in your life is wrong, ACT says change it. What it adds is that you do not have to win a fight with your own nerves first."

        Making room is for the sake of acting, and it never means liking the feeling or ignoring a symptom that needs a doctor.

        ${CARE_CLAUSE}
      `,
    },
  ],
  recap: [
    'In ACT, **acceptance** or **willingness** is making room for a feeling, sensation or urge, as it is, for the sake of something that matters. It is something you do, and you can do it while disliking the feeling.',
    'It is about what happens inside the skin. It never means putting up with mistreatment, abuse, discrimination, danger or a situation that can be changed, and it never means ignoring a symptom that needs a doctor.',
    'A feeling is made of sensations, an urge and a thought. Sensations and urges that are not fought often rise, crest and fall: often, not always.',
    'The pain that comes with caring is **clean discomfort**. The struggle added on top is **dirty discomfort**. Willingness puts down the second and leaves the first as it is.',
    'In laboratory tests, people told to accept a feeling were more willing to carry on and kept going longer. They did not reliably report less pain: they could do more with the same hurt.',
  ],
  next: 'Next: where attention goes when it is not here, and the skill of bringing it back on purpose.',
};
