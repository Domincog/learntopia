// Aptitude & Cognitive Tests · Lesson 17 · Raven-Style 3×3 Pattern Matrices
import { xorLines, addLines, tileOptions, rotName, describeCell, lineName, describeLines } from '../helpers-spatial.js';

export default {
  id: 'progressive-matrices',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The iconic 3×3 intelligence test puzzle',
      text: `
        **3×3 pattern matrices** (like Raven's Progressive Matrices) are the most famous puzzles in cognitive testing. Look across each **row** (and down each **column**) of the grid below.

        **Which tile completes the bottom-right corner?** Take a guess!
      `,
      figure: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'circle', fill: 'empty', color: 'blue' }, { shape: 'square', fill: 'soft', color: 'blue' }, { shape: 'triangle', fill: 'solid', color: 'blue' }],
          [{ shape: 'square', fill: 'solid', color: 'blue' }, { shape: 'triangle', fill: 'empty', color: 'blue' }, { shape: 'circle', fill: 'soft', color: 'blue' }],
          [{ shape: 'triangle', fill: 'soft', color: 'blue' }, { shape: 'circle', fill: 'solid', color: 'blue' }, null],
        ],
        alt: 'A 3 by 3 matrix where every row contains one circle, one square and one triangle, and one empty, one soft and one solid fill. Row 3 has a soft triangle, a solid circle, and a question mark.',
      },
      options: tileOptions(
        { shape: 'square', fill: 'empty', color: 'blue' },
        [
          [{ shape: 'square', fill: 'solid', color: 'blue' }, 'Right shape (square), but Row 3 ALREADY has a *solid* circle! The missing shading in Row 3 is **empty** (unfilled).'],
          [{ shape: 'circle', fill: 'empty', color: 'blue' }, 'Right shading (empty), but Row 3 ALREADY has a circle and a triangle—the missing shape is **square**.'],
          [{ shape: 'triangle', fill: 'empty', color: 'blue' }, 'Row 3 already has a triangle on the left!'],
        ],
      ),
      explain: `
        **An unfilled (empty) square!** Every row contains all three shapes (**circle, square, triangle**) once AND all three shadings (**empty, soft, solid**) once. Row 3 already has triangle + circle and soft + solid, leaving **square + empty**!

        Once you know the **four core matrix rules**, even "hard" 3×3 matrices stop feeling mysterious.
      `,
    },
    {
      id: 'teach-four-matrix-rules',
      type: 'info',
      title: 'How to scan any 3×3 matrix: the 4 core rules',
      text: `
        Always scan a 3×3 matrix **across Row 1**, verify the exact same rule on **Row 2**, and then apply it to **Row 3** (checking the **columns** too as a bonus verification!). Almost every 3×3 matrix uses one of **four rules**:

        1. **Distribution of Three (Latin Square):** Every row (and usually column) contains each of 3 values **once and only once** (just like Sudoku!). Simply spot what is *missing* in Row 3.
        2. **Row Progression:** Moving left → right adds 1 object, rotates 90°, or steps a dot forward.
        3. **Visual Addition (Cell 1 + Cell 2 = Cell 3):** Lay the lines/parts of Column 1 and Column 2 on top of each other to build Column 3!
        4. **XOR / Cancellation (short for *exclusive OR* — one or the other, but NOT both):** Lay Column 1 and Column 2 together, and **erase any line that appears in BOTH**!
      `,
    },
    {
      id: 'interact-latin-build',
      type: 'interact',
      title: 'Build the missing Latin-square tile',
      text: `
        Check **Row 1** and **Row 2** below: every row uses each of the three shapes (**circle, square, triangle**) once, AND each of the three counts (**1, 2, 3**) once!

        **Use the Shape and Count buttons** to build the exact missing tile in Row 3.
      `,
      widget: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'circle', fill: 'solid', color: 'teal', count: 1 }, { shape: 'square', fill: 'solid', color: 'teal', count: 2 }, { shape: 'triangle', fill: 'solid', color: 'teal', count: 3 }],
          [{ shape: 'square', fill: 'solid', color: 'teal', count: 3 }, { shape: 'triangle', fill: 'solid', color: 'teal', count: 1 }, { shape: 'circle', fill: 'solid', color: 'teal', count: 2 }],
          [{ shape: 'triangle', fill: 'solid', color: 'teal', count: 2 }, { shape: 'circle', fill: 'solid', color: 'teal', count: 3 }, null],
        ],
        build: {
          start: { shape: 'circle', fill: 'solid', color: 'teal', count: 1 },
          shapes: ['circle', 'square', 'triangle'],
          counts: [1, 2, 3],
        },
        alt: 'Interactive 3 by 3 matrix with a buildable bottom-right tile. Row 3 has 2 triangles, 3 circles, and the editable cell.',
      },
      check: (s) => {
        if (s.shape === 'square' && s.count === 1) return true;
        if (s.shape === 'square') return 'Right shape! Now check the counts in Row 3: you already see 2 and 3, so which count is missing?';
        if (s.count === 1) return 'Right count! Now check the shapes in Row 3: you already see triangle and circle, so which shape is missing?';
        return 'Row 3 already has triangle + circle and counts 2 + 3. Which shape and count are missing?';
      },
      solution: { shape: 'square', count: 1 },
      hints: ['Missing shape in Row 3: square. Missing count in Row 3: 1.'],
      explain: 'Row 3 has 2 triangles and 3 circles, so the missing shape is **square** and the missing count is **1** (check Column 3 too: 3 triangles, 2 circles, 1 square ✓!).',
    },
    {
      id: 'rev-latin-matrix',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const shapes = rng.sample(['circle', 'square', 'triangle', 'diamond', 'pentagon'], 3);
        const fills = rng.shuffle(['empty', 'soft', 'solid']);
        const col = rng.pick(['blue', 'teal', 'violet']);
        // Construct a true 2-attribute Graeco-Latin 3×3 square with shuffled row order!
        const rowOrder = rng.shuffle([0, 1, 2]);
        const sPerm = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
        const fPerm = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
        const grid = rowOrder.map((r) => [0, 1, 2].map((c) => ({
          shape: shapes[sPerm[r][c]],
          fill: fills[fPerm[r][c]],
          color: col,
        })));
        const ans = grid[2][2];
        const shownGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
        return {
          text: 'Use the **Distribution of Three** rule on shape and shading to find the missing bottom-right tile:',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: `A 3 by 3 matrix with shapes ${shapes.join(', ')} and shadings empty, soft, solid distributed once per row and column.`,
          },
          options: tileOptions(ans, [
            [{ ...ans, fill: grid[2][0].fill }, `Check the shadings in Row 3—**${grid[2][0].fill}** already appears in Column 1!`],
            [{ ...ans, shape: grid[2][1].shape }, `Check the shapes in Row 3—a **${grid[2][1].shape}** already appears in Column 2!`],
            [{ ...ans, shape: grid[2][0].shape, fill: grid[2][1].fill }, 'Check both shape and shading in Row 3—neither can repeat a tile already shown in that row!'],
          ]),
          hints: [
            `In Row 3, you already see ${grid[2][0].shape} and ${grid[2][1].shape} → missing shape is ${ans.shape}.`,
            `In Row 3, you already see ${grid[2][0].fill} and ${grid[2][1].fill} → missing shading is ${ans.fill}.`,
          ],
          explain: `Every row and column has all three shapes and all three shadings once. Row 3 is missing **${ans.fill} ${ans.shape}**.`,
        };
      },
    },
    {
      id: 'teach-row-col-prog',
      type: 'info',
      title: 'Rule #2: Progression across rows AND down columns',
      text: `
        In a **progression matrix**, an attribute steps forward steadily across every row (or down every column)—for example:
        - **Across each row:** the arrow rotates **90° clockwise** each column, OR the count climbs **1 → 2 → 3** (or drops **3 → 2 → 1**).
        - **Down each column:** the shape or shading changes by row (Row 1 = circle, Row 2 = square, Row 3 = triangle).

        Always test whether **rows** and **columns** control **two different attributes**!

        :::example
        Look at the 3×3 grid below:
        - **Row** sets the shape (Row 1 = circle, Row 2 = square, Row 3 = triangle).
        - **Column** sets the count (Col 1 = 1, Col 2 = 2, Col 3 = 3).
        - Bottom-right (Row 3, Col 3) = **3 triangles**!
        :::
      `,
      figure: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'circle', fill: 'solid', color: 'teal', count: 1 }, { shape: 'circle', fill: 'solid', color: 'teal', count: 2 }, { shape: 'circle', fill: 'solid', color: 'teal', count: 3 }],
          [{ shape: 'square', fill: 'solid', color: 'teal', count: 1 }, { shape: 'square', fill: 'solid', color: 'teal', count: 2 }, { shape: 'square', fill: 'solid', color: 'teal', count: 3 }],
          [{ shape: 'triangle', fill: 'solid', color: 'teal', count: 1 }, { shape: 'triangle', fill: 'solid', color: 'teal', count: 2 }, { shape: 'triangle', fill: 'solid', color: 'teal', count: 3 }],
        ],
        alt: 'A 3 by 3 progression matrix: Row 1 has 1, 2, 3 circles; Row 2 has 1, 2, 3 squares; Row 3 has 1, 2, 3 triangles.',
        caption: 'Rows control the shape (circle, square, triangle); columns control the count (1, 2, 3).',
      },
    },
    {
      id: 'rev-prog-matrix',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const mode = rng.pick(['rot-prog', 'row-shape-col-count']);
        const col = rng.pick(['blue', 'teal', 'violet']);
        if (mode === 'rot-prog') {
          // Each row turns +90° CW across, AND starts 90° further CW each row down! Shading fixed per row.
          const start = rng.pick([0, 90, 180, 270]);
          const fills = rng.shuffle(['empty', 'soft', 'solid']);
          const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => ({
            shape: 'arrow',
            fill: fills[r],
            color: col,
            rot: (start + r * 90 + c * 90) % 360,
          })));
          const ans = grid[2][2];
          const shownGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
          return {
            text: 'Scan across each row (and check the row’s shading) to find the bottom-right tile:',
            figure: {
              type: 'pattern-matrix',
              grid: shownGrid,
              alt: 'A 3 by 3 matrix of arrows turning across each row, with each row keeping one shading and a missing bottom-right tile.',
            },
            options: tileOptions(ans, [
              [{ ...ans, rot: (ans.rot + 180) % 360 }, `Check the arrow rotation across Row 3: it turns **90° clockwise** each column from ${rotName(grid[2][1].rot)}.`],
              [{ ...ans, fill: fills[1] }, 'Check the shading rule in Rows 1–3: every tile in a row keeps the *same* shading!'],
              [{ ...ans, rot: grid[2][1].rot }, 'You repeated Column 2 without turning 90° clockwise one more step.'],
            ]),
            hints: [
              `Every tile in Row 3 has ${ans.fill} shading.`,
              `Across Row 3, the arrow rotates 90° CW: ${rotName(grid[2][0].rot)} → ${rotName(grid[2][1].rot)} → ?`,
            ],
            explain: `Row 3 keeps **${ans.fill}** shading and rotates **90° clockwise** each column, landing on **${rotName(ans.rot)}**.`,
          };
        }
        const shapes = rng.sample(['circle', 'square', 'triangle', 'diamond'], 3);
        const fills = rng.shuffle(['empty', 'soft', 'solid']);
        const counts = rng.pick([[1, 2, 3], [3, 2, 1]]);
        const grid = [0, 1, 2].map((r) => [0, 1, 2].map((c) => ({
          shape: shapes[r],
          fill: fills[c],
          color: col,
          count: counts[c],
        })));
        const ans = grid[2][2];
        const shownGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
        return {
          text: 'Check what each **row** controls and what each **column** controls to complete the 3×3 matrix:',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: `A 3 by 3 matrix where each row uses one shape (${shapes.join(', ')}) and each column sets count (${counts.join(', ')}) and shading (${fills.join(', ')}), with the bottom-right cell missing.`,
          },
          options: tileOptions(ans, [
            [{ ...ans, count: counts[1] }, 'Check Column 3 above it—how many shapes sit in every tile of Column 3?'],
            [{ ...ans, fill: fills[1] }, 'Check Column 3 above it—every tile in Column 3 shares the exact same shading!'],
            [{ ...ans, shape: shapes[1] }, 'Check Row 3 to the left—every tile in Row 3 uses the exact same shape!'],
          ]),
          hints: [
            `Row 3 always uses ${ans.shape}s.`,
            `Column 3 always has count ${ans.count} and ${ans.fill} shading.`,
          ],
          explain: `Each row fixes the shape (**Row 3 = ${ans.shape}**), and each column sets count and shading (**Col 3 = ${ans.count} ${ans.fill} ${ans.count === 1 ? ans.shape : `${ans.shape}s`}**).`,
        };
      },
    },
    {
      id: 'teach-add-xor',
      type: 'info',
      title: 'Rules #3 & #4: Visual Addition and XOR (Cancellation)',
      text: `
        Line-and-spoke grids are famous for feeling "impossible"—until you know the **two overlay rules**:

        - **Visual Addition (Col 1 + Col 2 = Col 3):** Imagine printing Column 1 and Column 2 onto clear plastic sheets and stacking them. Every line from **either** tile shows up in Column 3! *(For instance: Col 1 has **up spoke + right spoke**, Col 2 has **down spoke** → Col 3 keeps all three: **up, right, down**.)*
        - **XOR / Cancellation (*exclusive OR* — one or the other, but NOT both):** Stack Column 1 and Column 2—any line present in **ONLY ONE** tile stays, while any line present in **BOTH** tiles **cancels out and vanishes**!

        :::example
        Check Row 1 of an **XOR** grid below:
        - **Col 1** has **up spoke, right spoke**.
        - **Col 2** has **right spoke, down spoke**.
        - **Right spoke** appears in **BOTH** → it **cancels out**!
        - **Col 3** keeps only what appeared once: **up spoke, down spoke**!
        :::
      `,
      figure: {
        type: 'pattern-matrix',
        sequence: [
          { shape: 'none', color: 'blue', lines: ['N', 'E'] },
          { shape: 'none', color: 'blue', lines: ['E', 'S'] },
          { shape: 'none', color: 'blue', lines: ['N', 'S'] },
        ],
        alt: 'Three line tiles showing XOR cancellation: tile 1 has up spoke and right spoke; tile 2 has right spoke and down spoke; tile 3 has up spoke and down spoke because right spoke cancelled out.',
        caption: 'XOR rule: right spoke appears in both Tile 1 and Tile 2, so it vanishes in Tile 3, leaving up + down.',
      },
    },
    {
      id: 'interact-xor-build',
      type: 'interact',
      review: true,
      title: 'Build the XOR result yourself!',
      text: `
        Check **Row 1** and **Row 2** below: **Col 3** keeps every line that appears in **ONLY ONE** of Col 1 or Col 2, and **erases** any line that appears in BOTH!

        **Toggle the Up / Right / Down / Left buttons** to build the exact bottom-right XOR tile in Row 3.
      `,
      widget: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'none', color: 'teal', lines: ['N', 'E'] }, { shape: 'none', color: 'teal', lines: ['E', 'S'] }, { shape: 'none', color: 'teal', lines: ['N', 'S'] }],
          [{ shape: 'none', color: 'teal', lines: ['N', 'W'] }, { shape: 'none', color: 'teal', lines: ['N', 'S'] }, { shape: 'none', color: 'teal', lines: ['S', 'W'] }],
          [{ shape: 'none', color: 'teal', lines: ['N', 'E', 'W'] }, { shape: 'none', color: 'teal', lines: ['E', 'S'] }, null],
        ],
        build: {
          start: { shape: 'none', color: 'teal', lines: [] },
          linePool: ['N', 'E', 'S', 'W'],
        },
        alt: 'Interactive 3 by 3 XOR line matrix. Row 3 has Col 1 (up, right, left spokes) and Col 2 (right, down spokes), with an editable Col 3.',
      },
      check: (s) => {
        const want = ['N', 'S', 'W'];
        const ok = s.lines.length === want.length && want.every((v, i) => s.lines[i] === v);
        if (ok) return true;
        if (s.lines.includes('E')) return 'Check the right spoke! It appears in BOTH Col 1 AND Col 2 of Row 3, so under XOR it cancels out!';
        return 'Look at Row 3: Col 1 has up, right, left spokes and Col 2 has right, down spokes. Keep every spoke that appears in ONLY ONE of them!';
      },
      solution: { lines: ['N', 'S', 'W'] },
      hints: [
        'Which spoke appears in BOTH Col 1 (up, right, left) and Col 2 (right, down)? The right spoke — erase it!',
        'Keep the three spokes that appear once: up, down, and left.',
      ],
      explain: 'In Row 3, the **right spoke** appears in both Col 1 and Col 2, so it vanishes. **Up**, **left** (from Col 1) and **down** (from Col 2) each appear once, leaving **up, down, left**!',
    },
    {
      id: 'rev-visual-add',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // 3×3 visual addition matrix: Col 3 = union of Col 1 + Col 2!
        const pool = ['N', 'E', 'S', 'W', 'NW', 'NE', 'SW', 'SE'];
        const col = rng.pick(['blue', 'violet', 'teal']);
        const makeRow = () => {
          const picked = rng.sample(pool, 4);
          const c1 = [picked[0], picked[1]].sort();
          const c2 = [picked[2], picked[3]].sort();
          const c3 = addLines(c1, c2);
          return [c1, c2, c3];
        };
        const r0 = makeRow();
        const r1 = makeRow();
        const r2 = makeRow();
        const grid = [r0, r1, r2].map((row) => row.map((lines) => ({ shape: 'none', color: col, lines })));
        const ans = grid[2][2];
        const shownGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
        const missingOne = ans.lines.slice(0, -1);
        const extraLine = pool.find((x) => !ans.lines.includes(x)) || 'H';
        const withExtra = [...ans.lines, extraLine].sort();
        const onlyC1 = r2[0];
        return {
          text: 'Check Row 1 and Row 2 to spot the overlay rule (**Visual Addition**: Col 1 + Col 2 = Col 3). Pick the missing tile in Row 3:',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: `A 3 by 3 visual addition matrix of spokes. Row 3 has Col 1 (${describeLines(r2[0])}) and Col 2 (${describeLines(r2[1])}), then a question mark.`,
          },
          options: tileOptions(ans, [
            [{ shape: 'none', color: col, lines: missingOne }, 'You dropped one spoke! Visual addition keeps *every* spoke from both Col 1 and Col 2.'],
            [{ shape: 'none', color: col, lines: withExtra }, 'That includes an extra spoke that did not appear in either Col 1 or Col 2 of Row 3!'],
            [{ shape: 'none', color: col, lines: onlyC1 }, 'That copies only Col 1 without adding the spokes from Col 2.'],
          ]),
          hints: [`Stack Row 3 Col 1 (${describeLines(r2[0])}) and Col 2 (${describeLines(r2[1])}) together without deleting anything.`],
          explain: `Stacking Col 1 (**${describeLines(r2[0])}**) and Col 2 (**${describeLines(r2[1])}**) combines all four spokes: **${describeLines(ans.lines)}**.`,
        };
      },
    },
    {
      id: 'rev-xor-matrix',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // 3×3 XOR matrix where every row shares exactly 1 common line that cancels!
        const pool = ['N', 'E', 'S', 'W', 'T', 'B', 'L', 'R'];
        const col = rng.pick(['blue', 'teal', 'orange']);
        const makeXorRow = () => {
          const picked = rng.sample(pool, 4);
          // shared = picked[0]; unique1 = picked[1]; unique2 = picked[2], picked[3]
          const c1 = [picked[0], picked[1]].sort();
          const c2 = [picked[0], picked[2], picked[3]].sort();
          const c3 = xorLines(c1, c2);
          return { c1, c2, c3, shared: picked[0] };
        };
        const rows = [makeXorRow(), makeXorRow(), makeXorRow()];
        const grid = rows.map((row) => [row.c1, row.c2, row.c3].map((lines) => ({ shape: 'none', color: col, lines })));
        const ans = grid[2][2];
        const shownGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
        const r2 = rows[2];
        const unionLines = addLines(r2.c1, r2.c2);
        const onlyShared = [r2.shared];
        const dropOne = ans.lines.slice(1);
        return {
          text: 'Compare Col 1 and Col 2 with Col 3 in Rows 1 and 2 (**shared lines vanish!**). Pick the missing tile for Row 3:',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: `A 3 by 3 line matrix. In Row 3, Col 1 has ${describeLines(r2.c1)} and Col 2 has ${describeLines(r2.c2)}, followed by a question mark.`,
          },
          options: tileOptions(ans, [
            [{ shape: 'none', color: col, lines: unionLines }, `That is Visual Addition (it keeps the shared **${lineName(r2.shared)}**)! Check Rows 1 and 2: shared lines *cancel out*.`],
            [{ shape: 'none', color: col, lines: onlyShared }, 'That keeps ONLY the shared line—whereas Rows 1 and 2 keep everything *except* the shared line!'],
            [{ shape: 'none', color: col, lines: dropOne }, 'You erased a segment that only appeared once! Keep every line that appears in Col 1 or Col 2 alone.'],
          ]),
          hints: [
            `Which segment appears in BOTH Col 1 (${describeLines(r2.c1)}) and Col 2 (${describeLines(r2.c2)}) of Row 3?`,
            `Erase the **${lineName(r2.shared)}** and keep the remaining lines (${describeLines(ans.lines)}).`,
          ],
          explain: `Under **XOR**, the shared **${lineName(r2.shared)}** cancels out, leaving only the segments that appeared once: **${describeLines(ans.lines)}**.`,
        };
      },
    },
    {
      id: 'stretch-keep-common',
      type: 'choice',
      stretch: true,
      title: 'Challenge: the twin of XOR — keep ONLY what is shared (Intersection / AND)!',
      gen: (rng) => {
        // Bonus Raven rule: Col 3 keeps ONLY the lines present in BOTH Col 1 and Col 2 (intersection / AND)!
        const pool = ['N', 'E', 'S', 'W', 'NW', 'NE', 'SW', 'SE'];
        const col = rng.pick(['violet', 'blue']);
        const makeAndRow = () => {
          const picked = rng.sample(pool, 5);
          const shared = [picked[0], picked[1]].sort();
          const c1 = [picked[0], picked[1], picked[2]].sort();
          const c2 = [picked[0], picked[1], picked[3], picked[4]].sort();
          return { c1, c2, c3: shared };
        };
        const rows = [makeAndRow(), makeAndRow(), makeAndRow()];
        const grid = rows.map((row) => [row.c1, row.c2, row.c3].map((lines) => ({ shape: 'none', color: col, lines })));
        const ans = grid[2][2];
        const shownGrid = grid.map((row, r) => row.map((cell, c) => (r === 2 && c === 2 ? null : cell)));
        const r2 = rows[2];
        return {
          text: 'Look closely at Rows 1 and 2—this time the rule is the **opposite** of XOR! Deduce the rule from Rows 1–2 and solve Row 3:',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: `A 3 by 3 line matrix where Row 3 Col 1 has ${describeLines(r2.c1)} and Col 2 has ${describeLines(r2.c2)}, followed by a question mark.`,
          },
          options: tileOptions(ans, [
            [{ shape: 'none', color: col, lines: xorLines(r2.c1, r2.c2) }, 'That is XOR (cancelling shared lines). Check Row 1: Col 3 has *fewer* lines—it keeps ONLY the lines that appear in **both** Col 1 and Col 2!'],
            [{ shape: 'none', color: col, lines: addLines(r2.c1, r2.c2) }, 'That adds all lines together, whereas Row 1 and Row 2 shrink down to only the shared lines.'],
            [{ shape: 'none', color: col, lines: r2.c1 }, 'That copies Col 1, including a line missing from Col 2.'],
          ]),
          hints: [
            'Compare Row 1 Col 3 with Col 1 and Col 2: only lines appearing in BOTH survive!',
            `In Row 3, which spokes appear in both (${describeLines(r2.c1)}) and (${describeLines(r2.c2)})?`,
          ],
          explain: `This is the **Intersection (AND)** rule—meaning a line must appear in Col 1 **and** Col 2 to survive. In Row 3, the shared spokes are **${describeLines(ans.lines)}** (${describeCell(ans)}).`,
        };
      },
    },
    {
      id: 'reflect-matrix',
      type: 'reflect',
      text: 'You open a 3×3 visual matrix on a cognitive test and see criss-crossing line segments in every cell. What **three overlay rules** should you test on Row 1 right away?',
      model: 'Test (1) **Addition** (Col 3 combines every line from Col 1 and Col 2), (2) **XOR / Cancellation** (lines in BOTH Col 1 and Col 2 vanish), and (3) **Intersection / AND** (ONLY lines present in BOTH Col 1 and Col 2 survive).',
    },
  ],
  recap: [
    'Scan every 3×3 matrix across **Row 1**, verify on **Row 2**, apply to **Row 3**, and cross-check down the **columns**.',
    '**Distribution of Three (Latin Square):** each of 3 shapes, shadings or counts appears once per row—just find the missing one.',
    '**Progression matrices** step one attribute across rows (rotation, count) while another stays fixed or steps down columns.',
    'For line-segment matrices, test the three overlay rules: **Addition** (keep all), **XOR** (cancel duplicates), and **Intersection** (keep only duplicates).',
  ],
  next: 'Next: train your spatial eye to tell true 2D rotations apart from sneaky mirror flips—and unfold paper-folding hole punches.',
};
