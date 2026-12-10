import { h, mount } from '../core/dom.js';
import { courseProgress } from '../core/progress.js';
import { getCourses } from '../core/content.js';
import { clock } from '../core/dates.js';
import { store } from '../core/store.js';
import { icon } from './icon.js';
import { openModal } from './modal.js';

const defaultPriority = 3;

export function editActiveCourses() {
  const courses = getCourses();
  const finished = new Set(courses.filter(c => courseProgress(store.state, c, clock.now()).complete).map(c => c.id));
  const original = store.state.rotation.weights;
  const draft = { ...original };
  const list = h('ul.active-course-list');
  const add = h('select.select', { 'aria-label': 'Add a course', onchange: () => {
    draft[add.value] = defaultPriority;
    refresh();
    if (add.disabled) list.querySelector('select')?.focus();
    else add.focus();
  } });

  function refresh() {
    mount(add, h('option', { value: '' }, 'Add a course…'),
      courses.filter(c => !draft[c.id] && !finished.has(c.id)).sort((a, b) => a.title.localeCompare(b.title))
        .map(c => h('option', { value: c.id }, c.title)));
    add.disabled = add.options.length === 1;
    mount(list, courses.filter(c => draft[c.id]).map(course => {
      const priority = h('select.select', {
        'aria-label': `Priority for ${course.title}`,
        onchange: ev => { draft[course.id] = Number(ev.target.value); },
      }, [1, 2, 3, 4, 5].map(w => h('option', { value: w, selected: w === draft[course.id] }, `${w} / 5`)));
      return h('li.active-course-row', h('span', course.title,
        finished.has(course.id) ? h('small.muted', ' · Finished') : null), priority,
        h('button.btn.btn-ghost.btn-sm', { type: 'button', 'aria-label': `Remove ${course.title}`, onclick: () => {
          delete draft[course.id];
          refresh();
          add.focus();
        } }, icon('x', 16)));
    }));
  }

  refresh();
  openModal({
    title: 'Active courses',
    body: [h('p.muted', 'Choose courses to rotate through in Up Next. Courses start at equal priority. Set a higher number for more turns.'),
      add, list],
    actions: [{ label: 'Cancel' }, { label: 'Save', variant: 'primary', onClick: () => {
      // Apply only the edited courses if another tab changed the plan while this dialog was open.
      const changed = courses.filter(c => draft[c.id] !== original[c.id]);
      if (changed.length) store.update(state => {
        for (const { id } of changed) {
          if (draft[id]) state.rotation.weights[id] = draft[id];
          else delete state.rotation.weights[id];
        }
        state.rotation.updatedAt = clock.now();
      });
    } }],
  });
}
