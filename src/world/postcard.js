/** A single optional link on the summary. No map, loop or progress writes. */
import { h, s, mount, reducedMotion } from '../core/dom.js';
import { clock } from '../core/dates.js';
import { href } from '../core/router.js';
import { store } from '../core/store.js';
import { plural } from '../ui/components.js';
import { icon } from '../ui/icon.js';
import { artUrl, buildings, garden } from './atlas.js';
import { buildWorld } from './model.js';

export const nameOf = place => buildings[place.art][4];
export const titleOf = place => place.lesson?.title || 'Earlier lesson';

function crop(name, [x, y, w, height], style) {
  // Clip to the source rectangle as well as to the flex item. Otherwise
  // a narrow postcard can reveal the neighbouring row of the sprite sheet.
  return s('svg.' + style, {
    viewBox: [0, 0, w, height].join(' '), preserveAspectRatio: 'xMidYMax meet', 'aria-hidden': 'true', focusable: 'false',
  }, s('svg', { width: w, height, overflow: 'hidden' },
    s('image', { x: -x, y: -y, href: artUrl(name), width: 1254, height: 1254 })));
}

export function vignette(place) {
  return crop('village', buildings[place.art], 'world-mini');
}

export function fillPostcard(link, { lesson, first, repaired, quiet }) {
  if (!link.isConnected) return;
  const { places } = buildWorld(store.state, clock.now());
  const ids = new Set(repaired);
  const changed = places.filter(p => p.ideas.some(c => ids.has(c.id) && !c.wear));
  const built = lesson && places.find(p => p.key === lesson);
  const tour = built ? [built, ...changed.filter(p => p !== built)] : changed;
  if (!tour.length) { link.remove(); return; }
  const count = changed.reduce((n, p) => n + p.ideas.filter(c => ids.has(c.id) && !c.wear).length, 0);
  const repair = count ? plural(count, 'idea') + ' restored' : '';
  const headline = built
    ? (first ? 'New landmark · ' : 'Revisited · ') + nameOf(built)
    : tour.length === 1 ? nameOf(tour[0]) + ' · ' + repair : repair + ' across ' + plural(tour.length, 'landmark');
  const caption = built && repair ? repair : tour.length === 1 ? titleOf(tour[0])
    : [...new Set(tour.map(p => p.course.title))].join(' · ');
  link.href = href('/world?visit=' + encodeURIComponent(tour.map(p => p.key).join(',')));
  // Favour different silhouettes when a session spans many islands.
  const samples = tour.filter((p, i) => tour.findIndex(other => other.art === p.art) === i).slice(0, 3);
  const scene = h('span.postcard-scene', { 'aria-hidden': 'true' }, samples.map(vignette));
  if (samples.length > 1) scene.classList.add('postcard-village');
  if (samples.length === 3) scene.classList.add('postcard-trio');
  if (count) scene.append(crop('garden', garden[9], 'postcard-flowers'), crop('garden', garden[10], 'postcard-flowers'));
  if (!quiet && !reducedMotion()) scene.classList.add(count ? 'is-restored' : 'is-built');
  mount(link, scene, h('span.grow',
    h('strong', headline),
    h('span.postcard-caption.small.muted', caption),
    h('span.postcard-go.small', 'My World ', icon('arrow-right', 15))));
}
