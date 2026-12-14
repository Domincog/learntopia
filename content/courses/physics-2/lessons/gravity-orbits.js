// Physics II: Orbits & Waves · Lesson 2 · Falling Around the Earth
import { r, num } from '../../../kit.js';
import { G, EARTH_RADIUS, grouped, groupedTex, curveDrop, liftScale } from '../helpers.js';

// Starting height 882 km, on an Earth of radius 6400 km with g = 10 m/s² at the ground.
// The circular speed at this altitude is about 7.5 km/s, compared with 8 km/s at ground level.
const SATELLITE = { type: 'satellite-orbit', speed: 3 };

/** Landing distances are quoted to the nearest 10 km, as the widget shows them. */
const km10 = (v) => grouped(Math.round(v / 10) * 10);

export default {
  id: 'gravity-orbits',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Will it land?',
      text: `
        A satellite starts high above the atmosphere, moving sideways.
        Gravity is the only force on it. The dashed curves show two
        starting speeds. Both paths meet the surface.

        What could happen with more sideways speed?
      `,
      figure: { ...SATELLITE, static: true, show: 'start', ghosts: [3, 5], alt: 'A satellite above Earth. The dotted paths for starting speeds of 3 and 5 km/s reach the surface, the second farther around the planet.' },
      shuffle: false,
      options: [
        { text: 'It always lands somewhere on Earth.' },
        { text: 'It circles Earth and never lands.', correct: true },
        { text: 'It goes straight when gravity switches off.' },
      ],
      explain: `
        A satellite can keep falling without reaching the ground.
        Its path curves towards Earth as the surface curves away.
        Newton sketched the idea in a diagram published in 1728.
        We’ll try it with a model satellite.
      `,
    },
    {
      id: 'teach-cannon',
      type: 'info',
      title: 'The surface curves too',
      text: `
        In the last course a ball rolled off a ledge. While the ball fell,
        it kept moving sideways. We treated the ground as flat.

        On a whole planet, the surface **curves away** beneath a satellite.
        Gravity always points towards the centre, so even “down” changes
        as the satellite travels.

        Compare the dashed and solid paths. Speed is in kilometres per second.
        The solid path starts at 5 km/s. It meets the ground about 3,000 km
        along the surface from the point below the start.
      `,
      figure: { ...SATELLITE, speed: 5, static: true, show: 'end', ghosts: [3], alt: 'From the same altitude the dashed path begins at 3 kilometres per second. The solid path begins at 5 and reaches Earth farther from the starting point.' },
    },
    {
      id: 'cannon',
      type: 'interact',
      attempts: 8,
      title: 'Find an orbit',
      text: `
        The satellite starts about 880 km above Earth. The model ignores
        air resistance. The slider changes its sideways speed at the start.

        Press **Run**. Find the lowest speed **on this slider** at which the
        satellite keeps going round without reaching the ground.
      `,
      widget: { ...SATELLITE, speedRange: [1, 8, 0.5], alt: 'The satellite starts at the top of the picture. The dot on Earth below it is the reference point for distance along the surface.' },
      check: (s) => {
        if (!s.launched) return 'Press **Run** to test this speed.';
        if (s.lands) return `At ${num(s.speed)} km/s the satellite comes down ${km10(s.distance)} km along the surface. Try a faster start.`;
        if (s.speed === 7.5) return true;
        return `At ${num(s.speed)} km/s it swings out to ${km10(s.highest)} km above the ground before coming back. Can the next lower setting also give an orbit?`;
      },
      solution: { speed: 7.5 },
      hints: [
        'Watch where the path meets the surface as you increase the starting speed.',
        'At 7 km/s the satellite gets about a quarter of the way round. Try the next speed.',
      ],
      explain: `
        At **7.5 km/s** the satellite travels in a nearly circular orbit.
        It returns to its starting point after 102 minutes. At 8 km/s the
        path stretches into an oval.

        We tried a few speeds half a kilometre per second apart. Other
        speeds between these settings are possible.
      `,
    },
    {
      id: 'falling',
      type: 'info',
      title: 'Falling without landing',
      text: r`
        A path that goes round a planet without ever landing is an **orbit**.

        The satellite is falling the whole time. Gravity keeps changing
        the direction of its motion. In a **circular orbit** the ground
        curves away as fast as the satellite falls. Gravity acts at right
        angles to the motion, so the speed stays constant. In this
        model the satellite needs no engine.

        Near the ground the numbers are these. In one second a ball falls
        [5 m]{.red} (as before, $g = 10 \text{ m/s}^2$ and no air). And over
        8 km, the round Earth's surface drops away by [5 m]{.blue}. So a ball
        that covers 8 km every second stays just as high above the ground.
      `,
      figure: curveDrop({ alt: 'A ball starts moving level. One second later it is 8 kilometres further on and has fallen 5 metres below its starting line. Over the same 8 kilometres the curved ground has also dropped away by 5 metres. Not to scale.' }),
    },
    {
      id: 'eight',
      type: 'fill',
      title: 'The same answer from circles',
      text: r`
        For a **circular** orbit, gravity provides the centripetal force.
        Just above the ground, the acceleration towards the centre is
        $g = 10 \text{ m/s}^2$ and the radius of the circle is the Earth's:
        6,400 km, which is 6,400,000 m.

        Put that into $a = \frac{v^2}{r}$:
      `,
      template: r`$v^2 = g \times r = 10 \times 6{,}400{,}000 =$ [[640,000|6,400,000|*64,000,000]], so $v =$ [[800|*8,000|80,000]] m/s. That is [[8]] km every second.`,
      hints: [r`Multiplying by 10 adds one zero. Then find the number that, multiplied by itself, gives $v^2$.`],
      explain: r`
        $8{,}000 \times 8{,}000 = 64{,}000{,}000$, so $v = 8{,}000$ m/s: about
        **8 km/s**, the same as before. (With the measured values,
        $g = 9.8 \text{ m/s}^2$ and $r = 6{,}370$ km, it comes to 7.9 km/s.)

        The earlier satellite started 880 km up, where gravity is weaker.
        Its circular speed was about 7.5 km/s.
      `,
    },
    {
      id: 'teach-orbit-speed',
      type: 'info',
      title: 'Orbital speed',
      text: r`
        In a low circular orbit gravity is the centripetal force, so the
        acceleration towards the centre, $\frac{v^2}{r}$, is simply $g$. That
        gives

        $$ v^2 = g \times r $$

        Put $r$ in metres (1 km is 1000 m) and $g$ in $\text{m/s}^2$, and $v$
        comes out in m/s. The rule works on any world, with that world's own
        $g$ and radius.

        :::example
        A small airless moon has a radius of 900 km, which is 900,000 m. At
        its surface $g = 0.9 \text{ m/s}^2$.

        1. $v^2 = 0.9 \times 900{,}000 = 810{,}000$
        2. Which number squared gives 810,000? $900 \times 900$. So
           $v = 900$ m/s.
        :::
      `,
    },
    {
      id: 'orbit-speed',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        // worlds made of rock like the Earth's: gravity at the surface goes with the radius
        const [rad, g, v] = rng.pick([[1600, 2.5, 2000], [2400, 3.75, 3000], [3200, 5, 4000], [4000, 6.25, 5000], [4800, 7.5, 6000], [5600, 8.75, 7000]]);
        const kind = rng.pick(rad <= 1600 ? ['moon', 'dwarf planet'] : ['moon', 'rocky planet']);
        const craft = rng.pick(['a satellite', 'a space probe', 'a small spacecraft']);
        return {
          text: r`
            An airless ${kind} has a radius of **${grouped(rad)} km**, which is
            ${grouped(rad * 1000)} m. At its surface, falling things accelerate at
            **$${g} \text{ m/s}^2$**.

            How fast must ${craft} go to stay in a circular orbit just above the
            surface?
          `,
          answer: v,
          unit: 'm/s',
          wrong: [
            [g * rad * 1000, 'That is $v^2$. Take the square root to get the speed.'],
            [v / 1000, 'That is the speed in km/s. The box asks for m/s.'],
            [g * rad, 'Use the radius in metres, and remember that $g \\times r$ is $v^2$, not $v$.'],
          ],
          hints: [
            r`In a low orbit, gravity alone provides the centripetal acceleration: $\frac{v^2}{r} = g$.`,
            r`$v^2 = g \times r = ${g} \times ${groupedTex(rad * 1000)} = ${groupedTex(v * v)}$. Which number squared gives that?`,
          ],
          explain: r`$\frac{v^2}{r} = g$, so $v^2 = g \times r = ${g} \times ${groupedTex(rad * 1000)} = ${groupedTex(v * v)}$ and $v = ${groupedTex(v)}$ m/s. That is ${v / 1000} km/s: a smaller world with weaker gravity can be circled more slowly than the Earth.`,
        };
      },
    },
    {
      id: 'inverse-square',
      type: 'interact',
      attempts: 6,
      title: 'Further from the Earth',
      text: `
        Gravity weakens as you move away. Distances count from the **centre**
        of the Earth: on the ground you are already 1 Earth radius (6,400 km)
        from it, and each kilogram is pulled with 10 N.

        **Drag the 1 kg probe outwards until the pull on it has dropped to a
        quarter of that: 2.5 N.**
      `,
      widget: { type: 'gravity-probe', distance: 1, max: 6, step: 0.5, alt: 'The Earth with a one-kilogram probe that can be dragged away from it along a scale marked in Earth radii from the centre. An arrow and a readout show the pull of gravity on the probe.' },
      check: (s) => {
        const d = s.distance;
        const pull = num(G / (d * d), d > 3 ? 3 : 2);        // as the widget shows it: 0.625 N, but 4.44 N
        if (d === 2) return true;
        if (d === 4) return `At 4 Earth radii the pull is ${pull} N: a sixteenth of 10 N, not a quarter. Come back in.`;
        return d < 2
          ? `At ${num(d)} Earth ${d === 1 ? 'radius' : 'radii'} the pull on the kilogram is still ${pull} N. Go further out.`
          : `At ${num(d)} Earth radii the pull is down to ${pull} N: less than a quarter of 10 N. Come back in.`;
      },
      solution: { distance: 2, visited: [1, 1.5, 2] },
      hints: ['A quarter of 10 N is 2.5 N. Watch the red readout while you drag.'],
      explain: `
        **Twice** as far from the centre, and the pull is down to a quarter.
        Three times as far: a ninth (1.11 N). Four times: a sixteenth.

        It fades quickly, but it never reaches zero.
      `,
    },
    {
      id: 'law',
      type: 'info',
      title: 'The inverse-square law',
      text: r`
        Gravity weakens with the **square** of the distance from the centre:

        | Distance from the centre (Earth radii) | 1 | 2 | 3 | 4 | 10 |
        |------|:---:|:---:|:---:|:---:|:---:|
        | Divide the surface pull by | 1 | 4 | 9 | 16 | 100 |
        | Pull on each kilogram (N) | 10 | 2.5 | 1.11 | 0.625 | 0.1 |

        :::key
        Go $n$ times as far from the centre. Divide the original pull by $n^2$.
        :::

        :::example
        A probe weighs 750 N on the ground. What does it weigh 25,600 km
        **above the ground**?

        1. Count from the centre: 6,400 + 25,600 = 32,000 km. That is 5
           Earth radii.
        2. Divide by $5^2 = 25$. That gives $\frac{750}{25} = 30$ N.
        :::
      `,
    },
    {
      id: 'weaker',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const byHeight = rng.bool(0.4);
        const k = byHeight ? rng.pick([2, 3, 4]) : rng.pick([2, 3, 4, 5, 10]);
        // the weight that is left; when the height is given, chosen so that the slip "measured from the ground" is a round number too
        const a = rng.pick(byHeight
          ? { 2: [50, 120, 200, 450], 3: [20, 40, 100], 4: [9, 18, 45] }[k]
          : { 2: [50, 120, 200, 450], 3: [20, 50, 100], 4: [10, 25, 50], 5: [4, 8, 20, 40], 10: [2, 5, 8, 12] }[k]);
        const W = a * k * k;
        const thing = rng.pick(['a space probe', 'a satellite', 'a crate of supplies']);
        const height = (k - 1) * EARTH_RADIUS;
        const where = byHeight
          ? `**${grouped(height)} km above the ground**? (The Earth's radius is 6,400 km.)`
          : `**${k} Earth radii from the centre of the Earth**?`;
        const wrong = [[W / k, `You divided by the distance factor. At ${k} times the distance, divide by ${k * k}.`]];
        if (byHeight && k > 2) wrong.push([W / ((k - 1) * (k - 1)), `Count the distance from the **centre** of the Earth, not from the ground: ${grouped(height)} km up is ${k} Earth radii from the centre.`]);
        if (byHeight && k === 2) wrong.push([W, 'Up there it is twice as far from the centre of the Earth as on the ground, so gravity is weaker.']);
        return {
          text: `On the launch pad, ${thing} weighs **${W} N**. How much does it weigh when it is ${where}`,
          answer: a,
          unit: 'N',
          wrong,
          hints: byHeight
            ? [`First find the distance from the centre: the Earth's radius plus the height is ${grouped(EARTH_RADIUS)} + ${grouped(height)} = ${grouped(k * EARTH_RADIUS)} km.`, `That is ${k} Earth radii, so divide the pull at the surface by ${k * k}.`]
            : [`Divide the surface pull by ${k} × ${k}.`],
          explain: byHeight
            ? r`${grouped(height)} km above the ground is ${grouped(k * EARTH_RADIUS)} km from the centre: ${k} Earth radii. Divide by $${k}^2 = ${k * k}$ to get $\frac{${W}}{${k * k}} = ${a}$ N.`
            : r`Divide the surface pull by $${k}^2 = ${k * k}$ to get $\frac{${W}}{${k * k}} = ${a}$ N.`,
        };
      },
    },
    {
      id: 'iss',
      type: 'slider',
      mode: 'predict',
      title: 'Floating',
      text: `
        Astronauts on the International Space Station float about freely. The
        station orbits about 400 km above the ground.

        **How strong do you think gravity is up there, compared with the
        ground?**
      `,
      min: 0, max: 100, step: 5, start: 50, answer: 90, tolerance: 5, unit: '%',
      explain: r`
        About **90%**. The station is 6,800 km from the centre instead of
        6,400 km, and $\left(\frac{6400}{6800}\right)^2 \approx 0.89$. (The
        sign $\approx$ means "is about".)

        For an astronaut who weighs 700 N on the ground, gravity still
        pulls with about 620 N up there. So why does she float?
      `,
    },
    {
      id: 'teach-free-fall',
      type: 'info',
      title: 'What a scale measures',
      text: `
        A bathroom scale senses how hard you press on it. That also tells
        you the force of the floor pushing up on you through the scale.
        Here the dial shows force in newtons.

        - In a lift held still, the scale pushes up just enough to balance
          gravity. A 700 N downward pull gives a 700 N reading.
        - In **free fall**, gravity accelerates you, the lift and the scale
          together. You no longer press on it, so the scale reads **zero**.

        An orbiting station and its crew fall together too. Astronauts
        feel weightless even while gravity bends their path around Earth.
      `,
      figure: liftScale({ alt: 'Two lifts, each with a person standing on a bathroom scale. In the first the cable holds, the floor pushes up on the person and the scale reads 700 newtons. In the second the cable has snapped, the lift, the scale and the person all fall together, and the scale reads zero.' }),
    },
    {
      id: 'floating',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const radii = rng.pick([2, 3, 4]);
        const pull = rng.pick([3, 5, 8, 10]);
        const surface = pull * radii ** 2;
        const free = rng.bool();
        const motion = free
          ? 'The cabin and box are coasting together in orbit. Nothing straps the box down.'
          : 'Engines hold the cabin still above the planet. The box rests on the scale.';
        return {
          text: `On a planet’s surface, gravity pulls a box down with **${surface} N**. Now it is in a cabin **${radii} planet radii from the centre**, just touching a scale on the floor. ${motion} The floor is on the side nearest the planet.`,
          template: `Gravity pulls the box with [[${pull}]] N. The scale reads [[${free ? 0 : pull}]] N.`,
          hints: ['How does gravity change with the distance from the centre?', 'Does the scale have to support the box against gravity, or can they fall together?'],
          explain: `At ${radii} radii the pull is ${surface} ÷ ${radii ** 2} = ${pull} N. ${free ? 'The box and scale fall together. Nothing presses them together, so the reading is zero.' : `To keep the box still, the scale must push up with ${pull} N. That is its reading.`}`,
        };
      },
    },
    {
      id: 'higher-slower',
      type: 'fill',
      title: 'Higher and slower',
      text: `
        Approximate figures for orbits around Earth. Treat each as circular.

        | | Distance from the centre | Speed | One lap |
        |------|------:|------:|------:|
        | Space Station | 6,800 km | 7.7 km/s | 93 min |
        | GPS satellites | 26,600 km | 3.9 km/s | 12 h |
        | TV satellites | 42,200 km | 3.1 km/s | 1 day |
        | The Moon | 384,000 km | 1.0 km/s | 27.3 days |
      `,
      template: 'The higher the orbit, the [[faster|*slower]] the satellite moves, and the [[*longer|shorter]] each lap takes. A satellite circles above the equator in the same direction and time that Earth turns. From the ground it seems to [[*hang still in the sky|cross the sky once a day]].',
      explain: `
        Higher circular orbits have longer paths and lower speeds.
        Both effects make each lap take longer.

        A **geostationary** satellite follows a circular path above the
        equator in the same direction as Earth turns. It makes one lap in
        one rotation of Earth (about 23 h 56 min). A dish on the ground
        can point at the same spot all day. Tilt the orbit and the satellite
        would move north and south in the sky.
      `,
    },
    {
      id: 'moon-test',
      type: 'fill',
      stretch: true,
      title: "Newton's test",
      text: r`
        Compare two ways of estimating the Moon’s acceleration.
        Use a circular approximation to its orbit.

        The Moon is 60 Earth radii from the Earth's centre. It moves at
        1,020 m/s round a circle of radius 384,000,000 m. (For the last
        blank: $1020^2$ is a little over a million.)
      `,
      template: r`Divide gravity at the surface by $60^2 =$ [[3600]]. This gives $10 \div 3600 \approx 0.0028 \text{ m/s}^2$. The Moon's own acceleration towards the Earth is $\frac{v^2}{r} = \frac{1020^2}{384{,}000{,}000} \approx$ [[0.27|0.027|*0.0027]] $\text{m/s}^2$.`,
      hints: [
        'Sixty times as far: weaker by sixty squared.',
        r`$1020^2$ is about a million. A million divided by 384 million is about $\frac{1}{384}$.`,
      ],
      explain: r`
        $1020^2 = 1{,}040{,}400$, and dividing by $384{,}000{,}000$ gives
        $0.0027 \text{ m/s}^2$. The two numbers agree as closely as our
        rounded $g$ allows.

        The Moon is falling around the Earth, held by the same gravity that
        pulls an apple down, only 3,600 times weaker.
      `,
    },
    {
      id: 'sort',
      type: 'bucket',
      review: true,
      text: 'A satellite circles the Earth in a steady, circular orbit, above the air. Sort the statements.',
      buckets: ['True', 'False'],
      items: [
        { text: 'Gravity is the only force on it', bucket: 0 },
        { text: 'It is falling towards the Earth the whole time', bucket: 0, why: 'It falls all the time. It just never gets closer, because the ground curves away as fast as it falls.' },
        { text: 'Its speed stays the same', bucket: 0 },
        { text: 'Its acceleration points at the centre of the Earth', bucket: 0, why: 'Circular motion means an acceleration towards the centre, and gravity pulls exactly that way.' },
        { text: 'It needs its engine running to keep going', bucket: 1, why: 'In a circular orbit gravity pulls at right angles to the motion. With no drag, the satellite keeps its speed.' },
        { text: 'There is no gravity at its height', bucket: 1, why: 'Gravity is weaker up there, but far from zero. Without it the satellite would leave along the tangent.' },
        { text: 'An outward force balances gravity', bucket: 1, why: 'If the forces balanced, it would move in a straight line. Gravity is unbalanced, and that is why the path curves.' },
      ],
      explain: 'Gravity provides the inward force in this circular orbit. It changes the direction of the satellite’s velocity, keeping its speed constant. If gravity vanished, the satellite would move along a straight tangent.',
    },
  ],
  recap: [
    'An orbit is free fall: the satellite keeps falling, but the ground curves away beneath it just as fast.',
    r`Gravity supplies the centripetal force. Just above the Earth, $\frac{v^2}{r} = g$ gives a speed of about 8 km/s.`,
    'Gravity weakens with the square of the distance from the centre: twice as far, a quarter of the pull. Higher circular orbits are slower and take longer.',
    'Astronauts float because they fall together with their ship. A scale can read zero under a strong pull from gravity.',
  ],
  next: 'Next: motion that comes back the way it went. What sets the rhythm of a swing?',
};
