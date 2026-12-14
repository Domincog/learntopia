// Aptitude & Cognitive Tests · Lesson 17 · Raven-Style 3×3 Pattern Matrices
import { tileOptions, rotName, describeGrid, linePuzzle } from '../helpers-spatial.js';

export default {
  id: 'progressive-matrices',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'The missing tile in a 3×3 grid',
      text: `
        This **3×3 pattern matrix** is like those in Raven's Progressive Matrices. Look across each **row** (and down each **column**) of the grid below.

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
      `,
    },
    {
      id: 'teach-four-matrix-rules',
      type: 'info',
      title: 'Test one row against the next',
      text: `
        In these grids the same rule must fit the first two rows. Make a prediction from row 1. If it also works for row 2, try it on the missing tile in row 3.

        - In a **Latin square**, each symbol appears once per row and once per column. Try checking shape before shading.
        - In a **progression**, one feature changes at every step. An arrow might turn a quarter turn to the right while its shading stays fixed.
        - In an **overlay**, the first two tiles determine which lines are drawn on the third. Start with one line and see where it appears.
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
      hints: ['Which shape is absent from row 3?', 'The bottom row has a group of two and a group of three. Check the counts in the last column as well.'],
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
          text: 'Which tile fits the pattern in the bottom right?',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: describeGrid(shownGrid), speakAlt: true,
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
            text: 'Which tile fits the pattern in the bottom right?',
            figure: {
              type: 'pattern-matrix',
              grid: shownGrid,
              alt: describeGrid(shownGrid), speakAlt: true,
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
          text: 'Which tile fits the pattern in the bottom right?',
          figure: {
            type: 'pattern-matrix',
            grid: shownGrid,
            alt: describeGrid(shownGrid), speakAlt: true,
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
      title: 'What happens to a shared line?',
      text: `
        The first tile below has an up stroke and a right stroke. The second has a right stroke and a down stroke. Look at the right stroke. It appears twice.

        | Rule | What stays | Result |
        |---|---|---|
        | Addition | Anything on either tile | Up, right, down |
        | Exclusive OR (XOR) | Lines on just one tile | Up, down |
        | Intersection (AND) | Lines on both tiles | Right |

        The picture shows **XOR**. Try covering the shared stroke in both tiles. The two strokes you can still see make the result.

        If the two tiles shared no lines, addition and XOR would look alike. Find a row with an overlap before you decide.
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
      title: 'Build the third tile',
      text: 'Work out what happens to the shared lines in the first two rows. Use the four direction buttons to build the missing tile in the last row.',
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
      explain: 'The line pointing right appears twice in the last row, so it cancels under XOR. The up, left and down strokes each appear once. Keep those three.',
    },
    {
      id: 'rev-visual-add',
      type: 'choice',
      review: true,
      gen: (rng) => linePuzzle(rng, 'add'),
    },
    {
      id: 'rev-xor-matrix',
      type: 'choice',
      review: true,
      gen: (rng) => linePuzzle(rng, 'xor'),
    },
    {
      id: 'stretch-keep-common',
      type: 'choice',
      stretch: true,
      title: 'Challenge: a third pattern',
      gen: (rng) => linePuzzle(rng, 'common'),
    },
    {
      id: 'reflect-matrix',
      type: 'reflect',
      text: 'In a row of three tiles the first two have no lines in common. The third shows all the lines. Which rules could fit, and what would you look for in another row?',
      model: 'Addition and XOR both fit. I would look for a row where the first two tiles share a line. Addition keeps it and XOR removes it. I would check whether the other lines survive as well.',
    },
  ],
  recap: [
    'Scan every 3×3 matrix across **Row 1**, verify on **Row 2**, apply to **Row 3**, and cross-check down the **columns**.',
    'In a three-by-three **Latin square**, each symbol occurs once per row and once per column. Check shape and shading separately.',
    '**Progression matrices** step one attribute across rows (rotation, count) while another stays fixed or steps down columns.',
    'For line-segment matrices, test the three overlay rules: **Addition** (keep all), **XOR** (cancel duplicates), and **Intersection** (keep only duplicates).',
  ],
  next: 'Next: train your spatial eye to tell true 2D rotations apart from sneaky mirror flips—and unfold paper-folding hole punches.',
};
