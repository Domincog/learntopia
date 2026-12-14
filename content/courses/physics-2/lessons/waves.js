// Physics II: Orbits & Waves · Lesson 4 · A Disturbance That Travels
import { r, num } from '../../../kit.js';
import { SOUND } from '../helpers.js';

// The rope in this lesson carries waves at 4 m/s, whatever the hand does.
const ROPE = { type: 'rope-wave', speed: 4, freq: 1, amp: 20 };

export default {
  id: 'waves',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The ribbon',
      text: `
        Flick the end of a taut rope straight up and down. A hump travels to the far end.

        A ribbon is tied halfway along. **Where is the ribbon after
        the hump has passed?**
      `,
      shuffle: false,
      options: [
        { text: 'Carried along to the far end' },
        { text: 'Moved part of the way along' },
        { text: 'Exactly where it started', correct: true },
      ],
      explain: 'Back at its original spot. Watch what happens at the 6 m mark as the hump passes.',
    },
    {
      id: 'teach-pulse',
      type: 'info',
      title: 'What travels',
      text: `
        **Send a pulse** or move the time slider. Look at the rope above
        the 6 m mark at 1 s, 1.5 s and 2 s. It rises and falls there.
        By 2 s the top of the hump has reached the 8 m mark.

        A single disturbance like this is a **pulse**. A steady shake sends
        a repeating **wave**. The high points are **crests** and the low
        points are **troughs**.
      `,
      figure: { type: 'rope-wave', wave: 'pulse', speed: 4, amp: 20, flick: 0.5, alt: 'A rope above a ruler marked in metres, with a flag at its far end, 12 metres from the hand. A button sends a single hump along the rope to the flag.' },
    },
    {
      id: 'watch-bead',
      type: 'choice',
      title: 'Watch one piece of rope',
      text: `
        An [orange bead]{.orange} is fixed to the rope at the 6 m mark.
        Follow it for a full cycle. What would its path look like in a
        photo taken with the shutter open for that whole cycle?
      `,
      figure: { ...ROPE, freqRange: [0.5, 2, 0.5], bead: 6, alt: 'Waves travel to the right. The orange bead passes through its resting point above the 6 m mark, then rises and falls over the same mark.' },
      options: [
        { text: 'A line straight up and down', correct: true },
        { text: 'A wavy line across the photo', why: 'That line would trace the shape of the rope in a snapshot. A single bead stays over the same mark.' },
        { text: 'A small circular trail', why: 'At the top and bottom of its path the bead is still above the 6 m mark. Watch it pass through the middle.' },
        { text: 'One stationary dot', why: 'The bead would need to hold still for the whole exposure to leave a dot.' },
      ],
      explain: `
        The bead leaves a vertical line centred on the rope’s resting height.
        Every crest passes it and continues to the right. Each point on this
        rope moves up and down as the wave carries energy along it.
      `,
    },
    {
      id: 'slinky',
      type: 'choice',
      title: 'Push and pull',
      text: `
        Now a long, soft spring. The hand pushes and pulls **along** its
        length, and bands of squeezed coils travel down it.

        One coil is painted [orange]{.orange}. How does it move?
      `,
      figure: { type: 'rope-wave', kind: 'longitudinal', speed: 4, freq: 1, bead: 6, alt: 'A long spring drawn as a row of coils. Bands where the coils are squeezed together travel to the right. One orange coil shifts a little to the left and right about a mark beneath it.' },
      options: [
        { text: 'To and fro along the spring, about one spot', correct: true },
        { text: 'Up and down, across the spring', why: 'That is what a rope does. Here nothing moves across the spring: the coils only shift along it.' },
        { text: 'Steadily along the spring, with the squeezed bands', why: 'The squeezed bands travel. The orange coil only shifts a little to and fro about the dotted mark beneath it.' },
      ],
      explain: `
        Each coil moves to and fro **along** the line the wave travels on,
        about its own spot. A squeeze travels right even as some of the coils move left.
      `,
    },
    {
      id: 'name-it',
      type: 'info',
      title: 'What a wave is',
      text: `
        In a **mechanical wave**, parts of a material push or pull on
        their neighbours. This material is the **medium**. It can pass on
        energy even if each part returns to where it started.

        Compare two simple patterns.

        - **Transverse**: each part moves *across* the direction the wave
          travels in. The rope did that: up and down, while the wave ran
          along.
        - **Longitudinal**: each part moves to and fro *along* the direction
          of travel. The spring did that.

        **Sound** is a longitudinal wave in air. A vibrating loudspeaker
        creates alternating regions of high and low pressure.
      `,
      figure: [
        { ...ROPE, static: true, bead: 6, alt: 'A frozen wave on a rope. An orange bead on the rope sits on a short dotted track that runs up and down, across the rope.' },
        { type: 'rope-wave', kind: 'longitudinal', speed: 4, freq: 1, bead: 6, static: true, alt: 'A long spring drawn as a row of coils, with bands where the coils are squeezed together. An orange coil sits on a mark; it shifts along the spring.' },
      ],
    },
    {
      id: 'teach-measure',
      type: 'info',
      title: 'Measuring a wave',
      text: r`
        Three things to measure on a wave:

        - **Amplitude**: the greatest distance a point moves from rest.
        - **Wavelength** $\lambda$ (the Greek letter lambda): the distance from
          one crest to the next. Here it is 4 m: neighbouring crests are at
          3 m and 7 m, and $7 - 3 = 4$.
        - **Frequency** $f$: how many waves the source sends out each second,
          in hertz (Hz), as for a pendulum. One wave every 2 s is 0.5 Hz.
          Every part of the rope swings at that frequency.
      `,
      figure: { ...ROPE, static: true, crestAt: 3, bead: false, alt: 'A frozen wave on a rope above a ruler marked in metres. Crests are marked at 3, 7 and 11 metres: one wavelength, 4 metres, apart.' },
    },
    {
      id: 'measure-wavelength',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const lambda = rng.pick([2, 3, 4, 5, 6]);
        const first = rng.pick([0, 1, 2].filter((c) => c < lambda && c !== lambda / 2));
        const medium = rng.pick(['a rope', 'a long rope', 'a washing line', 'a stretched cord']);
        const crests = [];
        for (let x = first; x <= 12; x += lambda) crests.push(x);
        const wrong = [[lambda / 2, 'That is the distance from a crest to the next trough: half a wavelength.'], [12, 'That is the length of the ruler. The wavelength is the distance between two neighbouring crests.']];
        if (first > 0) wrong.push([first, `That is where the first crest happens to be. The wavelength is the distance from that crest to the next one, at ${first + lambda} m.`]);
        return {
          text: `A wave is travelling along ${medium}. In this frozen picture each crest is marked, and the ruler is in metres.\n\n**What is the wavelength?**`,
          figure: { type: 'rope-wave', static: true, speed: lambda, freq: 1, amp: 20, crestAt: first, bead: false, alt: `A frozen wave on a rope above a ruler. Crests are marked at ${crests.join(', ')} metres.` },
          answer: lambda,
          unit: 'm',
          wrong,
          hints: ['The wavelength is the distance from one crest to the next. Read two neighbouring crests off the ruler.'],
          explain: `Neighbouring crests are at ${crests[0]} m and ${crests[1]} m, so the wavelength is ${crests[1]} − ${crests[0]} = ${lambda} m.`,
        };
      },
    },
    {
      id: 'discover',
      type: 'interact',
      attempts: 8,
      title: 'Shake faster',
      text: `
        Change the shake rate and read the distance between two neighbouring
        crests. If the wave is moving, press **Freeze**. Try 1 Hz and 2 Hz first.

        **Find the frequency that makes the wavelength exactly 1 m.**
      `,
      widget: { ...ROPE, freqRange: [1, 8, 1], bead: false, alt: 'A hand shaking a rope above a ruler marked in metres. A slider sets how many times a second the hand shakes.' },
      check: (s) => {
        if (!s.frozen) return 'Freeze the wave to compare the crest positions.';
        if (s.wavelength === 1) return true;
        return s.wavelength > 1
          ? `At ${num(s.freq)} Hz the crests are ${num(s.wavelength, 2)} m apart. Shorter waves need faster shaking.`
          : `At ${num(s.freq)} Hz the crests are only ${num(s.wavelength, 2)} m apart: too short. Shake more slowly.`;
      },
      solution: { freq: 4, frozen: true },
      hints: ['Double the frequency. How does the gap between the crests change?'],
      explain: `
        At 4 Hz the hand makes four waves each second. The ruler shows a
        crest at every metre mark. Compare that spacing with 2 m at 2 Hz.
      `,
    },
    {
      id: 'wave-speed',
      type: 'fill',
      title: 'Frequency × wavelength',
      text: r`
        Four measurements on the same rope, held just as tight each time.

        | Frequency $f$ (Hz) | 1 | 2 | 4 | 8 |
        |------|:---:|:---:|:---:|:---:|
        | Wavelength $\lambda$ (m) | 4 | 2 | 1 | 0.5 |

        Each second the hand makes $f$ new waves, and each one is $\lambda$
        long. So every second the wave moves on by $f \times \lambda$ metres.
      `,
      template: 'On this rope, frequency × wavelength always comes to [[4]] m/s. That is the [[amplitude|*speed|period]] of the wave.',
      explain: r`
        $$ v = f \times \lambda $$

        Wave speed = frequency × wavelength. On this rope it is 4 m/s at
        every frequency shown. Doubling the shake rate halves the gap.
      `,
    },
    {
      id: 'teach-wave-equation',
      type: 'info',
      title: 'The wave equation',
      text: r`
        $$ v = f \times \lambda $$

        Wave speed = frequency × wavelength. Hertz times metres gives metres
        per second. Take care with units. If you get seconds, you have found
        the period.

        Know any two of the three, and you can find the third.

        :::example
        On a second rope the frequency is 3 Hz and the wavelength is 4 m.

        - **Speed:** $v = 3 \times 4 = 12$ m/s.
        - **Wavelength:** $\lambda = \frac{v}{f} = \frac{12}{3} = 4$ m.
        - **Frequency:** $f = \frac{v}{\lambda} = \frac{12}{4} = 3$ Hz.
        :::
      `,
    },
    {
      id: 'wave-equation',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { name: 'Waves on a rope', it: 'they', cases: [[6, 2, 3], [6, 4, 1.5], [8, 2, 4], [10, 5, 2], [9, 6, 1.5]] },
          { name: 'Waves on a slack cord', it: 'they', cases: [[0.5, 2, 0.25], [0.6, 3, 0.2], [0.4, 4, 0.1], [0.6, 4, 0.15]] },
          { name: 'Waves on a long spring', it: 'they', cases: [[3, 2, 1.5], [5, 2, 2.5], [6, 3, 2], [2, 4, 0.5]] },
          { name: 'Sound waves in air', it: 'they', cases: [[SOUND, 170, 2], [SOUND, 340, 1], [SOUND, 680, 0.5], [SOUND, 85, 4], [SOUND, 1700, 0.2]] },
        ]);
        const [v, f, lambda] = rng.pick(scene.cases);
        const ask = rng.pick(['v', 'f', 'lambda']);
        const hints = [r`$v = f \times \lambda$: speed = frequency × wavelength.`];
        if (ask === 'v') {
          return {
            text: `${scene.name} have a frequency of **${f} Hz** and a wavelength of **${num(lambda)} m**. How fast do ${scene.it} travel?`,
            answer: v,
            unit: 'm/s',
            wrong: [[f / lambda, 'Multiply: every second, $f$ waves pass, each $\\lambda$ long.'], [lambda / f, 'Multiply the two: speed = frequency × wavelength.']],
            hints,
            explain: r`$v = f \times \lambda = ${f} \times ${num(lambda)} = ${num(v)}$ m/s.`,
          };
        }
        if (ask === 'lambda') {
          return {
            text: `${scene.name} travel at **${num(v)} m/s** and have a frequency of **${f} Hz**. What is their wavelength?`,
            answer: lambda,
            unit: 'm',
            wrong: [[v * f, 'Multiplying gives metres per second squared. Divide metres per second by cycles per second to get metres per cycle.'], [f / v, 'That is upside down: wavelength = speed ÷ frequency.']],
            hints: [...hints, r`Rearranged: $\lambda = \frac{v}{f}$.`],
            explain: r`$\lambda = \frac{v}{f} = \frac{${num(v)}}{${f}} = ${num(lambda)}$ m.`,
          };
        }
        return {
          text: `${scene.name} travel at **${num(v)} m/s** and have a wavelength of **${num(lambda)} m**. What is their frequency?`,
          answer: f,
          unit: 'Hz',
          wrong: [[v * lambda, 'Multiplying is the wrong way round here: divide the speed by the wavelength.'], [lambda / v, 'That is upside down. (It is the period, in seconds.) Frequency = speed ÷ wavelength.']],
          hints: [...hints, r`Rearranged: $f = \frac{v}{\lambda}$.`],
          explain: r`$f = \frac{v}{\lambda} = \frac{${num(v)}}{${num(lambda)}} = ${f}$ Hz.`,
        };
      },
    },
    {
      id: 'medium-predict',
      type: 'choice',
      mode: 'predict',
      title: 'Getting there sooner',
      text: `
        You flick a rope, and the pulse takes 3 s to reach a flag 12 m away.
        You want the next pulse to get there **sooner**.

        What will work?
      `,
      shuffle: false,
      options: [
        { text: 'A bigger flick' },
        { text: 'A quicker, sharper flick' },
        { text: 'A tighter rope', correct: true },
        { text: 'Any of these' },
      ],
      explain: 'Tightening this rope increases the force on a displaced section. For a fair test, compare two pulses made with the same flick.',
    },
    {
      id: 'medium-test',
      type: 'interact',
      attempts: 8,
      title: 'Race to the flag',
      text: `
        1. Choose a flick. **Send a pulse** along the **firm** rope to the
           flag, 12 m away. On this rope it takes 3 s.
        2. Keep the same size and duration of flick. Change only the rope.
           Make the pulse arrive in 2 s.

        Wait for both trips to finish. Compare the times in the log.
      `,
      widget: { type: 'rope-wave', wave: 'pulse', speed: 4, amp: 20, flick: 0.5, ampRange: [10, 30, 10], flickRange: [0.25, 0.75, 0.25], ropes: [2, 4, 6], alt: 'A rope with a flag 12 metres from the hand. Sliders set the size of the flick and how long it takes; buttons swap the rope for a looser or a tighter one. A stopwatch times the pulse to the flag.' },
      check: (s) => {
        if (!s.sent) return 'Send a pulse and wait until its crest reaches the flag.';
        if (s.travelTime === 2) {
          const pair = s.pulses.some((p) => p.speed === 4 && p.amp === s.amp && p.flick === s.flick);
          if (pair) return true;
          return `That took 2 s. Try the **firm** rope with this same flick (${s.amp} cm in ${s.flick} s), then repeat this run.`;
        }
        if (s.speed === 2) return 'On the loose rope the pulse takes 6 s. Keep this flick and try a tighter rope.';
        return 'That took 3 s. Keep the flick fixed and choose another rope.';
      },
      solution: { speed: 6, pulses: [{ speed: 4, amp: 20, flick: 0.5 }, { speed: 6, amp: 20, flick: 0.5 }] },
      hints: ['Change the tension using the rope buttons. The two sliders both change the flick.'],
      explain: `
        On the firm rope the speed is 12 ÷ 3 = 4 m/s. With the same flick
        on the **tight rope**, 12 m in 2 s is 6 m/s.

        On a given rope, a bigger flick makes a taller pulse and a quicker
        one makes a narrower pulse. Both take the same time to reach the flag.
      `,
    },
    {
      id: 'sound',
      type: 'info',
      title: 'From a rope to a loudspeaker',
      text: `
        For small pulses on this rope, speed is set by the **medium**,
        including how tight the rope is. Compare that with sound.

        - In still air sound travels at about **340 m/s**. (That is at 15 °C.
          It travels more slowly in cold air, about 331 m/s at 0 °C.)
        - Sound needs particles to pass on the disturbance. There is no
          sound in a vacuum.
        - Increase the frequency of a pure tone and you hear a higher
          **pitch**. Increase the pressure amplitude at the same frequency
          and the tone sounds **louder**.

        Play a low note and a high note together. Both reach the back of the
        hall at nearly the same time. This shortcut has limits. For ripples
        on deep water, waves of different wavelengths can travel at different
        speeds.
      `,
    },
    {
      id: 'example-echo',
      type: 'info',
      title: 'Timing a sound',
      text: r`
        Assume still air at 15 °C, so sound travels at 340 m/s.
        From *Motion & Forces*: distance = speed × time, and time =
        distance ÷ speed.

        :::example
        A stadium horn sounds 510 m away. You hear it after
        $\frac{510}{340} = 1.5$ s.
        :::

        An **echo** is sound that has bounced off something and come back.
        It has made the trip twice.

        :::example
        You shout across a valley and hear the echo 0.5 s later.

        1. The sound travelled $340 \times 0.5 = 170$ m.
        2. That is there **and back**: the far side is $170 \div 2 = 85$ m
           away.
        :::
      `,
    },
    {
      id: 'thunder',
      type: 'numeric',
      keyboard: 'full',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['thunder', 'echo', 'delay']);
        if (kind === 'thunder') {
          const t = rng.pick([2, 3, 4, 5, 6, 8, 10]);
          return {
            text: `You see a flash of lightning and hear its thunder **${t} s** later. Sound travels at ${SOUND} m/s in air, and the light arrives almost at once.\n\n**How far away did the lightning strike?**`,
            answer: SOUND * t,
            unit: 'm',
            wrong: [[SOUND / t, 'Divide and the storm would seem closer the longer you wait. Distance = speed × time.']],
            hints: ['The sound has been travelling for the whole of the wait.', 'Distance = speed × time.'],
            explain: r`The sound travelled for ${t} s at ${SOUND} m/s: $${SOUND} \times ${t} = ${SOUND * t}$ m${SOUND * t >= 1000 ? `, about ${num((SOUND * t) / 1000, 1)} km` : ''}. A handy rule: every 3 s of waiting is about 1 km.`,
          };
        }
        if (kind === 'echo') {
          const t = rng.pick([1, 2, 3, 4]);
          return {
            text: `You clap your hands facing a cliff and hear the echo **${t} s** later. Sound travels at ${SOUND} m/s in air.\n\n**How far away is the cliff?**`,
            answer: (SOUND * t) / 2,
            unit: 'm',
            wrong: [[SOUND * t, 'That is how far the sound travelled altogether: to the cliff **and back**. The cliff is half as far away.']],
            hints: ['An echo has made the trip twice: there and back.'],
            explain: r`In ${t} s the sound travels $${SOUND} \times ${t} = ${SOUND * t}$ m. That is the trip to the cliff and back, so the cliff is $${SOUND * t} \div 2 = ${(SOUND * t) / 2}$ m away.`,
          };
        }
        const t = rng.pick([0.5, 2, 3, 5]);
        const d = SOUND * t;
        return {
          text: `A firework bursts **${d} m** away from you. Sound travels at ${SOUND} m/s in air, and the light arrives almost at once.\n\n**How long after the flash do you hear the bang?**`,
          answer: t,
          unit: 's',
          wrong: [[d * SOUND, 'Multiplying makes it far too long. How many lots of 340 m fit into the distance?']],
          hints: ['Time = distance ÷ speed.'],
          explain: r`Time $= \frac{\text{distance}}{\text{speed}} = \frac{${d}}{${SOUND}} = ${num(t)}$ s.`,
        };
      },
    },
    {
      id: 'crossing',
      type: 'numeric',
      stretch: true,
      review: true,
      gen: (rng) => {
        const [lambda, f, L] = rng.pick([[2, 0.5, 20], [2, 0.5, 25], [4, 0.5, 30], [4, 0.5, 50], [3, 0.5, 30], [1.5, 2, 30], [0.5, 2, 25], [1.5, 2, 45]]);
        const v = f * lambda;
        const t = L / v;
        const bobs = f === 0.5 ? 'once every 2 s' : 'twice every second';
        return {
          text: `
            A motor shakes a cord **${L} m** long. The wave
            crests are **${num(lambda)} m** apart. A marked point on the cord
            bobs up and down **${bobs}**.

            How long does one crest take to travel the length of the cord?
          `,
          answer: t,
          unit: 's',
          wrong: [
            [L / lambda, 'That is how many wavelengths fit along the cord. You need the speed first: frequency × wavelength.'],
            [v, 'That is the speed of the waves, in m/s. Now find the time for the whole cord.'],
          ],
          hints: [
            `The marked point bobs ${bobs}, so the frequency is ${num(f)} Hz.`,
            r`Speed: $v = f \times \lambda = ${num(f)} \times ${num(lambda)} = ${num(v)}$ m/s.`,
            'Time = distance ÷ speed.',
          ],
          explain: r`The frequency is ${num(f)} Hz, so $v = f \times \lambda = ${num(f)} \times ${num(lambda)} = ${num(v)}$ m/s. The crest covers ${L} m in $\frac{${L}}{${num(v)}} = ${num(t)}$ s. The marked point returns to its starting height once per cycle in the same direction.`,
        };
      },
    },
    {
      id: 'sort',
      type: 'bucket',
      review: true,
      text: 'Which way do the parts of the medium move, compared with the direction the wave travels in?',
      buckets: ['Across it: transverse', 'Along it: longitudinal'],
      items: [
        { text: 'A wave on a shaken rope', bucket: 0 },
        { text: 'A plucked guitar string', bucket: 0, why: 'Each bit of the string moves from side to side, while the wave runs along the string.' },
        { text: 'A wiggle sent down a washing line', bucket: 0 },
        { text: 'Sound in air', bucket: 1, why: 'The air is squeezed and stretched along the direction the sound travels in.' },
        { text: 'A push-pull wave on a long spring', bucket: 1 },
        { text: 'Sound under water', bucket: 1, why: 'Sound in water is the same kind of wave as in air: squeezes that travel along.' },
        { text: 'The jolt down a line of wagons when the first is bumped', bucket: 1, why: 'Each wagon is shoved along the track and passes the shove on: the motion is along the direction of travel.' },
      ],
      explain: 'In a transverse wave the medium moves across the direction of travel, like a rope. In a longitudinal wave it moves to and fro along it, like a spring being pushed and pulled, or the air carrying a sound.',
    },
  ],
  recap: [
    'Waves carry energy. Follow one point on a rope and compare its motion with the path of a crest.',
    '**Transverse**: the parts move across the direction of travel (a rope). **Longitudinal**: along it (a spring, sound).',
    r`Wave speed = frequency × wavelength: $v = f\lambda$.`,
    'Sound travels at about 340 m/s in still air at 15 °C. For an echo, count the outward and return trips.',
  ],
  next: 'Next: what happens when two waves arrive in the same place at the same time?',
};
