# Widgets: interactive figures

A **widget** is an interactive (or static) figure described by a plain object called a *spec*:

```js
{ type: 'plot', x: [-5, 5], y: [-5, 5], fns: [{ expr: 'x^2' }], alt: 'A parabola' }
```

The `type` is the file name: `{ type: 'number-line' }` loads `src/widgets/number-line.js`. There is no registry to edit.

Widgets appear in lessons in three ways:

- as a **figure** on any step: `figure: { type: … }` (or an array of specs). The learner can play with it, but nothing is checked;
- as the **answer** to an `interact` step: `widget: { type: … }` plus a `check(state)`;
- as a picture inside a **choice option**: `{ figure: { type: … } }`, rendered small and read-only.

Every spec may include `alt` (a description for screen readers; always provide one) and `caption` (small text under the figure).

`#/dev/widgets` shows every widget with an example spec and its live state.

## Contents

- [Built-in widgets](#built-in-widgets): [plot](#plot) · [geo](#geo) · [number-line](#number-line) · [grid](#grid) · [balance](#balance) · [bars](#bars) · [memory-curve](#memory-curve) · [calibration](#calibration) · [memory-span](#memory-span) · [switch-cost](#switch-cost) · [photo](#photo) · [timeline](#timeline) · [world-map](#world-map) · [body-map](#body-map) · [fraction-bar](#fraction-bar) · [fraction-area](#fraction-area) · [hundred-square](#hundred-square) · [ratio-tape](#ratio-tape) · [place-value](#place-value) · [power-blocks](#power-blocks) · [unit-cost](#unit-cost) · [break-even](#break-even) · [sales-funnel](#sales-funnel) · [microbe-growth](#microbe-growth) · [water-activity](#water-activity) · [mix-segregation](#mix-segregation) · [strategy-ladder](#strategy-ladder) · [discount-curve](#discount-curve) · [thought-count](#thought-count) · [choice-point](#choice-point) · [two-dials](#two-dials) · [mental-split](#mental-split) · [series-diff](#series-diff) · [euler-circles](#euler-circles) · [pattern-matrix](#pattern-matrix) · [cube-net](#cube-net) · [svg](#svg) · [code](#code)
- [Writing a new widget](#writing-a-new-widget)
- [The kit](#the-kit)
- [Rules every widget must follow](#rules-every-widget-must-follow)
- [Code steps](#code-steps)

---

## Built-in widgets

Each section lists the spec and the **state** (what `check(state)` receives and what `solution` must look like). The header comment of each widget's source file is the authoritative, complete reference.

### plot

Function grapher with sliders, draggable points and calculus aids.

```js
{
  type: 'plot',
  x: [-5, 5], y: [-5, 5],                 // window
  xLabel: 'x', yLabel: 'y', xStep: 1, yStep: 1, grid: true, tickLabels: true,
  params: {                               // each becomes a slider AND a variable
    m: { min: -3, max: 3, step: 0.5, value: 1, label: 'slope $m$', color: 'blue' },
  },
  fns: [                                  // curves; expressions may use x and any param
    { expr: 'm*x + b', color: 'blue' },
    { expr: '2x - 3', color: 'gray', dashed: true },     // from / to limit the domain
  ],
  points: [
    { id: 'P', x: 1, y: 2, drag: 'xy', snap: 1, color: 'orange', label: 'P', coords: true },   // drag: 'xy' | 'x' | 'y'
    { id: 'S', x: 1, on: 0, drag: 'x' },                   // slides along curve 0
    { id: 'T', x: 'a', on: 0 },                            // fixed to curve 0 at x = a (not draggable)
  ],
  segments: [{ from: 'P', to: [0, 0], color: 'ink', dashed: true }],     // ends: a point id or [xExpr, yExpr]
  vlines: [{ x: 'a', dashed: true }], hlines: [{ y: 2 }],
  areas: [{ fn: 0, from: 0, to: 'b', color: 'blue' }],                    // shaded area under curve 0
  riemann: [{ fn: 0, from: 0, to: 4, n: 'n', mode: 'left', color: 'orange' }],   // mode: left | right | mid
  tangents: [{ fn: 0, at: 'Px', color: 'orange' }],
  secants: [{ fn: 0, from: 'a', to: 'a + h', color: 'violet' }],
  labels: [{ x: 2, y: 3, text: 'peak' }],
  readouts: [{ label: 'slope', expr: 'd0(Px)', digits: 2 }],              // or value: (state, api) => number
}
```

Expressions can use `x`, every param, draggable point coordinates as `Px` / `Py` (id + `x`/`y`), all the usual functions (`sin`, `sqrt`, `abs`, `ln`, `exp` …) and: `f0(x)` the value of curve 0, `d0(x)` its slope, `I0(a, b)` its integral, `R0()` the sum of `riemann[0]`.

**State:** `{ m: 1, b: 0, P: { x: 1, y: 2 } }` — params by name, draggable points by id.

```js
// match a target line
{ type: 'interact', text: 'Make the blue line match the dashed one.',
  widget: { type: 'plot', x: [-6, 6], y: [-6, 6], params: { m: {…}, b: {…} },
            fns: [{ expr: '2x - 3', color: 'gray', dashed: true }, { expr: 'm*x + b' }] },
  target: { m: 2, b: -3 } }
```

### geo

Dynamic geometry: draggable points with shapes and measurements that follow them. Equal scale on both axes.

```js
{
  type: 'geo',
  x: [0, 10], y: [0, 7], grid: true, axes: false,
  points: {
    A: { x: 1, y: 1, drag: true, snap: 0.5, color: 'orange' },        // label defaults to the id; label: false hides it
    C: { x: 4, y: 6, drag: true, circle: ['O', 3] },                  // stays on a circle around O
    D: { x: 2, y: 2, drag: true, segment: ['A', 'B'] },               // stays on segment AB
    E: { x: 2, y: 2, drag: true, constrain: (p, P) => ({ x: p.x, y: 3 }) },
    M: { derive: (P) => ({ x: (P.A.x + P.B.x) / 2, y: (P.A.y + P.B.y) / 2 }) },   // computed point
    O: { x: 5, y: 3, hidden: true },
  },
  shapes: [
    { kind: 'polygon', pts: ['A', 'B', 'C'], color: 'blue' },          // fill: false for outline only
    { kind: 'segment', pts: ['A', 'B'], label: 'length' },             // or label: 'c'; dashed: true
    { kind: 'line', pts: ['A', 'B'] }, { kind: 'ray', pts: ['A', 'B'] }, { kind: 'vector', pts: ['A', 'B'] },
    { kind: 'circle', center: 'O', through: 'C' },                     // or r: 3
    { kind: 'angle', pts: ['B', 'A', 'C'], label: 'deg' },             // angle at the MIDDLE point; or label: 'α'
    { kind: 'right', pts: ['B', 'A', 'C'] },                           // right-angle marker at A
    { kind: 'square', pts: ['A', 'B'], color: 'green', label: 'area' },   // square built on AB (flip: true for the other side)
    { kind: 'text', at: 'A', text: 'start', dy: -14 },
  ],
  readouts: [{ label: 'Angle sum', value: (g) => g.angle('B','A','C') + g.angle('A','B','C') + g.angle('A','C','B'), digits: 0, unit: '°' }],
}
```

Readout functions get `g = { P, dist(a,b), angle(a,vertex,c), area(...ids), perimeter(...ids), slope(a,b) }`.

**State:** `{ A: { x, y }, B: { x, y } }` — the draggable points. In checks, use the geometry helpers from `content/kit.js` (`dist`, `angleDeg`, `polygonArea`, `near`):

```js
check: (s) => near(angleDeg(s.B, s.A, s.C), 90, 1.5) || 'The angle at A is not 90° yet.'
```

### number-line

```js
{
  type: 'number-line', min: -10, max: 10, step: 1,           // handles snap to `step`
  tick: 1, major: 5,                                          // tick spacing (auto if omitted)
  points: [{ id: 'a', value: 0, color: 'orange', label: 'a' }],       // drag: false to pin; showValue: false to hide the number
  marks: [{ value: 3.5, label: '3.5', color: 'blue', hollow: false }],
  ranges: [{ from: 'a', to: null, color: 'blue', openFrom: true }],   // ends: number, point id, or null for "forever"
  hops: [{ from: 2, to: 7, label: '+5', color: 'green' }],
}
```

**State:** `{ a: 0 }` — one number per point.

### grid

A board of tappable cells: area models, fractions, sieves, pixel pictures, arrays.

```js
{
  type: 'grid', rows: 10, cols: 10,
  on: [0, 11, 22],               // initially selected (row-major indices from 0), or a 2-D array of 0/1
  locked: [0],                   // cells that cannot change
  colors: ['blue'],              // tapping cycles off → colors[0] → colors[1] → … → off
  labels: 'index1',              // 'index' | 'index1' | array | (i, row, col) => text
  shape: 'square',               // or 'circle'
  cell: 40, max: 12, counter: 'Selected', total: true,
  rowLabels: ['a', 'b'], colLabels: ['1', '2'],
}
```

**State:** `{ on: [sorted indices], colors: { index: colourNumber }, count }`. Dragging paints.

### balance

A pan balance for equations.

```js
{
  type: 'balance',
  left: { x: 2, ones: 3 }, right: { x: 0, ones: 11 },   // mystery boxes and unit weights on each pan
  xValue: 4,                                             // true weight of a box
  mode: 'both',                                          // 'both': every move applies to both pans (stays level)
  ops: ['sub1', 'subx', 'div'],                          //   buttons: add1 sub1 addx subx div
  // mode: 'free', edit: { right: ['ones'] },            // 'free': pans are edited separately and it can tip
  equation: true,                                        // show the matching equation
  static: false,                                         // true: picture only (use for figures)
}
```

**State:** `{ left: { x, ones }, right: { x, ones }, balanced, solved, moves }` — `solved` means one box alone against only unit weights.

### bars

Bar chart, single or grouped. With `adjust` the learner drags the bars (ideal for "draw your prediction").

```js
{ type: 'bars', data: [{ label: 'Mon', value: 3, color: 'blue' }], yMax: 10 }

{ type: 'bars',
  categories: ['After 5 minutes', 'After 1 week'],
  series: [{ name: 'Re-read', color: 'gray', values: [80, 40] }, { name: 'Self-test', color: 'orange', values: [70, 60] }],
  yMax: 100, yStep: 20, yLabel: '% remembered', unit: '%',
  adjust: [1], step: 5 }                 // adjust: true (all series) or a list of series indices
```

**State:** `{ values: [[…series 0…], […series 1…]] }`.

### memory-curve

The forgetting curve as a toy: tap to add reviews and watch the decay slow.

```js
{ type: 'memory-curve', days: 30, strength: 1, reviews: [3], editable: true, budget: 3, threshold: 0.7 }
```

**State:** `{ reviews: [days], lowest, final, ok }` (`ok`: never dropped below the threshold).

### calibration

Answer true/false statements and choose a confidence estimate of 50%, 75% or 95%. The chart compares the number correct in each group. Each count describes only those attempts.

```js
{ type: 'calibration', items: [{ text: 'An octopus has three hearts.', answer: true, why: 'Two for the gills, one for the body.' }] }
```

**State:** `{ done, answered, correct, gap, results }`. The gap is mean stated confidence minus observed accuracy in percentage points. Use `check: (s) => s.done` to wait until the learner opens the results.

### memory-span

"How much can you hold?" A sequence appears for a few seconds, disappears, and the learner types it back. Used to let people feel the limit of working memory, and how grouping gets round it.

```js
{ type: 'memory-span', lengths: [4, 6, 8, 10] }                     // random digits, one round per length
{ type: 'memory-span', kind: 'letters', lengths: [5, 7] }           // random consonants
{ type: 'memory-span', rounds: [                                    // or fixed rounds
    { show: 'QXJZKVWPRMTB', label: 'Twelve letters', seconds: 6 },
    { show: 'TREE MOON FISH', label: 'Twelve more letters', seconds: 6 } ] }
```

Spaces in `show` are displayed but ignored when the answer is compared. State: `{ done, round, best, results: [{ length, right, correct }] }`, where `best` is the longest sequence recalled completely. Check with `(s) => s.done`.

### switch-cost

A two-round tapping experiment: first numbers then letters, then the same tiles alternating (1, A, 2, B …). The learner sees how much longer the second round took. The clock here is the measurement, not a deadline, and the step should not be graded.

```js
{ type: 'switch-cost' }               // eight numbers and eight letters
{ type: 'switch-cost', count: 5 }     // a shorter version
```

State: `{ done, round, single, switching, cost, slips }`: seconds for each round, the extra time as a percentage, and wrong taps per round. Check with `(s) => s.done`.

### photo

A photograph or an artwork with its credit. As a figure it can be enlarged; inside a choice option it becomes a small card; with `hotspots` the learner taps a part of it. How pictures get into the project, the licence rules and how to write alt text are in [IMAGES.md](IMAGES.md).

You do not write this spec by hand. Add the picture with `tools/fetch-image.mjs`, then build the spec from its record:

```js
import { photo } from '../../../media.js';
import { MEDIA } from '../../../media/<course-id>/index.js';

figure: photo(MEDIA['angkor-wat'], {
  alt: 'A wide stone temple with towers shaped like lotus buds, mirrored in a pond',   // required
  caption: 'Angkor Wat, Cambodia, built in the 12th century',                          // optional
})
```

`photo()` fills in `src`, `thumb`, `width`, `height`, `credit`, `license`, `licenseUrl`, `sourceUrl`, `publicDomain`, `title` and `changes` from the record; the second argument adds:

```js
{
  alt: '…',                    // what the picture shows. Required; the validator insists
  caption: '…',                // shown under a figure
  creditLabel: 'Painting',     // first word of the credit (default "Photo"; "Image" for public-domain works)
  aspect: '16:9',              // show in a box of this shape instead of the picture's own …
  fit: 'cover',                //   … 'cover' fills the box, 'contain' shows everything
  magnify: 1.5,                //   … and with 'cover', enlarges the picture this many times around `focus`
  focus: [0.5, 0.3],           //   … and with 'cover' this point of the picture stays in view
  maxWidth: 640, zoom: true,   // largest display width in px; false removes the enlarge button
  hotspots: [                  // parts of the picture: x, y in fractions of width and height, r in fractions of the WIDTH
    { id: 'fuji', x: 0.64, y: 0.69, r: 0.06, label: 'Mount Fuji', alt: 'a small peak in the distance' },
  ],
  mode: 'pick',                // with hotspots: 'pick' (numbered marks, choose one), 'pickMany' (any number, at most `max`),
                               //   'point' (nothing marked: tap or move a marker), 'label' (the parts with labels, nothing to answer),
                               //   'explore' (tap a part to light it up and read its name and `note`)
  hideLabels: true,            // pick, pickMany: labels appear only once the step is answered (default). false shows them from the start
  highlight: ['liver'],        // label: which outlined parts are filled in (default: all)
  legend: [{ color: 'orange', label: 'Makes digestive juices' }],   // a key under the picture
  debug: true,                 // for authors: a grid in tenths of the picture, every part outlined
}
```

A hotspot with a **`shape`** (`[[x, y], …]`, the outline of the part) lights up as a region of the picture, in its `color`, and a tap anywhere on it counts; `note` is the sentence shown for it in `'explore'`. This is how lessons make a published anatomical plate, scan or map interactive: see [IMAGES.md, "Parts of a picture"](IMAGES.md#parts-of-a-picture), which also has the rule that outlines are traced on the picture and checked on screen.

Under a figure the widget shows the credit as a link to the source page: "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons", or "Public domain, via Wikimedia Commons". The enlarged view (tap the picture, or the round button; Esc closes) adds the work's name, a link to the licence and what was changed.

As a **choice option** (`options: [{ figure: photo(…), correct: true }, …]`) the picture fills a 4:3 card and is loaded from the small file. The choice step lays photo options out two by two on a phone and in one row on a laptop, and lists their credits in a closed "Picture credits" line under the grid. Write option alt texts that describe without naming the answer. On a card, `focus` decides which part of the overhang is cut; where there is no overhang in the direction the focus points (a 3:2 picture has none above and below), the card is enlarged ×1.25 around the focus so that it takes effect; `magnify` sets the enlargement yourself; `fit: 'contain'` shows the whole picture inside the same card.

A `caption` may use inline Markdown (`*italic*`, `**bold**`, `$math$`). A picture under CC BY or CC BY-SA is never shown without a name: if its record has none, the line reads "Photo: author named on the source page, CC BY 2.5, via Wikimedia Commons" until someone records the author with `tools/fetch-image.mjs --author` (see [IMAGES.md](IMAGES.md#credits-that-need-a-hand)).

**State:** `pick` → `{ picked: 'fuji' | null, label }`; `pickMany` → `{ picked: [ids, in the order of hotspots], labels }`; `point` → `{ picked: id of the hotspot under the marker or null, point: { x, y } | null, label }`; `explore` → `{ selected, seen: [ids], seenCount }`; otherwise `{}`.

```js
{ type: 'interact', text: '**Tap Mount Fuji.**',
  widget: photo(MEDIA['great-wave'], { alt: '…', hotspots: [/* … */] }),
  check: (s) => s.picked === 'fuji' || (s.picked === 'wave' ? 'That is the wave. The mountain looks small because it is far away.' : false),
  solution: { picked: 'fuji' } }
```

Rings can be reached with Tab and the arrow keys; the marker of `point` mode moves with the arrow keys (Shift for bigger steps). Before it is placed that marker waits in the middle of the picture; when the middle is the answer, `start: [0.1, 0.9]` makes it wait somewhere else. Labels that would cover one another once they are shown (spots close together, a narrow screen) are moved apart: to the other side of their ring, or beside it. Labels that collide with nothing stay where they are, below the ring.

### timeline

A horizontal time axis: events as dots with labels, spans (empires, eras, lifetimes) as bars in rows.

```js
{
  type: 'timeline',
  from: -3000, to: 2000,                 // years. BCE years are negative: 500 BCE is -500
  step: 1000,                            // tick spacing in years (chosen to fit when omitted)
  events: [{ id: 'rome', year: -753, label: 'Rome founded', short: 'Rome', color: 'red', note: 'Shown when tapped.' }],
  spans:  [{ id: 'han', from: -206, to: 220, label: 'Han dynasty', color: 'teal', note: '…', row: 0 }],   // row is optional
  showYears: false,                      // write the year after each event label
  era: 'auto',                           // "500 BCE" / "1500 CE" when the axis starts before year 1, plain "1789" otherwise; 'always' | 'never'
  axisLabel: 'years', alt: '…',
  minWidth: 0,                           // px: below this width the axis scrolls sideways inside its frame
  mode: 'explore',                       // 'static' | 'explore' (tap to read a note) | 'pick' (tap the answer) | 'place' (drag cards)
  hideLabels: false,                     // pick: numbers and letters instead of names until the step is answered
  place: [{ id: 'press', label: 'Printing press', answer: 1450 }],   // cards to place; `answer` is only shown afterwards, never judged
  snap: 10,                              // place: years per step
  scale: 'linear',                       // 'log-ago' for deep time: years ago, ten times further back at every step to the left
  now: 2025, fromAgo: 5e9, toAgo: 1000,  //   with 'log-ago', ends, events (`ago`) and spans (`fromAgo`, `toAgo`) may be given as years ago
}
```

`setState` (and so a step's `solution`) takes `{ selected: id }`, `{ seen: [ids] }` (explore: marks those notes as read and opens the last one, which is what a check on `seenCount` needs), `{ picked: id }` or `{ placed: { id: year } }`.

The mode defaults to `place` when there are cards, to `explore` when anything has a `note`, and to `static` otherwise. Do not rebuild "put these in order" with it: that is the [`order`](AUTHORING.md#order--put-in-sequence) step.

**No year zero.** 1 BCE is followed by 1 CE. Write 1 BCE as `-1` and 1 CE as `1`; never give an event the year `0` (the validator warns), and never subtract across the boundary yourself. Two helpers are exported for lesson text:

```js
import { formatYear, yearsBetween } from '../../../../src/widgets/timeline.js';

formatYear(-500)        // "500 BCE"          formatYear(1500)  // "1500 CE"     formatYear(1789, { ce: false })  // "1789"
yearsBetween(-44, 14)   // 57, not 58
```

**State**

| Mode | State | Typical check |
|------|-------|---------------|
| `explore` | `{ selected, seen: [ids], seenCount }` | `(s) => s.seenCount >= 3` on a `graded: false` step, with `solution: { seen: ['rome', 'han', 'maya'] }` |
| `pick` | `{ picked: id or null, kind: 'event' or 'span' }` | `(s) => s.picked === 'han'` |
| `place` | `{ placed: { press: 1450 }, count, complete, off: { press: 0 }, maxOff }` (`off` and `maxOff` only when cards have an `answer`) | see below |

```js
{ type: 'interact', text: '**Drag each card to its place.** Within 50 years counts.',
  widget: { type: 'timeline', from: 1400, to: 2000, step: 100, snap: 10,
            events: [{ year: 1492, label: 'Columbus sails', color: 'gray' }],
            place: [{ id: 'press', label: 'Printing press', answer: 1450 }, { id: 'moon', label: 'Moon landing', answer: 1969 }] },
  check: (s) => {
    if (!s.complete) return 'Place both cards on the line.';
    if (Math.abs(s.placed.press - 1450) > 50) return 'The printing press is older than that: before Columbus.';
    return Math.abs(s.placed.moon - 1969) <= 50 || 'People walked on the Moon within living memory.';
  },
  solution: { placed: { press: 1450, moon: 1970 } } }
```

Always check with a tolerance (a card moves in steps of `snap`), and say in the text how close is close enough. Give the learner one or two fixed events or spans as landmarks. Cards are dragged, or moved with ← → (Shift: ten steps, Home / End: the ends); tapping the line moves the card last touched.

The drawing is laid out for the width it gets, at real text size: on a phone, labels that would collide are stacked; if they still do not fit, each event's `short` label is used, and failing that events are numbered (spans lettered) with a legend underneath. Keep labels to two or three words. For a long, crowded axis set `minWidth` and it scrolls sideways inside its frame.

### `world-map`

An interactive map of the world or of any region, drawn from public-domain Natural Earth data: highlight groups of countries, add markers, routes and areas, switch projection (including a globe that turns), and use it for graded steps where the learner picks a country, picks a marker, drops a pin or traces a route.

```js
{ type: 'world-map', view: 'africa', mode: 'pick', names: false, answer: 'ET', alt: 'A map of Africa' }
```

It has its own guide, with every option, the country and region identifiers, the state of each mode and advice on writing `check` functions: **[MAPS.md](MAPS.md)**.

### `body-map`

> **Switched off in lessons** (`disabledWidgets` in `src/config.js`) until its drawings have been reviewed against an anatomy atlas. Lessons show published pictures with outlined parts instead ([photo](#photo)). The widget still runs in the gallery. See the status note at the top of [BODY.md](BODY.md).

Every picture of the human body: the whole figure from the front and from behind, the chest and abdomen enlarged, the head in section, and schematics of the heart, the airways, the skin and a cell. All of it is original artwork drawn in code. Show a system, highlight and label structures, animate a flow, or use it for graded steps where the learner taps a structure, taps a marker or puts a marker on the right spot.

```js
{ type: 'body-map', view: 'torso', show: ['digestive'], mode: 'pick', names: false, answer: 'liver',
  alt: 'The digestive organs of the abdomen' }
```

The figure faces the viewer, and sides are always the person's own. Its guide has every option, the structure identifiers, the state of each mode and what the drawings simplify: **[BODY.md](BODY.md)**.

### fraction-bar

Bars that each stand for one whole, cut into equal parts: what a fraction says, equivalent fractions, comparing, adding.

```js
{
  type: 'fraction-bar',
  bars: [{
    id: 'a',                     // default a, b, c…
    parts: 4, filled: 3,         // 3 of 4 parts shaded; with wholes: 2, filled may run to 8
    wholes: 1,                   // 1–4 wholes side by side (fractions above 1)
    fill: true,                  // the learner shades: tap, drag, or arrow keys / Home / End
    cut: [2, 10],                // a slider "equal parts" over this range
    recut: 4,                    // a slider "cut every part into" 1…4 pieces; the shading keeps its length
    split: 1,                    // the starting re-cut
    segments: [{ n: 3, color: 'blue', label: '3/8' }],  // fixed colour runs with a bracket and label (replaces filled)
    show: 'fraction',            // 'mixed' | 'simplest' | 'none', or label: '15 km' for fixed text
    partLabel: '5', name: 'The half', color: 'blue',
  }],
  guides: true,                  // a dashed line at the end of each shading
  verdict: true,                 // a sentence comparing the first two bars
}
```

One bar may be written without `bars`. All bars of a figure share one scale.

**State:** `{ a: { parts, split, pieces, filled, wholes, value, top, bottom, tried }, …, same, samePieces }`. `pieces` is parts × split; `top`/`bottom` is the shaded amount in simplest form; `tried` lists the re-cuts used; `same` says the bars show equal amounts, `samePieces` that they are cut into pieces of one size. `setState` takes `{ a: { parts, split, filled, tried } }`.

### fraction-area

One rectangle cut two ways: some columns shaded, some rows kept, and the overlap outlined. Counting the small pieces shows why multiplying fractions multiplies the tops and the bottoms.

```js
{
  type: 'fraction-area',
  across: [4, 5],                // 4 of 5 columns shaded
  down: [2, 3],                  // 2 of 3 rows kept
  adjust: true,                  // sliders for the two top numbers; 'cuts' adds the bottom numbers; false: a picture
  maxParts: 10,
  labels: 'fraction',            // 'decimal' writes 0.3 and 0.2
  square: false,                 // true draws the whole as a square (tenths × tenths)
  line: true,                    // the two lines under the picture that count the pieces
  colors: ['blue', 'orange'],
}
```

**State:** `{ across, down, cells, both, top, bottom, value }`. `both` of the `cells` pieces lie in the overlap; `top`/`bottom` is that in simplest form. `setState` takes `{ across, down }`.

### hundred-square

A 10 × 10 square of small squares that fills like a page is read: one small square is 1%, one row is 10%. The same amount is written underneath as a fraction, a decimal and a percentage.

```js
{
  type: 'hundred-square',
  value: 35,                 // small squares filled at the start: 0 to 100 (to 200 with squares: 2)
  squares: 1,                // 2 draws a second square, for percentages over 100%
  step: 1,                   // the learner fills in multiples of this
  extra: 0,                  // more squares after the filled ones, striped in extraColor (a rise from 20% to 25%)
  color: 'blue', extraColor: 'orange',
  show: ['fraction', 'decimal', 'percent'],   // also 'count'; [] or false for none
  whole: 80, unit: 'kg',     // optional: what the whole square stands for; adds what a row, a square and the fill are worth
  static: false,
}
```

**State:** `{ filled, percent, decimal, num, den, fraction, rows, rest, amount }`. `solution: { filled: 35 }`. Tap a square to fill up to it (tap the last filled one to take it off), drag with a mouse, use the buttons, or focus the square: ← → one step, PageUp / PageDown a row, Home / End.

### ratio-tape

Two quantities kept in step. `kind: 'bar'` (the default) is a tape cut into equal parts, coloured by group; it always has the same length, so 2 : 3 and 4 : 6 visibly take the same shares. `kind: 'line'` is a double number line: whatever the bottom scale reads at the marker, the top scale reads the amount that goes with it.

```js
{
  type: 'ratio-tape',
  parts: [{ n: 2, label: 'cement', color: 'blue' }, { n: 3, label: 'sand', color: 'orange' }],   // two or three groups
  total: 40, unit: 'kg',          // optional: the amount the tape stands for
  adjust: false, range: [1, 9],   // a slider per group
  totalRange: [8, 80, 8],         // a slider for the total: [min, max, step]
  show: ['ratio', 'parts', 'one', 'fractions'],
  static: false,
}
{
  type: 'ratio-tape', kind: 'line',
  bottom: { label: 'people', one: 'person' }, top: { label: 'rice', unit: 'g' },
  pair: [6, 300],                 // 6 below goes with 300 above: this fixes the rate
  min: 0, max: 10, step: 1, tick: 2, value: 6,
  show: ['pair', 'one', 'factor'], factorLabel: 'multiplier',
  hide: null,                     // 'top': the top reading at the marker shows "?"
}
```

**State (bar):** `{ parts: [2, 3], sum, simplest, total, one, amounts }`. **State (line):** `{ value, top, factor, rate }`. `solution: { parts: [3, 1] }` or `{ value: 70 }`.

### place-value

A whole number with every digit in its own labelled column. The + and − on a column add or take away one of that place (the tenth press carries), and two lines follow: what each digit is worth, and the number's name in words.

```js
{
  type: 'place-value',
  value: 3407,            // the number at the start: a whole number, 0 or more
  columns: 4,             // places shown, 1 to 15 (default: as many as the value needs, at least 4)
  labels: 'auto',         // 'places': thousands, hundreds, tens, ones over the columns (up to 4 columns)
                          // 'groups': columns in threes under millions · thousands · ones, each marked 100s, 10s, 1s
  worth: true,            // the line 3,000 + 400 + 0 + 7
  name: true,             // the line "three thousand, four hundred and seven"
  highlight: 'hundreds',  // one place picked out, by name or counted from the right (0 = ones)
  static: false,          // true: a picture, no buttons
}
```

**State:** `{ value, digits, text, name }`; `digits` run left to right with leading zeros, `text` is "3,407". `solution: { value: 4060 }`. Each digit is a spin button: ↑ ↓ change it, a digit key sets it, ← → move between columns. On a phone keep the columns a learner changes to seven or fewer. The module also exports `withCommas`, `numberName`, `digitsOf`, `worths`, `placeIndex`, `PLACES` and `GROUPS` for lessons and tests.

### power-blocks

Powers as pictures you can count: a square of tiles (n²), a block of small cubes (n³), or one tile doubled n times (2ⁿ, each doubling laid as a copy in a second colour). With `total`, a fixed supply of tiles is laid as a square, and the tiles left over or the places left empty show between which two whole numbers its square root lies.

```js
{
  type: 'power-blocks',
  mode: 'square',            // 'square' | 'cube' | 'double'
  n: 4,                      // side, edge, or number of doublings
  range: [1, 10],            // ends of the slider (defaults: square 1–10, cube 1–5, double 0–10)
  modes: ['square', 'cube'], // optional buttons that switch the picture
  total: 50,                 // square only: how many tiles there are to lay
  power: true,               // 4 × 4 = 4² = 16 under the picture; false: 4 × 4 = 16
  label: 'folds',            // name of the slider (defaults: side, edge, doublings)
  unit: 'layers',            // added to the line: "… = 32 layers"
  static: false,             // true: a picture, no slider
}
```

**State:** `{ mode, n, value, total, used, left, missing, exact }`; `value` is n², n³ or 2ⁿ; with `total`, `used` tiles lie in the square, `left` are over, `missing` places stay empty. `solution: { n: 7 }`. `setState` takes `{ n, mode }`. Exports `powerValue`, `doubleLayout`, `squareFit` and `powerLine`.

### unit-cost

What one unit really costs. `mode: 'batch'` (the default) draws a batch as tiles, one per unit: good ones, lost ones and ones that were planned but never made. Under them a bar is built from the cost lines, with a hatched piece for what the lost units add to each good one. `mode: 'period'` puts the costs of a month on two bars: those that rise with every unit sold and those that stay the same.

```js
{
  type: 'unit-cost', unit: 'jar', units: 'jars', currency: '$',
  batch: [{ label: 'Ingredients', cost: 60 }],                             // paid once for the whole batch
  each: [{ label: 'Jar and lid', cost: 0.8 }, { label: 'Label', cost: 0.2 }],   // paid for every unit made
  planned: 60, made: 48, madeRange: [44, 60],     // madeRange gives a slider for the units made
  lost: 0, lostMax: 6,                             // lostMax gives a slider for the units lost
  labels: { made: 'jars filled', lost: 'jars lost' },
  scaleMax: 3,                                     // right-hand end of the bar
  static: false,
}
{
  type: 'unit-cost', mode: 'period', unit: 'jar', units: 'jars', period: 'month',
  variable: [{ label: 'One jar, made and sold', cost: 2.5 }],
  fixed: [{ label: 'Market pitch', cost: 240 }, { label: 'Stall insurance', cost: 40 }],
  sold: 60, soldRange: [0, 200, 10],               // [min, max, step]
}
```

**State (batch):** `{ made, lost, good, batchCost, perMade, perGood, exact, touched }`. **State (period):** `{ sold, perUnit, variable, fixed, total, visited }`. `solution: { made: 48, lost: 3 }` or `{ sold: 0 }`. At most 64 tiles. Amounts are held in whole cents. The sums are exported for tests: `batchFacts`, `periodFacts`.

### break-even

The break-even chart of a small business: units sold along the bottom, one line for money in (price × units) and one for total costs (fixed costs + variable cost × units). The crossing is marked as the break-even point; the gap to its left is hatched as a loss and to its right tinted as a profit. Optional sliders move the price, the variable cost, the fixed costs and the number sold.

```js
{
  type: 'break-even',
  unit: 'cup', units: 'cups', period: 'month',
  price: 3, variable: 1, fixed: 600,
  maxUnits: 500,                    // right-hand end of the scale; maxMoney optionally fixes the top
  priceRange: [2, 4, 0.1],          // optional sliders, each [min, max, step]
  variableRange: [0.5, 2, 0.1],
  fixedRange: [300, 900, 50],
  sold: 250, soldRange: [0, 500, 10],   // optional marker with its profit or loss, and its slider
  target: 2000, targetLabel: 'pay',     // optional profit wanted for the period: a dashed "costs + target" line
  capacity: 60,                         // optional limit on units in a period
  labels: { price: 'price of a cup', variable: 'cost of each cup', fixed: 'fixed costs a month', sold: 'cups sold' },
  static: false,                        // true: a picture without sliders
  alt: '…',
}
```

**State:** `{ price, variable, fixed, sold, contribution, breakEven, exact, revenue, costs, profit, targetUnits, reachable, targetReachable, changed }`. `breakEven` and `targetUnits` are rounded up to whole units and are null when a sale contributes nothing; `changed` lists which of price, variable and fixed differ from the starting values. The module also exports `unitsNeeded`, `breakEvenFacts` and `quotient` for tests.

### sales-funnel

The people at each stage of selling, as bars that get shorter. Each later stage keeps a percentage of the stage before it. Optional sliders move the rates, the number reached, the money spent and how often a customer buys; readouts show the conversion rate, the cost to win a customer and what a customer is worth.

```js
{ type: 'sales-funnel',
  reach: 600, reachLabel: 'Visit the web shop', noun: 'visitors',   // reachRange: [min, max, step] adds a slider
  stages: [{ id: 'buy', label: 'Place an order', rate: 2, range: [1, 6, 1] }],   // range adds a slider; sliderLabel optional
  customers: 'buy',                    // the stage whose people are customers (default: the last)
  spend: 120, spendLabel: 'Spent on adverts', spendRange: [60, 240, 20],   // optional
  value: { perPurchase: 8, purchases: 1, range: [1, 5, 1], label: 'Times a customer buys' },   // optional
  currency: '$', static: false }
```

**State:** `{ reach, rates: { buy: 2 }, people: [600, 12], counts: { reach: 600, buy: 12 }, customers, conversion, spend, costPerCustomer, purchases, worth, gain, pays }`. `setState` accepts `{ reach, rates, spend, purchases }`. People are whole numbers (each stage is rounded); `costPerCustomer` is null when nobody buys. Pure helpers `funnelCounts` and `funnelFacts` are exported for tests.

### microbe-growth

A model of bacteria multiplying in food: one bacterium (or `start` of them) that doubles every `doubling` minutes, drawn on a chart whose scale never changes, so the curve visibly runs away. The learner moves the time on with a slider or a "20 min later" button. With `tempRange: [min, max, step]` a temperature slider appears: doubling slows as the food gets colder (square-root rule, no growth at or below `coldest` °C, fastest at `best` °C) and never quite stops above that. With the "Food runs out" switch (`limitSwitch`, on by default; `limit: true` starts with it on) growth levels off at `capacity` bacteria. It is a teaching model, and the widget says so under the chart.

```js
{ type: 'microbe-growth', hours: 24, step: 60 }                                              // doubling, then the ceiling
{ type: 'microbe-growth', hours: 8, minutes: 480, tempRange: [5, 35, 5], limitSwitch: false } // the same 8 hours, colder
```

**State:** `{ minutes, temp, limit, doublingMinutes, count, endCount, full, beyond, reached: { free, limited }, temps }`. `reached` holds the furthest time seen with the switch off and on, and `temps` the temperatures tried. Typical checks: `(s) => s.reached.free >= 1440 && s.reached.limited >= 1440` on a `graded: false` step with `solution: { minutes: 1440, limit: true, reached: { free: 1440, limited: 1440 } }`, or `(s) => s.temp <= 5` with `solution: { temp: 5, minutes: 480 }`. The module also exports `doublingMinutes(temp, opts)`, `countAt(minutes, opts)`, `countText(n)` and `doublingText(minutes)` for feedback text.

### water-activity

The water activity scale from 0 (bone dry) to 1 (pure water): foods as bars above it, a marker the learner drags, taps or moves with the arrow keys, and a list of which groups of microbes can grow at the marker (most bacteria 0.91, *Staphylococcus aureus* 0.86, most moulds and yeasts 0.80, a few specialists 0.60, nothing below 0.60). A diagram, not a picture of anything.

```js
{ type: 'water-activity', value: 0.98, step: 0.01,
  foods: [{ id: 'jam', label: 'jam', aw: [0.75, 0.80] }, { id: 'bread', label: 'bread', aw: 0.95 }],
  moves: [{ label: 'grapes to raisins: dried', from: 0.98, to: 0.62 }],   // before-and-after arrows
  ladder: true, marker: true, static: false }
// or two ingredients sealed in one pack (example numbers supplied by the author):
{ type: 'water-activity', pair: [{ label: 'raisins', aw: 0.62, water: 17, endWater: 12 }, { label: 'cereal flakes', aw: 0.20, water: 5, endWater: 8 }], settle: 0.45 }
```

**State (marker):** `{ aw, zone, grows, count, bacteria, staph, moulds, specialists, here, visited }` (`zone`: 'bacteria' | 'staph' | 'moulds' | 'specialists' | 'none'; `visited`: zones reached so far). `setState({ aw })`.
**State (pair):** `{ sealed, level, aw: [a, b], water: [a, b], from, to }`. Use with `check: (s) => s.level`; `setState({ sealed: true })` jumps to the end.

Sources differ on the *Staphylococcus aureus* limit (0.83 to 0.86), so do not grade a value in that band.

### mix-segregation

A jar of big and small pieces that un-mixes as it is shaken (segregation, the "Brazil nut effect"). It is a teaching model with one rule: on each shake a small piece may slip into the gap under a big one, more often the bigger the difference in size; a light coat of oil (`sticky`) makes pieces cling. Pieces of equal size stay mixed. The model leaves out density, shape and how hard the jar is shaken, and says so in its source.

```js
{ type: 'mix-segregation', large: 6, small: 36, ratio: 2.4, sticky: false, start: 'mixed',
  controls: ['ratio', 'sticky'], names: { large: 'nuts', small: 'seeds' }, static: false }
```

**State:** `{ shakes, ratio, sticky, separation, top, bottom, large, small, changed }`. `separation` runs from 0 (mixed) to 1 (every big piece on top); `top` and `bottom` count the pieces in the top and bottom quarter of the jar; `changed` lists the controls the learner has moved. `solution: { ratio: 1, shakes: 30 }`. Buttons "Shake", "Shake 10 times", "Mix again", a toggle "Light coat of oil" and a size slider, all usable from the keyboard. Changing a control re-mixes the jar. A run is random, so grade by the settings (`s.sticky || s.ratio <= 1`, plus `s.shakes`), never by `separation`.

### strategy-ladder

The points at which a person can act on a temptation, in order of time, with the pull drawn growing from the first step to the last (default: the five steps of Duckworth, Gendler and Gross, 2016: choose the situation, change the situation, move your attention, rethink, resist). The learner puts one made-up person's options on the steps: tap an option, then a step. With `static: true` it is a read-only figure with every placed option shown on its step.

```js
{ type: 'strategy-ladder', who: 'Diego wants to practise the piano each evening. The pull: a series on the TV.',
  cards: [{ id: 'a', text: 'Puts the remote in a drawer in another room' }, { id: 'b', text: 'Tells himself "one more episode" is a trap' }] }
{ type: 'strategy-ladder', static: true, cards: [...], placed: { a: 'change', b: 'rethink' } }   // a finished figure
```

Options: `rungs: [{ id, label, hint }]` (earliest first) replaces the five default steps; `placed: { cardId: rungId }` starts with options already placed; `scale: [top, bottom]` replaces the captions.

**State:** `{ placed, byRung, count, complete, selected }`. `placed` maps every card id to a step id, or `null` while it is in the tray; `byRung` lists the card ids on each step. The widget does not know which step is right: that is the lesson's `check`, for example `(s) => s.complete && Object.entries(KEY).every(([card, rung]) => s.placed[card] === rung)`. `setState({ placed })`.

**Keyboard:** Tab to an option, Enter to pick it up, Tab to a step, Enter to put it there; or with an option focused, Down and Up move it one step later or earlier (Up from the first step returns it to the tray) and Delete returns it to the tray.

### discount-curve

Two rewards on a time line, a smaller one that comes sooner and a larger one that comes later, each with a curve of what it feels worth on the days before it arrives. The learner moves "today" towards the rewards (drag the dot, tap the chart, or arrow keys; Shift moves five steps). From far away the larger, later reward feels worth more; close up the smaller, sooner one overtakes it, and the two curves cross: a preference reversal made visible. The model is hyperbolic, `amount / (1 + k × days of delay)`. It is a teaching model, and a lesson that uses it should say so. Values are shown rounded to whole units, so use amounts in the hundreds. `static: true` gives a picture with no handle.

```js
{ type: 'discount-curve', soon: { amount: 500, day: 90 }, late: { amount: 600, day: 120 }, k: 0.01, today: 0, step: 5 }
{ type: 'discount-curve', soon: { amount: 200, day: 40 }, late: { amount: 300, day: 60 }, k: 0.05, today: 30, static: true }
```

**State:** `{ today, soon, late, prefers, cross, seen, swapped }`. `soon` and `late` are what each reward feels worth from `today` (two decimals); `prefers` is `'late'`, `'soon'` or `'equal'`; `cross` is the day on which the two feel worth the same (or `null`); `seen` lists every value `prefers` has taken; `swapped` is true once both `'late'` and `'soon'` have been seen. Typical check: `(s) => s.prefers === 'equal' && s.swapped` with `solution: { today: 40, seen: ['late', 'equal', 'soon'] }`. The module also exports `worth(amount, delay, k)`, `crossing(soon, late, k)`, `preference(soon, late, k, today)`, `view(...)` and `describe(view, soon, late, unit)`.

### thought-count

A short timer with a tally button, for "for the next half minute, try not to think of a white bear, and tap each time one comes to mind" (the procedure of Wegner and colleagues, 1987, cut down to seconds). When the time is up it shows the learner's own count beside an optional figure from the lesson, and a sentence saying that the count is not a score. `count: false` gives a plain timer with nothing counted (used for the word-repetition exercise). The timer can be skipped before it starts and stopped at any time, and every ending reaches the same finished screen. It is a demonstration, never a test: use it on an `interact` step with `graded: false` and check only `done`.

```js
{ type: 'thought-count', seconds: 30, count: true, heading, intro, tapLabel, startLabel, skip: true, mine,
  compare: { value: 'more than once a minute', label: '…in the 1987 study' }, after: 'This is a count, not a score.' }
```

**State:** `{ phase, done, skipped, stopped, taps, seconds, elapsed, perMinute }`. `solution: { done: true, skipped: true }` passes without making up a count.

### choice-point

The "choice point" of Bailey, Ciarrochi and Harris (2014), in Learntopia's own form: a situation at the bottom, the thoughts and feelings that show up (present on either path), and two paths, **Away** (from the discomfort) on the left and **Towards** (what matters) on the right. The learner sorts one made-up person's moves onto the paths: tap a move, then a path, or focus a move and press the left or right arrow key (Delete returns it to the tray). With `static: true` it is a read-only finished figure. The widget only records where the moves are; whether each is right is the lesson's `check`.

```js
{ type: 'choice-point', situation, hooks: ['"thought"', 'a feeling'], value: 'what the towards path leads to',
  cards: [{ id, text }], placed: { id: 'away' | 'towards' }, static: false,
  labels: { away, towards, awayHint, towardsHint, hooks } }
```

**State:** `{ placed, towards, away, count, complete, selected }`. `placed` maps every card to `'away'`, `'towards'` or `null`; `towards` and `away` list card ids in the order they were placed; `complete` is true when no card is left in the tray. `solution: { placed: { … } }`. The module also exports `SIDES`, `normalise(spec)`, `cleanPlaced`, `place`, `summarise` and `describe`.

### two-dials

A picture of willingness in ACT, after the "two scales" of Hayes, Strosahl and Wilson (1999), redrawn as two dials for one made-up person. The left dial is a feeling (anxiety, sadness …) with no handle: it moves by itself through `series` when the learner lets time pass, and a push only dips it for a moment while turning willingness down. The right dial is willingness, set with a slider. A bar of 20 squares shows the feeling, the struggle on top of it (feeling × (10 − willingness) ÷ 10, rounded) and the room left for everything else. Willingness never changes the feeling; it changes only the struggle. A line under the figure says the numbers are made up and measure nothing. With `static: true` it is a picture with no controls.

```js
{ type: 'two-dials', who: 'Yusuf', feeling: 'anxiety', span: 'evening', series: [7, 8, 6, 9, 7, 5],
  willingness: 1, tickLabel: 'An hour passes', push: 3, controls: ['push', 'time'], note: true, static: false }
```

**State:** `{ feeling, willingness, struggle, room, free, ticks, pushes, willingTicks, top, peak }`. `willingTicks` counts hours passed with willingness at 8 or more; `peak` is true when the feeling is at the highest value of its series. Typical check: `(s) => s.pushes >= 1 && s.willingness >= 8 && s.willingTicks >= 2`, with `solution: { pushes: 1, willingness: 10, ticks: 2, willingTicks: 2 }`. The module also exports `TOTAL`, `WILLING`, `DEFAULT_SERIES`, `cleanSeries`, `feelingAt(series, ticks)`, `view(feeling, willingness)`, `afterPush(w, by)` and `describe(view, { who, feeling, span })`.

### mental-split

Interactive mental-math breakdowns in three modes: `'bridge'` (number-track jumps for bridging to friendly tens, round-and-adjust, or left-to-right addition/subtraction), `'rect'` (area-split rectangle for mental multiplication, including overshoot-and-subtract), and `'percent'` (a 100% bar assembled from mental benchmark chunks such as 10%, 5% and 1%).

```js
{ type: 'mental-split', mode: 'bridge', a: 47, op: '+', b: 38, strategies: ['bridge', 'round', 'tens'] }
{ type: 'mental-split', mode: 'rect', a: 19, b: 16, split: 10, splitRange: [10, 22, 1] }
{ type: 'mental-split', mode: 'percent', whole: 240, target: 35, blocks: [10, 5, 1] }
```

**State:** `bridge` → `{ strategy, jump, mid, rest, answer, friendly, strategiesTried }`; `rect` → `{ a, b, split, rem, part1, part2, answer, friendly, overshoot }`; `percent` → `{ whole, percent, value, blocks, count, matchesTarget }`. Exports `bridgePlan`, `rectPlan` and `percentPlan`.

### series-diff

Interactive sequence inspector in two modes: `'number'` (sequence boxes with optional `?` and toggleable rows for 1st differences, 2nd differences, ratios and odd/even alternating strands) and `'alpha'` (an A–Z alphabet strip with EJOTY anchors E=5, J=10, O=15, T=20, Y=25 highlighted, clickable to inspect or pick a letter).

```js
{ type: 'series-diff', terms: [3, 6, 11, 18, 27], missing: true, tools: ['diff1', 'diff2', 'split'], show: ['diff1'] }
{ type: 'series-diff', mode: 'alpha', letters: ['D', 'H', 'L', 'P'], pick: true }
```

**State:** `number` → `{ shown, seen, split, diff1, diff2 }`; `alpha` → `{ selected, pos, inspected }`. Exports `ALPHABET`, `EJOTY`, `letterPos`, `posLetter` and `analyzeSeries`.

### euler-circles

Interactive Euler circle diagram for categorical logic and syllogisms (`all`, `no`, `some`, `some-not`). The learner slides a movable circle (or uses preset buttons) to test whether all premises hold while breaking a claimed conclusion—building a visual counterexample.

```js
{ type: 'euler-circles',
  sets: [{ id: 'A', label: 'Gloops', x: 185, y: 120, r: 40, color: 'blue' },
         { id: 'B', label: 'Bleeps', x: 240, y: 120, r: 96, color: 'teal' },
         { id: 'C', label: 'Zaps', x: 245, y: 120, r: 48, color: 'orange', move: 'x', range: [190, 415] }],
  premises: [{ kind: 'all', a: 'A', b: 'B', text: 'All Gloops are Bleeps' }, { kind: 'some', a: 'B', b: 'C', text: 'Some Bleeps are Zaps' }],
  claim: { kind: 'some', a: 'A', b: 'C', text: 'Some Gloops are Zaps' } }
```

**State:** `{ positions, x, premisesOk, claimHolds, counterexample }`. `setState` accepts `{ x }` or `{ positions }`. Exports `circleDist`, `holdsRelation` and `evaluateEuler`.

### pattern-matrix

Raven-style 2×2 or 3×3 progressive matrices, 1×N abstract visual sequences, line-overlay / XOR puzzles, and compact single-tile thumbnails (`cell`) for visual `choice` options. Supply `build` to let the learner construct the missing tile directly with buttons for shape, shading, rotation, count, perimeter dot or toggleable line segments.

```js
{ type: 'pattern-matrix', sequence: [{ shape: 'arrow', fill: 'solid', color: 'blue', rot: 0, dot: 0 }, /* … */, null] }
{ type: 'pattern-matrix', grid: [[/* row 0 */], [/* row 1 */], [/* row 2 */, null]],
  build: { start: { shape: 'circle', fill: 'empty', color: 'blue' }, shapes: ['circle', 'square', 'triangle'], fills: ['empty', 'soft', 'solid'] } }
```

**State (build):** `{ shape, fill, color, rot, count, dot, lines }` (`lines` sorted). Exports `SHAPES`, `FILLS`, `ALL_LINES`, `xorLines`, `addLines`, `cleanCell` and `cellsMatch`.

### cube-net

Spatial reasoning widget in three modes: `'net'` (a 2D cube net across six valid layouts—`'cross'`, `'t'`, `'z'`, `'stair'`, `'l'`, `'offset'`—with a live fold slider to an isometric 3D cube or clickable faces in `pick: true` mode), `'cube'` (a static isometric 3-face 3D cube for visual `choice` options), and `'rotate'` (chiral 2D shapes with 90° CW/CCW rotation and mirror-flip controls or thumbnails).

```js
{ type: 'cube-net', mode: 'net', net: 'z', highlight: 0, pick: true }
{ type: 'cube-net', mode: 'cube', top: { sym: 'star', color: 'blue', label: 'A' }, left: { sym: 'circle', color: 'orange', label: 'B' }, right: { sym: 'triangle', color: 'teal', label: 'C' } }
{ type: 'cube-net', mode: 'rotate', shape: 'f-shape', target: { rot: 90, mirror: false } }
```

**State:** `net` (`pick`) → `{ picked, index, oppositeId, isOpposite }`; `net` (fold) → `{ fold, folded, triedFold, viewIdx }`; `rotate` → `{ rot, mirror, rotated, mirrored, matchesTarget }`. Exports `NETS`, `foldNet`, `oppositeIndex`, `isValidCubeView`, `ROTATE_SHAPES`, `transformCells` and `shapeSignature`.

### svg

A static diagram. Use the theme classes instead of colours so it works in light and dark mode.

```js
{ type: 'svg', viewBox: '0 0 320 120', maxWidth: 360, alt: 'Two boxes joined by an arrow',
  content: '<rect class="fill-blue-soft stroke-ink" stroke-width="2.5" x="20" y="30" width="100" height="60" rx="10"/>' +
           '<text class="fig-label" x="70" y="65" text-anchor="middle">input</text>' }
```

Classes: `fill-{hue}`, `fill-{hue}-soft`, `fill-ink`, `fill-surface`, `fill-none`, `stroke-{hue}`, `stroke-ink`, `stroke-hair`, text: `fig-label`, `fig-label-sm`, `fig-label-lg`, `fig-math`, `text-{hue}`, `text-muted`. Hues: blue red green orange violet teal pink yellow gray. Use `stroke-width` 2.5–3 and round caps to match the house style.

### code

A read-only code listing: `{ type: 'code', lang: 'python', code: '…', numbers: true, mark: [3] }` (languages: `python`, `js`, `pseudo`).

---

## Writing a new widget

Create `src/widgets/<type>.js` (lowercase, dashes). It default-exports a factory:

```js
/**
 * coin-flip — flip a coin many times and watch the proportion settle.
 *
 * { type: 'coin-flip', flips: 100, bias: 0.5 }
 *
 * State: { heads, tails, total }
 */
import { frame, button, readout, hue, s, addStyles } from './kit.js';
import { play } from '../core/audio.js';

addStyles('coin-flip', `
  .widget-coin-flip .coin { transition: transform 0.3s var(--ease-spring); }
`);

export default function create(spec, env) {
  // env: { rng, readOnly, compact, onChange(state), announce(text) }
  const fr = frame({ width: 560, height: 240, label: spec.alt || 'Coin flip experiment' });
  let heads = 0;
  let total = 0;
  let readOnly = env.readOnly;

  const count = readout('heads', { digits: 0 });
  fr.readouts.appendChild(count.el);
  fr.buttons.appendChild(button('Flip 10', () => {
    if (readOnly) return;
    for (let i = 0; i < 10; i++) { total++; if (env.rng.bool(spec.bias ?? 0.5)) heads++; }
    play('tick');
    render();
    env.onChange(getState());            // tell the lesson something changed
  }, { icon: 'dice' }));

  function render() { count.set(`${heads} of ${total}`); /* …update the SVG… */ }
  const getState = () => ({ heads, tails: total - heads, total });

  render();
  return {
    el: fr.el,                            // required
    getState,                             // plain JSON-able data
    setState(next) { if (next) { heads = next.heads ?? heads; total = next.total ?? total; render(); } },
    setReadOnly(v) { readOnly = !!v; },
    destroy() { /* stop loops, remove window listeners */ },
  };
}

// Shown in the gallery at #/dev/widgets and mounted by the smoke test.
export const examples = [
  { title: 'coin-flip — a fair coin', spec: { type: 'coin-flip', flips: 100 } },
];
```

### The factory contract

| Member | Required | Purpose |
|--------|----------|---------|
| `el` | yes | Root element. The loader adds the classes `widget widget-<type>`. |
| `getState()` | for `interact` | Plain data describing what the learner has done. Include **derived facts** that make checks easy to write (`solved`, `balanced`, `ok`, counts), not only raw positions. |
| `setState(state)` | for `interact` | Restore a state. Must accept an author-written `solution`, which will contain only the essential fields — recompute anything derived. |
| `setReadOnly(bool)` | yes if interactive | Freeze all input (called when a step is resolved). |
| `destroy()` | if needed | Stop animation loops and timers; remove listeners added outside `el`. |

`env` gives you: `rng` (use it for **all** randomness so results can be reproduced), `readOnly`, `compact` (rendered small inside a choice option: hide controls, keep it simple), `onChange(state)` (call after every learner-driven change, not on initial render or `setState`), and `announce(text)` for screen-reader messages.

Document the spec and the state in the file's header comment. That comment *is* the reference.

---

## The kit

`src/widgets/kit.js` has the shared building blocks. Read its source; every function is documented.

| Function | Use |
|----------|-----|
| `frame({ width, height, plain, label })` | Standard container: `{ el, svg, canvas, readouts, controls, buttons }`. Draw into `svg`; append `sliderRow`s to `controls`, `readout`s to `readouts`, `button`s to `buttons`. |
| `plane({ x, y, width, height, pad })` | Maths ↔ pixel mapping: `sx`, `sy`, `ux`, `uy`, `left/right/top/bottom`, `kx/ky`. |
| `drawAxes(pl, opts)` | Grid, axes and tick labels. |
| `handle(svg, { x, y, color, label, onMove, onEnd })` | A draggable point with a generous touch target and arrow-key support. *You* constrain it in `onMove` and call `handle.set()`. |
| `sliderRow({ label, min, max, step, value, onInput })` | Labelled slider with live value. |
| `readout(label, { digits, unit })` | Live number pill: `.set(value)`. |
| `button(text, onClick, { icon, variant })` | Small button. |
| `loop(fn)` | `requestAnimationFrame` loop with `dt`; `.start()`, `.stop()`. Stop it in `destroy()`. |
| `fnPath(f, pl)` | SVG path for `y = f(x)`, broken at discontinuities. |
| `svgPoint(svg, event)` | Pointer position in SVG coordinates. |
| `hue(name, 'soft' or 'text')` | Theme colour as a CSS variable. |
| `addStyles(id, css)` | Attach the widget's own CSS once. |
| `clipTo`, `arrowMarker`, `niceStep`, `ticks`, `snapTo`, `tidy`, `clamp` | Small utilities. |
| `h`, `s`, `cx` | Create HTML / SVG elements (`s('circle', { cx: 5, cy: 5, r: 3 })`). |

Also useful: `play(name)` from `src/core/audio.js` for a soft sound (`tap`, `drop`, `select`, `pop`, `tick`, `correct`, `wrong`), `reducedMotion()` from `src/core/dom.js`, `compile(expr, { vars })` from `src/core/mathexpr.js` for safe expression evaluation, and `mdInline(text)` to render lesson markdown and math in a label.

---

## Rules every widget must follow

**Look like it belongs**

- Colours come from the palette via `hue()` or the CSS variables (`var(--ink)`, `var(--surface)`, `var(--hair)` …). Never hex codes, with one exception: text drawn on a vivid fill may use `#1D1B26`.
- House style: 2.5–3 px outlines in `var(--ink)`, rounded corners and round line caps, flat fills (soft tint for areas, vivid for the thing in focus), no gradients or drop shadows inside figures.
- Text inside SVG uses the classes `fig-label`, `fig-label-sm`, `tick-label`, `axis-label`.
- Check both themes (Settings → Theme), a phone-width window, and a short laptop window (about 1366 × 700).
- Build drawings with `frame()` whenever you can. A framed drawing is sized for you: it grows when it has a column to itself, shrinks to stay inside a short screen, and on a laptop its sliders, readouts and buttons move beside it when stacking them would not fit. That only works if controls go where the kit expects them (`fr.readouts`, `fr.controls`, `fr.buttons`, or other direct children of `fr.el`), so do not wrap the canvas in extra containers. Things in that side column can be as narrow as 250px: let rows of buttons wrap.
- Do not size things from the viewport (`vw`, or media queries on the screen width) to decide how a drawing looks: the same widget is shown at 360px on a phone, in a 650px column on a laptop and as a thumbnail inside an answer option. Text classes such as `tick-label` already adapt to the drawing's own width.

**Work for everyone**

- Everything draggable must also work from the keyboard (the kit's `handle` does this for you) and by tap.
- Touch targets are at least 40 × 40 px. Use Pointer Events, not mouse events. Set `touch-action: none` only on the element being dragged, so the page can still scroll.
- Give the root or the SVG an `aria-label` describing the current state where practical, and call `env.announce()` for important changes.
- A kit `handle` is exposed to screen readers as a slider. Call `hd.setLabel('x 2, y 3')` whenever it moves so the spoken value means something; without it the position is read as a percentage of the figure.
- An SVG from `frame()` starts life as a picture (`role="img"`). If you put anything focusable inside it, the loader turns it into a group so those parts stay reachable. Do not use `role="grid"` unless you also build real rows and cells; a group of labelled buttons is simpler and correct.
- Never rely on colour alone to carry meaning; add a label, icon or pattern.
- Animations must be skippable in spirit: check `reducedMotion()` and jump to the end state when it is true.
- Keyboard handlers on focusable parts should set `element.dataset.keys = 'own'` so that Enter and letter keys are not interpreted as lesson shortcuts.

**Behave**

- No network requests, no `eval`, no timers left running after `destroy()`.
- Randomness only through `env.rng`.
- `getState()` returns plain data (it is JSON-stringified by tools).
- A widget never decides whether the learner is right — the lesson's `check` does. Widgets expose facts.
- Keep it fast: a first render under ~16 ms, and no layout thrashing in pointer handlers.
- One file per widget, self-contained. Do not edit `kit.js` or shared CSS for a single widget's needs; use `addStyles`.

**Prove it**

- Export `examples` (at least one spec) so the gallery and smoke test can mount it.
- Use it in a lesson and run `node tools/smoke.mjs --lesson <course>/<lesson> --shots /tmp/shots`, then look at the screenshots at both sizes.
- Run `node tools/a11y.mjs --lesson <course>/<lesson>` and fix what it reports.

---

## Code steps

The `code` step type runs learner-written programs in the built-in mini-Python interpreter (`src/lang/minipy.js`). Its fields, the `py-trace` and `py-run` widgets and the supported language are documented in [CODE-STEPS.md](CODE-STEPS.md).
