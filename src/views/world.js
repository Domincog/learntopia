/** My World. The directory, lesson links and history are also usable
 * without the map, with a keyboard or with a screen reader. */
import { h, mount, reducedMotion, announce } from '../core/dom.js';
import { clock, DAY_MS } from '../core/dates.js';
import { href, replaceAddress, reviewHref } from '../core/router.js';
import { store } from '../core/store.js';
import { icon } from '../ui/icon.js';
import { openModal } from '../ui/modal.js';
import { plural } from '../ui/components.js';
import { buildWorld, frameAt } from '../world/model.js';
import { nameOf, titleOf, vignette } from '../world/postcard.js';
import { createScene } from '../world/scene.js';

const date = ms => new Date(ms).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
const label = (place) => nameOf(place) + ' · ' + place.course.title;
const button = (mark, title, onclick) => h('button.icon-btn', { type: 'button', title, 'aria-label': title, onclick }, icon(mark));

function ideaStatus(place) {
  if (place.due) return plural(place.due, 'idea') + ' due for review';
  if (!place.ideas.length) return '';
  const next = Math.min(...place.ideas.map(c => c.due));
  return plural(place.ideas.length, 'idea') + ' · Next review ' + date(next);
}

function links(p) {
  if (!p.lesson) return null;
  const { id } = p.course;
  return h('div.world-links',
    p.due ? h('a.btn.btn-violet.btn-sm', { href: reviewHref(id, { lessonId: p.lesson.id }) },
      icon('review', 17), 'Review ' + plural(Math.min(p.due, store.state.settings.reviewSize || 10), 'idea')) : null,
    h('a.btn.btn-sm', { href: href('/course/' + p.key) }, icon('courses', 17), 'Look through'));
}

function directory(places, select, dueOnly) {
  const search = h('input.input', { type: 'search', placeholder: 'Find a course, lesson or landmark', 'aria-label': 'Search landmarks' });
  const due = h('button.filter', { type: 'button', 'aria-pressed': String(dueOnly) }, icon('clock', 16), 'Due');
  const list = h('div.world-list');
  const result = h('p.sr-only', { role: 'status' });
  function filter() {
    const phrase = search.value.trim().toLowerCase();
    const matches = places.filter(p => (!dueOnly || p.due) && (titleOf(p) + ' ' + label(p)).toLowerCase().includes(phrase));
    result.textContent = plural(matches.length, 'landmark');
    mount(list, matches.length ? matches.reverse().map(p =>
      h('button.world-entry', { type: 'button', onclick: () => { dialog.close(); select(p); } },
        h('span.grow', h('strong', titleOf(p)), h('span.muted.small', label(p))),
        p.due ? h('span.small.tc-violet', icon('clock', 15), p.due + ' due') : icon('chevron-right', 17)))
      : h('p.muted', dueOnly && !phrase ? 'No reviews due.' : 'No matching landmarks.'));
    list.scrollTop = 0;
  }
  search.addEventListener('input', filter);
  due.addEventListener('click', () => {
    dueOnly = !dueOnly;
    due.setAttribute('aria-pressed', String(dueOnly));
    filter();
  });
  const dialog = openModal({
    title: 'Landmarks', wide: true,
    body: h('div', h('div.row', search, due), result, list),
    actions: [{ label: 'Close' }],
  });
  filter();
  return dialog;
}

function guide() {
  return openModal({
    title: 'How your world grows',
    body: [
      h('p', 'Each lesson builds a landmark. Bridges connect islands as you explore more courses. Finishing a course hangs bunting in its village and sends a balloon over Lem’s jetty. Puzzles bring boats to the shore.'),
      h('p', 'Each saved idea plants flowers. A little clock appears when an idea is due. Flowers slowly dry and ivy grows, but your buildings stay. A review brings the flowers back when the next check-in moves ahead.'),
      h('p', 'Select a building or find it in Landmarks. Drag to explore, pinch to zoom or use the map buttons. With the map focused, use arrow keys to move, + and − to zoom and 0 for the whole map.'),
      h('p', 'History replays first completions. Review dates and repeat visits appear only in the present.'),
      h('a', { href: href('/settings') }, 'Change My World settings'),
    ],
    actions: [{ label: 'Close' }],
  });
}

export default {
  title: 'My World',
  live: true,
  render({ d, query, rerender }) {
    if (store.state.settings.world === false) {
      return h('div.page.page-narrow', h('h1', 'My World is off'),
        h('p', 'You can turn it back on in ', h('a', { href: href('/settings') }, 'Settings'), '.'));
    }
    const now = clock.now();
    const world = buildWorld(store.state, now);
    const { places } = world;
    const total = places.length;
    const due = places.some(p => p.due);
    const byKey = new Map(places.map(p => [p.key, p]));
    let tour = [...new Set((query.visit || '').split(','))].map(id => byKey.get(id)).filter(Boolean);
    let choice = tour[0] || places[total - 1];
    let step = null;
    let timer;
    let dialog;
    let moving = !reducedMotion();
    // A tab may stay open overnight. Recheck on return and across a due
    // boundary, without interrupting history playback or a modal.
    let refreshAt = now + DAY_MS;
    for (const p of places) for (const c of p.ideas) {
      if (c.due > now) refreshAt = Math.min(refreshAt, c.due);
    }
    const refresh = () => {
      if (!document.hidden && step == null && !dialog?.el.isConnected && clock.now() >= refreshAt) rerender();
    };
    d.on(document, 'visibilitychange', refresh);
    d.interval(refresh, 60000);
    const base = h('canvas.world-map', {
      role: 'img', tabindex: '0',
      'aria-label': total ? 'Map of ' + plural(world.islands.length, 'island') + '. Use Landmarks to find a lesson.' : 'Lem waiting on a small wooded island.',
      'aria-describedby': 'map-instructions',
    });
    const overlay = h('canvas.world-life', { 'aria-hidden': 'true' });
    const tip = h('span.world-tip', { hidden: true, 'aria-hidden': 'true' });
    const noMap = h('p.world-fallback', { hidden: true }, 'The illustration is unavailable. You can still explore your landmarks and history.');
    const events = h('button.btn.btn-sm', { type: 'button', onclick: toggleHistory, 'aria-pressed': 'false' }, icon('history', 18), 'History');
    const find = h('button.world-tool.world-find', { type: 'button', onclick: () => { dialog = directory(places, select, false); } },
      icon('list', 19), 'Landmarks');
    const motion = button(moving ? 'pause' : 'play', '', () => {
      moving = !moving;
      scene.animate(moving);
      setMotion();
    });
    function setMotion() {
      const text = moving ? 'Pause scenery' : 'Animate scenery';
      motion.title = text;
      motion.setAttribute('aria-label', text);
      mount(motion, icon(moving ? 'pause' : 'play', 17));
    }
    setMotion();
    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.addEventListener) d.on(motionQuery, 'change', () => {
      if (!reducedMotion()) return;
      moving = false;
      scene.animate(false);
      setMotion();
      stop();
    });
    const zoomIn = button('plus', 'Zoom in', () => scene.zoomBy(1.45));
    const zoomOut = button('minus', 'Zoom out', () => scene.zoomBy(1 / 1.45));
    const fit = button('focus', 'Show whole world', () => scene.fit());
    const mapTools = h('div.world-tools', h('div.world-tool', motion), h('div.world-tool.world-zoom', zoomIn, zoomOut, fit));
    const stage = h('div.world-stage', base, overlay, noMap, tip, total ? find : null, mapTools);
    const detail = h('div.world-detail');
    const back = button('chevron-left', 'Previous landmark', () => move(-1));
    const next = button('chevron-right', 'Next landmark', () => move(1));
    const count = h('span.small');
    const actions = h('div.world-paging', back, count, next);
    const visit = h('div.world-tour', 'From this session', button('x', 'Show all landmarks', clearTour));
    const current = h('div.world-current', visit, detail, actions);
    const scene = createScene({
      base, overlay, controls: [find, ...mapTools.children], d, select,
      hover(p, pos) {
        tip.hidden = !p;
        if (!p) return;
        tip.textContent = titleOf(p);
        const left = Math.max(8, Math.min(pos.x - tip.offsetWidth / 2, stage.clientWidth - tip.offsetWidth - 8));
        tip.style.left = left + 'px';
        tip.style.top = Math.max(6, pos.y - tip.offsetHeight - 39) + 'px';
      },
      fallback() {
        noMap.hidden = false;
        base.hidden = overlay.hidden = mapTools.hidden = true;
        stage.classList.add('no-map');
      },
      status(camera) {
        zoomIn.setAttribute('aria-disabled', String(camera.zoom >= camera.max));
        zoomOut.setAttribute('aria-disabled', String(camera.zoom <= camera.min));
      },
    });

    function choose(mode) {
      const subset = tour.length ? tour : places;
      actions.hidden = subset.length < 2;
      visit.hidden = !tour.length || total === 1;
      count.textContent = subset.indexOf(choice) + 1 + ' / ' + subset.length;
      scene.show(frameAt(world), choice, mode, new Set(tour.map(p => p.key)));
      if (!choice) {
        mount(detail, h('div.grow', h('h2', 'Lem’s landing'),
          h('p.muted', 'Your first lesson will build a landmark here. Reviews keep its garden blooming.')),
        h('a.btn.btn-primary', { href: href('/courses') }, 'Explore courses', icon('arrow-right', 18)));
        return;
      }
      const meta = [choice.at && 'Built ' + date(choice.at), ideaStatus(choice)].filter(Boolean);
      const centre = h('button.world-locate', { type: 'button', title: 'Centre this landmark', 'aria-label': 'Centre ' + nameOf(choice),
        onclick: () => scene.show(frameAt(world), choice, 'place', new Set(tour.map(p => p.key))) }, vignette(choice));
      mount(detail, centre, h('div.grow', h('div.world-label', label(choice)), h('h2', titleOf(choice)),
        h('p.small.muted', meta.join(' · '))), links(choice));
    }

    function clearTour() {
      tour = [];
      replaceAddress('/world');
      choose('start');
    }

    function select(p) {
      if (tour.length && !tour.includes(p)) {
        tour = [];
        replaceAddress('/world');
      }
      choice = p;
      choose('place');
      announce([titleOf(p), label(p), ideaStatus(p)].join('. '));
    }

    function move(offset) {
      const list = tour.length ? tour : places;
      select(list[(list.indexOf(choice) + offset + list.length) % list.length]);
    }

    const play = h('button.btn.btn-sm.btn-primary', { type: 'button', onclick: playHistory });
    const slider = h('input.world-range', { type: 'range', min: 0, max: total, value: total, 'aria-label': 'Lessons completed' });
    const when = h('div.grow');
    const timeline = h('div.world-history', { hidden: true },
      h('div.row', play, slider), h('div.row',
        button('chevron-left', 'One lesson earlier', () => seek(step - 1)), when,
        button('chevron-right', 'One lesson later', () => seek(step + 1))));
    slider.addEventListener('input', () => seek(+slider.value));

    function showStep(index) {
      step = Math.min(total, Math.max(0, index));
      const p = places[step - 1];
      const title = p ? titleOf(p) : 'Before your first lesson';
      const stamp = p?.at ? date(p.at) + ' · ' : '';
      slider.value = step;
      slider.setAttribute('aria-valuetext', stamp + step + ' of ' + total + ' · ' + title);
      base.setAttribute('aria-label', 'Map history. ' + slider.getAttribute('aria-valuetext'));
      mount(when, h('p.small.muted', stamp + step + ' of ' + plural(total, 'lesson')), h('h2', title));
      scene.show(frameAt(world, step), p, 'all');
    }

    function stop() {
      clearInterval(timer);
      timer = null;
      mount(play, icon('play', 17), 'Play');
    }

    function seek(index) {
      stop();
      showStep(index);
      announce(slider.getAttribute('aria-valuetext'));
    }

    function playHistory() {
      if (timer) return stop();
      if (step === total) showStep(0);
      mount(play, icon('pause', 17), 'Pause');
      const stride = Math.ceil(total / 125);
      timer = setInterval(() => {
        if (document.hidden) return;
        showStep(step + stride);
        if (step === total) stop();
      }, Math.max(220, Math.min(1150, 24000 / total)));
    }

    const description = base.getAttribute('aria-label');
    const initialView = () => tour.length && total > 1 ? 'place' : 'start';
    function toggleHistory() {
      stop();
      const history = step === null;
      timeline.hidden = !history;
      current.hidden = find.hidden = history;
      events.setAttribute('aria-pressed', String(history));
      mount(events, icon(history ? 'arrow-left' : 'history', 18), history ? 'Present' : 'History');
      if (history) showStep(0);
      else {
        step = null;
        base.setAttribute('aria-label', description);
        choose(initialView());
      }
    }

    d(() => { clearInterval(timer); dialog?.close(); });
    choose(initialView());
    return h('div.page.world-page',
      h('header.world-head',
        h('h1', 'My World'),
        total ? h('p.muted', plural(total, 'landmark'), ' · ', plural(world.islands.length, 'island'),
          due ? [' · ', h('button.link-btn', { type: 'button', onclick: () => { dialog = directory(places, p => {
            if (step != null) toggleHistory();
            select(p);
          }, true); } }, 'Ready for review')] : null)
          : h('p.muted', 'A little island to grow as you learn.'),
        h('div.world-menu', total ? events : null, button('help', 'How My World works', () => { dialog = guide(); }))),
      h('div.card.world-card', stage, current, timeline),
      h('p.small.muted#map-instructions', total ? 'Select a landmark or find it in the list. ' : '',
        'Drag to move. Pinch or use + and − to zoom. ', h('span.sr-only', 'Arrow keys move the map. Press 0 to show the whole world.')));
  },
};
