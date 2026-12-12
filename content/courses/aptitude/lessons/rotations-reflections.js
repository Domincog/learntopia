// Aptitude & Cognitive Tests · Lesson 18 · 2D Mental Rotation & Mirror Flips
import { ROTATE_SHAPES, tileFig, tileOptions, rotName, dotName } from '../helpers-spatial.js';
import { cleanWrong } from '../helpers-mental.js';

const SHAPE_KEYS = Object.keys(ROTATE_SHAPES);

function rotFig(shape, rot, mirror, color = 'blue', alt) {
  return {
    type: 'cube-net', mode: 'rotate', shape, rot, mirror, color, static: true,
    alt: alt || `A 2D asymmetric block shape (${shape}).`,
  };
}

const H_FLIP_DOT = { 0: 2, 2: 0, 4: 6, 6: 4 };
const V_FLIP_DOT = { 0: 6, 6: 0, 2: 4, 4: 2 };
const R180_DOT = { 0: 4, 4: 0, 2: 6, 6: 2 };
const H_FLIP_ROT = { 0: 0, 180: 180, 90: 270, 270: 90 };
const V_FLIP_ROT = { 90: 90, 270: 270, 0: 180, 180: 0 };

export default {
  id: 'rotations-reflections',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Turned flat, or flipped over?',
      text: `
        Spatial aptitude tests love asking which shapes are **pure rotations** (sliding flat on the page) and which have been **mirror-flipped** (lifted off the page and turned over).

        Look at the target blue L-shape below (with the orange dot at its top). **Only ONE of the four choices is a true rotation—the other three are mirror flips!** Which one?
      `,
      figure: rotFig('l-hook', 0, false, 'blue', 'Target shape: vertical bar of 4 squares with an orange dot at the top end and a 1-square foot sticking right at the bottom.'),
      options: [
        { text: '', figure: rotFig('l-hook', 90, false, 'teal', 'Candidate shape: horizontal bar with orange dot at right end and foot sticking down at left end.'), correct: true },
        { text: '', figure: rotFig('l-hook', 0, true, 'teal', 'Candidate shape: vertical bar with orange dot at top and foot sticking left at bottom.'), why: 'Mirror flip! Starting at the orange dot and walking down the long bar, the target’s foot turns **left** (east)—here it turns **right** (west)!' },
        { text: '', figure: rotFig('l-hook', 90, true, 'teal', 'Candidate shape: horizontal bar with orange dot at right end and foot sticking up at left end.'), why: 'Mirror flip! Walking from the orange dot along the bar, the foot sticks *up* (to the right of your walk) instead of *down* (to the left of your walk).' },
        { text: '', figure: rotFig('l-hook', 180, true, 'teal', 'Candidate shape: vertical bar with orange dot at bottom and foot sticking right at top.'), why: 'Mirror flip! Rotating 180° flips BOTH top↔bottom AND left↔right—so the foot at the top should stick *left*, not right!' },
      ],
      explain: `
        **Rotating** a flat shape on a table NEVER changes its **handedness** (just like spinning your left hand on a desk never turns it into your right hand!).

        Walking from the orange dot down the long spine of the target shape, the foot always turns **to your left**. Only the true 90° clockwise rotation keeps that left-turn!
      `,
    },
    {
      id: 'teach-handedness',
      type: 'info',
      title: 'The Landmark-Walk Method (how to beat mirror traps every time)',
      text: `
        Every asymmetric shape has **handedness**—a fixed left-vs-right layout, just like a left shoe and a right shoe can never be turned into each other by sliding them flat on the floor.

        Never try to mentally spin an entire complicated shape at once—instead, use the **Landmark-Walk Method**:

        1. **Pick a landmark** on the original shape (here, the **orange dot**).
        2. **Walk** from the orange dot along the main spine of the shape, and note which way the sticky-out branch turns: **to your LEFT** or **to your RIGHT**!
        3. On each candidate option, stand on the orange dot, walk the same spine, and check the turn:
           - **Same turn** → **True rotation!**
           - **Opposite turn** → **Mirror flip (reflection)!**

        :::key Why it never fails
        A **rotation** keeps every left turn a left turn. A **mirror flip (reflection)** turns every left turn into a right turn—no matter how far you spin it afterwards!
        :::
      `,
      figure: {
        ...rotFig('l-hook', 0, false, 'blue', 'Reference L-shape with an orange dot at the top of a 4-square vertical spine and a bottom foot sticking to the right.'),
        caption: 'Start at the orange dot and walk down the 4-square spine — the bottom foot bends to your LEFT.',
      },
    },
    {
      id: 'interact-rotate-match',
      type: 'interact',
      title: 'Feel the difference between rotating and flipping',
      text: `
        Try rotating the blue shape on the left (**Rotate 90° CW / CCW**) to match the teal **Goal** shape on the right!

        *(Hint: notice whether **Mirror flip** is needed or whether pure rotation reaches the goal!)*
      `,
      widget: {
        type: 'cube-net', mode: 'rotate', shape: 'f-shape', rot: 0, mirror: false,
        target: { rot: 90, mirror: false }, allowMirror: true,
        alt: 'Interactive 2D shape rotation lab with Rotate 90 CW, Rotate 90 CCW, and Mirror flip buttons next to a Goal shape.',
      },
      check: (s) => {
        if (s.matchesTarget) return true;
        if (s.mirror) return 'You flipped the shape into its mirror twin! No amount of rotating a mirror twin can match an unflipped goal—press "Mirror flip" again to unflip it, then rotate 90° CW.';
        return `Currently at ${s.rot}°. Try rotating 90° CW to line up the orange dot and side branch with the teal Goal!`;
      },
      solution: { rot: 90, mirror: false },
      hints: ['Leave Mirror flip OFF, and press Rotate 90° CW once!'],
      explain: 'One **90° clockwise** turn matches the Goal cleanly—and if you press Mirror flip, spinning all four ways still never matches it!',
    },
    {
      id: 'interact-mirror-proof',
      type: 'interact',
      title: 'Prove this one requires a mirror flip',
      text: `
        Now look at this new teal **Goal** on the right. Try spinning the blue shape first—notice it will NEVER match by rotation alone!

        **Flip AND rotate** the blue shape until it matches the teal **Goal** exactly.
      `,
      widget: {
        type: 'cube-net', mode: 'rotate', shape: 'j-step', rot: 0, mirror: false,
        target: { rot: 180, mirror: true }, allowMirror: true,
        alt: 'Interactive 2D shape rotation lab where the goal is a transformed J-step shape.',
      },
      check: (s) => {
        if (s.matchesTarget) return true;
        if (!s.mirror) return 'Check the landmark walk: this Goal has reversed handedness! You MUST press "Mirror flip" first, then rotate to line up the orange dot.';
        return 'Good—it is now mirrored to match the Goal’s handedness! Rotate until the orange dot lands in the same corner as the Goal.';
      },
      solution: { rot: 180, mirror: true },
      hints: ['Press "Mirror flip" once, then press "Rotate 90° CW" twice (180°).'],
      explain: 'Because the Goal has opposite handedness, **Mirror flip + 180° rotation** is required—confirming that rotations and reflections live in two separate worlds!',
    },
    {
      id: 'rev-find-rotation',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const shape = rng.pick(SHAPE_KEYS);
        const targetRot = rng.pick([90, 180, 270]);
        const mirrorRots = rng.sample([0, 90, 180, 270], 3);
        return {
          text: 'Use the **Landmark-Walk Method** (start at the orange dot). **Which ONE option is a true rotation of the target shape?** (The other three are mirror flips.)',
          figure: rotFig(shape, 0, false, 'blue', `Target 2D block shape (${shape}) with an orange landmark dot.`),
          options: [
            { text: '', figure: rotFig(shape, targetRot, false, 'teal', 'Candidate 2D block shape.'), correct: true },
            { text: '', figure: rotFig(shape, mirrorRots[0], true, 'teal', 'Candidate 2D block shape.'), why: 'Mirror flip! Walk from the orange dot—the branches turn the opposite way compared to the target.' },
            { text: '', figure: rotFig(shape, mirrorRots[1], true, 'teal', 'Candidate 2D block shape.'), why: 'Mirror flip! Its handedness is reversed from the blue target.' },
            { text: '', figure: rotFig(shape, mirrorRots[2], true, 'teal', 'Candidate 2D block shape.'), why: 'Mirror flip! No flat rotation on the page can turn the blue target into this option.' },
          ],
          hints: [
            'Stand on the orange dot of the blue target, face along its adjacent block, and note whether the next bend goes left or right.',
            `Only the true ${targetRot}° rotation preserves that exact left/right turn!`,
          ],
          explain: `Only the **${targetRot}° clockwise rotation** preserves the exact handedness (left/right turn from the orange dot) of the blue target; the other three are mirror reflections.`,
        };
      },
    },
    {
      id: 'rev-spot-mirror-odd',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Flip the prompt! Three choices are true rotations of the target; ONE is the sneaky mirror flip!
        const shape = rng.pick(SHAPE_KEYS);
        const goodRots = rng.sample([0, 90, 180, 270], 3);
        const badRot = rng.pick([0, 90, 180, 270]);
        return {
          text: 'Three of the four options below are pure **rotations** of the same shape, and **ONE option has been mirror-flipped** (the odd one out). Pick the **mirror-flipped** option!',
          figure: rotFig(shape, 0, false, 'blue', `Reference 2D block shape (${shape}) with an orange landmark dot.`),
          options: [
            { text: '', figure: rotFig(shape, badRot, true, 'teal', 'Candidate 2D block shape.'), correct: true },
            { text: '', figure: rotFig(shape, goodRots[0], false, 'teal', 'Candidate 2D block shape.'), why: `That is a pure **${goodRots[0]}° rotation** of the reference shape—not mirror-flipped!` },
            { text: '', figure: rotFig(shape, goodRots[1], false, 'teal', 'Candidate 2D block shape.'), why: `That is a pure **${goodRots[1]}° rotation** of the reference shape—same handedness!` },
            { text: '', figure: rotFig(shape, goodRots[2], false, 'teal', 'Candidate 2D block shape.'), why: `That is a pure **${goodRots[2]}° rotation** of the reference shape—keep looking for the flipped twin!` },
          ],
          hints: [
            'Walk from the orange dot along the shape on the blue reference—then find the ONE option whose bend turns the opposite direction.',
          ],
          explain: `The **mirrored** option reverses the left/right bend from the orange dot, whereas the other three are pure rotations (${goodRots.map((d) => `${d}°`).join(', ')}).`,
        };
      },
    },
    {
      id: 'teach-180-vs-mirror',
      type: 'info',
      title: 'The quick 180° vs Flip shortcut',
      text: `
        One tiny rule saves tons of time when comparing vertical or horizontal figures:

        - **Horizontal flip (left ↔ right):** swaps **left ↔ right ONLY** (top stays top!).
        - **Vertical flip (top ↔ bottom):** swaps **top ↔ bottom ONLY** (left stays left!).
        - **180° rotation (half-turn):** swaps **BOTH** top ↔ bottom **AND** left ↔ right!

        :::example
        Compare the four tiles below starting from **Tile 1** (arrow pointing **up**, orange dot at **top-right**):
        1. **Tile 1 (Original):** arrow **up**, dot **top-right**.
        2. **Tile 2 (Horizontal flip, left ↔ right):** arrow stays **up**, dot hops to **top-left**.
        3. **Tile 3 (Vertical flip, top ↔ bottom):** arrow flips **down**, dot drops to **bottom-right**.
        4. **Tile 4 (180° rotation — BOTH!):** arrow flips **down** AND dot moves diagonally to **bottom-left**!
        :::
      `,
      figure: {
        type: 'pattern-matrix',
        sequence: [
          { shape: 'arrow', fill: 'solid', color: 'blue', rot: 0, dot: 2 },
          { shape: 'arrow', fill: 'solid', color: 'teal', rot: 0, dot: 0 },
          { shape: 'arrow', fill: 'solid', color: 'violet', rot: 180, dot: 4 },
          { shape: 'arrow', fill: 'solid', color: 'orange', rot: 180, dot: 6 },
        ],
        alt: 'Four tiles: (1) blue arrow up with dot top-right; (2) teal horizontal flip: arrow up with dot top-left; (3) violet vertical flip: arrow down with dot bottom-right; (4) orange 180-degree rotation: arrow down with dot bottom-left.',
        caption: 'Left to right: Original · Horizontal flip (left ↔ right) · Vertical flip (top ↔ bottom) · 180° rotation (BOTH).',
      },
    },
    {
      id: 'rev-180-vs-mirror',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const rot0 = rng.pick([0, 90, 180, 270]);
        const dot0 = rng.pick([0, 2, 4, 6]);
        const op = rng.pick(['hflip', 'vflip', 'rot180']);
        const col = rng.pick(['blue', 'teal', 'violet']);
        const orig = { shape: 'arrow', fill: 'solid', color: col, rot: rot0, dot: dot0 };
        const hflip = { shape: 'arrow', fill: 'solid', color: col, rot: H_FLIP_ROT[rot0], dot: H_FLIP_DOT[dot0] };
        const vflip = { shape: 'arrow', fill: 'solid', color: col, rot: V_FLIP_ROT[rot0], dot: V_FLIP_DOT[dot0] };
        const rot180 = { shape: 'arrow', fill: 'solid', color: col, rot: (rot0 + 180) % 360, dot: R180_DOT[dot0] };
        const askMap = {
          hflip: {
            label: 'a **horizontal flip (left ↔ right)**',
            ans: hflip,
            wrongs: [
              [rot180, 'That flipped BOTH left↔right AND top↔bottom—which is a **180° rotation**, not a horizontal flip!'],
              [vflip, 'That is a **vertical flip (top ↔ bottom)**, not a horizontal flip (left ↔ right).'],
              [orig, 'That tile has not flipped at all!'],
            ],
            exp: `A **horizontal flip (left ↔ right)** swaps left↔right ONLY: the orange dot moves from ${dotName(dot0)} to **${dotName(hflip.dot)}**, and the arrow points **${rotName(hflip.rot)}**.`,
          },
          vflip: {
            label: 'a **vertical flip (top ↔ bottom)**',
            ans: vflip,
            wrongs: [
              [rot180, 'That flipped BOTH top↔bottom AND left↔right—which is a **180° rotation**, not a vertical flip!'],
              [hflip, 'That is a **horizontal flip (left ↔ right)**, not a vertical flip (top ↔ bottom).'],
              [orig, 'That tile has not flipped at all!'],
            ],
            exp: `A **vertical flip (top ↔ bottom)** swaps top↔bottom ONLY: the orange dot moves from ${dotName(dot0)} to **${dotName(vflip.dot)}**, and the arrow points **${rotName(vflip.rot)}**.`,
          },
          rot180: {
            label: 'a **180° rotation (half-turn)**',
            ans: rot180,
            wrongs: [
              [hflip, 'That flipped left↔right ONLY (a horizontal flip). A **180° rotation** flips top↔bottom too!'],
              [vflip, 'That flipped top↔bottom ONLY (a vertical flip). A **180° rotation** flips left↔right too!'],
              [orig, 'That tile stayed unchanged (0°)!'],
            ],
            exp: `A **180° rotation** flips BOTH left↔right AND top↔bottom: the orange dot moves diagonally from ${dotName(dot0)} to **${dotName(rot180.dot)}**, and the arrow reverses to **${rotName(rot180.rot)}**.`,
          },
        };
        const c = askMap[op];
        return {
          text: `Look at the starting tile below. Which tile shows the result of ${c.label}?`,
          figure: tileFig(orig, `Starting tile: arrow pointing ${rotName(rot0)} with orange dot at ${dotName(dot0)}.`),
          options: tileOptions(c.ans, c.wrongs),
          hints: [
            op === 'hflip'
              ? 'Horizontal flip swaps left ↔ right ONLY (top and bottom stay put!).'
              : op === 'vflip'
                ? 'Vertical flip swaps top ↔ bottom ONLY (left and right stay put!).'
                : 'A 180° half-turn swaps BOTH top ↔ bottom AND left ↔ right (moving the dot to the diagonally opposite corner!).',
          ],
          explain: c.exp,
        };
      },
    },
    {
      id: 'teach-paper-fold',
      type: 'info',
      title: 'Paper folding & hole punching: unfold one crease at a time!',
      text: `
        **Paper-folding (hole-punch)** puzzles fold a square sheet of paper once or twice, punch one or more holes through all layers, and ask what the unfolded sheet looks like!

        Two rules crack them cleanly:
        1. **Count the layers:** Every fold in half **doubles** the layers (1 fold = **2 layers**, 2 folds = **4 layers**, 3 folds = **8 layers**). One hole punched away from any crease multiplies by the number of layers!
        2. **Unfold backwards across each crease:** Each unfold **mirrors** every existing hole straight across that crease line (same distance from the crease on the opposite side!).

        :::example
        Fold a square sheet in half **left → right** (2 layers), then fold in half **top → bottom** (4 layers). Punch **1 hole** in the **centre** of the folded quarter-square (not touching any crease).
        - Unfold bottom → top: 1 hole mirrors to **2 holes** (one in top-right quarter, one in bottom-right quarter).
        - Unfold right → left: 2 holes mirror to **4 holes**—one centred in each of the four quarters, as shown below!
        :::
      `,
      figure: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'none', dot: 8 }, { shape: 'none', dot: 8 }],
          [{ shape: 'none', dot: 8 }, { shape: 'none', dot: 8 }],
        ],
        alt: 'A 2 by 2 grid representing the four unfolded quarters of the square paper sheet, with one orange punched hole centred in each of the four quarters.',
        caption: 'Unfolded sheet after 2 folds and 1 centred hole punch: 4 symmetric holes, one in each quarter.',
      },
    },
    {
      id: 'rev-paper-fold',
      type: 'numeric',
      plain: true,
      review: true,
      gen: (rng) => {
        const folds = rng.pick([1, 2, 3]);
        const holes = rng.pick([1, 2, 3]);
        const layers = 2 ** folds;
        const ans = layers * holes;
        const wrongLinear = folds * 2 * holes;
        return {
          text: `A square sheet of paper is folded cleanly in half **${folds} ${folds === 1 ? 'time' : 'times'}** in a row (each fold doubles the layers). Then **${holes} small ${holes === 1 ? 'hole is' : 'holes are'}** punched cleanly through all layers—**not touching any folded crease**. When fully unfolded, how many holes appear on the sheet?`,
          answer: ans,
          unit: 'holes',
          wrong: cleanWrong(ans, [
            [wrongLinear, `Careful: each fold **doubles** the layers (1 fold = 2, 2 folds = 4, 3 folds = 8), rather than adding 2! With ${folds} folds there are **${layers} layers**.`],
            [layers, `There are ${layers} layers, and **${holes}** holes were punched through every layer—multiply ${layers} × ${holes}.`],
            [holes, 'Remember the punch goes through *all* folded layers at once!'],
          ]),
          hints: [
            `Count the layers after ${folds} fold(s): ${Array.from({ length: folds }, (_, i) => 2 ** (i + 1)).join(' → ')} = ${layers} layers.`,
            `Multiply ${layers} layers × ${holes} hole(s) punched through each layer.`,
          ],
          explain: `Folding in half ${folds} ${folds === 1 ? 'time' : 'times'} creates **${layers} layers**. Punching **${holes}** ${holes === 1 ? 'hole' : 'holes'} away from creases through all ${layers} layers produces **${layers} × ${holes} = ${ans} holes** when unfolded.`,
        };
      },
    },
    {
      id: 'stretch-crease-notch',
      type: 'choice',
      stretch: true,
      title: 'Challenge: what if you punch RIGHT ON a crease?',
      text: `
        Fold a square sheet in half **left → right** (so the crease runs vertically down the middle), then fold in half **top → bottom** (so a second crease runs horizontally across the middle).

        Now snip **one tiny triangular notch** right off the **very corner where BOTH creases meet** (the exact centre of the original square!).

        **When you unfold the sheet completely, what appears in the middle of the square?**
      `,
      columns: 1,
      options: [
        { text: 'One single diamond-shaped hole right in the centre of the sheet', correct: true },
        { text: 'Four separate tiny triangles, one in each quarter', why: 'You get 4 separate holes when you punch *inside* the folded square away from the creases. Snipping right on the crease-intersection corner merges the four quarter-snips into a single hole in the middle!' },
        { text: 'Four notches cut out of the four outer corners of the sheet', why: 'That happens if you snip the *outer* corner (away from the creases), not the corner where both creases meet!' },
        { text: 'Two separate diamonds along the horizontal crease', why: 'The snip touches *both* creases at once, so both unfolds mirror it around the same single centre point.' },
      ],
      hints: [
        'Where does the corner where BOTH creases meet sit when the paper is flat? Right at the centre of the sheet!',
        'Unfolding once turns the corner triangle into a larger triangle across the crease; unfolding the second time mirrors that into one diamond.',
      ],
      explain: 'The corner where both creases intersect IS the **exact centre** of the flat sheet. Snipping that corner removes a quarter-diamond from all four layers around the centre, unfolding into **one single central diamond hole**!',
    },
    {
      id: 'reflect-rotation',
      type: 'reflect',
      text: 'Describe the **Landmark-Walk Method** in two sentences, and explain why it separates a true rotation from a mirror flip much more reliably than trying to spin the whole picture in your head.',
      model: 'Pick one distinctive landmark on the shape, walk along its spine, and note whether the branch turns to your left or right. True rotations keep that left/right turn identical at every angle, whereas mirror flips always reverse it. That gives you a way to check the shape without rotating it in your head.',
    },
  ],
  recap: [
    'Use the **Landmark-Walk Method**: rotations preserve left/right handedness; mirror flips ALWAYS reverse it.',
    'Know the **180° vs Flip shortcut**: a horizontal flip swaps left↔right only; a vertical flip swaps top↔bottom only; a **180° rotation** swaps **BOTH**.',
    'In **paper folding**, each halving fold **doubles** the layers ($2, 4, 8\\dots$), and unfolding mirrors holes cleanly across each crease in reverse order.',
    'A snip right on a crease merges across the crease into one larger symmetric cutout instead of separate holes.',
  ],
  next: 'Next: which faces meet when you fold a flat net into a cube? Try the skip-one rule, the Z-rule and 3D corner order.',
};
