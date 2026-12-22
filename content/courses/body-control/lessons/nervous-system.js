// The Body II: Control, Defence and Movement · Lesson 1 · Wired
//
// Driving question: why does your hand leave a hot pan before you feel the pain?
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/body-control/index.js';
import { DISCLAIMER, NERVE, NERVE_PATHS, NERVE_FIBRES, SYNAPSE_STEPS, BRAIN, AUTONOMIC, REFLEX_FIGURE, tidyNum, grouped } from '../helpers.js';

const BRAIN_IDS = Object.keys(BRAIN);

/** The published drawing of a neuron, which prints the names of its parts; used by the two steps about those parts. */
const NEURON_PICTURE = photo(MEDIA.neuron, {
  alt: 'A labelled drawing of a nerve cell, lying from left to right: branching dendrites around a cell body with a nucleus, then one long axon wrapped in a row of myelin segments with small gaps between them, ending in a spray of fine branches labelled axon terminal.',
  caption: 'A neuron with a myelinated axon: a simplified drawing',
  creditLabel: 'Illustration',
});

/**
 * The six parts of the brain, outlined on the published drawing "brain-lobes" (a brain seen from its
 * left side, each part printed in its own colour). Every outline was traced on that picture, just
 * inside the printed edge of the coloured area.
 */
const BRAIN_SHAPES = {
  'frontal-lobe': { x: 0.22, y: 0.36, color: 'orange', alt: 'the large front part of the brain',
    shape: [[0.51, 0.08], [0.42, 0.075], [0.32, 0.095], [0.22, 0.145], [0.13, 0.205], [0.07, 0.275], [0.04, 0.36], [0.04, 0.46], [0.065, 0.555], [0.12, 0.62], [0.18, 0.65], [0.22, 0.65], [0.235, 0.6], [0.27, 0.545], [0.32, 0.5], [0.38, 0.465], [0.405, 0.45], [0.415, 0.38], [0.44, 0.28], [0.475, 0.19]] },
  'parietal-lobe': { x: 0.6, y: 0.25, color: 'red', alt: 'the upper part of the brain, behind the front part',
    shape: [[0.53, 0.08], [0.6, 0.085], [0.68, 0.135], [0.745, 0.19], [0.79, 0.245], [0.765, 0.3], [0.735, 0.37], [0.715, 0.44], [0.71, 0.47], [0.66, 0.445], [0.6, 0.41], [0.545, 0.38], [0.5, 0.395], [0.46, 0.425], [0.415, 0.45], [0.425, 0.38], [0.45, 0.28], [0.485, 0.19]] },
  'temporal-lobe': { x: 0.45, y: 0.58, color: 'green', alt: 'the long part low on the side of the brain',
    shape: [[0.405, 0.46], [0.46, 0.43], [0.5, 0.4], [0.54, 0.385], [0.6, 0.415], [0.66, 0.45], [0.708, 0.48], [0.7, 0.56], [0.7, 0.628], [0.62, 0.665], [0.56, 0.688], [0.5, 0.7], [0.46, 0.71], [0.43, 0.74], [0.395, 0.77], [0.35, 0.78], [0.29, 0.765], [0.245, 0.72], [0.23, 0.665], [0.24, 0.61], [0.27, 0.555], [0.32, 0.51], [0.37, 0.475]] },
  'occipital-lobe': { x: 0.81, y: 0.47, color: 'blue', alt: 'the part at the very back of the brain',
    shape: [[0.8, 0.25], [0.83, 0.29], [0.865, 0.36], [0.895, 0.44], [0.905, 0.52], [0.895, 0.585], [0.865, 0.628], [0.835, 0.638], [0.8, 0.628], [0.76, 0.62], [0.72, 0.622], [0.708, 0.585], [0.708, 0.53], [0.718, 0.475], [0.73, 0.43], [0.75, 0.37], [0.778, 0.3]] },
  cerebellum: { x: 0.7, y: 0.76, color: 'violet', alt: 'the finely ridged part underneath, at the back',
    shape: [[0.52, 0.71], [0.56, 0.698], [0.62, 0.675], [0.7, 0.64], [0.76, 0.63], [0.815, 0.64], [0.825, 0.67], [0.822, 0.72], [0.805, 0.775], [0.77, 0.82], [0.72, 0.855], [0.66, 0.878], [0.6, 0.882], [0.565, 0.868], [0.542, 0.84], [0.538, 0.815], [0.522, 0.795], [0.52, 0.75]] },
  brainstem: { x: 0.475, y: 0.76, color: 'teal', alt: 'the stalk that leads down from the underside of the brain',
    shape: [[0.435, 0.735], [0.46, 0.717], [0.495, 0.708], [0.512, 0.725], [0.513, 0.76], [0.512, 0.79], [0.528, 0.812], [0.535, 0.845], [0.56, 0.87], [0.595, 0.885], [0.625, 0.89], [0.645, 0.915], [0.67, 0.95], [0.64, 0.962], [0.615, 0.95], [0.585, 0.91], [0.555, 0.875], [0.525, 0.842], [0.508, 0.812], [0.485, 0.812], [0.46, 0.797], [0.44, 0.772]] },
};
/** The same six parts as hotspots: the name from the BRAIN table, and what the part mainly does as its note. */
const BRAIN_SPOTS = BRAIN_IDS.map((id) => ({ id, label: BRAIN[id][0], note: `Deals mainly with ${BRAIN[id][1]}.`, ...BRAIN_SHAPES[id] }));
/**
 * Three parts outlined on the published drawing "brain-section" (a brain cut down the middle), traced on
 * that picture. The band of fibres is outlined only where both of its edges are printed; the brainstem
 * outline stops where the stalk narrows, because the drawing prints no border between it and the spinal cord.
 */
const SECTION_SPOTS = [
  { id: 'bridge', x: 0.47, y: 0.205, color: 'orange', label: 'The bridge of fibres between the two halves', alt: 'a thick curved band in the middle of the brain',
    shape: [[0.262, 0.288], [0.262, 0.262], [0.272, 0.24], [0.29, 0.218], [0.315, 0.203], [0.35, 0.192], [0.4, 0.184], [0.45, 0.176], [0.5, 0.171], [0.54, 0.174], [0.562, 0.184], [0.588, 0.208], [0.62, 0.232], [0.66, 0.254], [0.698, 0.276], [0.722, 0.302], [0.733, 0.328], [0.733, 0.345], [0.722, 0.357], [0.7, 0.361], [0.682, 0.352], [0.662, 0.335], [0.645, 0.31], [0.625, 0.285], [0.6, 0.262], [0.565, 0.243], [0.52, 0.233], [0.47, 0.232], [0.43, 0.24], [0.395, 0.256], [0.372, 0.278], [0.36, 0.3], [0.33, 0.312], [0.295, 0.308]] },
  { id: 'cerebellum', x: 0.77, y: 0.55, color: 'violet', label: 'Cerebellum', alt: 'a finely folded part under the back of the brain',
    shape: [[0.642, 0.46], [0.655, 0.44], [0.675, 0.423], [0.705, 0.412], [0.74, 0.42], [0.775, 0.428], [0.805, 0.447], [0.84, 0.468], [0.862, 0.485], [0.882, 0.52], [0.886, 0.548], [0.876, 0.585], [0.852, 0.61], [0.82, 0.63], [0.78, 0.642], [0.74, 0.648], [0.7, 0.647], [0.668, 0.632], [0.652, 0.61], [0.647, 0.575], [0.657, 0.54], [0.668, 0.52], [0.65, 0.5], [0.64, 0.48]] },
  { id: 'brainstem', x: 0.53, y: 0.52, color: 'teal', label: 'Brainstem', alt: 'a stalk leading down from the middle of the brain',
    shape: [[0.468, 0.422], [0.482, 0.407], [0.505, 0.403], [0.528, 0.41], [0.545, 0.432], [0.563, 0.46], [0.582, 0.495], [0.596, 0.535], [0.605, 0.575], [0.608, 0.615], [0.605, 0.655], [0.597, 0.695], [0.535, 0.695], [0.537, 0.678], [0.522, 0.665], [0.517, 0.645], [0.525, 0.622], [0.5, 0.615], [0.478, 0.6], [0.46, 0.572], [0.45, 0.54], [0.45, 0.5], [0.458, 0.482], [0.468, 0.47], [0.464, 0.448]] },
  { id: 'cord', x: 0.535, y: 0.87, r: 0.05, label: 'Spinal cord', alt: 'the long cord that continues downwards' },
];
const BRAIN_ALT = 'A drawing of a brain seen from its left side, each part printed in its own colour and named: the frontal lobe at the front, the parietal lobe behind it at the top, the occipital lobe at the back, the temporal lobe low on the side, the finely ridged cerebellum underneath at the back, and the brain stem leading down from the underside.';
const BRAIN_CAPTION = 'The brain from its left side: a simplified textbook drawing';
const IMPULSE = { type: 'nerve-impulse', threshold: 4, speeds: { bare: NERVE.slowSpeed, myelin: NERVE.fastSpeed } };

const NERVES_PICTURE = photo(MEDIA['nervous-system'], {
  alt: 'A diagram of a whole body facing the viewer. The brain and the spinal cord, which runs down the middle of the back from the brain to just below the ribs, are drawn in yellow. Blue nerves branch from them into the face, the trunk, both arms and both legs, down to the fingers and toes. Boxes at the sides name the parts in print: the cerebrum, cerebellum, brainstem and spinal cord, and many single nerves.',
  caption: 'Brain and spinal cord (yellow) and the nerves that branch from them (blue): a diagram',
  creditLabel: 'Diagram',
});

export default {
  id: 'nervous-system',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Faster than thought',
      text: `
        ${DISCLAIMER}

        Your fingertips brush a very hot pan. Two things happen: your hand
        **jerks away**, and you **feel the pain**. Which comes first?
      `,
      shuffle: false,
      options: [
        { text: 'The pain comes first, and makes you pull away' },
        { text: 'The hand moves first; the pain arrives afterwards', correct: true },
        { text: 'Both at exactly the same instant' },
      ],
      explain: `
        The hand moves first. By the time you feel anything, your arm is
        already on its way. To see how that can be, we need to know how fast
        signals travel in the body, and where they go.
      `,
    },
    {
      id: 'reaction-test',
      type: 'interact',
      graded: false,
      title: 'Time yourself',
      text: `
        First, a measurement. **Tap the pad the moment it changes.** Five
        goes.

        Nothing rides on your score, and if you would rather not do it,
        press *Show sample results instead*.
      `,
      widget: { type: 'reaction-timer', rounds: 5, typical: NERVE.reaction, alt: 'A reaction-time test: a pad that changes after a random wait, and a list of the times measured.' },
      check: (s) => s.done || 'Finish the five goes, or press "Show sample results instead".',
      solution: { done: true },
      explain: `
        Most people land between **${NERVE.reaction[0]} and ${NERVE.reaction[1]} milliseconds**: about a quarter
        of a second. A millisecond (ms) is a thousandth of a second.

        Nobody gets near zero, however hard they try. Light has to be turned
        into nerve signals in the eye, the brain has to notice the change and
        order a movement, and the order has to reach the finger. All of that
        takes time.
      `,
    },
    {
      id: 'teach-neuron',
      type: 'info',
      title: 'The cell that carries the signal',
      text: `
        A nerve cell is a **neuron**. Your brain has about **86 billion**
        of them, and some in your legs are a metre long. A signal passes
        through a neuron in one direction only:

        - branching **dendrites** collect incoming signals
        - the **cell body** keeps the cell alive
        - one long **axon** carries the signal away
        - a fatty **myelin sheath** insulates the axon, which lets the
          signal travel far faster
        - the **axon endings** pass the signal on to the next cell

        In the drawing the signal runs from left to right, and the axon
        endings are labelled *axon terminal*. What we call a *nerve* is a
        bundle of thousands of axons, like wires in a cable.
      `,
      figure: NEURON_PICTURE,
    },
    {
      id: 'neuron-parts',
      type: 'match',
      title: 'Four parts, four jobs',
      text: '**Match each part of a neuron to its job.**',
      pairs: [
        ['Dendrites', 'Collect incoming signals'],
        ['Axon', 'Carries the signal away'],
        ['Myelin sheath', 'Insulates the fibre'],
        ['Axon endings', 'Pass the signal on'],
      ],
      explain: `
        Signals come in through the branching **dendrites** and leave along
        the single long **axon**, never the other way: a neuron is a
        one-way street.
      `,
    },
    {
      id: 'example-travel-time',
      type: 'info',
      title: 'How fast is a nerve signal?',
      text: `
        A signal runs along a nerve fibre at a steady speed that depends
        on the fibre: about **${NERVE.fastSpeed} metres per second** on the fastest
        fibres, which are wrapped in myelin, and as little as
        **${NERVE.slowSpeed} metre per second** on the slowest, which are bare.

        So the time for a journey is **distance ÷ speed**. The journeys
        are long: from the big toe up the nerves of the leg to the **spinal
        cord**, the thick cable of nerve tissue inside the backbone, is about
        ${tidyNum(NERVE_PATHS[1][1])} m in a tall adult.

        :::example A worked example
        A signal has **0.6 m** to travel, along a fibre that carries it at
        **30 metres per second**.

        - Time = distance ÷ speed. We want milliseconds, and one second is
          1,000 ms, so multiply by 1,000 **first**: 0.6 × 1,000 = 600.
        - Then divide by the speed: 600 ÷ 30 = **20 ms**. (That is 0.02
          seconds.)
        :::
      `,
      figure: NERVES_PICTURE,
    },
    {
      id: 'travel-time',
      type: 'numeric',
      title: 'How long is the journey?',
      gen: (rng) => {
        let path;
        let fibre;
        do { path = rng.pick(NERVE_PATHS); fibre = rng.pick(NERVE_FIBRES); } while (!Number.isInteger(Math.round((path[1] / fibre[1]) * 1e6) / 1e3));
        const [where, metres] = path;
        const [kind, speed] = fibre;
        const ms = Math.round((metres / speed) * 1000);
        return {
          text: `
            A nerve signal travels ${where}: **${tidyNum(metres)} m**. It runs along
            ${kind} at **${speed} metres per second**.

            **How many milliseconds does the journey take?** (1 second = 1,000 ms)
          `,
          answer: ms,
          unit: 'ms',
          wrong: [
            [metres / speed, 'That is the time in seconds. Multiply by 1,000 to get milliseconds.'],
            [metres * speed, 'Time is distance divided by speed, not multiplied by it.'],
          ],
          hints: ['Time = distance ÷ speed. To avoid small decimals, multiply the distance by 1,000 first: the answer then comes out in milliseconds.', `${tidyNum(metres)} × 1,000 = ${grouped(metres * 1000)}. Now divide by ${speed}.`],
          explain: `
            ${tidyNum(metres)} × 1,000 = ${grouped(metres * 1000)}, and ${grouped(metres * 1000)} ÷ ${speed} = **${ms} ms**.

            So the wiring is quick. Of a ${NERVE.reaction[0]} to ${NERVE.reaction[1]} ms reaction, the journeys along
            nerves take only a small share. Most of the time goes on the
            *handovers* between nerve cells, and the brain uses a great many
            of them to make a decision.
          `,
        };
      },
    },
    {
      id: 'impulse-lab',
      type: 'interact',
      graded: false,
      title: 'Poke a neuron',
      text: `
        Here is one neuron with a recorder on its axon. **Set a stimulus
        strength and press Stimulate.**

        Try a weak one, then stronger and stronger ones. Watch two things:
        **how many** impulses there are, and **how big** each one is.
      `,
      widget: { ...IMPULSE, strength: 2, myelinToggle: false, alt: 'A nerve cell with a stimulus arrow on the left and a recording of the voltage on its axon below. A slider sets the strength of the stimulus.' },
      check: (s) => {
        if (!s.runs) return 'Press **Stimulate** to try this strength.';
        if (!s.sawBelow) return 'Now try a weak stimulus: 3 or less.';
        if (s.sawAbove < 2) return s.sawAbove ? 'Try a second, different strength of 4 or more, and compare the two recordings.' : 'Now raise the strength until the neuron fires.';
        return true;
      },
      solution: { strength: 9, tried: [{ strength: 2 }, { strength: 5 }, { strength: 9 }] },
      explain: `
        Below a **threshold** (here, strength 4) nothing travels at all. At
        the threshold the neuron **fires**, and every impulse is the same
        size: about ${NERVE.impulseSize} millivolts, a tenth of a volt.

        A stronger stimulus does not make bigger impulses. It makes
        **more of them each second**. (The numbers here are one model
        neuron's; real neurons differ in their numbers, not in the rule.)
      `,
    },
    {
      id: 'all-or-nothing',
      type: 'choice',
      review: true,
      text: `
        You press gently on your arm, then press hard. The hard press feels
        stronger. **How do the touch neurons tell your brain the difference?**
      `,
      options: [
        { text: 'They send more impulses each second', correct: true },
        { text: 'They send bigger impulses', why: 'An impulse is all-or-nothing: once a neuron fires, every impulse has the same size, however strong the stimulus.' },
        { text: 'They send faster-moving impulses', why: 'The speed is set by the fibre itself (its thickness and its myelin), not by the stimulus.' },
        { text: 'They send one long impulse instead of short ones', why: 'Each impulse lasts about a thousandth of a second and cannot be stretched.' },
      ],
      explain: `
        A nerve impulse is **all-or-nothing**, like a light switch and unlike
        a dimmer. Strength is coded by **how often** a neuron fires (and by
        how many neurons join in), never by the size of the impulse.
      `,
    },
    {
      id: 'myelin',
      type: 'interact',
      attempts: 5,
      title: 'Speeding it up',
      text: `
        On this bare axon an impulse crawls: **1,000 ms for one metre**.

        **Find a way to get one metre done in under 50 ms**, and send an
        impulse to prove it. Will a stronger stimulus do it?
      `,
      widget: { ...IMPULSE, strength: 6, myelin: false, alt: 'A nerve cell with a stimulus arrow and a recording of its impulses. A slider sets the stimulus strength and a switch wraps the axon in a myelin sheath.' },
      check: (s) => {
        if (s.travel < 50 && s.fired) return true;
        if (s.travel < 50) return s.strength < 4 ? 'The sheath is on, but this stimulus is below the threshold: no impulse is sent.' : 'The sheath is on. Now press **Stimulate** to send an impulse.';
        if (!s.fired) return 'Press **Stimulate** to see how long an impulse takes.';
        return s.strength > 6
          ? `A stronger stimulus sends more impulses (${s.rate} a second), but each one still needs ${s.travel} ms for the metre. Change the axon instead.`
          : `Still ${s.travel} ms for one metre. Something about the axon itself has to change.`;
      },
      solution: { strength: 6, myelin: true },
      hints: ['The stimulus only changes how many impulses are sent.', 'Try the switch under the slider.'],
      explain: `
        Only the **myelin sheath** does it: about ${NERVE.fastSpeed} metres a second
        instead of ${NERVE.slowSpeed}. Myelin is a fatty wrapping with small gaps, and the
        impulse leaps from gap to gap instead of creeping along every
        millimetre.

        That is why a stubbed toe hurts twice: a sharp pain arrives at
        once on myelinated fibres, a dull throb about a second later on
        bare ones. And in multiple sclerosis, where patches of myelin are
        damaged, signals along those fibres slow down or fail.
      `,
    },
    {
      id: 'synapse',
      type: 'order',
      title: 'Crossing the gap',
      text: `
        Neurons do not quite touch. Where one meets the next there is a
        tiny gap: a **synapse**. An electrical impulse cannot jump it, so
        the signal crosses as a chemical: a **transmitter**, stored in
        tiny packets at the end of the axon. The next cell carries
        **receptors** that the transmitter fits.

        In the diagram, the end of the axon is at the top and the next
        cell below it. A packet is called a *synaptic vesicle*, the gap
        the *synaptic cleft*, and the transmitter is drawn as green dots.

        **Put the handover in order.**
      `,
      figure: photo(MEDIA.synapse, {
        alt: 'A labelled diagram of a synapse. At the top, the swollen end of an axon holds round packets full of green dots; one packet has opened at the lower edge and is spilling its dots into a narrow gap. Below the gap is the surface of the next cell, studded with small Y-shaped receptors, some with a dot sitting in them.',
        caption: 'A synapse, drawn as a diagram',
        creditLabel: 'Diagram',
        maxWidth: 420,   // lets the player shrink the picture on a low laptop screen, where four items to order sit below it
      }),
      items: SYNAPSE_STEPS,
      labels: ['First', 'Last'],
      explain: `
        Dopamine and serotonin are two transmitters you may have heard
        of. Each handover takes about a millisecond, and
        it is where signals get combined, strengthened or blocked. Many
        medicines, and drugs such as caffeine and alcohol, act at synapses.
      `,
    },
    {
      id: 'teach-reflex',
      type: 'info',
      title: 'In, across and out',
      text: `
        Neurons come in three kinds, named for where they carry signals.

        | Neuron | Carries signals |
        |---|---|
        | [**Sensory**]{.blue} | **in**: from a **receptor** (a cell that detects heat, touch, light…) to the spinal cord and brain |
        | [**Relay**]{.green} | **across**: from one neuron to the next, inside the spinal cord and brain |
        | [**Motor**]{.red} | **out**: from the spinal cord and brain to a muscle, which then contracts |

        The long fibres of sensory and motor neurons run side by side in
        the nerves (blue in the diagram).

        Most signals go up to the brain, are weighed there, and an order
        comes back down. A **reflex** is wired to take a short cut.
      `,
      figure: NERVES_PICTURE,
    },
    {
      id: 'reflex-arc',
      type: 'fill',
      review: true,
      title: 'The short cut',
      text: `
        Touch a hot pan and your hand jerks away before you feel any
        pain. A **reflex** like this is wired to skip the brain. The
        diagram shows the route, numbered 1 to 5. (It is a sketch of the
        wiring, not a picture of an arm.)
        **Complete the description.**
      `,
      figure: REFLEX_FIGURE,
      template: `
        Heat is picked up by a [[muscle|*receptor|relay neuron]] in the skin (1).
        A [[motor|relay|*sensory]] neuron (2) carries the signal into the spinal cord.
        There a [[*relay|sensory|motor]] neuron (3) passes it straight to a
        [[sensory|*motor|relay]] neuron (4), which makes the [[receptor|brain|*muscle]] (5) contract.
      `,
      explain: `
        Three neurons, two synapses, and no detour to the head: a **sensory**
        neuron in, a **relay** neuron across the spinal cord, a **motor**
        neuron out. The cord also sends the news up to the brain, but that
        route is longer and has many more synapses.

        So the hand moves first, and the pain arrives a moment later.
      `,
    },
    {
      id: 'brain-explore',
      type: 'interact',
      graded: false,
      title: 'Headquarters',
      text: `
        The brain and spinal cord form the **central nervous system**; the
        nerves that fan out from them are the **peripheral** one.

        This drawing shows the brain from its left side, so the forehead
        would be on the left. **Tap at least five parts of the brain** and
        read what each one does.
      `,
      widget: photo(MEDIA['brain-lobes'], { alt: BRAIN_ALT, caption: BRAIN_CAPTION, creditLabel: 'Illustration', mode: 'explore', hotspots: BRAIN_SPOTS }),
      check: (s) => s.seenCount >= 5 || 'Tap a few more parts of the brain.',
      solution: { seen: ['frontal-lobe', 'parietal-lobe', 'occipital-lobe', 'temporal-lobe', 'cerebellum', 'brainstem'] },
      explain: `
        Four lobes of the wrinkled **cerebrum**, the **cerebellum** tucked
        underneath, and the **brainstem** leading down to the spinal cord:

        | Part | Deals mainly with |
        |---|---|
        ${BRAIN_IDS.map((id) => `| ${BRAIN[id][0]} | ${BRAIN[id][1]} |`).join('\n        ')}

        Much of this map was first drawn by noticing what people lose
        when one part is injured.
      `,
    },
    {
      id: 'brain-regions',
      type: 'interact',
      review: true,
      title: 'What an injury reveals',
      gen: (rng) => {
        const id = rng.pick(BRAIN_IDS);
        return {
          text: `
            After an injury to one part of the brain, a person has
            **${BRAIN[id][2]}**.

            **Tap the part of the brain most likely to be injured.**
          `,
          widget: photo(MEDIA['brain-lobes'], { alt: BRAIN_ALT, caption: BRAIN_CAPTION, creditLabel: 'Illustration', mode: 'pick', hotspots: BRAIN_SPOTS }),
          check: (s) => s.picked === id || (BRAIN[s.picked] ? `That is the ${BRAIN[s.picked][0].toLowerCase()}, which deals mainly with ${BRAIN[s.picked][1]}. Injury there would more likely cause ${BRAIN[s.picked][2]}.` : false),
          solution: { picked: id },
          hints: [`Which part deals with ${BRAIN[id][1]}?`],
          explain: `
            The **${BRAIN[id][0].toLowerCase()}** deals mainly with ${BRAIN[id][1]}, so
            damage there can cause ${BRAIN[id][2]}.

            The regions never work alone, though: even reading this
            sentence uses most of them at once.
          `,
        };
      },
    },
    {
      id: 'teach-whole-brain',
      type: 'info',
      title: 'All of it, both halves, always changing',
      text: `
        Brain scans and studies of injuries agree on three things.

        - **Every region is in use.** Scans show activity in all of them
          over a day, and damage to almost any part causes some loss. The
          brain is only about 2% of body weight, yet it uses about
          **${NERVE.brainEnergyShare}%** of the body's energy at rest.
        - **The two halves work together**, through a thick bridge of
          fibres. (The picture shows a brain cut down the middle, between
          its two halves: the cut goes through that bridge.) Some jobs
          lean to one side (language is mostly on the left in most
          people), but nobody runs on one half.
        - **Learning rewires it.** Practice strengthens some synapses and
          prunes others. This is **plasticity**: greatest in childhood,
          and it continues throughout life.
      `,
      figure: photo(MEDIA['brain-section'], {
        alt: 'A drawing of a brain cut down the middle from front to back, forehead on the left. The folded outer part arches over a thick curved band of fibres. Below the band lie the inner parts of the brain; the stalk of the brainstem runs down from them into the spinal cord, and the finely folded cerebellum sits behind it, under the back of the brain.',
        caption: 'A brain cut down the middle, between its two halves: a medical illustration',
        creditLabel: 'Illustration',
        mode: 'label',
        hotspots: SECTION_SPOTS,
      }),
    },
    {
      id: 'myths',
      type: 'bucket',
      review: true,
      title: 'Brain facts and brain myths',
      text: 'Each of these statements about the brain is often repeated. **Which are supported by the evidence?**',
      buckets: ['Supported by evidence', 'Myth'],
      items: [
        { text: 'We use only 10% of our brains', bucket: 1, why: 'Every region shows activity over a day, and damage to almost any part causes some loss. There is no idle 90%.' },
        { text: `The brain uses about a fifth of the body's energy at rest`, bucket: 0, why: `About ${NERVE.brainEnergyShare}% is a fifth. A tissue that costly would not be kept if nine-tenths of it did nothing.` },
        { text: 'People are either "left-brained" or "right-brained"', bucket: 1, why: 'Some jobs lean to one side, but a study of brain scans from over a thousand people found no sign that individuals favour one half overall.' },
        { text: 'Learning changes the connections between neurons', bucket: 0, why: 'That is plasticity: practice strengthens some synapses and prunes others.' },
        { text: 'The adult brain can no longer change', bucket: 1, why: 'Plasticity continues throughout life: adults learn languages, instruments and new skills after injuries.' },
        { text: 'A nerve impulse is the same size however strong the stimulus', bucket: 0 },
      ],
      explain: `
        The whole brain is in use, both halves together, and its wiring
        keeps changing as you learn. The course *How to Learn Anything* is
        about using that plasticity well.
      `,
    },
    {
      id: 'autonomic',
      type: 'bucket',
      title: 'The part you do not steer',
      gen: (rng) => {
        const pick = (branch) => rng.sample(AUTONOMIC.filter((a) => a[1] === branch), 3);
        const items = rng.shuffle([...pick('sympathetic'), ...pick('parasympathetic')]);
        return {
          text: `
            Heartbeat, digestion, sweating and the size of your pupils are run
            by the **autonomic** nervous system, without your deciding
            anything. It has two branches that pull in opposite directions:

            - **sympathetic**: gets the body ready for action
            - **parasympathetic**: settles it for rest and digestion

            Picture a sprint: the body wants more blood and air for the
            muscles, fuel released, wide pupils, sweat to keep cool, and
            digestion left for later. **Which branch does each of these?**
          `,
          buckets: ['Sympathetic: action', 'Parasympathetic: rest'],
          items: items.map(([effect, branch]) => ({ text: effect, bucket: branch === 'sympathetic' ? 0 : 1 })),
          explain: `
            Whatever a sprint needs is the **sympathetic** branch at work.
            The **parasympathetic** branch does the opposite once the rush
            is over. Both are always active; the balance shifts. (The
            stress response is followed up in *Sleep, Stress and Mental
            Health*.)
          `,
        };
      },
    },
    {
      id: 'try-this',
      type: 'info',
      title: 'Something to notice this week',
      text: `
        Your nervous system reports on itself all day, if you look.

        - **A reflex.** Next time a doctor's hammer, a sudden noise or a
          puff of air makes you kick, flinch or blink, notice that you
          moved *before* you decided to.
        - **Two pains.** If you bump a toe or an elbow, notice the sharp
          signal and then the slow one.
        - **Practice.** Pick any small skill (a chord, a card shuffle,
          typing a new word). A few minutes on a few different days will
          feel different by the end of the week. That is synapses changing.

        One thing is not for watching: a face that suddenly droops, an arm
        that goes weak or speech that slurs can be a **stroke**. Any one of
        them is enough to call your emergency number at once.
      `,
      cta: 'Finish',
    },
  ],
  recap: [
    `A **neuron** collects signals on its dendrites and sends impulses down one axon. The brain has about 86 billion of them.`,
    'An impulse is **all-or-nothing**: a stronger stimulus means more impulses, not bigger ones. **Myelin** makes them travel up to about 100 m/s.',
    'Neurons hand signals on across **synapses** using chemical transmitters. A **reflex** takes a short cut through the spinal cord, so you move before you feel.',
    'The whole brain is in use, its regions specialise but cooperate, and learning rewires it for life.',
  ],
  next: 'Next: the nervous system is only as good as its information. How do eyes, ears and skin turn the world into nerve impulses?',
};
