/** Two viewport-sized canvases, a static map and a sparse animated layer.
 * Never allocate a bitmap the size of the world. No work on other pages. */
import { clamp, reducedMotion } from '../core/dom.js';
import { makeRng } from '../core/rng.js';
import { locate } from './model.js';
import { overview, constrain, project, nearest, zoomAt } from './camera.js';
import { loadArt, surface, ground, bridge, paintIsland, glow, oval } from './paint.js';
import { sea, shallows, sparkle, wildlife } from './sea.js';

const W = 574;
const H = 490;
const TOP = 245;

// Least recently visible first. Small maps get crisp textures, the whole
// archipelago fits in roughly the same amount of memory as a single close-up.
function tileCache(budget) {
  const tiles = new Map();
  let total = 0;
  return (key, scale, draw) => {
    if (tiles.has(key)) {
      const hit = tiles.get(key);
      tiles.delete(key);
      tiles.set(key, hit);
      return hit;
    }
    while (total + W * H * scale * scale > budget && tiles.size) {
      const oldest = tiles.keys().next().value;
      const retired = tiles.get(oldest);
      tiles.delete(oldest);
      total -= retired.width * retired.height;
      retired.width = 0;
    }
    const ctx = surface(W * scale, H * scale);
    ctx.setTransform(ctx.canvas.width / W, 0, 0, ctx.canvas.height / H, ctx.canvas.width / 2, ctx.canvas.height / 2);
    draw(ctx);
    const tile = ctx.canvas;
    total += tile.width * tile.height;
    tiles.set(key, tile);
    return tile;
  };
}

function resolution(scale) {
  return [0.16, 0.25, 0.4, 0.63, 1, 1.5, 2, 2.6].find(s => s >= scale * 0.84) || 2.6;
}

export function createScene({ base, overlay, controls, d, select, hover, fallback, status }) {
  const small = navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const tile = tileCache(small ? 2500000 : 6200000);
  const pointers = new Map();
  const random = makeRng('sparkles');
  const stars = Array.from({ length: 84 }, () => [random.next(), random.next(), random.float(0, 20)]);
  let art, camera, frame, selected, hovered, ctx, fx;
  let scale = 1;
  let night = false;
  let running = !reducedMotion();
  let visible = true;
  let gesture = false;
  let tracking = 'start';
  let changed = true;
  let tick = 0;
  let idle = 0;
  let last = 0;
  let seconds = 0;
  let dead = false;
  let highlights = new Set();
  let visibleIslands = [];

  function sceneTransform(g) {
    const { width, height, zoom, x, y } = camera;
    g.translate(width / 2, height / 2);
    g.scale(zoom, zoom);
    g.translate(-x, -y);
  }

  function drawStill() {
    changed = false;
    const { width, height, zoom } = camera;
    const { islands } = frame;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    sea(ctx, camera, art.water, night);
    sceneTransform(ctx);
    visibleIslands = islands.filter(island => {
      const pos = project(camera, island);
      const dx = (island.index ? W / 2 : 430) * zoom;
      const dy = H / 2 * zoom;
      return pos.x >= -dx && pos.x <= width + dx && pos.y >= -dy && pos.y <= height + dy;
    });
    const size = resolution(Math.min(zoom * scale, small ? 1.5 : 2.6));
    for (const island of visibleIslands) {
      if (zoom > 0.31 || !island.index) shallows(ctx, island, art, night, islands);
      else glow(ctx, island.x, island.y, island.rx * 1.55, island.ry * 1.8, night ? '#28c8bd85' : '#a2ffdca1');
    }
    visibleIslands.sort((a, b) => a.y - b.y);
    for (const island of visibleIslands) ground(ctx, island, art);
    for (const island of islands) {
      const parent = islands[island.parent];
      if (!parent) continue;
      // At maximum zoom a bridge can fill the screen with neither end in view.
      const a = project(camera, island), b = project(camera, parent);
      const pad = 35 * zoom;
      if (Math.max(a.x, b.x) < -pad || Math.min(a.x, b.x) > width + pad ||
          Math.max(a.y, b.y) < -pad || Math.min(a.y, b.y) > height + pad) continue;
      bridge(ctx, island, parent, zoom > 0.4);
    }
    for (const island of visibleIslands) {
      const key = [island.index, island.places.length, island.ports.join('.'), size, night, frame.history].join('/');
      const image = tile(key, size, g => paintIsland(g, frame, island, art, night, size >= 0.63));
      ctx.drawImage(image, island.x - W / 2, island.y - TOP, W, H);
    }
    if (night) {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.fillStyle = '#171c5152';
      ctx.fillRect(0, 0, width, height);
      sceneTransform(ctx);
      for (const island of visibleIslands) for (const p of island.places) {
        const x = island.x + p.x, y = island.y + p.y;
        glow(ctx, x - 6, y - p.size * 0.22, p.size * 0.29, p.size * 0.24, '#ffba4a6b');
        if (p.visits && !frame.history) {
          const lamp = x - p.size * 0.39;
          glow(ctx, lamp, y - 9, 18, 18, '#ffab25bd');
          oval(ctx, lamp, y - 9, 1.7, 2.3, '#fff9af');
        }
      }
    }
    status(camera);
    base.classList.add('is-ready');
  }

  function mark(place, bright) {
    const pos = project(camera, locate(frame, place));
    const r = place.size * camera.zoom;
    const y = pos.y + r * 0.4;
    fx.beginPath();
    fx.ellipse(pos.x, y, Math.max(12, r * 0.48), Math.max(6, r * 0.137), 0, 0, Math.PI * 2);
    fx.strokeStyle = '#5430169c';
    fx.lineWidth = 4;
    fx.stroke();
    fx.strokeStyle = bright ? '#fffefa' : '#ffda56';
    fx.lineWidth = 2.3;
    fx.stroke();
    if (bright) return;
    const dy = Math.min(12, r * 0.16);
    const height = Math.max(6, Math.min(10, r * 0.13));
    const tip = Math.max(17, pos.y - r * 0.6 - dy + Math.sin(seconds * 2) * 2);
    if (pos.y < 0) return;
    fx.beginPath();
    fx.moveTo(pos.x, tip + height);
    fx.lineTo(pos.x + height, tip - height * 0.55);
    fx.lineTo(pos.x - height, tip - height * 0.55);
    fx.closePath();
    fx.lineJoin = 'round';
    fx.strokeStyle = '#6d431c';
    fx.lineWidth = 3;
    fx.stroke();
    fx.fillStyle = '#ffdb50';
    fx.fill();
  }

  function drawLife() {
    const { width, height, zoom } = camera;
    fx.setTransform(scale, 0, 0, scale, 0, 0);
    fx.clearRect(0, 0, width, height);
    fx.save();
    sceneTransform(fx);
    wildlife(fx, frame, art, seconds, visibleIslands, zoom, night);
    fx.restore();
    for (const [u, v, offset] of stars) {
      const beat = Math.cos(seconds * 1.23 + offset * 19);
      if (beat < 0.64) continue;
      const x = width * u;
      const y = height * v + 3 * Math.sin(seconds + offset);
      if (!night && offset < 14) oval(fx, x, y, 7, 0.8, '#e6ffff99');
      else sparkle(fx, x, y, (beat - 0.64) * 10, night ? '#fff19a' : '#ffffffdb');
    }
    if (!frame.history) {
      for (const p of frame.places) {
        if (!(p.due || highlights.has(p.key))) continue;
        const pos = project(camera, locate(frame, p));
        if (pos.x < -100 || pos.y < -100 || pos.x > width + 100 || pos.y > height + 100) continue;
        if (highlights.has(p.key)) {
          for (let i = 0; i < 6; i++) {
            const t = (seconds * 0.46 + i / 6) % 1;
            const x = pos.x + Math.cos(i * 9.1 + t) * 0.37 * p.size * zoom;
            const y = pos.y + (0.45 - t) * p.size * zoom;
            sparkle(fx, x, y, Math.sin(t * Math.PI) * 6);
          }
        }
        if (p.due && zoom >= 0.35) {
          const x = pos.x + p.size * zoom * 0.32;
          const y = pos.y + p.size * zoom * 0.24;
          oval(fx, x, y, 8, 8, '#fff6da');
          oval(fx, x, y, 6.5, 6.5, '#6740a0');
          fx.beginPath();
          fx.moveTo(x, y - 3.8);
          fx.lineTo(x, y);
          fx.lineTo(x + 3, y + 1);
          fx.lineWidth = 1.7;
          fx.strokeStyle = '#fff6da';
          fx.stroke();
        }
      }
    }
    if (selected) mark(selected, false);
    if (hovered && hovered !== selected) mark(hovered, true);
  }

  function schedule() {
    if (dead || !art || !camera || !visible || document.hidden || tick) return;
    clearTimeout(idle);
    tick = requestAnimationFrame(render);
  }

  function render(now) {
    tick = 0;
    if (dead || !visible || document.hidden) return;
    if (running && last) seconds += Math.min(0.15, (now - last) / 1000);
    last = now;
    try {
      if (changed) drawStill();
      drawLife();
    } catch {
      // A device can run out of canvas memory after the initial decode.
      dead = true;
      fallback();
      return;
    }
    if (running) idle = setTimeout(schedule, small ? 90 : 42);
  }

  function invalidate() {
    changed = true;
    schedule();
  }

  function aim(mode) {
    tracking = mode;
    if (!frame || !base.clientWidth || !base.clientHeight) return;
    const width = base.clientWidth;
    const height = base.clientHeight;
    const origin = base.getBoundingClientRect();
    const tools = controls.filter(el => el.offsetWidth).map(el => {
      const rect = el.getBoundingClientRect();
      return { left: rect.left - origin.left - 6, right: rect.right - origin.left + 6,
        top: rect.top - origin.top - 6, bottom: rect.bottom - origin.top + 6 };
    });
    const next = overview(frame, width, height, tools);
    if (mode === 'free' && camera) {
      next.zoom = clamp(camera.zoom, next.min, next.max);
      next.x = camera.x;
      next.y = camera.y;
    } else if (mode !== 'all' && selected) {
      const island = frame.islands[selected.island];
      const local = Math.min(width / (island.rx * 2.36), height / (island.ry * 3.13));
      if (mode === 'place') {
        next.zoom = clamp(Math.max(local, Math.min(width / 265, height / 213)), next.min, next.max);
        Object.assign(next, locate(frame, selected));
      } else if (next.zoom < local * 0.5) {
        next.x = island.x;
        next.y = island.y;
        next.zoom = Math.min(local * 0.83, next.max);
      }
    }
    camera = next;
    invalidate();
  }

  function resize() {
    if (!base.clientWidth || !base.clientHeight) return;
    const pixels = base.clientWidth * base.clientHeight;
    scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((small ? 920000 : 2300000) / pixels));
    const w = Math.round(base.clientWidth * scale);
    const h = Math.round(base.clientHeight * scale);
    if (camera && camera.width === base.clientWidth && camera.height === base.clientHeight &&
        base.width === w && base.height === h) return;
    for (const canvas of [base, overlay]) { canvas.width = w; canvas.height = h; }
    aim(tracking);
    // ResizeObserver runs after animation callbacks. Paint the resized
    // surface now, before the browser shows the newly cleared buffer.
    if (art && camera && visible && !document.hidden) {
      cancelAnimationFrame(tick);
      render(performance.now());
    }
  }

  function zoomBy(factor, x, y) {
    if (!camera) return;
    if ((factor < 1 && camera.zoom <= camera.min) || (factor > 1 && camera.zoom >= camera.max)) return;
    setHover(null);
    zoomAt(camera, factor, x, y);
    tracking = 'free';
    if (camera.zoom <= camera.min) aim('all');
    constrain(camera, frame);
    invalidate();
  }

  function pan(dx, dy) {
    setHover(null);
    tracking = 'free';
    camera.x -= dx / camera.zoom;
    camera.y -= dy / camera.zoom;
    constrain(camera, frame);
    invalidate();
  }

  function point(e) {
    const box = base.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  }

  function setHover(place) {
    if (place === hovered) return;
    hovered = place;
    base.classList.toggle('can-pick', !!place);
    hover(place, place && project(camera, locate(frame, place)));
    schedule();
  }

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  d.on(base, 'pointerdown', e => {
    if (!camera || e.button !== 0) return;
    base.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, point(e));
    gesture = pointers.size > 1;
    setHover(null);
  });
  d.on(base, 'pointermove', e => {
    if (!camera) return;
    const cursor = point(e);
    const before = pointers.get(e.pointerId);
    if (!before) {
      if (!frame.history && e.pointerType === 'mouse') setHover(nearest(frame, camera, cursor.x, cursor.y));
      return;
    }
    if (!gesture && distance(cursor, before) < 5) return;
    gesture = true;
    base.classList.add('dragging');
    pointers.set(e.pointerId, cursor);
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(p => p !== cursor);
      const prev = distance(before, other);
      if (prev > 1) zoomBy(distance(cursor, other) / prev, (other.x + before.x) / 2, (other.y + before.y) / 2);
    }
    pan((cursor.x - before.x) / pointers.size, (cursor.y - before.y) / pointers.size);
  });
  d.on(base, 'pointerleave', () => setHover(null));
  const release = e => {
    if (!pointers.delete(e.pointerId)) return;
    base.classList.remove('dragging');
    if (gesture || e.type !== 'pointerup' || frame.history) return;
    const { x, y } = point(e);
    const hit = nearest(frame, camera, x, y);
    if (hit) select(hit);
  };
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) d.on(base, event, release);
  d.on(base, 'wheel', e => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const { x, y } = point(e);
    zoomBy(Math.exp(-e.deltaY * 0.006), x, y);
  }, { passive: false });
  d.on(base, 'keydown', e => {
    if (!camera) return;
    const actions = {
      ArrowLeft: () => pan(54, 0), ArrowRight: () => pan(-54, 0),
      ArrowDown: () => pan(0, -54), ArrowUp: () => pan(0, 54),
      '+': () => zoomBy(1.4), '=': () => zoomBy(1.4), '-': () => zoomBy(1 / 1.4), '0': () => aim('all'),
    };
    if (!Object.prototype.hasOwnProperty.call(actions, e.key) || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    actions[e.key]();
  });

  const changeTheme = () => {
    night = document.documentElement.dataset.theme === 'dark';
    invalidate();
  };
  const theme = new MutationObserver(changeTheme);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  changeTheme();
  const observer = new ResizeObserver(resize);
  observer.observe(base);
  const visibility = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  });
  visibility.observe(base);
  d.on(document, 'visibilitychange', schedule);
  d(() => {
    dead = true;
    observer.disconnect();
    visibility.disconnect();
    theme.disconnect();
    clearTimeout(idle);
    cancelAnimationFrame(tick);
  });
  loadArt().then(images => {
    if (dead) return;
    ctx = base.getContext('2d', { alpha: false });
    fx = overlay.getContext('2d');
    if (!ctx || !fx) throw new Error('Canvas unavailable');
    art = images;
    resize();
    schedule();
  }).catch(() => { if (!dead) fallback(); });

  return {
    show(next, choice, mode, keys = new Set()) {
      frame = next;
      selected = choice;
      highlights = keys;
      setHover(null);
      aim(mode);
    },
    zoomBy,
    fit: () => { setHover(null); aim('all'); },
    animate(value) { running = value; schedule(); },
  };
}
