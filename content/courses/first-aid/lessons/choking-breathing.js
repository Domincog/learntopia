// First Aid: When Minutes Matter · Lesson 4 · When Someone Cannot Breathe
//
// Driving question: three emergencies can close off a person's breathing within minutes. How do you
// tell them apart, and what is the specific first action for each?
// Sources: the "lesson 4" table in ../helpers.js (ERC 2025 First Aid, AHA 2025, AHA/ARC 2024 First Aid,
// RCUK 2025, national asthma and allergy bodies).
//
// Every step is tone: 'sober'.
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/first-aid/index.js';
import { CHOKING_STEPS, BACK_BLOWS, ABDOMINAL_THRUSTS, CHOKING_ACTIONS, CHOKING_CASES, SECOND_DOSE_MINUTES, BREATHING_ACTIONS, BREATHING_CASES } from '../helpers.js';

/**
 * Where back blows land, on the published drawing of the skeleton seen from behind (`blows-where`).
 * ERC 2025 and AHA 2025: between the shoulder blades, with the heel of the hand. The outlines follow the
 * bones printed in the drawing: the gap between the inner edges of the two shoulder blades, each blade,
 * the neck above the shoulders and the back below the lowest ribs.
 */
const BLOW_SPOTS = [
  { id: 'between', x: 0.496, y: 0.39, label: 'Between the shoulder blades', shape: [[0.345, 0.262], [0.635, 0.262], [0.636, 0.312], [0.658, 0.377], [0.676, 0.448], [0.688, 0.49], [0.7, 0.505], [0.276, 0.505], [0.292, 0.473], [0.299, 0.435], [0.314, 0.383], [0.34, 0.319]] },
  { id: 'blade-left', x: 0.22, y: 0.36, label: 'Shoulder blade', shape: [[0.08, 0.215], [0.14, 0.21], [0.3, 0.252], [0.327, 0.262], [0.336, 0.29], [0.33, 0.319], [0.304, 0.383], [0.289, 0.435], [0.282, 0.474], [0.264, 0.506], [0.229, 0.517], [0.205, 0.493], [0.179, 0.435], [0.154, 0.37], [0.125, 0.31], [0.085, 0.27]] },
  { id: 'blade-right', x: 0.76, y: 0.36, label: 'Shoulder blade', shape: [[0.895, 0.218], [0.85, 0.215], [0.69, 0.255], [0.652, 0.266], [0.644, 0.29], [0.646, 0.313], [0.668, 0.377], [0.686, 0.448], [0.696, 0.486], [0.729, 0.502], [0.765, 0.49], [0.8, 0.43], [0.83, 0.37], [0.855, 0.31], [0.895, 0.27]] },
  { id: 'neck', x: 0.496, y: 0.1, label: 'Neck', shape: [[0.36, 0], [0.64, 0], [0.64, 0.13], [0.6, 0.2], [0.4, 0.2], [0.36, 0.13]] },
  { id: 'low', x: 0.496, y: 0.88, label: 'Lower back', shape: [[0.25, 0.76], [0.75, 0.76], [0.8, 1], [0.2, 1]] },
];
const BLOW_SAYS = {
  'blade-left': 'Close. That is on a shoulder blade: come to the middle of the upper back, between the two.',
  'blade-right': 'Close. That is on a shoulder blade: come to the middle of the upper back, between the two.',
  neck: 'Too high: never strike the neck or the head. Aim between the shoulder blades.',
  low: 'Too low: that is the lower back. Back blows land higher, between the shoulder blades.',
};

/**
 * Four places on the published drawing of the skeleton seen from the front (`thrusts-where`). The fist for
 * an abdominal thrust goes in the midline, above the navel and well below the breastbone (ERC 2025;
 * AHA 2025). A skeleton has no navel: it lies about level with the top of the hip bones, so the accepted
 * point is in the midline just above that level and well below the tip of the breastbone (about 14 cm below
 * it, with the thigh bone of the drawing taken as 45 cm), where the first-aid manual drawing of
 * `teach-choke-where` puts its oval. Each place is an outline about a fist across (11 cm), so that the
 * labels hang just below the numbers and do not reach the next place down on a narrow screen.
 */
const THRUST_SPOTS = [
  { id: 'chest', x: 0.418, y: 0.15, label: 'Breastbone', alt: 'on the breastbone, in the middle of the chest', shape: [[0.464, 0.164], [0.437, 0.184], [0.399, 0.184], [0.372, 0.164], [0.372, 0.136], [0.399, 0.116], [0.437, 0.116], [0.464, 0.136]] },
  { id: 'side', x: 0.28, y: 0.29, label: 'Ribs', alt: 'on the lower ribs, to one side', shape: [[0.326, 0.304], [0.299, 0.324], [0.261, 0.324], [0.234, 0.304], [0.234, 0.276], [0.261, 0.256], [0.299, 0.256], [0.326, 0.276]] },
  { id: 'upper', x: 0.415, y: 0.363, label: 'Just above the navel', alt: 'in the midline, below the arch of the ribs and above the top of the hip bones', shape: [[0.461, 0.377], [0.434, 0.397], [0.396, 0.397], [0.369, 0.377], [0.369, 0.349], [0.396, 0.329], [0.434, 0.329], [0.461, 0.349]] },
  { id: 'lower', x: 0.413, y: 0.513, label: 'Lower abdomen', alt: 'in the midline, low down between the hip bones', shape: [[0.459, 0.527], [0.432, 0.547], [0.394, 0.547], [0.367, 0.527], [0.367, 0.499], [0.394, 0.479], [0.432, 0.479], [0.459, 0.499]] },
];

/**
 * Four places on the same drawing (`injector-site`). An auto-injector goes into the outer side of the
 * thigh, halfway between hip and knee (ERC 2025; device labels): in the drawing, beside the thigh bone
 * on the side away from the other leg, at the middle of its length. A skeleton shows no flesh: the outer
 * point is centred about 5 cm outside the bone. The inner point is on the other thigh, about 5 cm inside
 * its bone and a finger's breadth higher: the widget hangs a label below a mark at 0.72 or above and puts it
 * over a lower one, so the two labels stay apart on a narrow screen.
 */
const INJECTOR_SPOTS = [
  { id: 'arm', x: 0.135, y: 0.223, r: 0.045, label: 'Upper arm', alt: 'on an upper arm, halfway between shoulder and elbow' },
  { id: 'belly', x: 0.415, y: 0.42, r: 0.045, label: 'Abdomen', alt: 'on the abdomen, in the midline, level with the top of the hip bones' },
  { id: 'outer', x: 0.225, y: 0.731, r: 0.045, label: 'Outer thigh', alt: 'beside a thigh bone on the side away from the other leg, halfway between hip and knee' },
  { id: 'inner', x: 0.4725, y: 0.715, r: 0.045, label: 'Inner thigh', alt: 'between the two thigh bones, on the inner side of the other thigh, halfway between hip and knee' },
];

const steps = [
  {
    id: 'hook',
    type: 'choice',
    mode: 'predict',
    title: 'At the next table',
    text: `
      In a café a man starts coughing violently over his food. He is red in the face, his eyes
      are streaming, and between coughs he waves a hand to say he is all right.

      **What is the most helpful thing a bystander can do first?**
    `,
    options: [
      { text: 'Encourage him to keep coughing, and stay close', correct: true },
      { text: 'Hit him hard between the shoulder blades' },
      { text: 'Stand behind him and squeeze his abdomen' },
      { text: 'Give him a glass of water to wash it down' },
    ],
    columns: 1,
    explain: `
      **Let him cough.** A strong cough means air is moving, and it clears an airway better
      than any helper can. Back blows and abdominal thrusts are for the moment the cough *fails*.

      Choking is one of three emergencies that can close off a person's breathing in minutes.
      This lesson asks: **how do you tell them apart, and what is the first action for each?**
    `,
  },
  {
    id: 'teach-choke-signs',
    type: 'info',
    title: 'Is air still moving?',
    text: `
      Everything about choking turns on one question: can the person still move air?
      Ask them, "Are you choking?"

      - **Speech and a strong cough need air**, so someone who can do either is still breathing
        past the blockage. Air is moving: the choking is **mild**.
      - Silence is the danger sign: no voice, no working cough, at most a faint wheeze. The
        airway is blocked, or nearly: the choking is **severe**.
    `,
  },
  {
    id: 'mild-severe',
    type: 'bucket',
    title: 'Mild or severe?',
    text: `
      You ask, "Are you choking?" **Sort the signs** by what they tell you.
    `,
    buckets: ['Air is moving: mild', 'Airway blocked: severe'],
    items: [
      { text: 'Coughs loudly and forcefully', bucket: 0 },
      { text: 'Answers, "Yes, I\'m choking"', bucket: 0 },
      { text: 'Takes full breaths between coughs', bucket: 0 },
      { text: 'Cannot speak; only nods', bucket: 1 },
      { text: 'Tries to cough but no sound comes out', bucket: 1 },
      { text: 'Clutches the throat as the lips turn blue', bucket: 1 },
    ],
    explain: `
      A voice, a strong cough and a full breath all need air. No voice and no working cough mean
      severe choking, even if you can still hear a faint wheeze.
    `,
  },
  {
    id: 'teach-choke-steps',
    type: 'info',
    title: 'When the cough fails',
    text: `
      Back blows and abdominal thrusts are for the moment the cough fails. For an adult, or
      a child over one year old, the first aid goes in this order, from mild to worst case:

${CHOKING_STEPS.map((item, i) => `      ${i + 1}. ${item}`).join('\n')}

      Check after every blow whether the blockage has cleared. Babies under one need a different
      method (never abdominal thrusts), taught in classes.

      **If you are alone with them**, do not go to look for a phone first: shout for help and
      start the back blows. Make the call as soon as you can without stopping, with a phone on
      loudspeaker if you have one.
    `,
  },
  {
    id: 'choke-order',
    type: 'order',
    review: true,
    title: 'From mild to worst case',
    text: `
      An adult, or a child over one year old, is choking.
      **Put the first aid in order, from mild to worst case.**
    `,
    items: CHOKING_STEPS,
    labels: ['First', 'Worst case'],
    explain: `
      **Cough, back blows, abdominal thrusts, and CPR if they collapse.** Back blows are given
      with the heel of the hand between the shoulder blades, with the person leaning well
      forward. For abdominal thrusts, a fist goes just above the navel and is pulled sharply
      inwards and upwards.

      European guidelines say "up to ${BACK_BLOWS}" of each, American ones "${BACK_BLOWS} and ${ABDOMINAL_THRUSTS}": check after every blow whether the
      blockage has cleared. Do not feel blindly in the mouth with a finger: that can push the
      object deeper. Babies under one need a different method (back blows and chest thrusts,
      never abdominal thrusts), taught in classes.
    `,
  },
  {
    id: 'teach-choke-where',
    type: 'info',
    title: 'Where the hands go',
    text: `
      **Back blows** are given with the heel of the hand between the shoulder blades, with the
      person leaning well forward, so that anything dislodged falls out of the mouth.

      For **abdominal thrusts** you stand behind the person and reach round with both arms. A
      fist goes in the midline, just above the navel and well below the breastbone, and is
      pulled sharply inwards and upwards. The drawing, from a first-aid manual, shows that spot
      on the left and the grip from behind on the right.

      Late in pregnancy, or when you cannot reach round the person, the thrusts are given on the
      breastbone. In Australia and New Zealand chest thrusts are taught for everyone.
    `,
    figure: photo(MEDIA['abdominal-thrusts'], {
      alt: 'Two line drawings. On the left, the ribcage from the front, with a green oval in the midline above the navel and below the lower tip of the breastbone. On the right, a man stands behind another man who leans slightly forward, reaches round his waist and holds one fist in the other hand against the upper abdomen; a green arrow points inwards and upwards.',
      caption: 'Abdominal thrusts: the spot, and the grip from behind',
    }),
  },
  {
    id: 'blows-where',
    type: 'interact',
    title: 'Where back blows land',
    text: `
      Ines cannot speak or cough. You support her chest with one hand and lean her well
      forward, so that anything dislodged falls out of the mouth. On a real back the bones
      are hidden; this drawing of a skeleton, seen **from behind**, shows the two shoulder
      blades, the flat triangular bones on either side of the spine.

      **Put the marker where the heel of your other hand strikes.** Tap the drawing, or drag
      the marker.
    `,
    widget: photo(MEDIA['skeleton-back'], {
      alt: 'A drawing of the bones of the trunk, seen from behind: the spine down the middle, the ribs curving away from it on both sides, a flat triangular shoulder blade on each side of the upper back, and the hip bones at the bottom.',
      caption: 'The bones of the back, from behind: a drawing',
      creditLabel: 'Illustration',
      mode: 'point',
      start: [0.1, 0.92],
      hotspots: BLOW_SPOTS,
    }),
    check: (s) => {
      if (!s.point) return 'Tap the drawing to place the marker first.';
      if (s.picked === 'between') return true;
      return BLOW_SAYS[s.picked] || 'That is off the spot. Aim for the middle of the upper back, between the shoulder blades.';
    },
    solution: { picked: 'between' },
    explain: `
      **Between the shoulder blades**, with the heel of the hand: up to ${BACK_BLOWS} sharp blows, checking
      after each whether the blockage has come out. Leaning the person forward matters as much
      as the blow.
    `,
  },
  {
    id: 'thrusts-where',
    type: 'interact',
    title: 'Where abdominal thrusts go',
    text: `
      Five back blows have not cleared it. You stand behind Ines and reach round her with both
      arms. This drawing of a skeleton is seen **from the front**: the breastbone runs down the
      middle of the chest, and the ribs arch away from its lower end. The navel, which a
      skeleton does not show, lies about level with the top of the hip bones.

      **Tap the point where your fist goes for an abdominal thrust.**
    `,
    widget: photo(MEDIA['skeleton-front'], {
      alt: 'A drawing of a skeleton from the shoulders to the knees, seen from the front, with four numbered points: one on the breastbone, one on the lower ribs at the side, one in the midline below the arch of the ribs and above the top of the hip bones, and one low down between the hip bones.',
      caption: 'A skeleton from the front: a drawing',
      creditLabel: 'Illustration',
      hotspots: THRUST_SPOTS,
    }),
    check: (s) => s.picked === 'upper'
      || (s.picked === 'chest' ? 'That is the breastbone: the place for chest compressions. The fist for an abdominal thrust goes lower, in the soft part below the ribs.'
        : s.picked === 'lower' ? 'Too low: a thrust there pushes on the bowel and the bladder, not up under the diaphragm.'
          : s.picked === 'side' ? 'That is on the ribs. A thrust there cannot push the diaphragm up, and could break a rib.'
            : 'Tap one of the four numbered points.'),
    solution: { picked: 'upper' },
    explain: `
      **In the midline, just above the navel and well below the breastbone.** A sharp pull inwards
      and upwards drives the diaphragm up against the lungs, and the air squeezed out of them
      acts like a cough from below. (The diaphragm is the sheet of muscle under the lungs.)

      Late in pregnancy, or when you cannot reach round the person, the thrusts are given on the
      breastbone. In Australia and New Zealand chest thrusts are taught for everyone.
    `,
  },
  {
    id: 'choke-who',
    type: 'choice',
    title: 'What does this person need?',
    gen: (rng) => {
      const c = rng.pick(CHOKING_CASES);
      return {
        text: `
          ${c.who} ${c.story}

          **What do you do?**
        `,
        options: Object.keys(CHOKING_ACTIONS).map((key) => ({ text: CHOKING_ACTIONS[key], correct: key === c.action })),
        shuffle: false,
        columns: 1,
        hints: ['Can the person cough or speak? Are they responsive?'],
        explain: `
          ${c.why}

          Anyone who has been given abdominal thrusts should be checked by a health professional
          afterwards, even if they feel fine: the thrusts can cause injuries inside. And if you
          are in any doubt about how well a choking person is breathing, have the emergency
          number called.
        `,
      };
    },
  },
  {
    id: 'ana-what',
    type: 'info',
    title: 'An allergy that takes over the whole body',
    text: `
      **Anaphylaxis** is a severe allergic reaction. Within minutes of a sting, a food or a
      medicine, the immune system's alarm chemicals flood the body: the airways swell and
      narrow, and blood vessels widen and leak, so the blood pressure falls.

      **Adrenaline** (also called epinephrine) reverses both. Most people at risk carry it in
      an **auto-injector**, as in the picture: one measured dose through a spring-loaded needle.
      Some now carry a nasal spray instead, which goes into one nostril.

      You recognise anaphylaxis by what it threatens: the **airway** (a swollen tongue, a hoarse
      voice), the **breathing** (wheezing, a struggle to breathe) or the **circulation**
      (feeling faint, pale and clammy). The immune system is the body's defence against germs,
      and the circulation is the flow of blood round the body.
    `,
    figure: photo(MEDIA['auto-injector'], {
      alt: 'A pen-shaped device about the length of a hand, lying on its side: a yellow cap at one end, a white printed label along the barrel with a small clear window in the middle, and a black tip at the other end.',
      caption: 'One brand of adrenaline auto-injector. Others are laid out differently: follow the label',
      mode: 'label',
      hotspots: [
        { id: 'cap', x: 0.065, y: 0.47, r: 0.07, label: 'Safety cap: pulled off first' },
        { id: 'window', x: 0.54, y: 0.44, r: 0.05, label: 'Window: shows the medicine' },
        { id: 'tip', x: 0.915, y: 0.47, r: 0.07, label: 'Needle end: against the thigh' },
      ],
    }),
  },
  {
    id: 'ana-signs',
    type: 'multi',
    title: 'Recognising it',
    text: `
      A few itchy bumps or a runny nose are an ordinary allergy. Anaphylaxis comes on fast and
      threatens the **airway**, the **breathing** or the **circulation**.

      **Which of these, starting minutes after a bee sting, point to anaphylaxis? Select all
      that apply.**
    `,
    options: [
      { text: 'A swollen tongue and a hoarse voice', correct: true },
      { text: 'Wheezing and a struggle to breathe', correct: true },
      { text: 'Feeling faint, pale and clammy', correct: true },
      { text: 'A small red, sore lump where the sting went in, and nothing else', why: 'A local reaction at the sting is normal. Anaphylaxis affects the airway, the breathing or the circulation.' },
    ],
    columns: 1,
    explain: `
      **Sudden, and affecting airway, breathing or circulation.** There is often a rash or
      flushed, swollen skin as well, but not always, so do not wait for one.

      If in doubt, treat it as anaphylaxis: adrenaline given when it was not needed does far
      less harm than adrenaline given too late.
    `,
  },
  {
    id: 'teach-ana-aid',
    type: 'info',
    title: 'What to do',
    text: `
      Someone is having a severe allergic reaction and has an adrenaline auto-injector:

      - Have the emergency number called, with the word "anaphylaxis", and use the
        auto-injector **straight away**. The injection must not wait for the call to finish:
        with two people, one does each.
      - It is pressed into the **outer middle of the thigh**, halfway between hip and knee
        (the green area in the picture), and works through clothing.
      - Help the person to **lie down with the legs raised**; someone who is struggling to
        breathe may need to sit up.
      - If they are no better after about **${SECOND_DOSE_MINUTES} minutes**, a second auto-injector can be used.

      Brands differ in colour, details and timing. Every device prints its steps on the label.
    `,
    figure: photo(MEDIA['adrenaline-site'], {
      alt: 'A drawing of the muscles of the front of a thigh, with a grid that divides it into thirds from hip to knee and into an inner and an outer half. The outer half of the middle third is shaded green and labelled "Outer middle third of thigh"; the long muscle beneath it is labelled "Vastus lateralis".',
      caption: 'Where an auto-injector is pressed in',
    }),
  },
  {
    id: 'injector-site',
    type: 'interact',
    review: true,
    title: 'Where the injection goes',
    text: `
      Hana has been stung by a wasp. Her tongue is swelling and she feels faint. She hands you
      her adrenaline auto-injector.

      Someone is calling the emergency number. This skeleton is shown from the front.
      The thigh bone runs from the hip to the knee.

      **Tap the place where an auto-injector is used.**
    `,
    widget: photo(MEDIA['skeleton-front'], {
      alt: 'A drawing of a skeleton from the shoulders to the knees, seen from the front, with four numbered points: one on an upper arm, one on the abdomen between the ribs and the hip bones, and two halfway between hip and knee: one beside a thigh bone on its outer side, away from the other leg, and one between the two thigh bones, on the inner side of the other thigh.',
      caption: 'A skeleton from the front: a drawing',
      creditLabel: 'Illustration',
      hotspots: INJECTOR_SPOTS,
    }),
    check: (s) => s.picked === 'outer'
      || (s.picked === 'arm' ? 'Many vaccines go into the upper arm, but an auto-injector does not: the muscle there is smaller.'
        : s.picked === 'belly' ? 'Not the abdomen. The medicine has to go into a large muscle.'
          : s.picked === 'inner' ? 'Right limb, wrong side: large blood vessels and nerves run down the inner thigh. Use the outer side.'
            : 'Tap one of the four numbered points.'),
    solution: { picked: 'outer' },
    explain: `
      **The outer side of the thigh, halfway between hip and knee.** The muscle there is large
      and absorbs the adrenaline quickly, and no large vessel or nerve is in the way. The
      injection goes straight through clothing; there is no need to undress the person.
    `,
  },
  {
    id: 'ana-fill',
    type: 'fill',
    review: true,
    title: 'What to do',
    text: `
      Someone is having a severe allergic reaction and has an adrenaline auto-injector.
      **Complete the first aid.**
    `,
    template: `
      Have the emergency number called, with the word "anaphylaxis", and use the auto-injector straight away.

      It is pressed into the [[inner|*outer|back of the]] middle of the thigh, and works through clothing.

      Help the person to [[stand up and walk about|sit on a high stool|*lie down with the legs raised]]; someone who is struggling to breathe may need to sit up.

      If they are no better after about [[*${SECOND_DOSE_MINUTES} minutes|an hour|10 seconds]], a second auto-injector can be used.
    `,
    explain: `
      **Call, outer thigh at once, lie down.** The injection must not wait for the call to
      finish: with two people, one does each. The big muscle on the outside of the thigh
      absorbs the medicine quickly, and no large blood vessel or nerve lies in the way. Lying down with the
      legs raised keeps blood flowing to the heart and brain: standing up suddenly can make a
      person collapse.

      They need hospital even if they recover, because the reaction can return. Antihistamine
      tablets do not treat anaphylaxis and must never delay the adrenaline. Guidelines differ on
      small points, such as whether a second dose comes after 5 minutes or somewhat later
      (5 to 15 minutes on some labels).
    `,
  },
  {
    id: 'teach-asthma',
    type: 'info',
    title: 'An asthma attack',
    text: `
      In **asthma** the small airways of the lungs tighten, swell and fill with mucus, so
      breathing out becomes slow, wheezy work. People with asthma usually carry a **reliever
      inhaler** that relaxes the airways within minutes.

      **Upright, reliever, calm, and a low threshold for calling.**

      - Upright, the chest and the diaphragm have room to work. Lying flat makes breathing harder.
      - A spacer (a tube that holds the puff) gets more medicine into the lungs.
      - An attack can worsen quickly, so someone needs to be there to see it and to call.
      - Call at once if the person has no inhaler, cannot finish a sentence, is getting worse,
        or their lips look blue.
    `,
    figure: photo(MEDIA['asthma-airways'], {
      alt: 'Two labelled drawings of a small airway that branches into air sacs, with bands of muscle wrapped round it. "Before an asthma episode" the airway is wide open. "After an asthma episode" the muscles around the airway contract, the airways swell and fill with mucus, and the passage for air is much narrower.',
      caption: 'Small airways, before and after an asthma attack starts',
    }),
  },
  {
    id: 'asthma',
    type: 'bucket',
    title: 'What helps?',
    text: `
      Lucía, 15, has asthma and is having an attack.
      **Sort what helps from what does not.**
    `,
    buckets: ['Helps', 'Does not help'],
    items: [
      { text: 'Sitting upright, leaning slightly forward', bucket: 0 },
      { text: 'Her own reliever inhaler, through a spacer if she has one', bucket: 0 },
      { text: 'Staying with her and speaking calmly', bucket: 0 },
      { text: 'Calling the emergency number if the inhaler is not helping', bucket: 0 },
      { text: 'Lying her flat on her back', bucket: 1, why: 'Lying flat makes breathing harder. Upright, the chest and the diaphragm have room to work.' },
      { text: 'Breathing into a paper bag', bucket: 1, why: 'That is an old remedy for over-breathing, not for asthma, and it cuts down the oxygen she gets.' },
      { text: 'Leaving her alone to rest', bucket: 1, why: 'An attack can worsen quickly. Someone needs to be there to see it and to call.' },
    ],
    explain: `
      **Upright, reliever, calm, and a low threshold for calling.**

      How many puffs, and how often, depends on the inhaler, the country and her own action plan.
      For a blue reliever, British advice is one puff every 30 to 60 seconds, up to ten. For an AIR
      or MART inhaler (a newer kind that combines two medicines), it is one puff every 1 to 3
      minutes, up to six.
    `,
  },
  {
    id: 'drowning',
    type: 'choice',
    title: 'Pulled from the water',
    text: `
      A boy is lifted out of a swimming pool, unresponsive and not breathing normally.
      The emergency number has been called. After drowning the heart stops because the body
      has run out of oxygen.

      **How does this differ from the cardiac arrest of lesson 2?**
    `,
    options: [
      { text: 'Rescue breaths matter more here, because the cause is a lack of oxygen', correct: true },
      { text: 'The water must be drained from his lungs before anything else', why: 'Trying to drain water wastes time and does not help. What he needs is air and compressions.' },
      { text: 'CPR is pointless after drowning', why: 'People, children especially, have recovered after long CPR following drowning. It is very much worth doing.' },
    ],
    columns: 1,
    explain: `
      After drowning the heart stops because the body has run out of **oxygen**, so guidelines
      ask trained rescuers to give rescue breaths as well as compressions. If you have not been
      trained, follow the call-taker: compressions alone are still far better than nothing.

      And before any of that: **do not jump in** unless you are trained to. Reach with a pole, or
      throw something that floats.
    `,
  },
  {
    id: 'which',
    type: 'choice',
    review: true,
    title: 'Which emergency?',
    gen: (rng) => {
      const c = rng.pick(BREATHING_CASES);
      return {
        text: `
          ${c.story}

          **What is happening, and what is the first aid?**
        `,
        options: Object.keys(BREATHING_ACTIONS).map((key) => ({ text: BREATHING_ACTIONS[key], correct: key === c.kind })),
        shuffle: false,
        columns: 1,
        hints: ['Look at how it began: while eating? after a sting, a food or a medicine? in someone known to have asthma?'],
        explain: `
          ${c.why}

          - **Choking:** sudden and silent, usually while eating.
          - **Anaphylaxis:** minutes after a trigger, with swelling, wheeze or faintness, often a rash.
          - **Asthma:** wheeze and breathlessness in someone with asthma.

          If someone has both asthma and a serious allergy and you cannot tell which this is, their
          adrenaline comes first, then the reliever inhaler.
        `,
      };
    },
  },
  {
    id: 'try',
    type: 'info',
    title: 'This week',
    text: `
      Each of the three has one specific first action: **back blows** for a blocked airway,
      **adrenaline** for anaphylaxis, the **reliever inhaler** for asthma. In all three, call
      early if it is not clearly getting better.

      **Something to try this week, if you like:** if someone close to you carries an
      auto-injector or an inhaler, ask them to show you where they keep it and how it works.
      Most people are glad to be asked, and many auto-injector brands offer a practice pen
      with no needle.
    `,
  },
];

/** Every step of this course speaks of people in danger: plain feedback, no cheering. */
const sober = (list) => list.map((step) => ({ ...step, tone: 'sober' }));

export default {
  id: 'choking-breathing',
  steps: sober(steps),
  recap: [
    '**Choking:** if they can cough, let them cough. If they cannot cough or speak: back blows, then abdominal thrusts, and CPR if they become unresponsive.',
    '**Anaphylaxis:** have help called and give the adrenaline auto-injector into the outer thigh at once; lie them down with the legs raised.',
    '**Asthma attack:** sit upright, use their own reliever inhaler, and call if it is not helping.',
    'In all three, the call goes out early: these emergencies can worsen within minutes.',
  ],
  next: 'Next: injuries you can see. What to do about serious bleeding, burns, and bones that may be broken.',
};
