// Physics II: Orbits & Waves · Lesson 6 · Light as a Wave
import { r, num } from '../../../kit.js';
import { LIGHT, grouped, groupedTex, prism, dopplerRings, shallowPool, rayNormal } from '../helpers.js';

// Speeds of light used by the light-ray widget and quoted in the questions (km/s, rounded).
const SPEED = { air: 300000, water: 225000, glass: 200000, diamond: 124000 };
const RAY = { type: 'light-ray', mode: 'refract', medium: 'water', angle: 40 };
const WAYS = ['Towards the normal', 'Away from the normal', 'It does not bend'];

export default {
  id: 'light',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The coin in the pool',
      text: `
        A coin lies on the bottom of a swimming pool. You stand at the edge
        and look down at it, at a slant.

        **Where does the coin appear to be?**
      `,
      shuffle: false,
      options: [
        { text: 'Exactly where it really is' },
        { text: 'Deeper than it really is' },
        { text: 'Shallower than it really is', correct: true },
      ],
      explain: 'The bottom looks shallower. Follow the light from the coin to your eye to work out why.',
    },
    {
      id: 'teach-ray',
      type: 'info',
      title: 'Rays and the normal',
      text: `
        In a uniform material, draw the path of light as a straight line.
        This line is a **ray**.

        To say how a ray meets a surface, draw the **normal**: the line at
        right angles to the surface, at the point where the ray hits. Angles
        are measured from the normal.

        In the picture the [ray]{.red} arrives at [40°]{.violet} from the
        normal. That leaves 90° − 40° = 50° between the ray and the surface.
        A ray along the normal arrives at 0°.
      `,
      figure: rayNormal({ alt: 'A ray of light comes down at a slant and meets a flat surface. A dashed line, the normal, stands at right angles to the surface at the point where the ray hits. The angle between the ray and the normal is marked: 40 degrees.' }),
    },
    {
      id: 'mirror',
      type: 'interact',
      attempts: 6,
      title: 'Off a mirror',
      text: `
        The detector sits 35° to the right of the normal. Drag the light source or move the slider to make the
        reflected ray reach it.

        Compare the incoming and outgoing angles as you move the source.
      `,
      widget: { type: 'light-ray', mode: 'mirror', angle: 60, angleRange: [10, 80, 5], target: { incidence: 35 }, alt: 'A ray of light strikes a mirror and bounces off. A detector waits on the far side of the normal.' },
      check: (s) => {
        if (s.hit) return true;
        return `The ray arrives at ${s.angle}° and leaves at ${s.out}°. The detector sits 35° from the normal, so the ray has to come in ${s.angle > 35 ? 'closer to the normal' : 'further from the normal'}.`;
      },
      solution: { angle: 35 },
      explain: `
        The reflected ray leaves at the same angle to the normal on the
        opposite side. Here it is **35° in, 35° out**.

        For a ray making 20° with the mirror surface, the incoming angle
        from the normal is 90° − 20° = 70°. The reflected angle from the
        normal is also 70°. This is the law of **reflection**.
      `,
    },
    {
      id: 'reflection-angle',
      type: 'numeric',
      gen: (rng) => {
        const angle = rng.pick([12, 25, 30, 38, 46, 54, 60, 75]);
        const surface = rng.bool();
        return {
          text: `Light hits a flat mirror. The incoming ray makes an angle of **${angle}°** with the **${surface ? 'mirror surface' : 'normal'}**.\n\nWhat angle does the reflected ray make with the normal?`,
          answer: surface ? 90 - angle : angle,
          unit: '°',
          wrong: [[surface ? angle : 90 - angle, surface
            ? 'The given angle starts at the surface. The normal makes a right angle to that surface.'
            : 'That gives the angle from the surface. The given angle is already measured from the normal.']],
          hints: ['The incoming and reflected rays make equal angles with the normal, the line perpendicular to the mirror.'],
          explain: surface
            ? `The angle between the incoming ray and the normal is 90° − ${angle}° = ${90 - angle}°. By reflection the outgoing angle from the normal is also ${90 - angle}°.`
            : `The incoming angle is already measured from the normal. The outgoing angle from it is the same, ${angle}°. The angle from the surface would be ${90 - angle}°.`,
        };
      },
    },
    {
      id: 'into-water',
      type: 'choice',
      title: 'Into water',
      text: `
        Water reflects some light. Follow the part that enters the water.
        Compare the readings at 0°, 20° and 60°.

        How does the transmitted ray change direction when it meets the
        surface **at a slant**?
      `,
      figure: { ...RAY, angleRange: [0, 80, 10], alt: 'A ray of light passes from air into water. Readouts give its angle from the normal in the air and in the water.' },
      options: [
        { text: 'It bends towards the normal', correct: true },
        { text: 'It bends away from the normal', why: 'At 60° in air, the angle in water is just over 40°. Which ray lies closer to the normal?' },
        { text: 'It goes straight on', why: 'Only at 0°, straight down along the normal. At every other angle the ray has a kink at the surface.' },
        { text: 'It all bounces off, as from a mirror', why: 'Look for the ray below the surface. Some light crosses into the water at every angle shown here.' },
      ],
      explain: `
        The ray **bends towards the normal**. Only a ray along the normal
        itself, at 0°, goes straight on.

        | Angle in air | 0° | 20° | 40° | 60° | 80° |
        |------|:---:|:---:|:---:|:---:|:---:|
        | Angle in water | 0° | 14.9° | 28.8° | 40.5° | 47.6° |
      `,
    },
    {
      id: 'why-bend',
      type: 'info',
      title: 'Why it bends',
      text: `
        When a wave enters a material where it travels at a different speed,
        we call the effect **refraction**. At a slant this changes the
        direction of travel.

        Light is a wave, and in water it travels more slowly than in air:
        about 225,000 km/s instead of 300,000 km/s. The lines in the picture
        are its crests.

        Where a crest meets the water at a slant, one end goes in first and
        slows down, while the other end is still racing ahead in the air. So
        the crest swings round, and the beam heads off closer to the normal.

        Set the angle to 0°. The crests still get closer together in the
        water. Why does the direction stay the same?
      `,
      figure: { ...RAY, angle: 50, fronts: true, angleRange: [0, 70, 10], alt: 'A wide beam of light drawn as a series of wave crests. The crests are closer together in the water than in the air, and the beam is tilted closer to the normal there.' },
    },
    {
      id: 'teach-bend-rule',
      type: 'info',
      title: 'Slower or faster',
      text: `
        Follow a ray that crosses the surface.

        - If it **slows down** at a slant, it bends **towards** the normal.
        - If it **speeds up** at a slant, it bends **away from** the normal.
        - If it arrives **head-on**, every part of a crest crosses together. Light changes
          speed and continues straight along the normal.

        :::example
        A ray crosses at a slant from a material where light travels at
        150,000 km/s into one where it travels at 250,000 km/s. It speeds up
        and bends away from the normal.
        :::

        In this picture the light starts under water. Compare 40° with 50°.
        At 50° **no ray gets out**. Above about 49° for water to air, all the
        light reflects back into the water. This is **total internal reflection**.
      `,
      figure: { ...RAY, from: 'below', angle: 30, angleRange: [0, 70, 10], alt: 'A ray of light rises through water towards a flat surface with air above. A slider sets its angle in the water; readouts give the angle on each side.' },
    },
    {
      id: 'which-way',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const [from, to] = rng.sample(['air', 'water', 'glass', 'diamond'], 2);
        const headOn = rng.bool(0.2);
        const slows = SPEED[to] < SPEED[from];
        const right = headOn ? 2 : (slows ? 0 : 1);
        const speeds = `from ${grouped(SPEED[from])} km/s to ${grouped(SPEED[to])} km/s`;
        const why = (i) => {
          if (headOn) return 'Bending happens because one end of each crest crosses before the other. A ray along the normal meets the surface squarely: every part of a crest crosses at the same moment, so nothing turns.';
          if (i === 2) return `Its speed changes, ${speeds}, and it meets the surface at a slant. Compare the speeds to find out which way it turns.`;
          return slows
            ? `Away from the normal is what happens when light speeds up. Here it slows down, ${speeds}.`
            : `Towards the normal is what happens when light slows down. Here it speeds up, ${speeds}.`;
        };
        return {
          text: `
            Light travels at **${grouped(SPEED[from])} km/s** in ${from} and at
            **${grouped(SPEED[to])} km/s** in ${to}. A ray passes from ${from} into
            ${to}, meeting the surface ${headOn ? '**head-on, along the normal**' : '**at a slant**, 10° from the normal'}.

            Which way does it bend?
          `,
          shuffle: false,
          options: WAYS.map((text, i) => (i === right ? { text, correct: true } : { text, why: why(i) })),
          explain: headOn
            ? `Along the normal the ray does not bend at all, whatever the two speeds are. It simply ${slows ? 'slows down' : 'speeds up'} and carries straight on.`
            : `Going from ${from} into ${to} the light ${slows ? 'slows down' : 'speeds up'}, ${speeds}. ${slows ? 'Slowing down bends it **towards** the normal.' : 'Speeding up bends it **away from** the normal.'}`,
        };
      },
    },
    {
      id: 'coin',
      type: 'interact',
      attempts: 8,
      title: 'Hit the coin',
      text: `
        A coin lies under water. The dashed line runs straight from the coin
        through the point where your ray enters the water. To reach it,
        the ray in the water must be 35.1° from the normal.

        **Aim the ray so that it hits the coin.**
      `,
      widget: { ...RAY, angle: 20, angleRange: [0, 80, 5], target: { incidence: 50 }, aim: true, alt: 'A ray of light passes from air into water, where a coin lies. A dashed straight line runs from the coin up through the point where the ray enters.' },
      check: (s) => {
        if (s.hit) return true;
        if (s.angle === 35) return 'Aimed straight along the dashed line, the ray bends at the surface and passes on the steep side of the coin. Come in flatter.';
        return s.out < 35.07
          ? `In the water the ray runs ${num(s.out, 1)}° from the normal, but the coin lies at 35.1°. Come in flatter, further from the normal.`
          : `In the water the ray runs ${num(s.out, 1)}° from the normal, but the coin lies at 35.1°. Too flat: come in closer to the normal.`;
      },
      solution: { angle: 50 },
      hints: ['The ray will bend towards the normal as it goes in. So where must it come from?'],
      explain: `
        The ray has to come in at **50°** from the normal, further from it
        than the dashed line, to end up at 35.1° in the water.

        Light coming *from* the coin follows the same path backwards. It
        speeds up as it leaves the water, and bends **away** from the normal.
      `,
    },
    {
      id: 'pool',
      type: 'choice',
      review: true,
      title: 'Tracing light back to the coin',
      text: `
        You see the coin from the poolside. The solid line shows the path
        of light from the coin to your eye. The dashed line continues the
        last part of that path backwards.

        If you judge depth by that straight line, how will your estimate
        compare with the true depth?
      `,
      figure: shallowPool({ alt: 'A coin on the bottom of a pool. A ray from the coin rises to the surface, bends away from the normal and reaches an eye above the water. A dashed line extends the final part of the ray backwards. It crosses the vertical through the coin between the surface and the coin.' }),
      options: [
        { text: 'I’ll underestimate the depth', correct: true },
        { text: 'I’ll get the depth exactly right', why: 'At the surface, the ray turns away from the normal. The dashed line misses the coin.' },
        { text: 'I’ll overestimate the depth', why: 'That would put the dashed line below the coin. Trace it back from the eye to the point directly above the coin.' },
      ],
      explain: `
        Light from the coin speeds up as it leaves the water. The ray turns
        away from the normal. Extending its final direction backwards puts the
        coin **higher up** than it really is. The water looks **shallower**.

        The part of a straw under water also appears displaced. That is why a
        straight straw can look bent where it enters the water.
      `,
    },
    {
      id: 'colour',
      type: 'info',
      title: 'One colour or a mixture?',
      text: `
        A single **frequency** of visible light gives one colour. In empty space, visible wavelengths range roughly from
        400 nanometres (violet) to 700 nanometres (red). A nanometre,
        written nm, is a billionth of a metre.

        All those waves travel through empty space at the same speed,
        about **300,000 km/s**.
        Shorter wavelengths mean higher frequencies. When light enters a
        material, its **frequency stays the same**. By the wave equation,
        the wavelength then changes in step with the speed: halving the speed
        halves the distance between crests. At two thirds of the speed, that
        distance is two thirds as long.

        **White light** can contain many frequencies, as sunlight does.

        :::example
        Light takes 600,000 ÷ 300,000 = 2 s to travel 600,000 km through
        empty space. Unlike sound, it needs no material to carry it.
        :::
      `,
    },
    {
      id: 'prism',
      type: 'order',
      title: 'A prism',
      text: `
        A narrow beam of white light passes through a glass prism and comes
        out as a fan of colours: a **spectrum**. Spreading light out by
        colour like this is called **dispersion**.

        In this prism the colours that slow down more also turn more.
        **Put these colours in order of how much the glass slows them down,
        least first.**
      `,
      figure: prism({ maxWidth: 380, alt: 'A beam of white light enters a triangular glass prism and leaves as a fan of colours. The rays in order from the top of the fan down are red, orange, yellow, green, blue and violet. The rays turn downwards from their original direction.' }),
      items: ['Red', 'Yellow', 'Blue', 'Violet'],
      labels: ['Slowed least', 'Slowed most'],
      hints: ['Which colour in the picture has been turned furthest from the direction of the white beam?'],
      explain: `
        The glass slows violet the most and red the least.
        Because each colour is slowed by a slightly different
        amount, white light fans out. (The fan is drawn wider than life.)

        If the speed in a material is half the speed in air, a wave of
        520 nm in air has a wavelength of 260 nm in that material.

        In a primary **rainbow**, sunlight refracts on the way into a
        raindrop, reflects at the back, and refracts again on the way out.
      `,
    },
    {
      id: 'colour-change',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const [medium, part, whole] = rng.pick([['water', 3, 4], ['glass', 2, 3]]);
        const air = rng.pick([420, 480, 540, 600, 660]);
        const inside = air * part / whole;
        const enters = rng.bool();
        const before = enters ? air : inside;
        const after = enters ? inside : air;
        return {
          text: `Light travels ${part} metres in ${medium} in the time it travels ${whole} metres in air. The frequency stays the same as it crosses the surface.\n\nIf the wavelength is **${before} nm** in ${enters ? 'air' : medium}, what is it in ${enters ? medium : 'air'}?`,
          answer: after,
          unit: 'nm',
          wrong: [[before, 'The same number of crests cross each second. In the slower material they must be closer together.']],
          hints: ['Use speed = frequency × wavelength. If the frequency stays fixed, the wavelength changes in the same ratio as speed.',
            `Every ${enters ? whole : part} nm of wavelength in ${enters ? 'air' : medium} becomes ${enters ? part : whole} nm in ${enters ? medium : 'air'}. Divide by ${enters ? whole : part}, then multiply by ${enters ? part : whole}.`],
          explain: `At the same frequency, the faster wave travels further between crests. In ${medium} the speed is ${part}/${whole} of the speed in air. The new wavelength is ${before} × ${enters ? part : whole} ÷ ${enters ? whole : part} = ${after} nm.`,
        };
      },
    },
    {
      id: 'light-time',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const c = rng.pick([
          { d: 150000000, say: 'The Sun is about **150,000,000 km** from the Earth. How long does sunlight take to get here?', after: 'More than 8 minutes: you see the Sun as it was then.' },
          { d: 384000, say: 'The Moon is about **384,000 km** from the Earth. How long does moonlight take to reach us?', after: 'A little over a second.' },
          { d: 36000, say: 'A television satellite is **36,000 km** directly above a receiver. How long does its signal take to come down? (Radio signals travel at the speed of light.)', after: 'About an eighth of a second.' },
          { d: 1500000, say: 'A space telescope sits **1,500,000 km** from the Earth. How long do its radio signals take to reach us? (Radio signals travel at the speed of light.)', after: '' },
          { d: 90000000, say: 'A rover on Mars sends a radio signal when Mars is **90,000,000 km** from the Earth. How long does the signal take? (Radio signals travel at the speed of light.)', after: 'That is 5 minutes each way. A reply to a command would take at least 10 minutes.' },
          { d: 750000000, say: 'A probe near Jupiter sends a radio signal when it is **750,000,000 km** from the Earth. How long does the signal take? (Radio signals travel at the speed of light.)', after: 'That is more than 40 minutes.' },
        ]);
        const t = c.d / LIGHT;
        return {
          text: `Light travels through space at 300,000 km/s.\n\n${c.say}`,
          answer: t,
          unit: 's',
          wrong: [[LIGHT / c.d, 'That is upside down: time = distance ÷ speed.']],
          hints: ['Time = distance ÷ speed.', 'Cancel the same number of zeros from the distance and from 300,000 before you divide.'],
          explain: r`Time $= \frac{\text{distance}}{\text{speed}} = \frac{${groupedTex(c.d)}}{${groupedTex(LIGHT)}} = ${num(t)}$ s. ${c.after}`,
        };
      },
    },
    {
      id: 'doppler-predict',
      type: 'choice',
      mode: 'predict',
      title: 'The passing siren',
      text: `
        An ambulance drives past you with its siren on. The siren itself
        sounds the same note the whole time.

        **What do you hear as it passes?**
      `,
      shuffle: false,
      options: [
        { text: 'The same note throughout, only louder and then quieter' },
        { text: 'A higher note as it comes, dropping to a lower note as it goes', correct: true },
        { text: 'A lower note as it comes, rising to a higher note as it goes' },
      ],
      explain: 'The note drops as the ambulance passes: higher while it is coming towards you, lower once it is moving away. The next picture shows why.',
    },
    {
      id: 'teach-doppler',
      type: 'info',
      title: 'Squeezed and stretched',
      text: `
        A siren sends out crests of sound in all directions. Each one spreads
        from where it was sent, at the speed of sound. A moving siren chases
        the crests ahead of it and runs away from those behind.

        - **Ahead**, the crests are squeezed together. More arrive each
          second: a higher frequency, so a higher note.
        - **Behind**, they are stretched apart. Fewer arrive each second: a
          lower note.

        This is the **Doppler effect**. A nearby star moving away from us
        also shows a shift to lower frequencies, towards the red. We can
        measure this by comparing lines in the star’s spectrum with the
        same lines measured on Earth.

        Light from very distant galaxies can shift towards the red for
        another reason. As the universe expands, the wavelength of light
        travelling through space stretches.
      `,
      figure: dopplerRings({ moving: 0.5, alt: 'A dot moving to the right, with four circles round it, the crests it has sent out. The circles are bunched together on the right, ahead of the dot, and spread apart on the left, behind it.' }),
    },
    {
      id: 'doppler',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const src = rng.pick([
          { name: 'an ambulance with its siren on', its: 'the driver hears' },
          { name: 'a train sounding its horn', its: 'the train driver hears' },
          { name: 'a motorbike', its: 'its rider hears' },
        ]);
        const ahead = rng.bool(0.5);
        return {
          text: `
            The dot is ${src.name}, moving to the **right**. The circles are
            the crests of the sound it has sent out, each spreading from where
            it was sent.

            A listener stands ${ahead ? '**ahead** of it, on the right' : '**behind** it, on the left'}. Compared with the note ${src.its}, what does the listener hear?
          `,
          figure: dopplerRings({ moving: 0.5, alt: 'A dot moving to the right, with four circles round it. The circles are bunched together on the right, ahead of the dot, and spread apart on the left, behind it.' }),
          shuffle: false,
          options: [
            ahead ? { text: 'A higher note', correct: true } : { text: 'A higher note', why: 'Behind the source the crests are spread out, so fewer of them reach the listener each second.' },
            { text: 'The same note', why: 'The crests are not evenly spaced any more. Count how closely they arrive on the listener\'s side.' },
            ahead ? { text: 'A lower note', why: 'Ahead of the source the crests are squeezed together, so more of them reach the listener each second.' } : { text: 'A lower note', correct: true },
          ],
          explain: ahead
            ? 'Ahead of a moving source the crests are squeezed together. They still travel at the speed of sound, so more of them arrive each second: a higher frequency, a **higher note**. This change in the frequency you hear is the **Doppler effect**.'
            : 'Behind a moving source the crests are stretched apart. They still travel at the speed of sound, so fewer of them arrive each second: a lower frequency, a **lower note**. This change in the frequency you hear is the **Doppler effect**.',
        };
      },
    },
    {
      id: 'match',
      type: 'match',
      text: 'Four things light does. Match each name to what lies behind it.',
      pairs: [
        ['Reflection', 'Angle in equals angle out'],
        ['Refraction', 'A ray at a slant turns as it changes speed'],
        ['Dispersion', 'Each colour is slowed differently'],
        ['The Doppler effect', 'Motion towards or away shifts the frequency'],
      ],
      explain: `
        A mirror sends light back. A lens changes the path of light passing through it. A prism separates colours already present. A source moving away gives you fewer crests each second.

        Light also behaves like a stream of particles in some experiments,
        such as knocking electrons off metal. This lesson used its wave
        properties.
      `,
    },
  ],
  recap: [
    'Light is a wave. At a mirror, angle in = angle out, both measured from the normal.',
    'A ray crossing at a slant bends towards the normal when it slows down, away when it speeds up. Head-on, it keeps its direction.',
    'A prism spreads sunlight into a spectrum because it slows different colours by different amounts. The frequency of each stays the same.',
    'In empty space light travels at about 300,000 km/s. Approach raises the frequency you receive. Recession lowers it.',
  ],
  next: 'Next time you see a straw in water, trace a ray from the submerged end to your eye. Where does the ray turn?',
};
