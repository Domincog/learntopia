// Aptitude & Cognitive Tests · Lesson 18 · 2D Mental Rotation & Mirror Flips
import { ROTATE_SHAPES, rotFig, tileFig, tileOptions, rotName, dotName } from '../helpers-spatial.js';
import { cleanWrong } from '../helpers-mental.js';

const SHAPE_KEYS = Object.keys(ROTATE_SHAPES);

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
      title: 'Which L is the same piece?',
      text: 'Imagine cutting out the blue L. You can slide it and turn it on the table, keeping the dot facing up. Which piece can it cover exactly?',
      figure: rotFig('l-hook', 0, false, 'blue', 'Target shape: vertical bar of 4 squares with an orange dot at the top end and a 1-square foot sticking right at the bottom.'),
      options: [
        { text: '', figure: rotFig('l-hook', 90, false, 'teal', 'Candidate shape: horizontal bar with orange dot at right end and foot sticking down at left end.'), correct: true },
        { text: '', figure: rotFig('l-hook', 0, true, 'teal', 'Candidate shape: vertical bar with orange dot at top and foot sticking left at bottom.'), why: 'The dot is still at the top, but the foot has switched sides.' },
        { text: '', figure: rotFig('l-hook', 90, true, 'teal', 'Candidate shape: horizontal bar with orange dot at right end and foot sticking up at left end.'), why: 'The dot matches a clockwise quarter-turn. The foot points up where it should point down.' },
        { text: '', figure: rotFig('l-hook', 180, true, 'teal', 'Candidate shape: vertical bar with orange dot at bottom and foot sticking right at top.'), why: 'A half-turn puts the dot at the bottom. It also takes the foot to the left.' },
      ],
      explain: 'A quarter-turn clockwise moves the dot from the top to the right. The short foot that pointed right now points down. Check both ends of the piece.',
    },
    {
      id: 'teach-handedness',
      type: 'info',
      title: 'A left turn from whose point of view?',
      text: `
        Start at the orange dot and imagine walking down the long side of the L. You face the bottom of the page. To follow the short foot you turn to **your left**, even though the foot points to the right of the page.

        Turn the page in your hands. The foot points somewhere new, but you still make a left turn. A mirror image makes that same walker turn **right**. This difference is called **handedness**.

        For a shape with branches, follow the same route from the dot in both pictures. Compare the length of each run and the side of each branch. A single matching bend need not settle the whole question.
      `,
      figure: {
        ...rotFig('l-hook', 0, false, 'blue', 'Reference L-shape with an orange dot at the top of a 4-square vertical spine and a bottom foot sticking to the right.'),
        caption: 'Face down the long side. Which way would you turn at the bottom?',
      },
    },
    {
      id: 'interact-rotate-match',
      type: 'interact',
      title: 'Match the blocks and the dot',
      text: 'Make the blue shape match the goal. CW turns it clockwise and CCW turns it anticlockwise. Mirror flip reflects it from side to side.',
      widget: {
        type: 'cube-net', mode: 'rotate', shape: 'f-shape', rot: 0, mirror: false,
        target: { rot: 90, mirror: false }, allowMirror: true,
        alt: 'Interactive 2D shape rotation lab with Rotate 90 CW, Rotate 90 CCW, and Mirror flip buttons next to a Goal shape.',
      },
      check: (s) => {
        if (s.matchesTarget) return true;
        if (s.mirror) return 'Check the side of the first bend. It has been reversed. Use the mirror again, then compare the dot with the goal.';
        return 'Check which edge of the grid contains the dot. Turn it until the two dots line up, then compare the blocks.';
      },
      solution: { rot: 90, mirror: false },
      hints: ['Where would the top right block land after a clockwise quarter-turn?'],
      explain: 'One clockwise quarter-turn moves the orange dot from the top edge to the right edge. The two squares next to it line up with the goal too.',
    },
    {
      id: 'interact-mirror-proof',
      type: 'interact',
      title: 'Match the second shape',
      text: 'Match the blue shape to the goal. Try a turn first. If you line up the dot, does the bend also point the right way?',
      widget: {
        type: 'cube-net', mode: 'rotate', shape: 'j-step', rot: 0, mirror: false,
        target: { rot: 180, mirror: true }, allowMirror: true,
        alt: 'Interactive 2D shape rotation lab where the goal is a transformed J-step shape.',
      },
      check: (s) => {
        if (s.matchesTarget) return true;
        if (!s.mirror) return 'Follow the first two steps from the dot. The bend goes the other way on the goal. Try reflecting the shape.';
        return 'The bend now agrees. Turn the shape until the dot reaches the same square as in the goal.';
      },
      solution: { rot: 180, mirror: true },
      hints: ['From the dot, go two squares along the long arm. Compare your next turn with the turn on the goal.'],
      explain: 'From the dot the original path bends left after two steps. On the goal it bends right. One way to match it is to reflect the starting piece and then make a half-turn.',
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
          text: 'Which shape can you get by turning the blue target on the page without flipping it over?',
          figure: rotFig(shape, 0, false),
          options: [
            { text: '', figure: rotFig(shape, targetRot, false, 'teal'), correct: true },
            { text: '', figure: rotFig(shape, mirrorRots[0], true, 'teal'), why: 'Trace from the dot. The first bend has changed sides.' },
            { text: '', figure: rotFig(shape, mirrorRots[1], true, 'teal'), why: 'The blocks have reversed their handedness. A turn preserves the side of each bend.' },
            { text: '', figure: rotFig(shape, mirrorRots[2], true, 'teal'), why: 'Follow the blocks from the dot. A left turn along the route has become a right turn, or vice versa.' },
          ],
          hints: [
            'Trace a route along the blocks from the dot. Which side is the first bend on?',
            'Find the same route in each option. Keep the lengths and the side of each bend.',
          ],
          explain: `Turn the target **${targetRot}° clockwise**. The dot and all the bends line up with this piece. In the other three, the bends are reversed.`,
        };
      },
    },
    {
      id: 'rev-spot-mirror-odd',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const shape = rng.pick(SHAPE_KEYS);
        const goodRots = rng.sample([0, 90, 180, 270], 3);
        const badRot = rng.pick([0, 90, 180, 270]);
        return {
          text: 'Which shape requires a mirror flip as well as any turns?',
          figure: rotFig(shape, 0, false),
          options: [
            { text: '', figure: rotFig(shape, badRot, true, 'teal'), correct: true },
            ...goodRots.map((angle) => ({
              text: '', figure: rotFig(shape, angle, false, 'teal'),
              why: angle ? `Turn the blue shape **${angle}° clockwise**. The dot and the bends match this option.`
                : 'This piece is in the starting position. Check the blocks next to the dot.',
            })),
          ],
          hints: ['Compare the first bend you reach from the dot in each picture. Does it change sides?'],
          explain: `Reflect the shape from side to side${badRot ? ` and turn the result **${badRot}° clockwise**` : ''}. The bends reverse. The other three pieces preserve the turns along the original path.`,
        };
      },
    },
    {
      id: 'teach-180-vs-mirror',
      type: 'info',
      title: 'One direction changes, or both?',
      text: `
        The first tile shows an arrow pointing up with a dot at the top right. The next three tiles each start from that first tile.

        - A **horizontal flip** exchanges left and right. The dot goes to the top left. The arrow still points up.
        - A **vertical flip** exchanges top and bottom. The dot goes to the bottom right. The arrow points down.
        - A **half-turn** exchanges both. The dot goes to the bottom left. The arrow points down.

        The last two arrows agree. You need the dot to tell them apart.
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
        caption: 'Original, horizontal flip, vertical flip and half-turn.',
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
        const operations = {
          hflip: ['a **horizontal flip** (left to right)', hflip, 'Only left and right swap. The dot stays at the same height.'],
          vflip: ['a **vertical flip** (top to bottom)', vflip, 'Only top and bottom swap. The dot stays on the same side.'],
          rot180: ['a **180° rotation** (half-turn)', rot180, 'Both directions swap. The dot goes diagonally across the tile.'],
        };
        const [label, result, why] = operations[op];
        const others = Object.values(operations).filter(([, tile]) => tile !== result)
          .map(([name, tile, rule]) => [tile, `That shows ${name}. ${rule}`]);
        return {
          text: `Which tile shows the result of ${label}?`,
          figure: tileFig(orig),
          options: tileOptions(result, [...others, [orig, 'The dot is still in the starting corner. Which way does it move?']]),
          hints: ['Track the dot first. Does it change sides, height or both? Then check the arrow.'],
          explain: `${why} It moves from ${dotName(dot0)} to **${dotName(result.dot)}**. The arrow points **${rotName(result.rot)}**.`,
        };
      },
    },
    {
      id: 'teach-paper-fold',
      type: 'info',
      title: 'Unfold one crease at a time',
      text: `
        Fold a square sheet in half, left over right. Then fold the top half down. Each fold doubles the layers, so the stack is four layers thick. It covers the **bottom right quarter**. Punch one hole near its top left corner.

        Undo the folds in reverse. Each new hole is **the same distance across the crease** as its partner.

        1. Lift the top half. The hole was just below the crease, so its partner is just above it.
        2. Open the left half. Each hole was just right of the crease, so its partner is just left of it.

        Four layers give four holes, one in each quarter.
      `,
      figure: {
        type: 'pattern-matrix',
        grid: [
          [{ shape: 'none', dot: 4 }, { shape: 'none', dot: 6 }],
          [{ shape: 'none', dot: 2 }, { shape: 'none', dot: 0 }],
        ],
        alt: 'Four quarters of the unfolded sheet. The hole is near the bottom right corner of the top left quarter, the bottom left corner of the top right quarter, the top right corner of the bottom left quarter and the top left corner of the bottom right quarter.',
        caption: 'Punched near the top left corner of the stack: four holes that mirror each other across the creases.',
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
          text: `A square sheet of paper is folded in half **${folds} ${folds === 1 ? 'time' : 'times'}**. Then **${holes} small ${holes === 1 ? 'hole is' : 'separate holes are'}** punched through every layer, away from all creases and edges. How many holes are there after unfolding?`,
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
      id: 'locate-hole',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // The teaching screen already works through a punch near the top left (0).
        const dot = rng.pick([2, 4, 6]);
        const [quarter, result, reason] = rng.pick([
          ['top right', V_FLIP_DOT[dot], 'Cross the horizontal crease. Top and bottom exchange places. The side stays the same.'],
          ['bottom left', H_FLIP_DOT[dot], 'Cross the vertical crease. Left and right exchange places. The height stays the same.'],
          ['top left', R180_DOT[dot], 'The top right copy changes height. Reflect that copy to the left too. Both directions have now changed.'],
        ]);
        const tile = (pos) => ({ shape: 'none', dot: pos });
        const other = [
          [dot, 'That is the original position. A crease reflects a hole across its edge.'],
          [V_FLIP_DOT[dot], 'That copy sits in the top right quarter. Its height changed but its side stayed the same.'],
          [H_FLIP_DOT[dot], 'That copy sits in the bottom left quarter. Only left and right changed.'],
          [R180_DOT[dot], 'That copy sits in the top left quarter. It has crossed both creases.'],
        ];
        return {
          text: `Fold a square left over right, then top over bottom. Punch one hole through the stack as shown. The stack covers the **bottom right** quarter. Unfold the sheet. Which picture shows just the **${quarter}** quarter, kept upright?`,
          figure: tileFig(tile(dot), `Bottom right quarter. One hole near its ${dotName(dot)} corner.`),
          options: tileOptions(tile(result), other.filter(([pos]) => pos !== result).map(([pos, why]) => [tile(pos), why])),
          hints: ['Sketch four quarters. Mark the hole in the bottom right one. Which creases must you cross to reach the requested quarter?'],
          explain: `${reason} Within the **${quarter}** quarter the hole is at the **${dotName(result)}**.`,
        };
      },
    },
    {
      id: 'stretch-crease-notch',
      type: 'choice',
      stretch: true,
      title: 'A cut at the fold',
      text: 'Fold the left half of a square onto the right, then the top half onto the bottom. Cut straight across the corner where the two creases meet to snip off a tiny triangle. What do you see after opening the sheet?',
      columns: 1,
      options: [
        { text: 'A diamond-shaped hole at the centre', correct: true },
        { text: 'Four triangular holes near the centre', why: 'The triangles share edges along the creases. There is no paper left between them.' },
        { text: 'One triangular hole at the centre', why: 'After opening the first fold you have a larger triangle. What happens when you open the second fold?' },
        { text: 'A triangular cut in each outer corner', why: 'The cut goes through the corner made by the two folds. The four outer corners are at the other end of the stack.' },
      ],
      hints: [
        'Mark the corner where the creases meet. Where is that point on the flat sheet?',
        'Check whether any paper separates the cuts on either side of each crease.',
      ],
      explain: 'Unfold once. Two triangles join along the cut crease. Unfold again. Their mirror images join them along the other crease. All four triangles are part of **one central hole**.',
    },
    {
      id: 'reflect-rotation',
      type: 'reflect',
      text: 'A friend lines up the two orange dots and declares that the shapes match. What could still be wrong? Give a way to check.',
      model: 'A mirror image can put its dot in the right place. I would walk the same route from the dot on both pieces, comparing the number of blocks and which way I turn at each bend.',
    },
  ],
  recap: [
    'A turn keeps the left and right bends along a route from the dot. A mirror reverses them.',
    'A horizontal flip exchanges left and right. A vertical flip exchanges top and bottom. A half-turn does both.',
    'Folding in half doubles the layers. For holes clear of the edges, count the layers to get the number of copies and reflect across the creases in reverse order to locate them.',
    'At a crease the copies can join into one cutout.',
  ],
  next: 'Try to predict which faces meet when a flat net folds into a cube.',
};
