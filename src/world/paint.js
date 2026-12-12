/** The still layer of the map. One small surface per visible island lets
 * the camera move without redrawing each leaf, lantern and paving stone. */
import { makeRng } from '../core/rng.js';
import { mascotSvg } from '../ui/mascot.js';
import { artUrl, buildings, garden, harbour, sprite } from './atlas.js';

export function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  return ctx;
}

async function load(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

// Alpha test the translucent mist beyond the waterline so adjacent
// tiles blend into the same sea, even under moonlight.
function coastline(sheet) {
  const ctx = surface(sheet.width, sheet.height);
  ctx.drawImage(sheet, 0, 0);
  const pixels = ctx.getImageData(0, 0, sheet.width, sheet.height);
  const data = pixels.data;
  for (let i = 3; i < data.length; i += 4) data[i] = (data[i] - 172) * 4;
  ctx.putImageData(pixels, 0, 0);
  return ctx.canvas;
}

export async function loadArt() {
  const lem = mascotSvg('happy', { size: 130, animate: false });
  const [village, plants, land, guide, dock, water] = await Promise.all([
    load(artUrl('village')), load(artUrl('garden')), load(artUrl('coast')),
    load('data:image/svg+xml,' + encodeURIComponent(lem)),
    load(artUrl('harbour')), load(artUrl('sea')),
  ]);
  return { village, plants, land: coastline(land), guide, dock, water };
}

export function oval(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function glow(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w, h);
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color);
  // Canvas interpolates unpremultiplied colours. Keep the same RGB at
  // zero alpha to avoid a dark fringe on sunlit water.
  grad.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = grad;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

export function line(ctx, a, b, color, width) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function shade(ctx, x, y, size) {
  glow(ctx, x + size * 0.11, y - size * 0.06, size * 0.7, size * 0.22, '#213d27b8');
  glow(ctx, x, y - size * 0.06, size * 0.47, size * 0.12, '#2f231ec9');
}

// Each dirt track gets two edges and little irregular inset cobbles.
function trail(ctx, from, to, bend, rng, detail) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = from.x + dx / 2 - dy / len * bend;
  const cy = from.y + dy / 2 + dx / len * bend;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(cx, cy, to.x, to.y);
  for (const [width, ink] of [[14, '#78652036'], [11, '#d5ae6b'], [8, '#efce89']]) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  if (!detail) return;
  for (let d = 0; d < len; d += 2) {
    const t = d / len;
    const u = 1 - t;
    const x = u * u * from.x + 2 * t * u * cx + t * t * to.x;
    const y = u * u * from.y + 2 * t * u * cy + t * t * to.y;
    const edge = rng.sign() * rng.float(4.2, 7.5);
    oval(ctx, x - dy / len * edge, y + dx / len * edge, rng.float(0.6, 2.4), 0.9, rng.pick(['#f9e1a0', '#988932', '#c9b665', '#ffefb6']));
    if (d % 6 === 0) {
      const sx = x + rng.float(-2.2, 2.2);
      const sy = y + rng.float(-1.6, 1.6);
      const w = rng.float(1.8, 3.4);
      oval(ctx, sx, sy, w, 1.8, '#be8d55');
      oval(ctx, sx, sy - 0.6, w, 1.7, rng.pick(['#ffe8ab', '#f6da9a', '#ffefba']));
    }
  }
}

function lamp(ctx, x, y, night) {
  shade(ctx, x, y, 9);
  ctx.fillStyle = '#613820';
  ctx.fillRect(x - 1.3, y - 14, 2.6, 14);
  ctx.fillStyle = '#ab6731';
  ctx.fillRect(x - 1.3, y - 14, 1, 14);
  ctx.fillStyle = '#503323';
  ctx.fillRect(x - 3, y - 18, 6, 7);
  ctx.fillStyle = '#fff7a8';
  ctx.fillRect(x - 2, y - 17, 4, 5);
  oval(ctx, x, y - 18, 4, 1.6, '#6c4a34');
  oval(ctx, x, y - 20, 1.2, 1.5, '#ffd76c');
  glow(ctx, x, y - 14, night ? 19 : 7, night ? 19 : 7, '#ffbc36c9');
}

/** One flowering sprig per scheduled idea. Time past due dries just that
 * sprig. The mean weathering of the bed also reaches the masonry and path. */
function gardenBed(ctx, place, art, history, detail) {
  const { x, y, size, ideas } = place;
  const visits = history ? 0 : place.visits;
  const rng = makeRng(place.key + ':garden');
  const wear = history ? 0 : place.wear;
  const bed = Math.min(ideas.length, 16);
  for (let i = 0; i < bed; i++) {
    const fade = history ? 0 : ideas[i].wear;
    const side = i % 2 === 0 ? 1 : -1;
    const bx = x + side * size * (0.17 + Math.floor(i / 2) * 0.13);
    const by = y + size * 0.064 - Math.floor(i / 2) * 2;
    const radius = Math.min(25, size * 0.16 + Math.sqrt(visits) * 1.6);
    shade(ctx, bx, by, radius);
    ctx.save();
    ctx.globalAlpha = 1 - fade * 0.8;
    sprite(ctx, art.plants, garden[9 + i % 3], bx, by, radius * (1 - 0.45 * fade));
    ctx.restore();
    if (fade > 0) {
      for (let j = 0; j < 8; j++) {
        const stem = { x: bx + rng.float(-5, 5), y: by - 1 };
        const tip = { x: stem.x + rng.float(-4, 4), y: stem.y - rng.float(4, 12) };
        line(ctx, stem, tip, '#95663b', 1);
        oval(ctx, tip.x, tip.y, 1.9, 1.4, '#e8b960');
      }
    }
  }
  if (wear && detail) {
    const leaves = makeRng(place.key + ':ivy');
    for (let i = 0; i < 2; i++) {
      let px = x + (i ? -1 : 1) * size * 0.31;
      let py = y - 5;
      for (let j = 0; j < wear * 24; j++) {
        px += leaves.float(-2, 2);
        py -= 1.4;
        oval(ctx, px, py, 3.5, 3, '#3d522e');
        oval(ctx, px - 1, py - 1, 2.2, 1.8, leaves.pick(['#9c992a', '#729030', '#bfb85a']));
      }
    }
    for (let i = 0; i < wear * 38; i++) {
      oval(ctx, x + leaves.float(-19, 19), y + leaves.float(0, 19), 2, 1, leaves.pick(['#866536', '#dea341', '#879534']));
    }
  }
}

function landmark(ctx, p, art, history, night, detail) {
  const { x, y, size } = p;
  shade(ctx, x, y, size);
  ctx.save();
  if (!history && p.wear) {
    // Browsers without Canvas filters still show drying flowers and vines.
    ctx.filter = 'saturate(' + (1 - p.wear * 0.74) + ') brightness(' + (1 - p.wear * 0.22) + ')';
  }
  sprite(ctx, art.village, buildings[p.art], x, y, size);
  ctx.restore();
  gardenBed(ctx, p, art, history, detail);
  if (p.visits && !history) lamp(ctx, x - size * 0.39, y + 5, night);
}

function port(island, neighbour) {
  const dx = neighbour.x - island.x;
  const dy = neighbour.y - island.y;
  const scale = 0.79 / Math.hypot(dx / island.rx, dy / island.ry);
  return { x: dx * scale, y: dy * scale };
}

/** Suspended plank walkway. The centre sags, ropes pass between posts. */
export function bridge(ctx, a, b, detail) {
  const start = port(a, b);
  const end = port(b, a);
  const dx = b.x + end.x - a.x - start.x;
  const dy = b.y + end.y - a.y - start.y;
  const length = Math.hypot(dx, dy);
  const point = (t, side = 0, height = 0) => ({
    x: a.x + start.x + dx * t - dy / length * side * 10,
    y: a.y + start.y + dy * t + dx / length * side * 7 + 42 * t * (1 - t) - height,
  });
  ctx.lineCap = 'round';
  const shadow = ctx.createLinearGradient(a.x + start.x, a.y + start.y, b.x + end.x, b.y + end.y);
  shadow.addColorStop(0, '#11485900');
  shadow.addColorStop(0.5, '#11485945');
  shadow.addColorStop(1, '#11485900');
  const shadowStart = point(0, 0, -19);
  ctx.beginPath();
  ctx.moveTo(shadowStart.x, shadowStart.y);
  ctx.quadraticCurveTo(shadowStart.x + dx / 2, shadowStart.y + dy / 2 + 21, shadowStart.x + dx, shadowStart.y + dy);
  ctx.strokeStyle = shadow;
  ctx.lineWidth = 13;
  ctx.stroke();
  const n = Math.ceil(length / 6);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const edge = 0.96 + 0.09 * Math.sin(i * 17);
    line(ctx, point(t, -edge), point(t, edge), '#794b30', 7);
    line(ctx, point(t, -edge, 1), point(t, edge, 1), i % 3 ? '#dca463' : '#f5bf75', 5.3);
    if (detail) {
      line(ctx, point(t, -edge, 2), point(t, edge, 2), '#ffe5a79c', 1.2);
      const nail = point(t, i % 2 ? 0.68 : -0.68);
      oval(ctx, nail.x, nail.y, 0.95, 0.7, '#855130');
    }
  }
  for (const side of [-1, 1]) {
    const posts = Math.ceil(length / 40);
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const top = point(t, side, 13);
      line(ctx, point(t, side, -5), top, '#553527', 4.5);
      oval(ctx, top.x, top.y, 2.3, 1.6, '#ffe8a4');
      if (!i || !detail) continue;
      const prev = point((i - 1) / posts, side, 10);
      const mid = point((i - 0.5) / posts, side, 2);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.quadraticCurveTo(mid.x, mid.y, top.x, top.y + 3);
      ctx.strokeStyle = '#744429';
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
  }
}

function jetty(ctx, y, art, night) {
  glow(ctx, 45, y + 62, 47, 19, '#15475d99');
  sprite(ctx, art.dock, harbour[0], 24, y + 75, 93);
  if (night) glow(ctx, 54, y + 22, 22, 22, '#ffbd48d6');
  shade(ctx, 39, y + 51, 30);
  ctx.drawImage(art.guide, 20, y + 15, 36, 37);
}

function grove(island, n) {
  const { rx, ry, tree, accent } = island;
  const rng = makeRng(island.seed + ':grove');
  const items = [];
  const add = (id, x, y, size) => items.push({ id, x, y, size });
  // Tall trees at the back, framing clusters and then low planting at the shore.
  for (const side of [-1, 1]) {
    const left = side < 0;
    const tx = side * rx;
    const back = island.places.some(p => p.y < -45 && p.x * side > 0);
    const flank = island.places.some(p => p.x * side > 90);
    if (left || rng.bool()) add(13, tx * 0.55, -ry * 0.47, rng.int(63, 92));
    add(left ? tree : rng.pick([1, 6, accent]), tx * 0.64, -ry * 0.33, rng.int(71, 94));
    add(rng.pick([1, 6, tree]), tx * 0.4, -ry * 0.69, rng.int(57, 83));
    add(left ? accent : tree, tx * 0.75, -ry * 0.025, flank ? 47 : rng.int(52, 74));
    if (!back) add(left ? rng.pick([0, 4, tree]) : rng.pick([1, 6]), tx * 0.31, -ry * 0.48, rng.int(60, 86));
    add(left ? tree : accent, tx * 0.61, ry * 0.32, flank ? 32 : 57);
    add(12, tx * 0.56, ry * 0.44, rng.int(22, 36));
    for (let j = 0; j < 14; j++) {
      const theta = rng.float(-1.05, 1.25);
      const radius = rng.float(0.58, 0.79);
      const x = tx * radius * Math.cos(theta);
      const y = ry * radius * Math.sin(theta);
      if (!island.places.some(p => Math.hypot(p.x - x, p.y - y) < p.size * 0.37)) {
        add(rng.pick([8, 8, 8, 12, island.flowers]), x, y, rng.int(13, 32));
      }
    }
  }
  if (!n) items.push({ harbour: 4, x: 0, y: -2, size: 138 });
  // A canopy can frame a landmark but never hide it, even at a site
  // which only opened up late in the life of this village.
  for (const item of items) {
    if (item.size < 35) continue;
    for (const p of island.places) {
      if (item.y > p.y && item.y - item.size < p.y && Math.abs(p.x - item.x) < (p.size + item.size) * 0.44) {
        item.size = Math.max(16, item.y - p.y - 6);
      }
    }
  }
  return items;
}

// Lay the bridges over the cliffs, then paint paths and trees over the ends.
export function ground(ctx, island, art) {
  const { x, y, rx, ry } = island;
  const terrain = island.index ? island.seed % 4 : 0;
  ctx.drawImage(art.land, terrain % 2 * 768, Math.floor(terrain / 2) * 512, 768, 512,
    x - rx * 1.06, y - ry * 1.21, rx * 2.12, ry * 2.82);
}

export function paintIsland(ctx, frame, island, art, night, detail) {
  const { ry, places, ports, index } = island;
  const n = places.length;
  const rng = makeRng(island.seed);
  ctx.lineCap = 'round';
  const fork = { x: 0, y: 29 };
  if (!index) trail(ctx, fork, { x: 0, y: ry * 0.72 }, 12, rng, detail);
  for (const other of ports) trail(ctx, fork, port(island, frame.islands[other]), -16, rng, detail);
  for (const p of places) {
    const front = { x: p.x - 6, y: p.y + 5 };
    const via = p.y < -45 ? { x: p.x * 1.24, y: 22 } : fork;
    trail(ctx, via, front, p.x < 0 ? -20 : 20, rng, detail);
  }
  const items = grove(island, n);
  for (const p of places) items.push({ y: p.y, place: p });
  if (places.some(p => p.completesCourse)) items.push({ harbour: 8, x: -13, y: ry * 0.53, size: 48 });
  if (!index) items.push({ y: ry * 0.65, pier: true });
  for (const item of items.sort((a, b) => a.y - b.y)) {
    if (item.place) landmark(ctx, item.place, art, frame.history, night, detail);
    else if (item.pier) jetty(ctx, item.y, art, night);
    else {
      if (!detail && item.size < 26) continue;
      if (detail || item.size > 50) shade(ctx, item.x, item.y, item.size);
      if (item.harbour) sprite(ctx, art.dock, harbour[item.harbour], item.x, item.y, item.size);
      else sprite(ctx, art.plants, garden[item.id], item.x, item.y, item.size);
    }
  }
}
