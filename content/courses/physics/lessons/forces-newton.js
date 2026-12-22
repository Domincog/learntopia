// Physics: Motion & Forces · Lesson 3 · Pushes and Pulls
import { r } from '../../../kit.js';
import { forceDiagram, G } from '../helpers.js';

export default {
  id: 'forces-newton',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'After the shove',
      text: `
        You give a block a shove across level ice and let go. Imagine there is
        no friction and no air resistance.

        What happens to its speed after your hand leaves it?
      `,
      shuffle: false,
      options: [
        { text: 'It gradually slows down and stops' },
        { text: 'It stays exactly the same' },
        { text: 'It keeps increasing' },
      ],
      answer: 1,
      explain: `
        The ice pushes up as hard as gravity pulls down. With no force along
        the ice the block keeps its speed and direction.
      `,
    },
    {
      id: 'ice',
      type: 'interact',
      graded: false,
      title: 'Less and less friction',
      text: `
        A 2 kg block starts at 6 m/s on level ice. The slider sets the
        backwards force on the sliding block. In each run this force stays
        constant until the block stops.

        **Press Go** with 3 N. Read the speed after two seconds.
        What would that reading be with no friction? Set 0 N and try it.
      `,
      widget: {
        type: 'force-cart', body: 'block', mass: 2, v0: 6, push: 0, friction: 3, frictionRange: [0, 4, 1],
        duration: 6, length: 40, vMax: 8,
      },
      check: (s) => {
        if (s.friction > 0) return 'Turn the friction all the way down to 0 N and run it again.';
        if (!s.ran) return 'Press **Go** to see what the block does with no friction.';
        return true;
      },
      solution: { friction: 0 },
      explain: `
        With 3 N of friction the block loses 1.5 m/s each second.
        After 2 s it is moving at 3 m/s. With zero friction the graph stays
        flat at 6 m/s for the whole run.
      `,
    },
    {
      id: 'first-law',
      type: 'info',
      title: "Newton's first law",
      text: `
        A block sliding straight across level ice and a book resting on a table
        have something in common. The forces on each can cancel out.

        Newton’s first law says an object **keeps its velocity** unless a
        **net force** acts on it. The net force is what remains when all
        the pushes and pulls on that object are combined.

        - With zero net force a book at rest stays at rest.
        - A moving block keeps its speed **and direction**.

        Even a car taking a bend at a steady speed needs a net force.
        Its direction changes all the way round.
      `,
    },
    {
      id: 'teach-net-force',
      type: 'info',
      title: 'Forces add up',
      text: r`
        A **force** is a push or a pull with a direction. It is measured in
        **newtons** (N): holding up a small apple takes about 1 N.

        What changes a velocity is the **net force**: forces in the same
        direction add, opposite ones subtract.

        :::example
        A dog pulls a sledge with 70 N. Its owner helps with 20 N. Friction
        pulls back with 30 N.

        - Forwards: $70 + 20 = 90$ N
        - Net force: $90 - 30 = 60$ N, forwards
        :::

        If the forces cancel exactly, the net force is zero. They are
        **balanced**, and the velocity does not change.

        A net force along the motion speeds the sledge up. A net force
        against the motion slows it down while it still slides forwards.
      `,
      figure: forceDiagram([{ n: 70, dir: 'right', label: 'dog' }, { n: 20, dir: 'right', label: 'owner' }, { n: 30, dir: 'left', label: 'friction' }], { alt: 'A sledge pulled to the right with 70 newtons and 20 newtons, with 30 newtons of friction to the left.' }),
    },
    {
      id: 'net-force',
      type: 'fill',
      title: 'Adding forces',
      gen: (rng) => {
        const scene = rng.pick(['crate', 'tug', 'car']);
        if (scene === 'crate') {
          const push = rng.int(5, 12) * 5;
          const friction = rng.int(2, push / 5 - 2) * 5;
          return {
            text: `
              The **net force** is what is left when you add the forces up, with
              opposite directions cancelling.

              You push a crate with ${push} N. Friction pushes back with ${friction} N.
            `,
            figure: forceDiagram([{ n: push, dir: 'right', label: 'push' }, { n: friction, dir: 'left', label: 'friction' }], { alt: `A crate with a ${push} newton push to the right and ${friction} newtons of friction to the left.` }),
            template: `Net force: [[${push - friction}]] N to the [[left|*right]].`,
            explain: r`The two forces pull in opposite directions, so subtract: $${push} - ${friction} = ${push - friction}$ N, in the direction of the bigger one.`,
          };
        }
        if (scene === 'tug') {
          const left = rng.int(8, 12) * 50;
          const right = left - rng.int(1, 3) * 50;
          return {
            text: `
              The **net force** is what is left when you add the forces up, with
              opposite directions cancelling.

              In a tug of war, one team pulls the rope left with ${left} N. The other pulls right with ${right} N.
            `,
            figure: forceDiagram([{ n: right, dir: 'right', label: 'team B' }, { n: left, dir: 'left', label: 'team A' }], { alt: `A block pulled left with ${left} newtons and right with ${right} newtons.` }),
            template: `Net force: [[${left - right}]] N to the [[*left|right]].`,
            explain: r`Opposite directions, so subtract: $${left} - ${right} = ${left - right}$ N, towards the stronger team.`,
          };
        }
        const a = rng.int(4, 6) * 50;
        const b = rng.int(3, 5) * 50;
        const friction = rng.int(4, 6) * 50;
        const net = a + b - friction;
        return {
          text: `
            The **net force** is what is left when you add the forces up, with
            opposite directions cancelling.

            Two friends push a broken-down car with ${a} N and ${b} N. Friction pushes back with ${friction} N.
          `,
          figure: forceDiagram([{ n: a, dir: 'right', label: 'push' }, { n: b, dir: 'right', label: 'push' }, { n: friction, dir: 'left', label: 'friction' }], { alt: `A car pushed to the right with ${a} and ${b} newtons, with ${friction} newtons of friction to the left.` }),
          template: `Net force: [[${net}]] N to the [[left|*right]].`,
          explain: r`Forces in the same direction add: $${a} + ${b} = ${a + b}$ N forwards. Friction takes away ${friction} N, leaving $${a + b} - ${friction} = ${net}$ N forwards.`,
        };
      },
    },
    {
      id: 'balance',
      type: 'interact',
      title: 'Keep it steady',
      text: `
        This crate is already sliding at **4 m/s**. Friction pulls back on it
        with 3 N.

        **Choose the push that keeps it moving at a steady 4 m/s.** Press Go to
        test each choice.
      `,
      widget: {
        type: 'force-cart', body: 'crate', mass: 2, v0: 4, friction: 3, push: 0, pushRange: [0, 8, 1],
        duration: 5, length: 60, vMax: 16,
      },
      check: (s) => {
        if (!s.ran) return 'Press **Go** to test your choice.';
        if (s.steady) return true;
        if (s.push > s.friction) return `The crate speeds up: your push is bigger than the friction, so ${s.net} N of net force is left over. A steady speed needs **zero** net force.`;
        if (s.push === 0) return 'With no push, friction is the only force. It slows the crate until it stops.';
        return 'The crate slows down: friction is bigger than your push, so the net force points backwards.';
      },
      solution: { push: 3 },
      hints: [
        'A steady velocity means no acceleration. What must the net force be then?',
        'The push has to cancel the 3 N of friction exactly.',
      ],
      explain: `
        A push of 3 N exactly cancels the 3 N of friction. The net force is
        zero, so the velocity does not change: the crate carries on at 4 m/s.

        Balanced forces do not mean "at rest". They mean **no change in velocity**.
      `,
    },
    {
      id: 'steady',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const weight = rng.pick([400, 600, 800]);
        const down = rng.bool();
        const direction = down ? 'down' : 'up';
        const start = rng.pick([2, 3, 4]);
        const end = start + rng.int(-1, 1);
        const change = Math.sign(end - start);
        const pull = down ? -change : change;
        const trend = change > 0 ? 'speeds up' : change < 0 ? 'slows down' : 'keeps the same speed';
        const reason = pull === 0
          ? `The two forces balance at ${weight} N each way.`
          : `The net force points ${pull > 0 ? 'up' : 'down'}. The ${pull > 0 ? 'cable pulls harder than gravity' : 'weight exceeds the cable pull'}.`;
        return {
          text: `A crate travels **${direction}** in a straight line on a cable. It starts at **${start} m/s** and two seconds later is moving **${direction} at ${end} m/s**. Two constant forces act on it. Gravity pulls down with ${weight} N. How hard does the cable pull up?`,
          options: [
            { text: `Less than ${weight} N`, correct: pull < 0, why: 'A weaker pull would leave a net force downwards.' },
            { text: `Exactly ${weight} N`, correct: pull === 0, why: 'Balanced forces would leave the velocity unchanged.' },
            { text: `More than ${weight} N`, correct: pull > 0, why: 'A stronger pull would leave a net force upwards.' },
          ],
          hints: ['Compare the two speeds. Does the crate need a net force along its motion, against it or neither?'],
          explain: `The crate moves ${direction} and ${trend}. ${reason}`,
        };
      },
    },
    {
      id: 'two-ways',
      type: 'interact',
      attempts: 6,
      title: 'What sets the acceleration?',
      text: r`
        Now a cart on a smooth track, starting from rest. You choose the push
        and the mass.

        **Find two different combinations that both give an acceleration of
        exactly $3 \text{ m/s}^2$.** Each run is added to the list below.
      `,
      widget: {
        type: 'force-cart', body: 'cart', mass: 1, push: 2, pushRange: [1, 12, 1], massRange: [1, 6, 1],
        duration: 4, length: 100, vMax: 24, log: true,
      },
      check: (s) => {
        const hits = new Set(s.history.filter((run) => run.a === 3).map((run) => `${run.push}/${run.mass}`));
        if (hits.size >= 2) return true;
        const last = s.history[s.history.length - 1];
        if (!last) return 'Press **Go** to measure the acceleration.';
        if (hits.size === 1 && last.a === 3) return 'That is one way. Now find a *different* push and mass that give the same 3 m/s².';
        if (last.a > 3) return `That run gave ${last.a} m/s²: too much. Push less hard, or add mass.`;
        return `That run gave ${last.a} m/s²: too little. Push harder, or take some mass off.`;
      },
      solution: { push: 9, mass: 3, history: [{ push: 6, mass: 2 }, { push: 9, mass: 3 }] },
      hints: [
        'Start with 6 N on 2 kg and read the acceleration.',
        'Now make the cart heavier. What happens to the acceleration, and how could a bigger push make up for it?',
      ],
      explain: r`
        Every winning pair has the same **ratio**, which means one number
        divided by the other: 3 N on 1 kg, 6 N on 2 kg, 9 N on 3 kg, 12 N on
        4 kg. Each time, push ÷ mass $= 3$.

        For a fixed mass, doubling the push doubles the acceleration. Keep
        the push fixed and doubling the mass halves the acceleration.
      `,
    },
    {
      id: 'second-law',
      type: 'info',
      title: "Newton's second law",
      text: r`
        For an object of constant mass, acceleration points the same way as
        the net force. Its size is net force divided by mass.

        $$ a = \frac{F_{\text{net}}}{m} \qquad \text{or} \qquad F_{\text{net}} = m \times a $$

        $F_{\text{net}}$ is the net force in newtons, $a$ the acceleration in
        $\text{m/s}^2$, and $m$ the **mass** in kilograms: how hard the object
        is to speed up or slow down.

        :::example
        A net force of 60 N acts on a 15 kg sledge.

        - **Acceleration:** $a = \frac{60}{15} = 4 \text{ m/s}^2$.
        - **Force:** $15 \times 2 = 30$ N would give it a gentler
          $2 \text{ m/s}^2$.
        - **Mass:** $\frac{60}{4} = 15$ kg is what 60 N speeds up at
          $4 \text{ m/s}^2$.
        :::

        One newton is the net force that gives 1 kg an acceleration of
        $1 \text{ m/s}^2$.
      `,
    },
    {
      id: 'f-equals-ma',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        const c = rng.pick([
          { thing: 'a shopping trolley', ms: [10, 20, 25], as: [1, 2, 3] },
          { thing: 'a small car', ms: [800, 1000, 1200], as: [2, 3, 4] },
          { thing: 'a loaded sledge', ms: [30, 40, 50], as: [1, 2] },
          { thing: 'a rider and bicycle', ms: [70, 80, 90], as: [1, 2] },
          { thing: 'a motorbike and rider', ms: [200, 250, 300], as: [3, 4, 5] },
        ]);
        const m = rng.pick(c.ms);
        const a = rng.pick(c.as);
        const F = m * a;
        const kind = rng.pick(['a', 'F', 'm']);
        if (kind === 'a') {
          return {
            text: r`A net force of **${F} N** acts on ${c.thing} with a mass of **${m} kg**. What is the acceleration?`,
            answer: a,
            unit: 'm/s²',
            wrong: [[F * m, 'Try the same push on twice the mass. It should give half the acceleration. Multiplying by mass would double it.'], [m / F, 'That is upside down: acceleration is net force ÷ mass.']],
            hints: [r`$a = \frac{F_{\text{net}}}{m}$`],
            explain: r`$a = \frac{F_{\text{net}}}{m} = \frac{${F}}{${m}} = ${a} \text{ m/s}^2$.`,
          };
        }
        if (kind === 'F') {
          return {
            text: r`What net force is needed to give ${c.thing} with a mass of **${m} kg** an acceleration of **$${a} \text{ m/s}^2$**?`,
            answer: F,
            unit: 'N',
            wrong: [[m / a, 'Dividing would mean heavier things need *less* force. They need more: multiply.'], [m + a, 'Mass and acceleration are multiplied, not added.']],
            hints: [r`$F_{\text{net}} = m \times a$`],
            explain: r`$F_{\text{net}} = m \times a = ${m} \times ${a} = ${F}$ N.`,
          };
        }
        return {
          text: r`A net force of **${F} N** gives ${c.thing} an acceleration of **$${a} \text{ m/s}^2$**. What is the mass?`,
          answer: m,
          unit: 'kg',
          wrong: [[F * a, 'Multiplying makes it far too big. Rearrange $F = ma$ to get the mass alone.']],
          hints: [r`From $F_{\text{net}} = m \times a$: divide the force by the acceleration.`],
          explain: r`$m = \frac{F_{\text{net}}}{a} = \frac{${F}}{${a}} = ${m}$ kg.`,
        };
      },
    },
    {
      id: 'example-friction',
      type: 'info',
      title: 'Several forces? Net force first',
      text: r`
        The $F$ in the rule is the **net** force. When more than one force
        acts, work out the net force first, then divide by the mass.

        :::example
        A 15 kg sledge is pulled with 80 N. Friction pulls back with 20 N.

        1. Net force: $80 - 20 = 60$ N.
        2. Acceleration: $a = \frac{60}{15} = 4 \text{ m/s}^2$.
        :::

        Dividing the 80 N pull by the mass would give too big an answer:
        friction cancels 20 N of it.
      `,
      figure: forceDiagram([{ n: 80, dir: 'right', label: 'pull' }, { n: 20, dir: 'left', label: 'friction' }], { mass: '15 kg', alt: 'A 15 kilogram sledge with an 80 newton pull to the right and 20 newtons of friction to the left.' }),
    },
    {
      id: 'with-friction',
      type: 'numeric',
      review: true,
      gen: (rng) => {
        // pick numbers for which the three classic slips all give different answers
        let m;
        let a;
        let friction;
        let push;
        for (let tries = 0; tries < 40; tries++) {
          m = rng.pick([2, 4, 5, 10]);
          a = rng.int(1, 4);
          friction = rng.int(1, 5) * (m >= 5 ? 5 : 2);
          push = m * a + friction;
          if (new Set([a, push / m, (push + friction) / m, push - friction]).size === 4) break;
        }
        return {
          text: r`A **${m} kg** crate is pushed across a floor with **${push} N**. Friction pushes back with **${friction} N**. What is the crate's acceleration?`,
          figure: forceDiagram([{ n: push, dir: 'right', label: 'push' }, { n: friction, dir: 'left', label: 'friction' }], { mass: `${m} kg`, alt: `A ${m} kilogram crate with a ${push} newton push to the right and ${friction} newtons of friction to the left.` }),
          answer: a,
          unit: 'm/s²',
          wrong: [
            [push / m, 'That uses the push alone. It is the **net** force that sets the acceleration: take the friction off first.'],
            [(push + friction) / m, 'Friction acts *against* the push, so subtract it rather than adding.'],
            [push - friction, `That is the net force, in newtons. Now divide by the ${m} kg.`],
          ],
          hints: ['First find the net force.', r`Net force $= ${push} - ${friction} = ${push - friction}$ N. Now use $a = \frac{F_{\text{net}}}{m}$.`],
          explain: r`Net force $= ${push} - ${friction} = ${push - friction}$ N. Then $a = \frac{${push - friction}}{${m}} = ${a} \text{ m/s}^2$.`,
        };
      },
    },
    {
      id: 'teach-weight',
      type: 'info',
      title: 'Mass and weight',
      text: r`
        Take the same backpack to the Moon. You still have to get just as much mass moving, but you need less force to lift it at a steady speed.

        - **Mass**, in kilograms, says how hard an object is to speed up or
          slow down.
        - **Weight** is a force, in newtons: the pull of gravity on the
          object. Near the Earth's surface, gravity pulls on every kilogram
          with about ${G} N.

        :::example
        A 50 kg rider: weight $= 50 \times ${G} = 500$ N.

        A 0.1 kg apple: weight $= 0.1 \times ${G} = 1$ N.
        :::

        So heavier things *are* pulled harder. Why, then, did the bowling
        ball not win the race in the last lesson?
      `,
    },
    {
      id: 'falling-together',
      type: 'fill',
      stretch: true,
      title: 'Back to the falling balls',
      gen: (rng) => {
        const [heavy, light] = rng.pick([
          [{ name: 'bowling ball', m: 6 }, { name: 'football', m: 0.4 }],
          [{ name: 'brick', m: 3 }, { name: 'apple', m: 0.2 }],
          [{ name: 'dumbbell', m: 10 }, { name: 'orange', m: 0.2 }],
        ]);
        const ratio = Math.round(heavy.m / light.m);
        return {
          text: r`
            Gravity pulls on every kilogram with about ${G} N. That pull is an
            object's **weight**.

            A ${heavy.m} kg ${heavy.name} and a ${light.m} kg ${light.name} are dropped, with no air in the way.
            Weight is the only force on each. Fill in the blanks.
          `,
          template: `- The ${heavy.name}: weight [[${heavy.m * G}]] N, so its acceleration is [[${G}]] m/s².\n- The ${light.name}: weight [[${light.m * G}]] N, so its acceleration is [[${G}]] m/s².`,
          hints: [
            `Weight = mass × ${G} N for every kilogram.`,
            r`Then $a = \frac{F_{\text{net}}}{m}$, with the weight as the net force.`,
            `For the ${light.name}, multiply both numbers by 10 to lose the decimal: ${light.m * G} ÷ ${light.m} is the same as ${light.m * G * 10} ÷ ${light.m * 10}.`,
          ],
          explain: r`$\frac{${heavy.m * G}}{${heavy.m}} = ${G}$ and $\frac{${light.m * G}}{${light.m}} = ${G}$. The ${heavy.name} is pulled ${ratio} times harder, but it is also ${ratio} times harder to accelerate. The two effects cancel exactly, so both objects have the same acceleration in free fall.`,
        };
      },
    },
    {
      id: 'sort',
      type: 'bucket',
      review: true,
      text: 'Is there a net force on it? Sort each situation.',
      buckets: ['Net force is zero', 'Net force is not zero'],
      items: [
        { text: 'A book lying on a table', bucket: 0 },
        { text: 'A car cruising at a steady 30 m/s on a straight road', bucket: 0, why: 'Steady speed in a straight line: the driving force and the resistance cancel.' },
        { text: 'A block gliding across frictionless ice', bucket: 0, why: 'No forces along the ice at all, and its velocity never changes.' },
        { text: 'A lift rising at constant speed', bucket: 0, why: 'Constant speed: the cable pulls up exactly as hard as gravity pulls down.' },
        { text: 'A car taking a bend at a steady 12 m/s', bucket: 1, why: 'Even at constant speed, changing direction changes velocity.' },
        { text: 'A sprinter speeding up at the start of a race', bucket: 1 },
        { text: 'A cyclist braking for a red light', bucket: 1, why: 'Slowing down is a change in velocity, so there must be a net force (backwards).' },
        { text: 'A stone just after it is dropped', bucket: 1, why: 'It is speeding up, pulled by its weight.' },
      ],
      explain: 'Zero net force means the velocity is not changing: at rest **or** moving steadily in a straight line. Speeding up, slowing down and turning all require a net force.',
    },
    {
      id: 'reflect',
      type: 'reflect',
      text: `
        On a flat road you have to keep pedalling just to hold a steady speed.
        A friend says that proves moving things need a force to keep them going.

        **How would you answer?**
      `,
      model: `
        Pedalling makes up for the backwards forces from the road and air.
        On a level, straight road at a steady speed these forces balance the
        forward push, so the net force is zero. Stop pedalling and the
        backwards forces slow the bike down. With no resistance, it would
        coast at the same speed.
      `,
    },
  ],
  recap: [
    '**First law:** with no net force, velocity does not change. Turning at a steady speed changes velocity.',
    'The **net force** is the sum of all the forces, with opposite directions cancelling.',
    'Weight is the pull of gravity in newtons. Mass is measured in kilograms.',
    r`**Second law:** $a = \frac{F_{\text{net}}}{m}$. At a fixed net force, twice the mass means half the acceleration.`,
  ],
  next: 'Next: launch something sideways and see two motions happen at once.',
};
