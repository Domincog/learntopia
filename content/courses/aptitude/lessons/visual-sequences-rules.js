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

        **Which tile belongs in the "?" box?** Take a guess—then we will learn the five-item checklist that breaks any abstract pattern open!
      `,
      figure: {
        type: 'pattern-matrix',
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
          [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 270, dot: 4 }, 'Right arrow direction (left), but the orange dot keeps hopping clockwise from corner to corner (top-left → top-right → bottom-right → **bottom-left**)!'],
          [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 90, dot: 6 }, 'Right dot corner (bottom-left), but the arrow turns 90° clockwise each step: up → right → down → **left**.'],
          [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 0, dot: 0 }, 'That repeats Tile 1 too early! After 3 quarter-turns (270°), the arrow points left and the dot sits at bottom-left.'],
        ],
      ),
      explain: `
        Track one piece at a time!
        1. **Arrow:** turns **90° clockwise** each step (up → right → down → **left**).
        2. **Orange dot:** hops clockwise around the four corners (top-left → top-right → bottom-right → **bottom-left**).

        Trying to stare at the whole picture at once overwhelms working memory. Separating the puzzle into **one attribute at a time** makes it effortless!
      `,
    },
    {
      id: 'teach-sprsc',
      type: 'info',
      title: 'The 5-attribute scan: Shape · Position · Rotation · Shading · Count',
      text: `
        **Abstract (inductive) reasoning** questions never require math formulas—they test whether you can spot simple rules governing pictures. Never look at the whole tile at once. Scan these **five independent attributes** one by one:

        1. **Shape:** Does the shape stay fixed, alternate (A, B, A, B), or cycle through three (circle → square → triangle)?
        2. **Position:** Does a dot or shape step around the corners/edges clockwise (**CW**, like clock hands) or **anticlockwise** (**ACW**, opposite clock hands)?
        3. **Rotation:** Does an **asymmetric** shape (one that is not identical when turned or flipped, like an arrow) turn **90°** (*ninety degrees*—a quarter-turn) or **45°** (an eighth-turn) each step?
        4. **Shading (Fill):** Does the fill cycle (empty → soft → solid → empty) or flip back and forth?
        5. **Count:** Does the number of objects climb (**1, 2, 3, 4**) or drop (**4, 3, 2, 1**)?

        :::tip Elimination super-power
        When TWO attributes change at once, solve **just the easiest attribute first**—that instantly eliminates two of the four options!
        :::
      `,
    },
    {
      id: 'teach-rotation-angles',
      type: 'info',
      title: 'Quarter-turns (90°) and eighth-turns (45°)',
      text: `
        Two angle sizes cover almost all rotation puzzles on cognitive tests:

        - A **90° quarter-turn** moves a pointer from **up → right → down → left → up** (4 steps make a full circle of **360°**).
        - A **45° eighth-turn** moves halfway between compass points (**up → up-right → right → down-right → down…**, 8 steps make a full circle).
        - **180°** is a **half-turn**—it flips straight to the opposite direction (**up ↔ down**, **left ↔ right**).

        :::example
        If an arrow starts pointing **up (0°)** and turns **90° anticlockwise (ACW)** each step:
        **up → left → down → right**.
        :::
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
            figure: { type: 'pattern-matrix', sequence: [...seq, null], alt: `Three tiles with an arrow pointing ${seq.map((c) => rotName(c.rot)).join(', ')}, followed by a question mark.` },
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
            text: 'Watch the angle carefully—it is an **eighth-turn (45°)** each step. Which tile comes next?',
            figure: { type: 'pattern-matrix', sequence: [...seq, null], alt: `Three tiles with an arrow pointing ${seq.map((c) => rotName(c.rot)).join(', ')}, followed by a question mark.` },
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
            figure: { type: 'pattern-matrix', sequence: [...seq, null], alt: `Three tiles showing ${counts.join(', ')} ${sh}s, followed by a question mark.` },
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
          text: 'The shading cycles cleanly through three states (empty, soft, solid) and repeats. Which tile comes 4th?',
          figure: { type: 'pattern-matrix', sequence: [...seq, null], alt: `Three tiles of a ${sh} with shading ${cycle.join(', ')}, followed by a question mark.` },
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
      title: 'Tracking a moving dot around a perimeter',
      text: `
        Another classic test motif is a **dot** (or small shape) marching around the **8 perimeter slots** of a square:

        - **1 step clockwise:** top-left → top-middle → top-right → right-middle → bottom-right → bottom-middle → bottom-left → left-middle.
        - **2 steps clockwise:** hops straight from **corner to corner** (top-left → top-right → bottom-right → bottom-left)!
        - **3 steps clockwise:** jumps a corner-and-a-half each time (count the 8 perimeter slots like a clock face!).

        :::example
        Below, the orange dot moves **1 slot clockwise** on every tile: top-left → top-middle → top-right → **right-middle**!
        :::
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
      title: 'Build the missing tile yourself',
      text: `
        Here **two** attributes change at once:
        - The **shape** cycles: circle → square → triangle → repeat!
        - The **orange dot** hops **clockwise around the four corners** (top-left → top-right → bottom-right → ?).

        **Use the Shape and Move dot buttons** to build the exact 4th tile inside the blue box!
      `,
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
            type: 'pattern-matrix',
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
            text: '**Two rules change together** (rotation AND shading). Solve one rule at a time to pick tile 4:',
            figure: {
              type: 'pattern-matrix',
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
          text: '**Two rules change together** (shape AND count). Solve one attribute at a time to pick tile 4:',
          figure: {
            type: 'pattern-matrix',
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
        const col = rng.pick(['blue', 'teal', 'violet']);
        if (kind === 'fill') {
          const [commonFill, oddFill] = rng.pick([['solid', 'empty'], ['empty', 'solid'], ['soft', 'solid'], ['solid', 'soft']]);
          const cnt = rng.pick([1, 2]);
          return {
            text: `All four tiles below show different shapes (${shapes.join(', ')}) with count ${cnt}. Scan their **other visual attributes** to pick the **odd one out**:`,
            options: tileOptions(
              { shape: shapes[0], fill: oddFill, color: col, count: cnt },
              [
                [{ shape: shapes[1], fill: commonFill, color: col, count: cnt }, 'This tile shares the same shading as two other tiles—look for the one tile whose shading does not match!'],
                [{ shape: shapes[2], fill: commonFill, color: col, count: cnt }, 'Three tiles share this exact shading. Check the remaining tiles for the odd shading!'],
                [{ shape: shapes[3], fill: commonFill, color: col, count: cnt }, 'Ignore the shapes (all four are different)—compare the shading across all four tiles to spot the odd one out.'],
              ],
            ),
            explain: `All four tiles have different shapes and the same count (${cnt}), so look at **shading**: three are **${commonFill}** and only the ${shapes[0]} tile is **${oddFill}**.`,
          };
        }
        if (kind === 'count') {
          const commonCount = rng.pick([2, 3]);
          const oddCount = commonCount === 2 ? 3 : 2;
          return {
            text: `All four tiles below show different shapes (${shapes.join(', ')}) with the same shading. Scan their **other visual attributes** to pick the **odd one out**:`,
            options: tileOptions(
              { shape: shapes[0], fill: 'soft', color: col, count: oddCount },
              [
                [{ shape: shapes[1], fill: 'soft', color: col, count: commonCount }, 'This tile has the same number of shapes as two other tiles—compare the counts across all four tiles!'],
                [{ shape: shapes[2], fill: 'soft', color: col, count: commonCount }, 'Three tiles share this exact count. Look for the single tile with a different number of shapes.'],
                [{ shape: shapes[3], fill: 'soft', color: col, count: commonCount }, 'Ignore the shapes (all four are different)—check how many shapes sit inside each tile!'],
              ],
            ),
            explain: `Three tiles contain **${commonCount}** shapes, while the odd tile (${shapes[0]}) contains **${oddCount}**.`,
          };
        }
        // Dot corner vs centre odd-one-out: 3 dots at corners, 1 dot at centre (8)
        const corners = rng.sample([0, 2, 4, 6], 3);
        return {
          text: `Four different shapes (${shapes.join(', ')}) each carry an orange dot. Look at **where** each dot sits and pick the **odd one out**:`,
          options: tileOptions(
            { shape: shapes[0], fill: 'empty', color: col, dot: 8 },
            [
              [{ shape: shapes[1], fill: 'empty', color: col, dot: corners[0] }, 'This dot sits in a corner just like two other tiles—look for the one tile whose dot sits somewhere different!'],
              [{ shape: shapes[2], fill: 'empty', color: col, dot: corners[1] }, 'Three tiles place the orange dot in a corner. Check where the fourth tile places its dot!'],
              [{ shape: shapes[3], fill: 'empty', color: col, dot: corners[2] }, 'That dot is in a corner like two others—find the single tile whose dot breaks that rule.'],
            ],
          ),
          explain: `Three tiles place the orange dot in a **corner**, while the odd tile (${shapes[0]}) places the orange dot right in the **centre**.`,
        };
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
          text: '**Three rules run at once** (arrow rotation, corner dot, AND shading). Eliminate wrong options one rule at a time!',
          figure: {
            type: 'pattern-matrix',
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
      text: 'Why is **solving ONE attribute at a time** (Shape, Position, Rotation, Shading, Count) far faster and safer on a visual reasoning test than staring at the whole tile at once?',
      model: 'Working memory can only track a few things at once. Locking down a single simple rule (like "shading alternates") immediately rules out 2 of the 4 choices, letting you verify just one remaining attribute between the two survivors.',
    },
  ],
  recap: [
    'Scan abstract patterns one attribute at a time: **Shape · Position · Rotation · Shading · Count**.',
    'Know **90°** (quarter-turn), **45°** (eighth-turn), and **180°** (half-turn), in both clockwise (**CW**) and **anticlockwise** (**ACW**) directions.',
    'Track moving dots around the **8 perimeter slots** (2 slots = corner to corner).',
    'When two or three rules run at once, solve the **easiest attribute first** to eliminate half the options immediately.',
  ],
  next: 'Next: scale from 1-row sequences up to full 3×3 Raven-style progressive matrices—including missing-piece distributions, visual addition and overlapping-line cancellation.',
};
