/** All map interaction uses CSS pixels. Backing-store resolution is a
 * separate budget, so a retina phone and a laptop hit the same targets. */
import { clamp } from '../core/dom.js';
import { locate } from './model.js';

export function overview({ bounds, islands }, width, height, tools = []) {
  const { left, right, top, bottom } = bounds;
  const x = (left + right) / 2;
  const y = (top + bottom) / 2;
  let zoom = Math.min(width / (right - left), height / (bottom - top));
  // Reserve only the corners actually occupied by controls. A long coast
  // can still span the screen when the tools sit over open water.
  if (tools.length && islands.length > 1) {
    const obscured = island => {
      const u = width / 2 + (island.x - x) * zoom;
      const v = height / 2 + (island.y - y) * zoom;
      const rx = island.rx * zoom;
      const ry = (island.ry + 45) * zoom;
      return tools.some(t => u + rx > t.left && u - rx < t.right && v + ry > t.top && v - ry < t.bottom);
    };
    for (let i = 0; i < 10 && islands.some(obscured); i++) zoom *= 0.94;
  }
  return { width, height, zoom, min: zoom, max: Math.max(zoom * 1.4, 3.4), x, y };
}

export function constrain(camera, { bounds }) {
  camera.x = clamp(camera.x, bounds.left + 32, bounds.right - 32);
  camera.y = clamp(camera.y, bounds.top + 32, bounds.bottom - 32);
}

export function zoomAt(camera, factor, px = camera.width / 2, py = camera.height / 2) {
  const zoom = clamp(camera.zoom * factor, camera.min, camera.max);
  camera.x += (px - camera.width / 2) * (1 / camera.zoom - 1 / zoom);
  camera.y += (py - camera.height / 2) * (1 / camera.zoom - 1 / zoom);
  camera.zoom = zoom;
}

export function project(camera, pos) {
  return {
    x: (pos.x - camera.x) * camera.zoom + camera.width / 2,
    y: (pos.y - camera.y) * camera.zoom + camera.height / 2,
  };
}

export function nearest(frame, camera, px, py) {
  let picked = null;
  let best = Infinity;
  for (const place of frame.places) {
    const point = project(camera, locate(frame, place));
    const d = Math.hypot(point.x - px, point.y - py);
    if (d < best && d < Math.max(22, place.size * camera.zoom * 0.49)) {
      picked = place;
      best = d;
    }
  }
  return picked;
}
