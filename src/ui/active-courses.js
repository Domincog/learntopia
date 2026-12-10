/** Controls for a single course in the learner's rotation. */
import { h, cx } from '../core/dom.js';
import { store } from '../core/store.js';
import { clock } from '../core/dates.js';
import { href } from '../core/router.js';
import { DEFAULT_PRIORITY, setCoursePaused } from '../core/rotation.js';
import { bar } from './components.js';
import { cover } from './covers.js';
import { icon } from './icon.js';
import { openModal } from './modal.js';
import { courseHasProgress, openResetDialog } from './reset-progress.js';

function courseSettings(course) {
  const priority = store.state.rotation.weights[course.id] ?? DEFAULT_PRIORITY;
  const levels = [1, 2, 3, 4, 5].map(value => h('input', {
    type: 'radio', name: 'priority', value, checked: value === priority,
    'aria-label': `Priority ${value} of 5`,
  }));
  const modal = openModal({
    title: course.title,
    body: [
      h('fieldset.course-priority', h('legend', 'Up Next priority'),
        h('p.small.muted', 'Higher priorities give this course more turns.'),
        h('div.priority-options', levels.map((input, i) =>
          h('label', input, h('span', String(i + 1)))))),
      courseHasProgress(store.state, course) ? h('div.course-settings-reset',
        h('button.link-btn', { type: 'button', onclick: () => {
          modal.close();
          openResetDialog(course);
        } }, 'Reset progress…')) : null,
    ],
    actions: [{ label: 'Cancel', variant: 'ghost' }, { label: 'Save', variant: 'primary', onClick: () => {
      const value = Number(levels.find(input => input.checked).value);
      if (value !== priority) store.update(s => {
        s.rotation.weights[course.id] = value;
        s.rotation.updatedAt = clock.now();
      });
    } }],
  });
}

export function learningCourseCard({ course, progress, status }) {
  const paused = status === 'paused';
  function control(action, glyph, label, onClick) {
    return h('button.icon-btn', {
      type: 'button', id: `course-${action}-${course.id}`, 'data-restore-focus': true,
      title: label, 'aria-label': `${label} · ${course.title}`, onclick: onClick,
    }, icon(glyph, 17));
  }
  return h('article', { class: cx('learning-course', `hue-${course.color}`, paused && 'is-paused') },
    h('a.learning-course-link', { href: href(`/course/${course.id}`) },
      h('div.learning-course-art', cover(course.cover)),
      h('div.learning-course-body',
        h('h3', course.title),
        paused ? h('span.small.muted', 'Paused') :
          h('div.learning-course-progress',
            bar(progress.pct, { thin: true, label: `${course.title} progress` }),
            h('span.small.muted', `${progress.done}/${progress.total}`))),
    ),
    h('div.learning-course-controls',
      control('settings', 'settings', 'Course settings', () => courseSettings(course)),
      control('pause', paused ? 'play' : 'pause', paused ? 'Resume course' : 'Pause course',
        () => store.update(s => setCoursePaused(s, course.id, !paused, clock.now())))),
  );
}
