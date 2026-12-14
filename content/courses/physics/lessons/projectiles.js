// Physics: Motion & Forces · Lesson 4 · Aim High
import { r, num } from '../../../kit.js';
import { G, aAn } from '../helpers.js';

const CLIFF = { type: 'projectile', height: 20, angle: 0, world: [56, 24] };

export default {
  id: 'projectiles',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Two balls at a ledge',
      text: `
        At the edge of a 20 m ledge a teal ball drops straight down.
        An orange ball leaves the edge at the same instant, moving
        **horizontally at 15 m/s**.

        Ignore air resistance. Which ball lands first?
      `,
      figure: { ...CLIFF, speed: 15, dropBall: true, static: true, show: 'start', alt: 'A cliff 20 metres high with two balls at its edge, ready to be released.' },
      shuffle: false,
      options: [
        { text: 'Teal first. Its path is shorter.' },
        { text: 'Orange first. It starts faster.' },
        { text: 'They land at the same moment.', correct: true },
      ],
      explain: `
        Both balls start with zero downward speed. Gravity adds the
        same downward speed to both in each second. Watch the balls
        side by side to check that prediction.
      `,
    },
    {
      id: 'duel',
      type: 'interact',
      graded: false,
      title: 'Run the experiment',
      text: `
        Press **Release both**. The dotted lines join the balls’ positions
        at the same moment, at half-second intervals. Compare their heights.

        Change the horizontal speed. Run at least **two different speeds**.
        Which reading changes, time in the air or distance travelled sideways?
      `,
      widget: { ...CLIFF, speed: 10, speedRange: [5, 25, 5], dropBall: true },
      check: (s) => {
        const speeds = new Set(s.shots.map((shot) => shot.speed));
        if (speeds.size >= 2) return true;
        if (speeds.size === 1) return 'Now change the speed and try again. Does a faster ball stay in the air any longer?';
        return 'Press **Release both** to run the experiment.';
      },
      solution: { speed: 20, shots: [{ speed: 10 }, { speed: 20 }] },
      explain: `
        The balls are at the **same height** at each instant. They both
        take 2 s to fall 20 m. Changing the orange ball’s sideways speed
        only changes how far out it lands.
      `,
    },
    {
      id: 'gaps',
      type: 'fill',
      text: `
        Here is the orange ball photographed four times a second.
        The [blue dots]{.blue} mark its sideways position along the ground.
        The [violet dots]{.violet} mark its height on the wall.

        Compare the gaps between consecutive dots of each colour.
      `,
      figure: { type: 'projectile', height: 20, angle: 0, speed: 15, world: [40, 24], strobe: 0.25, shadows: true, static: true, alt: 'The first four photos show horizontal positions of 3.75, 7.5, 11.25 and 15 metres. At those same instants the ball has fallen about 0.31, 1.25, 2.81 and 5 metres.' },
      template: 'Sideways, the gaps are [[growing|*all equal|shrinking]]. Downwards, the gaps are [[*growing|all equal|shrinking]].',
      explain: `
        Sideways the ball covers the same distance in every time step: a
        **steady velocity**. Downwards it covers more and more: it is
        **accelerating**, exactly like a ball that was simply dropped.
      `,
    },
    {
      id: 'two-motions',
      type: 'info',
      title: 'What changes during the fall?',
      text: `
        A ball moving under gravity alone is called a **projectile**.
        Treat its two directions separately.

        - **Sideways:** with no air resistance there is no sideways force.
          Newton’s first law tells us the sideways velocity stays constant.
        - **Up and down:** gravity changes the vertical velocity by about
          10 m/s downwards each second. Both balls start with zero
          vertical velocity, so they fall together.

        For a ball rolling off a horizontal ledge, the height determines
        **how long** it falls. Its sideways speed tells us **how far** it
        moves in that time.
      `,
    },
    {
      id: 'example-tower',
      type: 'info',
      title: 'Two questions, two motions',
      text: r`
        A ball rolls off a level edge. After $t$ seconds it is falling at
        $10t$ m/s. It started with zero **downward** speed, so its average
        downward speed is half that, $5t$ m/s. Multiply by $t$ to find the drop.

        $$ \text{height fallen in metres} = 5t^2 $$

        To work backwards, divide the height by 5. What number multiplied by
        itself gives that answer?

        :::example
        A ball rolls sideways at 9 m/s off a platform 45 m high.

        1. **How long?** Only the fall decides. $45 ÷ 5 = 9$ and $3 × 3 = 9$.
           The ball falls 45 m in 3 s.
        2. **How far?** It keeps its 9 m/s sideways for those 3 s.
           That gives $9 \times 3 = 27$ m.
        :::
      `,
      figure: { type: 'projectile', height: 45, angle: 0, speed: 9, world: [100, 52], strobe: 1, static: true, alt: 'A ball rolling sideways off a platform 45 metres high, shown once every second. It lands 27 metres out after 3 seconds.' },
    },
    {
      id: 'fall-time',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { ts: [1, 2], vs: [2, 3, 4], say: (hh, vv) => `A marble rolls off ${aAn(hh)} ${hh} m high ledge, moving sideways at ${vv} m/s.` },
          { ts: [2, 3, 4], vs: [8, 12, 15], say: (hh, vv) => `A ball rolls horizontally at ${vv} m/s from a cliff ${hh} m high.` },
          { ts: [1, 2], vs: [12, 15, 16], say: (hh, vv) => `A ball is kicked horizontally at ${vv} m/s off ${aAn(hh)} ${hh} m high wall.` },
        ]);
        const t = rng.pick(scene.ts);
        const height = 5 * t * t;
        const v = rng.pick(scene.vs.filter((vv) => vv * t !== height));
        const c = scene.say(height, v);
        return {
          text: r`${c} **How long is it in the air?** (Take $g = 10 \text{ m/s}^2$ and ignore the air.)`,
          answer: t,
          unit: 's',
          wrong: [
            [height / v, 'That treats the height as a sideways distance. The sideways speed has no say in the fall. How long does a *dropped* object take to fall that far?'],
            ...(height / G === t ? [] : [[height / G, 'That assumes a steady downward speed of 10 m/s. The ball starts with zero vertical speed.']]),
          ],
          hints: [
            'The sideways speed does not matter here. Only the fall decides the time.',
            `The height in metres is 5 times the square of the time in seconds. What number squared gives ${height / 5}?`,
          ],
          explain: r`The fall of ${height} m takes ${t} s. Dividing ${height} by 5 gives ${t * t}, and $${t} \times ${t} = ${t * t}$. The sideways speed of ${v} m/s only affects where it lands.`,
        };
      },
    },
    {
      id: 'how-far-out',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const scene = rng.pick([
          { ts: [2, 3, 4], vs: [6, 8, 12, 14], say: (hh, vv) => `A ball rolls horizontally off a ledge ${hh} m above a lake at ${vv} m/s.`, ask: 'How far from the foot of the ledge does it enter the water?' },
          { ts: [1, 2], vs: [2, 3, 4, 6], say: (hh, vv) => `A marble rolls off a level ramp ${hh} m above the floor at ${vv} m/s.`, ask: 'How far does it travel horizontally before touching the floor?' },
          { ts: [1, 2], vs: [2, 3, 4, 6], say: (hh, vv) => `A cart moves horizontally at ${vv} m/s along a model railway ${hh} m above the ground. A ball slips from the cart without a push.`, ask: 'How far forward from its release point will the ball land?' },
        ]);
        const t = rng.pick(scene.ts);
        const height = 5 * t * t;
        const v = rng.pick(scene.vs.filter((vv) => vv * t !== height));
        return {
          text: r`${scene.say(height, v)} **${scene.ask}** (Ignore the air. Take $g = 10 \text{ m/s}^2$.)`,
          answer: v * t,
          unit: 'm',
          wrong: [
            [height, 'That is the height of the fall. How far does it move *sideways* in that time?'],
            [v * height, `The sideways motion lasts only as long as the fall: ${t} s, not ${height}.`],
          ],
          hints: ['First find the time from the height. In the air, the object keeps the sideways speed it had at the edge.', `Distance = speed × time, with ${t} s in the air.`],
          explain: r`The drop is ${height} m. Divide by 5 to get ${t * t}, the square of the time in seconds. The sideways velocity stays at ${v} m/s for ${t} s, giving $${v} \times ${t} = ${v * t}$ m.`,
        };
      },
    },
    {
      id: 'faster-shot',
      type: 'fill',
      review: true,
      gen: (rng) => {
        const speed = rng.pick([4, 6, 8]);
        const other = rng.pick([speed / 2, 2 * speed]);
        const double = other > speed;
        const height = rng.pick([5, 20]);
        const higher = rng.bool();
        const second = higher ? 4 * height : height;
        const time = Math.sqrt(2 * height / G);
        const time2 = Math.sqrt(2 * second / G);
        const d = speed * time;
        const d2 = other * time2;
        const distances = ['half as far', 'just as far', 'twice as far', 'four times as far'];
        const answer = distances[[0.5, 1, 2, 4].indexOf(d2 / d)];
        return {
          text: `Two balls roll horizontally off ledges. Ball A leaves a **${height} m** ledge at **${speed} m/s**. Ball B leaves a **${second} m** ledge at **${other} m/s**. Ignore the air. Compare the flights.`,
          template: `Ball B is in the air [[${higher ? 'just as long|*twice as long' : '*just as long|twice as long'}]] as A and travels [[${distances.map((s) => s === answer ? '*' + s : s).join('|')}]] sideways.`,
          hints: ['Work out the fall time for each height before comparing sideways distances.', `A falls for ${time} s and B for ${time2} s. Multiply each time by its own sideways speed.`],
          explain: `A falls for ${time} s, travelling ${speed} × ${time} = ${d} m sideways. B falls for ${time2} s and travels ${other} × ${time2} = ${d2} m sideways. B moves sideways ${double ? 'twice' : 'half'} as fast and has ${higher ? 'twice as much time' : 'the same time'} to do it.`,
        };
      },
    },
    {
      id: 'cliff-target',
      type: 'interact',
      title: 'Where will it land?',
      text: `
        Roll a ball horizontally off the 20 m ledge. A flag stands
        30 m out from the foot of the ledge.

        What speed will bring the ball down by the flag? Try your
        prediction before changing the slider again.
      `,
      widget: { ...CLIFF, speed: 5, speedRange: [5, 25, 5], target: { x: 30, width: 3 } },
      check: (s) => {
        if (!s.launched) return 'Press **Play** to test your speed.';
        if (s.hit) return true;
        return s.miss === 'short'
          ? `Too short: it lands ${num(s.range, 1)} m out. In its 2 s of flight the ball has to cover 30 m sideways.`
          : `Too long: it lands ${num(s.range, 1)} m out. In its 2 s of flight the ball should cover only 30 m sideways.`;
      },
      solution: { speed: 15 },
      hints: ['The ball is in the air for 2 s, whatever you choose.', 'Which steady speed covers 30 m in 2 s?'],
      explain: r`The fall takes 2 s. To cover 30 m sideways in that time: $\frac{30}{2} = 15$ m/s.`,
    },
    {
      id: 'max-range',
      type: 'interact',
      attempts: 8,
      title: 'Comparing kicks',
      text: `
        A player kicks a football on a level field. Keep the speed at 20 m/s
        and vary the angle above the ground.

        Which kick goes furthest before the first bounce? Compare a low
        kick and a steep one. The earlier paths stay on screen.
      `,
      widget: { type: 'projectile', angle: 20, speed: 20, angleRange: [10, 80, 5], world: [46, 22], keep: 5 },
      check: (s) => {
        if (!s.launched) return 'Press **Play** to test this angle.';
        if (s.angle === 45) return true;
        if (s.best && s.best.range > s.range + 1e-6) return `This kick reaches ${num(s.range, 1)} m, but your ${s.best.angle}° kick went further: ${num(s.best.range, 1)} m. Keep searching near your best.`;
        return s.angle < 45
          ? `${num(s.range, 1)} m. A low kick is fast sideways but comes down too soon. Try a steeper kick.`
          : `${num(s.range, 1)} m. A steep kick stays up for a long time but hardly moves sideways. Try a lower kick.`;
      },
      solution: { angle: 45 },
      hints: ['Try a low angle, a steep one and something in between. Which lands furthest?', 'The best angle is exactly half-way between flat and straight up.'],
      explain: `
        At 20 m/s on a level field **45°** wins, with 40 m.
        A lower kick loses time in the air. A higher one has less
        sideways speed. We’ve ignored air resistance and spin.
      `,
    },
    {
      id: 'same-range',
      type: 'interact',
      attempts: 6,
      title: 'Two ways to the same spot',
      text: `
        The dashed path shows a kick at **30°**. It lands 34.6 m away, where the
        flag is.

        **Find a different angle that lands on the same flag**, at the same
        speed of 20 m/s.
      `,
      widget: {
        type: 'projectile', angle: 45, speed: 20, angleRange: [10, 80, 5], world: [46, 22], keep: 2,
        ghosts: [{ angle: 30, speed: 20, label: '30°' }], target: { x: 34.6, width: 2 },
      },
      check: (s) => {
        if (!s.launched) return 'Press **Play** to test this angle.';
        if (s.angle === 30) return 'That is the same 30° kick again. Find a *different* angle that reaches the flag.';
        if (s.hit) return true;
        if (s.angle === 45) return 'At 45° the ball flies its furthest and overshoots. Which other angle gives up just as much range as 30° does?';
        return s.miss === 'short' ? `Too short by ${num(-s.error, 1)} m.` : `Too long by ${num(s.error, 1)} m.`;
      },
      solution: { angle: 60 },
      hints: ['30° is 15° below the best angle of 45°. Try the same distance on the other side.'],
      explain: `
        Both kicks land in the same place. At **60°** the ball travels more
        slowly sideways than at 30°, but it stays up for longer.
      `,
    },
    {
      id: 'teach-angles',
      type: 'info',
      title: 'Choosing the angle',
      text: r`
        Compare kicks at the **same speed** on level ground. Ignore the air.

        - A low kick travels quickly sideways but comes down soon. A
          steep kick stays up longer but moves more slowly sideways.
          The greatest horizontal distance, or **range**, occurs at **45°**.
        - Two angles equally far either side of 45° give equal ranges.
          Such a pair adds up to **90°**.

        :::example
        30° and 60° are both 15° away from 45°, and $30 + 60 = 90$.

        The partner of a 5° kick is $90 - 5 = 85°$.
        :::

        A kick from a raised platform has extra time to fall. The equal-range
        rule depends on the start and finish being at the same height.
      `,
      figure: {
        type: 'projectile', angle: 45, speed: 20, world: [46, 22], strobe: 0, static: true,
        ghosts: [{ angle: 30, speed: 20, label: '30°' }, { angle: 60, speed: 20, label: '60°' }],
        alt: 'Three football kicks from the same point at the same speed. The 45 degree kick lands furthest, 40 metres away. The 30 degree and 60 degree kicks, drawn dashed, both land on one spot a little short of that.',
      },
    },
    {
      id: 'pairs',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const a = rng.pick([10, 15, 20, 25, 35, 40, 50, 55, 65, 70, 75, 80]);
        const thing = rng.pick(['A football', 'A rugby ball', 'A playground ball']);
        return {
          text: `${thing} kicked at **${a}°** above level ground lands at a certain spot. With the same starting speed and no air, which *other* angle lands on that same spot?`,
          answer: 90 - a,
          unit: '°',
          wrong: [[45, '45° gives the greatest range of all, so it lands further away.'], [2 * a, 'Doubling does not work. Think of the two angles as equally far either side of 45°.']],
          hints: ['The two angles sit equally far either side of 45°.', 'Together they make 90°.'],
          explain: r`The two angles add up to 90°: $90 - ${a} = ${90 - a}$. One is ${Math.abs(45 - a)}° below 45°, the other ${Math.abs(45 - a)}° above it.`,
        };
      },
    },
    {
      id: 'example-up-and-over',
      type: 'info',
      title: 'Up and over',
      text: r`
        Follow a kick that starts and ends at ground level. The ball’s
        **upward** speed sets the time in the air: gravity takes away 10 m/s
        of it every second until the ball stops rising, and coming down takes
        just as long. At the top its vertical velocity is zero. Gravity still
        acts and the ball is still moving sideways.

        :::example
        A ball leaves the ground moving 5 m/s sideways and 30 m/s upwards.

        1. Rising: $\frac{30}{10} = 3$ s. Coming down: another 3 s. That is
           6 s in the air.
        2. Sideways: $5 \times 6 = 30$ m.
        :::
      `,
      figure: { type: 'projectile', angle: 80.54, speed: 30.414, world: [100, 52], strobe: 1, static: true, alt: 'A ball launched steeply from level ground, shown once every second. It climbs for 3 seconds, to 45 metres, comes down for another 3 seconds and lands 30 metres away.' },
    },
    {
      id: 'kick',
      type: 'numeric',
      stretch: true,
      review: true,
      gen: (rng) => {
        const vy = rng.pick([10, 15, 20]);
        const vx = rng.pick([6, 8, 10, 12, 14]);
        const up = vy / G;
        const total = 2 * up;
        return {
          text: r`
            A football is kicked from level ground. As it leaves the boot it is
            moving **${vx} m/s sideways** and **${vy} m/s upwards**.

            How far away does it land? (Take $g = 10 \text{ m/s}^2$ and ignore the air.)
          `,
          answer: vx * total,
          unit: 'm',
          wrong: [
            [vx * up, `That is how far it has gone when it reaches the top, after ${num(up)} s. It still has to come down.`],
            [vx * vy, 'The two speeds are not multiplied together. First find how long the ball is in the air.'],
          ],
          hints: [
            'Start with the up-and-down motion: it loses 10 m/s of upward speed every second. How long until it stops rising?',
            `It rises for ${num(up)} s, and coming down takes just as long.`,
            `So it is in the air for ${num(total)} s, moving sideways at ${vx} m/s all the while.`,
          ],
          explain: r`Upwards: ${vy} m/s is lost at 10 m/s each second, so the ball rises for ${num(up)} s and falls for another ${num(up)} s: ${num(total)} s in the air. Sideways: $${vx} \times ${num(total)} = ${num(vx * total)}$ m.`,
        };
      },
    },
    {
      id: 'sort',
      type: 'bucket',
      text: 'A ball is flying through the air (no air resistance). Sort each statement by the part of its motion it describes.',
      buckets: ['Sideways motion', 'Up-and-down motion'],
      items: [
        ['Velocity stays the same', 0],
        ['No force acts in this direction', 0],
        ['In equal times the ball covers equal distances in this direction', 0],
        ['Determines how far the ball moves along the ground in one second', 0],
        ['Gravity acts in this direction', 1],
        [r`Accelerates at $10 \text{ m/s}^2$`, 1],
        ['Decides how long the ball stays up', 1],
      ],
      explain: 'Sideways: no force, so steady velocity. Up and down: gravity, so a steady acceleration. The two never interfere.',
    },
  ],
  recap: [
    'With gravity alone, we can work out horizontal and vertical motion separately.',
    '**Sideways:** no force (ignoring air), so the velocity stays constant.',
    r`**Up and down:** free fall at $g = 10 \text{ m/s}^2$. The vertical motion sets the time in the air.`,
    'At a fixed starting speed on level ground with no air resistance, 45° gives the greatest range, and two angles that add up to 90° land on the same spot.',
  ],
  next: 'Next: a quantity that never gets used up, only passed along.',
};
