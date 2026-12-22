// Aptitude & Cognitive Tests · Lesson 16 · Abstract Pattern Sequences
import { tileOptions, rotName, dotName, describeCell } from '../helpers-spatial.js';

export default {
  id: 'visual-sequences-rules',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Two things moving at once',
      text: `
        Look at the four visual tiles below. **Two things** are changing from left to right.

        **Which tile belongs in the "?" box?**
      `,
      figure: {
        type: 'pattern-matrix', speakAlt: true,
        sequence: [
          { shape: 'arrow', fill: 'solid', color: 'blue', rot: 0, dot: 0 },
          { shape: 'arrow', fill: 'solid', color: 'blue', rot: 90, dot: 2 },
          { shape: 'arrow', fill: 'solid', color: 'blue', rot: 180, dot: 4 },
          null,
        ],
        alt: 'A sequence of three tiles plus a question mark: tile 1 has an arrow pointing up and dot top-left; tile 2 arrow right and dot top-right; tile 3 arrow down and dot bottom-right.',
      },
      options: tileOptions(
        { shape: 'arrow', fill: 'solid', color: 'blue', rot: 270, dot: 6 },
        [
          [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 270, dot: 4 }, 'The arrow fits. This dot stays put. Continue the corner pattern one more step.'],
          [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 90, dot: 6 }, 'The dot fits. From down, a clockwise quarter-turn points left.'],
          [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 0, dot: 0 }, 'The first tile returns after four quarter-turns. Only three have passed here.'],
        ],
      ),
      explain: `
        The two parts make the same size turn.
        1. **Arrow:** turns **90° clockwise** each step (up → right → down → **left**).
        2. **Orange dot:** hops clockwise around the four corners (top-left → top-right → bottom-right → **bottom-left**).
      `,
    },
    {
      id: 'teach-sprsc',
      type: 'info',
      title: 'Keep one feature in view',
      text: `
        Imagine three tiles with one dark circle, two pale circles and three dark circles. A fourth tile has four dark circles. Does it fit?

        Counting alone says yes. The shading tells a different story. If it alternates dark, pale, dark, the fourth tile should be **pale**. A match on one feature can hide a mistake on another.

        You can track **shape**, **position**, **direction**, **shading** or **count**. Try a rule on every step, then check the features you set aside.
      `,
    },
    {
      id: 'teach-rotation-angles',
      type: 'info',
      title: 'How far did the arrow turn?',
      text: `
        A full turn is **360°**. Imagine a clock face with an arrow pointing straight up at 12.

        - Turn clockwise (CW) to 3. That takes a **quarter-turn**, 90°.
        - Half that step is **45°**. The arrow points up and right, as in the second tile below.
        - A **half-turn**, 180°, takes the arrow all the way from 12 to 6.

        Going anticlockwise (ACW) reverses the direction. With quarter-turns from 12 you pass 9, then 6, then 3. The size of each step stays the same.
      `,
      figure: {
        type: 'pattern-matrix',
        sequence: [
          { shape: 'arrow', fill: 'soft', color: 'teal', rot: 0 },
          { shape: 'arrow', fill: 'soft', color: 'teal', rot: 45 },
          { shape: 'arrow', fill: 'soft', color: 'teal', rot: 90 },
          { shape: 'arrow', fill: 'soft', color: 'teal', rot: 135 },
        ],
        alt: 'Four tiles showing a teal arrow rotating 45 degrees clockwise each step: up, up-right, right, down-right.',
        caption: '45° clockwise (eighth-turn) each step: up → up-right → right → down-right.',
      },
    },
    {
      id: 'rev-single-rule-seq',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const mode = rng.pick(['rot90', 'rot45', 'count', 'shading']);
        const col = rng.pick(['blue', 'teal', 'violet']);
        if (mode === 'rot90') {
          const cw = rng.bool(0.5);
          const step = cw ? 90 : 270;
          const start = rng.pick([0, 90, 180, 270]);
          const seq = [0, 1, 2].map((i) => ({ shape: 'arrow', fill: 'solid', color: col, rot: (start + i * step) % 360 }));
          const ansRot = (start + 3 * step) % 360;
          const ans = { shape: 'arrow', fill: 'solid', color: col, rot: ansRot };
          const dir = cw ? '90° clockwise' : '90° anticlockwise';
          return {
            text: 'Find the missing 4th tile in this visual sequence.',
            figure: { type: 'pattern-matrix', speakAlt: true, sequence: [...seq, null], alt: `Three tiles with an arrow pointing ${seq.map((c) => rotName(c.rot)).join(', ')}, followed by a question mark.` },
            options: tileOptions(ans, [
              [{ ...ans, rot: (ansRot + 180) % 360 }, `Wrong spin direction! Check how the arrow turns from tile 1 to tile 3 (**${dir}**) and turn once more from ${rotName(seq[2].rot)}.`],
              [{ ...ans, rot: (ansRot + step) % 360 }, `Too far (or wrong direction): trace one step of **${dir}** from ${rotName(seq[2].rot)}.`],
              [{ ...ans, rot: seq[2].rot }, 'That repeats the 3rd tile without rotating.'],
            ]),
            hints: [`Trace the tip of the arrow: ${seq.map((c) => rotName(c.rot)).join(' → ')}.`],
            explain: `The arrow rotates **${dir}** every step, landing on **${rotName(ansRot)}**.`,
          };
        }
        if (mode === 'rot45') {
          const cw = rng.bool(0.5);
          const step = cw ? 45 : 315;
          const start = rng.pick([0, 45, 90, 135, 180, 225, 270, 315]);
          const seq = [0, 1, 2].map((i) => ({ shape: 'arrow', fill: 'soft', color: col, rot: (start + i * step) % 360 }));
          const ansRot = (start + 3 * step) % 360;
          const ans = { shape: 'arrow', fill: 'soft', color: col, rot: ansRot };
          const dir = cw ? '45° clockwise' : '45° anticlockwise';
          return {
            text: 'Which tile comes next if the step stays the same?',
            figure: { type: 'pattern-matrix', speakAlt: true, sequence: [...seq, null], alt: `Three tiles with an arrow pointing ${seq.map((c) => rotName(c.rot)).join(', ')}, followed by a question mark.` },
            options: tileOptions(ans, [
              [{ ...ans, rot: (start + 3 * (cw ? 90 : 270)) % 360 }, `That turns 90° instead of 45°! Each step is only an eighth-turn (${dir}).`],
              [{ ...ans, rot: (seq[2].rot + (cw ? 315 : 45)) % 360 }, `Watch the spin direction: trace **${dir}** from ${rotName(seq[2].rot)}.`],
              [{ ...ans, rot: (ansRot + 180) % 360 }, `That points the exact opposite way—turn **${dir}** once from ${rotName(seq[2].rot)}.`],
            ]),
            hints: [`Each step turns ${dir} (half a quarter-turn). From ${rotName(seq[2].rot)}, turn ${dir} once more.`],
            explain: `Each step turns **${dir}**: ${seq.map((c) => rotName(c.rot)).join(' → ')} → **${rotName(ansRot)}**.`,
          };
        }
        if (mode === 'count') {
          const sh = rng.pick(['circle', 'square', 'triangle', 'diamond']);
          const up = rng.bool(0.5);
          const counts = up ? [1, 2, 3] : [4, 3, 2];
          const ansCount = up ? 4 : 1;
          const seq = counts.map((count) => ({ shape: sh, fill: 'solid', color: col, count }));
          const ans = { shape: sh, fill: 'solid', color: col, count: ansCount };
          return {
            text: 'Find the missing tile in this sequence.',
            figure: { type: 'pattern-matrix', speakAlt: true, sequence: [...seq, null], alt: `Three tiles showing ${counts.join(', ')} ${sh}s, followed by a question mark.` },
            options: tileOptions(ans, [
              [{ ...ans, count: counts[2] }, `That keeps the count stuck at ${counts[2]} instead of ${up ? 'adding 1' : 'subtracting 1'}.`],
              [{ ...ans, count: up ? 2 : 3 }, `Check the count step (${counts.join(' → ')}): continue changing by **${up ? '+1' : '−1'}**.`],
              [{ ...ans, fill: 'empty', count: ansCount }, 'Right count, but check whether the shading ever changed in Tiles 1–3!'],
            ]),
            explain: `The number of ${sh}s changes by **${up ? '+1' : '−1'}** each step (${counts.join(' → ')} → **${ansCount}**), keeping solid shading.`,
          };
        }
        // Shading cycle: empty -> soft -> solid -> empty (or reversed)
        const sh = rng.pick(['circle', 'square', 'pentagon', 'diamond']);
        const cycle = rng.pick([['empty', 'soft', 'solid'], ['solid', 'soft', 'empty']]);
        const seq = [cycle[0], cycle[1], cycle[2]].map((fill) => ({ shape: sh, fill, color: col }));
        const ans = { shape: sh, fill: cycle[0], color: col };
        return {
          text: 'Which tile comes next if the pattern repeats every three steps?',
          figure: { type: 'pattern-matrix', speakAlt: true, sequence: [...seq, null], alt: `Three tiles of a ${sh} with shading ${cycle.join(', ')}, followed by a question mark.` },
          options: tileOptions(ans, [
            [{ ...ans, fill: cycle[1] }, `After completing the 3-step cycle (${cycle.join(' → ')}), tile 4 wraps back to the **first** state of the cycle.`],
            [{ ...ans, fill: cycle[2] }, 'That repeats tile 3 instead of wrapping back to the start of the 3-step cycle.'],
            [{ ...ans, fill: 'striped' }, 'Striped shading never appeared in the sequence!'],
          ]),
          explain: `The shading cycles through all 3 states (**${cycle.join(' → ')}**) and then wraps back to **${cycle[0]}** on tile 4.`,
        };
      },
    },
    {
      id: 'teach-position',
      type: 'info',
      title: 'Count the places between corners',
      text: `
        The dot can sit in a corner or halfway along an edge. That makes **eight positions**.

        Starting at the top left, take one step clockwise. You land in the middle of the top edge. A second step takes you to the top right. A third takes you halfway down the right edge.

        Now look at the four tiles. At one step per tile the dot visits every position. At two steps per tile, starting at a corner, it only visits corners.
      `,
      figure: {
        type: 'pattern-matrix',
        sequence: [
          { shape: 'square', fill: 'empty', color: 'blue', dot: 0 },
          { shape: 'square', fill: 'empty', color: 'blue', dot: 1 },
          { shape: 'square', fill: 'empty', color: 'blue', dot: 2 },
          { shape: 'square', fill: 'empty', color: 'blue', dot: 3 },
        ],
        alt: 'Four tiles showing an orange dot stepping 1 perimeter slot clockwise: top-left, top-middle, top-right, right-middle.',
        caption: 'One perimeter slot clockwise each step (8 slots around the edge).',
      },
    },
    {
      id: 'interact-build-seq',
      type: 'interact',
      review: true,
      title: 'Complete the row',
      text: 'Build the fourth tile. The shapes repeat in groups of three, and the dot moves by a fixed step. Use the Shape and Move dot buttons.',
      widget: {
        type: 'pattern-matrix',
        sequence: [
          { shape: 'circle', fill: 'soft', color: 'teal', dot: 0 },
          { shape: 'square', fill: 'soft', color: 'teal', dot: 2 },
          { shape: 'triangle', fill: 'soft', color: 'teal', dot: 4 },
          null,
        ],
        build: {
          start: { shape: 'triangle', fill: 'soft', color: 'teal', dot: 0 },
          shapes: ['circle', 'square', 'triangle'],
          dots: [0, 2, 4, 6],
        },
        alt: 'Interactive visual sequence builder with circle+top-left dot, square+top-right dot, triangle+bottom-right dot, and an editable 4th tile.',
      },
      check: (s) => {
        if (s.shape === 'circle' && s.dot === 6) return true;
        if (s.shape !== 'circle' && s.dot === 6) return 'Great dot corner! Now cycle the Shape: circle → square → triangle → what wraps back to the start?';
        if (s.shape === 'circle' && s.dot !== 6) return 'Great shape! Now move the orange dot one more corner clockwise from bottom-right.';
        return 'Check both rules separately: wrap the 3-shape cycle back to the start, and move the dot one corner clockwise from bottom-right.';
      },
      solution: { shape: 'circle', dot: 6 },
      hints: [
        'Shape rule (3-step cycle): circle → square → triangle → circle.',
        'Dot rule (clockwise corners): top-left → top-right → bottom-right → bottom-left.',
      ],
      explain: 'Both rules run independently: the 3-shape cycle wraps back to **circle**, and the clockwise corner hop lands the dot at **bottom-left**.',
    },
    {
      id: 'rev-dot-perimeter',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const step = rng.pick([1, 2, 3, -1, -2]);
        const start = rng.int(0, 7);
        const mod8 = (v) => ((v % 8) + 8) % 8;
        const dots = [0, 1, 2].map((i) => mod8(start + i * step));
        const ansDot = mod8(start + 3 * step);
        const sh = rng.pick(['circle', 'diamond', 'square']);
        const seq = dots.map((dot) => ({ shape: sh, fill: 'empty', color: 'blue', dot }));
        const ans = { shape: sh, fill: 'empty', color: 'blue', dot: ansDot };
        const dirWord = step > 0 ? `${step} slot${step === 1 ? '' : 's'} clockwise` : `${-step} slot${-step === 1 ? '' : 's'} anticlockwise`;
        return {
          text: 'Track the orange dot around the **8 perimeter slots** of the tile. Where does it land in tile 4?',
          figure: {
            type: 'pattern-matrix', speakAlt: true,
            sequence: [...seq, null],
            alt: `Three tiles with an orange dot at ${dots.map(dotName).join(', ')}, followed by a question mark.`,
          },
          options: tileOptions(ans, [
            [{ ...ans, dot: mod8(dots[2] - step) }, `Wrong direction! Count **${dirWord}** around the perimeter from ${dotName(dots[2])}.`],
            [{ ...ans, dot: mod8(ansDot + 1) }, `One slot off around the perimeter: recount **${dirWord}** from ${dotName(dots[2])}.`],
            [{ ...ans, dot: mod8(ansDot + 4) }, `That sits on the opposite side of the tile—recount **${dirWord}** from ${dotName(dots[2])}.`],
            [{ ...ans, dot: mod8(ansDot - 1) }, `One slot short around the perimeter: recount **${dirWord}** from ${dotName(dots[2])}.`],
            [{ ...ans, dot: dots[2] }, 'That keeps the dot stuck at Tile 3’s position without advancing.'],
          ]),
          hints: [
            `Follow the dot: ${dots.map(dotName).join(' → ')}.`,
            `Each step moves ${dirWord} around the 8 edge positions.`,
          ],
          explain: `The dot steps **${dirWord}** each tile: ${dots.map(dotName).join(' → ')} → **${dotName(ansDot)}**.`,
        };
      },
    },
    {
      id: 'rev-two-rule-seq',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Two independent rules at once! Pick one of 2 clean combinations
        const combo = rng.pick(['rot+fill', 'shape+count']);
        if (combo === 'rot+fill') {
          const rotStep = rng.pick([90, 270]);
          const r0 = rng.pick([0, 90, 180, 270]);
          const fills = rng.pick([['empty', 'solid', 'empty', 'solid'], ['solid', 'empty', 'solid', 'empty']]);
          const seq = [0, 1, 2].map((i) => ({ shape: 'arrow', fill: fills[i], color: 'teal', rot: (r0 + i * rotStep) % 360 }));
          const ans = { shape: 'arrow', fill: fills[3], color: 'teal', rot: (r0 + 3 * rotStep) % 360 };
          const dir = rotStep === 90 ? '90° clockwise' : '90° anticlockwise';
          return {
            text: 'Which fourth tile continues both patterns?',
            figure: {
              type: 'pattern-matrix', speakAlt: true,
              sequence: [...seq, null],
              alt: `Three tiles showing an arrow: ${seq.map((c) => `${c.fill} pointing ${rotName(c.rot)}`).join('; ')}, followed by a question mark.`,
            },
            options: tileOptions(ans, [
              [{ ...ans, fill: fills[2] }, 'Check the shading rule! Does the fill stay the same as Tile 3, or alternate every tile?'],
              [{ ...ans, rot: (ans.rot + 180) % 360 }, `Check the rotation rule! Trace **${dir}** one more step from Tile 3 (${rotName(seq[2].rot)}).`],
              [{ ...ans, rot: seq[2].rot, fill: fills[2] }, 'That simply copies tile 3 without advancing either rule.'],
            ]),
            hints: [
              `Rule 1 (shading): alternates ${fills[0]} ↔ ${fills[1]}, so tile 4 is ${fills[3]}.`,
              `Rule 2 (arrow): turns ${dir} each step → ${rotName(ans.rot)}.`,
            ],
            explain: `Shading alternates (**${fills.join(' → ')}**), and the arrow turns **${dir}** to point **${rotName(ans.rot)}**.`,
          };
        }
        // Shape alternates A, B, A, B while count climbs 1, 2, 3, 4!
        const [s1, s2] = rng.sample(['circle', 'square', 'triangle', 'diamond'], 2);
        const col = rng.pick(['blue', 'violet', 'orange']);
        const shapes = [s1, s2, s1, s2];
        const seq = [0, 1, 2].map((i) => ({ shape: shapes[i], fill: 'solid', color: col, count: i + 1 }));
        const ans = { shape: shapes[3], fill: 'solid', color: col, count: 4 };
        return {
          text: 'Which fourth tile continues both patterns?',
          figure: {
            type: 'pattern-matrix', speakAlt: true,
            sequence: [...seq, null],
            alt: `Three tiles: 1 ${s1}, 2 ${s2}s, 3 ${s1}s, followed by a question mark.`,
          },
          options: tileOptions(ans, [
            [{ ...ans, shape: s1 }, `Check the shape rule! Tiles 1–3 alternate **${s1} ↔ ${s2}**—which shape comes after Tile 3?`],
            [{ ...ans, count: 3 }, 'Check the count rule! Count how many shapes appear in Tiles 1, 2, and 3.'],
            [{ ...ans, shape: s1, count: 2 }, 'Check both rules one at a time: alternating shape AND steadily climbing count.'],
          ]),
          hints: [
            `Rule 1 (shape): alternates ${s1}, ${s2}, ${s1} → ${s2}.`,
            'Rule 2 (count): climbs 1, 2, 3 → 4.',
          ],
          explain: `Shape alternates **${s1} ↔ ${s2}** (landing on **${s2}**) while count climbs **1 → 2 → 3 → 4**, giving **4 ${s2}s**.`,
        };
      },
    },
    {
      id: 'rev-odd-visual',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const kind = rng.pick(['fill', 'count', 'dot']);
        const shapes = rng.sample(['circle', 'square', 'triangle', 'diamond', 'pentagon'], 4);
        const color = rng.pick(['blue', 'teal', 'violet']);
        const tile = (i, props) => ({ shape: shapes[i], color, ...props });
        const question = (odd, others, reason, explain) => ({
          text: 'Ignore the different shapes. Compare the shading, the count, and whether a dot sits **in a corner** or **halfway along an edge**. Which tile is the odd one out?',
          options: tileOptions(tile(0, odd), [1, 2, 3].map((i) => [tile(i, others(i)), reason])),
          explain,
        });
        if (kind === 'fill') {
          const [fill, odd] = rng.sample(['solid', 'empty', 'soft'], 2);
          const count = rng.pick([1, 2]);
          return question({ fill: odd, count }, () => ({ fill, count }),
            `Two other tiles use the same shading as this one. The counts match in all four tiles.`,
            `Each tile has the same count. Three have **${fill}** shading. Only the ${shapes[0]} tile has **${odd}** shading.`);
        }
        if (kind === 'count') {
          const [count, odd] = rng.sample([1, 2, 3, 4], 2);
          return question({ fill: 'soft', count: odd }, () => ({ fill: 'soft', count }),
            `The count here is ${count}. Two other tiles also have that count.`,
            `Three tiles have a count of **${count}**. The ${shapes[0]} tile has **${odd}**. The shading stays the same.`);
        }
        const corners = rng.sample([0, 2, 4, 6], 3);
        const middles = rng.sample([1, 3, 5, 7], 3);
        const inCorner = rng.bool();
        const odd = inCorner ? corners[0] : middles[0];
        const common = inCorner ? middles : corners;
        const where = inCorner ? 'halfway along an edge' : 'in a corner';
        return question({ fill: 'empty', dot: odd }, (i) => ({ fill: 'empty', dot: common[i - 1] }),
          `The dot sits ${where}, as it does on two other tiles.`,
          `Three dots sit ${where}. The dot on the ${shapes[0]} is ${inCorner ? 'in a corner' : 'halfway along an edge'}.`);
      },
    },
    {
      id: 'stretch-three-rules',
      type: 'choice',
      stretch: true,
      title: 'Challenge: three simultaneous rules',
      gen: (rng) => {
        // Arrow rotates 90° CW, dot steps 2 slots ACW, shading alternates solid/empty!
        const r0 = rng.pick([0, 90, 180, 270]);
        const d0 = rng.pick([0, 2, 4, 6]);
        const f0 = rng.pick(['solid', 'empty']);
        const f1 = f0 === 'solid' ? 'empty' : 'solid';
        const mod8 = (v) => ((v % 8) + 8) % 8;
        const seq = [0, 1, 2].map((i) => ({
          shape: 'arrow',
          fill: i % 2 === 0 ? f0 : f1,
          color: 'blue',
          rot: (r0 + i * 90) % 360,
          dot: mod8(d0 - i * 2),
        }));
        const ans = { shape: 'arrow', fill: f1, color: 'blue', rot: (r0 + 270) % 360, dot: mod8(d0 - 6) };
        return {
          text: 'Which fourth tile continues all three patterns?',
          figure: {
            type: 'pattern-matrix', speakAlt: true,
            sequence: [...seq, null],
            alt: `Three tiles: ${seq.map((c) => `${c.fill} arrow pointing ${rotName(c.rot)} with dot at ${dotName(c.dot)}`).join('; ')}, followed by a question mark.`,
          },
          options: tileOptions(ans, [
            [{ ...ans, fill: f0 }, 'Check the shading rule! Does the fill stay the same as Tile 3 or alternate every tile?'],
            [{ ...ans, dot: mod8(d0 + 6) }, 'Watch the dot’s spin direction: it hops **anticlockwise** from corner to corner!'],
            [{ ...ans, rot: (r0 + 90) % 360 }, 'Check the arrow’s spin direction: trace one more **90° clockwise** turn from Tile 3.'],
          ]),
          hints: [
            `1. Shading alternates: ${f0}, ${f1}, ${f0} → **${f1}**.`,
            `2. Arrow turns 90° CW → **${rotName(ans.rot)}**. 3. Dot hops corners ACW → **${dotName(ans.dot)}**.`,
          ],
          explain: `Decompose all three: shading alternates to **${f1}**, arrow turns 90° CW to **${rotName(ans.rot)}**, and the dot hops corners ACW to **${dotName(ans.dot)}** (${describeCell(ans)}).`,
        };
      },
    },
    {
      id: 'reflect-visual-seq',
      type: 'reflect',
      text: 'In three tiles an arrow points up, right, down. Its shading goes solid, empty, solid. A friend suggests a solid arrow pointing left. Which part fits and which part needs checking?',
      model: 'Left fits a clockwise quarter-turn. If the shading alternates, the arrow should be empty. The proposed tile follows only the turning rule.',
    },
  ],
  recap: [
    'Scan abstract patterns one attribute at a time: **Shape · Position · Rotation · Shading · Count**.',
    'Know **90°** (quarter-turn), **45°** (eighth-turn), and **180°** (half-turn), in both clockwise (**CW**) and **anticlockwise** (**ACW**) directions.',
    'Track moving dots around the **8 perimeter slots** (2 slots = corner to corner).',
    'When two or three rules run at once, check the **easiest attribute first** and rule out options that fail it.',
  ],
  next: 'A grid gives you something a single row cannot. You can test your proposed rule on a second row before filling in the blank.',
};
