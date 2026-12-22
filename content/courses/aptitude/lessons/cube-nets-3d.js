// Aptitude & Cognitive Tests · Lesson 19 · 3D Cube Folding & Opposite Faces
import {
  NETS, netAlt, foldNet, CUBE_FACE_SETS, cubeFig, impossibleOppositeTriple, validAndMirroredTriples,
} from '../helpers-spatial.js';

const NET_NAMES = Object.keys(NETS);

// Trace the strips used in the lesson. In the long L, two straight
// strips leave just one pair, so no further folding trick is needed.
export const strips = {
  cross: [[0, 2, 4], [1, 2, 3], [2, 4, 5]],
  t: [[0, 1, 2], [1, 3, 4], [3, 4, 5]],
  z: [[1, 2, 3], [2, 3, 4, 5], [0, 1, 2, 3, 4]],
  stair: [[0, 1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5]],
  l: [[1, 2, 3], [2, 3, 4], [0, 5]],
  offset: [[1, 2, 3], [2, 3, 4], [0, 2, 3, 5]],
};

function trace(net, faces, index) {
  const path = strips[net].find((p) => p[0] === index || p.at(-1) === index);
  const labels = path.map((i) => faces[i].label);
  if (path.length === 2) {
    const others = strips[net].slice(0, 2).map((p) => p.map((i) => faces[i].label).join('–'));
    return `Pair the ends of **${others[0]}** and **${others[1]}**. Only **${labels.join(' and ')}** remain.`;
  }
  const kind = path.length === 3 ? 'straight strip' : 'Z';
  return `Trace the ${kind} **${labels.join('–')}**. Its ends, **${labels[0]}** and **${labels.at(-1)}**, fold onto opposite sides.`;
}

const layoutFig = (coords, alt) => ({ type: 'cube-net', mode: 'net', coords, static: true, alt, speakAlt: true });

export default {
  id: 'cube-nets-3d',
  steps: [
    {
      id: 'hook',
      type: 'choice',
      mode: 'predict',
      title: 'Which face will be underneath?',
      text: 'A **net** is a flat pattern you can fold into a solid. Imagine folding this cross into a cube with **A** on top. Which face is on the bottom?',
      figure: {
        type: 'cube-net', mode: 'net', net: 'cross', faces: CUBE_FACE_SETS[0], highlight: 0, static: true,
        alt: netAlt('cross', CUBE_FACE_SETS[0], 0), speakAlt: true,
      },
      options: [
        { text: 'Face **C**', why: 'A and C share an edge. They still share it after folding.' },
        { text: 'Face **E**', correct: true },
        { text: 'Face **F**', why: 'F looks farthest away on the page. It wraps around to the back, opposite C.' },
        { text: 'Face **D**', why: 'D folds up on the right of C. Its opposite face comes from the left, at B.' },
      ],
      explain: 'Hold C facing you. Fold A back along its top edge and E back along its bottom edge. **E** is now underneath. A and E share no edge and no corner.',
    },
    {
      id: 'teach-skip-one',
      type: 'info',
      title: 'Follow a strip of three squares',
      text: `
        A cube has six faces. Pick a face. Four faces meet it along edges. The sixth is on the other side of the cube.

        Follow **A, C, E** down the cross below. Keep C where it is. As you fold the two seams, A and E turn away from you in opposite directions. At 100% they form the top and bottom. That is why the ends of **any straight strip of three** in a cube net end up opposite.

        Try the slider. Pause halfway, predict where B will go, then finish the fold. Turn the cube to check which faces can appear together at a corner.
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'cross', faces: CUBE_FACE_SETS[0], highlight: 0, fold: 0,
        alt: netAlt('cross', CUBE_FACE_SETS[0], 0),
      },
    },
    {
      id: 'interact-fold-explore',
      type: 'interact',
      graded: false,
      title: 'Test a different net',
      text: 'Before you fold the T, predict which face will end up opposite B. Follow the column starting at B. Move the slider to **100%**, then turn the cube to inspect the corners.',
      widget: {
        type: 'cube-net', mode: 'net', net: 't', faces: CUBE_FACE_SETS[0], highlight: 1, fold: 0,
        alt: netAlt('t', CUBE_FACE_SETS[0], 1),
      },
      check: (s) => s.triedFold || 'Move the slider to 100% to close the cube, or use Turn 3D cube.',
      solution: { fold: 100, triedFold: true },
      explain: 'B and E are at the ends of B, D, E. So they are opposite. The same test gives **A and C** across the top and **D and F** down the column. Each corner has one face from each pair.',
    },
    {
      id: 'teach-z-rule',
      type: 'info',
      title: 'Opposite faces on a staircase',
      text: `
        Follow **A, B, C, D** on the staircase: one square right, one down, one right. Now move the slider. B stays in front, A folds to the left, C becomes the bottom and D folds up on the right, **opposite A**.

        The same path works when the middle stretch takes **two steps** down. A still folds to the left and the last face still folds to the right.

        Look for that Z shape in any orientation. The first and last steps have to point the **same way**. In the staircase below, B to E runs down, right, down. The opposite pairs are **A and D**, **B and E**, **C and F**.
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'stair', faces: CUBE_FACE_SETS[0], highlight: 0, fold: 0,
        alt: netAlt('stair', CUBE_FACE_SETS[0], 0),
        caption: 'The middle Z runs down, right and down again.',
      },
    },
    {
      id: 'interact-pick-opposite',
      type: 'interact',
      review: true,
      title: 'Follow the longer bend',
      text: 'Choose the face that lands opposite the highlighted face **A**.',
      widget: {
        type: 'cube-net', mode: 'net', net: 'z', faces: CUBE_FACE_SETS[0], highlight: 0, pick: true,
        alt: netAlt('z', CUBE_FACE_SETS[0], 0),
      },
      check: (s) => {
        if (s.isOpposite) return true;
        if (!s.picked) return 'Tap one of the five unhighlighted faces on the net.';
        if (s.picked === 'B') return 'A and B already share an edge. Folding keeps them together.';
        if (s.picked === 'D') return 'Follow the straight strip B–C–D. D is opposite B.';
        return 'Follow the short Z from C, down to D, right to E and down to F. C and F are opposite each other.';
      },
      solution: { picked: 'E' },
      hints: [
        'Trace the path starting at A. Take one step right and two steps down.',
        'Take one more step in the same direction as your first step.',
      ],
      explain: 'Follow A to B, down past C to D and right again to **E**. The two rightward steps put A and E on opposite sides. B and D form another pair, leaving C and F.',
    },
    {
      id: 'rev-pick-opposite',
      type: 'choice',
      review: true,
      gen: (rng) => {
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const hi = rng.int(0, 5);
        const f = foldNet(net);
        const opp = f.opposite[hi];
        const others = rng.sample([0, 1, 2, 3, 4, 5].filter((i) => i !== hi && i !== opp), 3);
        const targetFace = faces[hi];
        const oppFace = faces[opp];
        return {
          text: `When this flat net folds into a 3D cube, which face lands **opposite** the highlighted face **${targetFace.label}**?`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, highlight: hi, static: true,
            alt: netAlt(net, faces, hi), speakAlt: true,
          },
          options: [
            { text: `Face **${oppFace.label}**`, correct: true },
            ...others.map((idx) => ({
              text: `Face **${faces[idx].label}**`,
              why: trace(net, faces, idx),
            })),
          ],
          hints: [
            'Pair the ends of any straight strip of three squares.',
            'Try a Z with one or two steps in the middle. Once you find two pairs, the two remaining faces must be opposite.',
          ],
          explain: trace(net, faces, hi),
        };
      },
    },
    {
      id: 'rev-impossible-cube',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Show a flat net + four 3D cubes: THREE are valid folded cubes, ONE shows two opposite faces touching (IMPOSSIBLE)!
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const f = foldNet(net);
        const validTriples = rng.sample(f.triples, 3);
        const bad = impossibleOppositeTriple(net, rng);
        const pairA = faces[bad.pair[0]].label;
        const pairB = faces[bad.pair[1]].label;
        return {
          text: `Which cube cannot be folded from this net with the symbols facing out?`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: netAlt(net, faces), speakAlt: true,
          },
          options: [
            {
              text: '',
              figure: cubeFig(faces[bad.triple[0]], faces[bad.triple[1]], faces[bad.triple[2]]),
              correct: true,
            },
            ...validTriples.map(([t, l, r]) => ({
              text: '',
              figure: cubeFig(faces[t], faces[l], faces[r]),
              why: `This view is possible. Each face comes from a different opposite pair. Look for two faces from the same pair in another view.`,
            })),
          ],
          hints: [
            `Find the three opposite pairs. Two members of the same pair cannot meet at a corner.`,
            `Check which cube shows **${pairA}** and **${pairB}** touching.`,
          ],
          explain: `${trace(net, faces, bad.pair[0])} The view with **${pairA}** and **${pairB}** touching is impossible.`,
        };
      },
    },
    {
      id: 'teach-corner-order',
      type: 'info',
      title: 'Can a turn swap the sides?',
      text: `
        Look at the top right corner of C. Three squares meet there. Start at A and go clockwise around the point. You pass **A → D → C**.

        Fold the cross again. Keep the print on the outside. The three squares bend at that corner, but none slips past another. Read clockwise around the corner nearest you on the cube, from the top to the right and then the left.

        With A on top, **D must be on the right** and C on the left. Swapping just C and D would give a mirror image.

        Use this check when the three faces already share a corner on the flat net. Folding can also bring together faces that start far apart.
      `,
      figure: {
        type: 'cube-net', mode: 'net', net: 'cross', faces: CUBE_FACE_SETS[0], highlight: 0, fold: 0,
        alt: netAlt('cross', CUBE_FACE_SETS[0], 0),
        caption: 'At 100%, check the order before turning the cube.',
      },
    },
    {
      id: 'prac-corner-order-check',
      type: 'choice',
      title: 'Two views of the same three faces',
      gen: (rng) => {
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const { valid, mirrored } = validAndMirroredTriples(net, rng);
        const [vt, vl, vr] = valid;
        const [mt, ml, mr] = mirrored;
        return {
          text: 'Both cubes show the same three faces. Find where they meet on the net. Which view keeps them in clockwise order?',
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: netAlt(net, faces), speakAlt: true,
          },
          options: [
            {
              text: '',
              figure: cubeFig(faces[vt], faces[vl], faces[vr]),
              correct: true,
            },
            {
              text: '',
              figure: cubeFig(faces[mt], faces[ml], faces[mr]),
              why: `This view mirrors the corner. Clockwise from **${faces[vt].label}**, you reach **${faces[vr].label}** first. It belongs on the right.`,
            },
          ],
          hints: [
            'On the net, find the point where the three squares touch.',
            `Start on **${faces[vt].label}**. The next face clockwise belongs on the right.`,
          ],
          explain: `On the net you pass **${faces[vt].label} → ${faces[vr].label} → ${faces[vl].label}** clockwise. That puts **${faces[vr].label}** on the right and **${faces[vl].label}** on the left.`,
        };
      },
    },
    {
      id: 'rev-valid-cube-hard',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Two views show opposite faces touching. Distinguish the other two by corner order.
        const net = rng.pick(NET_NAMES);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const { valid, mirrored } = validAndMirroredTriples(net, rng);
        const bad1 = impossibleOppositeTriple(net, rng);
        let bad2 = impossibleOppositeTriple(net, rng);
        for (let tries = 0; tries < 20 && bad2.triple.join(',') === bad1.triple.join(','); tries++) {
          bad2 = impossibleOppositeTriple(net, rng);
        }
        const [vt, vl, vr] = valid;
        const [mt, ml, mr] = mirrored;
        return {
          text: `Which cube can be folded from this net with the symbols facing out?`,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: netAlt(net, faces), speakAlt: true,
          },
          options: [
            {
              text: '',
              figure: cubeFig(faces[vt], faces[vl], faces[vr]),
              correct: true,
            },
            {
              text: '',
              figure: cubeFig(faces[mt], faces[ml], faces[mr]),
              why: `The correct faces meet here, but this view reverses their order. Trace clockwise from **${faces[mt].label}** on the net. Which face comes next?`,
            },
            {
              text: '',
              figure: cubeFig(faces[bad1.triple[0]], faces[bad1.triple[1]], faces[bad1.triple[2]]),
              why: `${trace(net, faces, bad1.pair[0])} This view shows them touching.`,
            },
            {
              text: '',
              figure: cubeFig(faces[bad2.triple[0]], faces[bad2.triple[1]], faces[bad2.triple[2]]),
              why: `${trace(net, faces, bad2.pair[0])} This view shows them touching.`,
            },
          ],
          hints: [
            'Eliminate any cube that shows opposite faces touching.',
            'For the two cubes left, find their shared corner on the net. Read clockwise from the top face. Which side comes next?',
          ],
          explain: `Two cubes show opposite faces touching. For the other two, trace **${faces[vt].label} → ${faces[vr].label} → ${faces[vl].label}** clockwise around the corner on the net. Read the cube in the same order, top → right → left.`,
        };
      },
    },
    {
      id: 'rev-z-rule-pair',
      type: 'choice',
      review: true,
      gen: (rng) => {
        // Explicitly test the Z-rule on staggered nets ('stair', 'z', 'l')
        const net = rng.pick(['stair', 'z', 'l']);
        const faces = rng.shuffle(rng.pick(CUBE_FACE_SETS).slice());
        const f = foldNet(net);
        // Build the 3 true unordered opposite pairs
        const seen = new Set();
        const truePairs = [];
        for (let i = 0; i < 6; i++) {
          const j = f.opposite[i];
          if (seen.has(i) || seen.has(j)) continue;
          seen.add(i); seen.add(j);
          truePairs.push([faces[i].label, faces[j].label].sort().join(' ↔ '));
        }
        const rightText = truePairs.sort().join(' · ');
        // Create 3 wrong pairings by swapping two faces across pairs, returning both text and a specific broken pair
        const makeSwap = (a, b) => {
          const opp = f.opposite.slice();
          const oa = opp[a];
          const ob = opp[b];
          opp[a] = b; opp[b] = a;
          opp[oa] = ob; opp[ob] = oa;
          const s = new Set();
          const ps = [];
          for (let i = 0; i < 6; i++) {
            const j = opp[i];
            if (s.has(i) || s.has(j)) continue;
            s.add(i); s.add(j);
            ps.push([faces[i].label, faces[j].label].sort().join(' ↔ '));
          }
          const badPair = [faces[a].label, faces[b].label].sort().join(' ↔ ');
          return {
            text: ps.sort().join(' · '),
            why: `Check the proposed pair **${badPair}**. ${trace(net, faces, a)}`,
          };
        };
        // Pick pairs from distinct opposite groups
        const g0 = 0;
        const g1 = [1, 2, 3, 4, 5].find((i) => i !== f.opposite[g0]);
        const g2 = [1, 2, 3, 4, 5].find((i) => i !== f.opposite[g0] && i !== g1 && i !== f.opposite[g1]);
        const w1 = makeSwap(g0, g1);
        const w2 = makeSwap(g0, g2);
        const w3 = makeSwap(g1, g2);
        return {
          text: 'Which list gives all three pairs of opposite faces after folding?',
          columns: 1,
          figure: {
            type: 'cube-net', mode: 'net', net, faces, static: true,
            alt: netAlt(net, faces), speakAlt: true,
          },
          options: [
            { text: `**${rightText}**`, correct: true },
            { text: `**${w1.text}**`, why: w1.why },
            { text: `**${w2.text}**`, why: w2.why },
            { text: `**${w3.text}**`, why: w3.why },
          ],
          explain: strips[net].map(([i]) => trace(net, faces, i)).join(' '),
        };
      },
    },
    {
      id: 'stretch-not-a-net',
      type: 'choice',
      stretch: true,
      title: 'Six squares and too many corners',
      text: 'Which layout cannot fold into a closed cube?',
      columns: 2,
      options: [
        { text: '', figure: layoutFig([[0, 0], [0, 1], [1, 0], [1, 1], [1, 2], [1, 3]], 'A row of four squares with two more on top of its first two.'), correct: true },
        { text: '', figure: layoutFig([[0, 1], [1, 0], [1, 1], [1, 2], [2, 1], [3, 1]], 'A row of three squares with one above and two below the centre.'), why: 'The row becomes the front and sides. The other three squares close the top, bottom and back.' },
        { text: '', figure: layoutFig([[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]], 'Three rows of two squares, each row shifted one place to the right.'), why: 'The staircase folds around the cube. Each Z puts two faces opposite each other.' },
        { text: '', figure: layoutFig([[0, 0], [0, 1], [0, 2], [1, 1], [2, 1], [3, 1]], 'A row of three squares with three more in a line below the centre.'), why: 'The middle column wraps around four faces. The other squares close the sides.' },
      ],
      hints: [
        'Count how many squares meet at one point inside a block of four. How many faces meet at a cube corner?',
      ],
      explain: 'Four of the squares form a **two-by-two block**, so four squares meet at one point. Folding keeps that point on all four. Only **three** faces can meet at a cube corner, so this layout cannot close without cutting or overlapping.',
    },
    {
      id: 'reflect-cube-net',
      type: 'reflect',
      text: 'Two cube drawings show the same three faces in different orders. They meet at a corner on the net. Why could one drawing be impossible even though neither shows opposite faces touching?',
      model: 'The three faces keep their clockwise order as you fold. I can start at the top face and check which comes next on the net. It must be the face on the right. Exchanging the two side faces would reverse that order.',
    },
  ],
  recap: [
    'The ends of a straight strip of three squares fold onto opposite faces.',
    'In a Z, take one step, turn for one or two steps, then take a final step in the original direction. The end faces are opposite.',
    'Opposite faces never meet. Once you have two pairs, the remaining two faces make the third pair.',
    'If three squares share a corner on the net, follow them clockwise. With the print outside, the same order runs from the top face to the right face and then the left.',
  ],
  next: 'Try a mixed set and decide how to spend your time when a test lets you return to a question.',
};
