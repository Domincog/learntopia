/** Watercolour shallows, reflected light and the small moving details.
 * Ripples are anchored to the world so they follow a pan or zoom. */
import { makeRng } from '../core/rng.js';
import { garden, harbour, sprite } from './atlas.js';
import { glow, oval, line } from './paint.js';

const TAU = Math.PI * 2;

export function sea(ctx, camera, tile, night) {
  const { width, height, zoom, x, y } = camera;
  const gradient = ctx.createLinearGradient(0, 0, width * 0.24, height);
  gradient.addColorStop(0, night ? '#132b50' : '#278eb7');
  gradient.addColorStop(0.6, night ? '#195473' : '#40c7ca');
  gradient.addColorStop(1, night ? '#142946' : '#288eb6');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  glow(ctx, width * 0.26, height * 0.34, width * 0.68, height, night ? '#538bb449' : '#c1fff19e');
  const scale = Math.max(0.35, Math.min(0.9, zoom * 0.5));
  // Reflect the painted water at the edges. Round in backing pixels so
  // there are no hairlines between adjacent tiles on a fractional-DPR screen.
  const ratio = ctx.getTransform().a;
  const w = Math.round(tile.width * scale * ratio);
  const h = Math.round(tile.height * scale * ratio);
  const left = Math.round((width / 2 - zoom * x) * ratio - w / 2);
  const top = Math.round((height / 2 - zoom * y) * ratio - h / 2);
  ctx.save();
  ctx.globalAlpha = night ? 0.19 : 0.54;
  for (let i = Math.floor(-left / w); left + i * w < ctx.canvas.width; i++) {
    for (let j = Math.floor(-top / h); top + j * h < ctx.canvas.height; j++) {
      ctx.setTransform(i % 2 ? -1 : 1, 0, 0, j % 2 ? -1 : 1,
        left + (i + (i & 1)) * w, top + (j + (j & 1)) * h);
      ctx.drawImage(tile, 0, 0, w, h);
    }
  }
  ctx.restore();
}

export function shallows(ctx, island, art, night, islands) {
  const { x, y, rx, ry, seed } = island;
  const rng = makeRng(seed);
  glow(ctx, x, y, rx * 1.68, ry * 1.92, night ? '#168282cd' : '#83ffe3');
  for (let j = 0; j < 29; j++) {
    const a = rng.float(0, TAU);
    const dx = Math.cos(a) * rx;
    const dy = Math.sin(a) * ry;
    glow(ctx, x + dx, y + dy + 18, 64, 40, night ? '#30dcad30' : '#a3ffcf80');
  }
  glow(ctx, x + 14, y + 38, rx * 1.14, ry * 1.27, '#064765c9');
  if (island.index) return;
  // A few tidal rocks and outlying reefs around the first island.
  for (const [u, v, size] of [[-1.47, 0.42, 82], [1.46, -0.58, 70], [-1.22, -0.95, 34], [0.83, 1.46, 25]]) {
    const px = x + rx * u;
    const py = y + ry * v;
    // Leave the approach to a new bridge clear.
    if (island.ports.some(id => {
      const { x: dx, y: dy } = islands[id];
      return dx * px + dy * py > 0 && Math.abs(dx * (py - size / 3) - dy * px) / Math.hypot(dx, dy) < size / 2 + 18;
    })) continue;
    glow(ctx, px, py, size * 1.9, size, night ? '#1bd6ca57' : '#99ffecc9');
    for (let j = 0; j < 8; j++) {
      oval(ctx, px + rng.float(-size, size), py + rng.float(-size, size) * 0.3, rng.float(3, 9), 0.8, '#edfffcaa');
    }
    if (size > 50) sprite(ctx, art.dock, harbour[u > 0 ? 2 : 1], px, py, size);
    else sprite(ctx, art.plants, garden[12], px, py, size);
  }
}

function gull(ctx, x, y, t, s) {
  const flap = Math.sin(t * 3.3) * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 0.58) * 0.32);
  ctx.beginPath();
  ctx.moveTo(-10, -3 + flap);
  ctx.quadraticCurveTo(-4, -5, 0, 1);
  ctx.quadraticCurveTo(4, -5, 10, -3 + flap);
  ctx.quadraticCurveTo(4, -3, 0, 3);
  ctx.quadraticCurveTo(-4, -3, -10, -3 + flap);
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = '#225571ac';
  ctx.stroke();
  ctx.fillStyle = '#fffde7';
  ctx.fill();
  ctx.restore();
}

export function sparkle(ctx, x, y, size, ink = '#fffcdc') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, -1.25);
  for (let j = 0; j < 4; j++) {
    ctx.quadraticCurveTo(0.06, -0.06, 1.25, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.restore();
}

function boat(ctx, art, x, y, t, size, sail) {
  const px = x + Math.sin(t * 0.32) * 7;
  const py = y + Math.sin(t * 1.4) * 1.3;
  glow(ctx, px + 4, y - 4, size * 0.69, size * 0.21, '#173d51d9');
  for (let i = 0; i < 8; i++) {
    const dx = Math.sin(i * 12.3 + t) * 6 + (i % 2 ? -1 : 1) * size * 0.32;
    oval(ctx, px + dx, y + Math.cos(i * 1.2) * 4, 6, 0.8, '#effffcb0');
  }
  if (sail === 2) sprite(ctx, art.dock, harbour[3], px, py, size);
  else sprite(ctx, art.plants, garden[sail ? 14 : 15], px, py, size);
}

// A small sign of life wherever a learner returns, even far from Lem's
// landing. Hover over the flowers, land for a moment, then change sides.
function pollinator(ctx, island, t, night) {
  const p = island.places.find(p => p.visits && p.wear < 0.5 && p.ideas.length);
  if (!p) return;
  const phase = t * 0.68 + island.seed % 31;
  const wave = Math.sin(phase);
  const x = island.x + p.x + p.size * 0.32 * wave;
  const y = island.y + p.y - 9 - 16 * (1 - wave * wave) + Math.sin(phase * 4) * 3;
  if (night) {
    const radius = 11 + 4 * Math.cos(phase * 3);
    glow(ctx, x, y, radius, radius, '#ffdb4699');
    oval(ctx, x, y, 1.5, 1.5, '#ffffb4');
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.cos(phase) * 0.6);
  const spread = 0.62 + Math.sin(phase * 17) * 0.35;
  const colour = island.seed % 2 ? '#ffb42a' : '#5ae4ff';
  for (const side of [-1, 1]) {
    const dx = side * spread;
    oval(ctx, dx * 3, -1, spread * 3.5, 3.4, '#4a3326');
    oval(ctx, dx * 3, -1, spread * 2.7, 2.6, colour);
    oval(ctx, dx * 2, 2, spread * 2.2, 1.8, colour);
    oval(ctx, dx * 4.1, -2, 0.8, 0.8, '#fff9e4');
  }
  oval(ctx, 0, 0, 0.9, 3.8, '#433327');
  ctx.restore();
}

export function wildlife(ctx, frame, art, t, visible, zoom, night) {
  const { islands: [home], puzzles, balloon } = frame;
  const { x, y, rx, ry } = home;
  if (!frame.history) for (const island of visible) {
    if (zoom >= 0.6) pollinator(ctx, island, t, night);
    if (island.index && puzzles >= 5 * (island.index + 1)) {
      boat(ctx, art, island.x + island.seed % 43 - 21, island.y + island.ry * 1.5 + 29,
        t + island.index, 49, island.seed % 3);
    }
  }
  if (balloon) {
    sprite(ctx, art.dock, harbour[5], x - rx * 0.93 + Math.sin(t * 0.11) * 18,
      y - ry * 0.65 + Math.sin(t * 0.46) * 4, 67);
  }
  boat(ctx, art, x - rx * 1.02, y + ry * 1.17, t, 62, true);
  if (puzzles) boat(ctx, art, x + 78, y + ry * 0.72 + 58, t + 2, 44, false);
  if (puzzles >= 5) boat(ctx, art, x + rx * 1.32, y + ry * 0.87, t + 4, 57, 2);
  for (let i = 0; i < 3; i++) {
    const phase = t * 0.09 + i * 0.18;
    gull(ctx, x + rx * (Math.cos(phase) + 0.16),
      y + ry * (Math.sin(phase) * 0.43 - 0.85) - (i % 2) * 20, t + i, i ? 0.72 : 1);
  }
  // Surf below the cascade on the eastern cliffs.
  for (let i = 0; i < 14; i++) {
    const f = (t * 1.5 + i / 14) % 1;
    const px = x + rx * 0.785 + Math.sin(i * 12.73) * 6;
    const py = y + ry * (0.34 + f * 0.35);
    line(ctx, { x: px, y: py }, { x: px + 0.6, y: py + 4 }, '#ecffff9f', 0.85);
    oval(ctx, px + Math.cos(i) * 9, y + ry * 0.72 + f * 6, 4, 0.9, '#e6ffffd1');
  }
}
