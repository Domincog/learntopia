/**
 * "Reset progress" for one course: a dialog that lists the parts and lessons
 * the learner has touched, with a box beside each. Tick a lesson, a whole part
 * or the whole course; one button resets what is ticked, and a toast offers to
 * undo it.
 */
import { h } from '../core/dom.js';
import { store } from '../core/store.js';
import { clock } from '../core/dates.js';
import { lessonRecord, lessonHasProgress, lessonCardCount, resetLessons, undoReset } from '../core/progress.js';
import { openModal } from './modal.js';
import { toast } from './toast.js';
import { plural } from './components.js';

/** What a lesson holds, in a few words: "Finished · 4 review items". */
function statusOf(state, courseId, lessonId) {
  const rec = lessonRecord(state, courseId, lessonId);
  const cards = lessonCardCount(state, courseId, lessonId);
  const parts = [];
  if (rec && rec.done > 0) parts.push(rec.done > 1 ? `Finished ${rec.done} times` : 'Finished');
  else if (rec && rec.resume) parts.push('In progress');
  if (cards) parts.push(plural(cards, 'review item'));
  return parts.join(' · ');
}

/** Does this course hold anything that could be reset? */
export function courseHasProgress(state, course) {
  return course.chapters.some((chapter) => chapter.lessons.some((lesson) => lessonHasProgress(state, course.id, lesson.id)));
}

export function openResetDialog(course) {
  const state = store.state;
  const boxes = [];      // { input, lessonId, part }
  const partBoxes = [];  // { input, part }

  const all = h('input', { type: 'checkbox', id: 'reset-all' });
  const parts = course.chapters.map((chapter, ci) => {
    const touched = chapter.lessons.filter((lesson) => lessonHasProgress(state, course.id, lesson.id));
    if (!touched.length) return null;
    const partInput = h('input', { type: 'checkbox', id: `reset-part-${ci}` });
    partBoxes.push({ input: partInput, part: ci });
    return h('li.reset-part',
      h('label.reset-row.reset-row-part', partInput, h('span', h('span.reset-eyebrow', `Part ${ci + 1}`), h('b', chapter.title))),
      h('ul.reset-lessons', touched.map((lesson) => {
        const input = h('input', { type: 'checkbox' });
        boxes.push({ input, lessonId: lesson.id, part: ci });
        return h('li', h('label.reset-row', input, h('span', h('span.reset-title', lesson.title), h('span.reset-status', statusOf(state, course.id, lesson.id)))));
      })),
    );
  });

  const count = h('p.small.muted.reset-count', { 'aria-live': 'polite' });
  const body = h('div.reset-dialog',
    h('p.muted', 'Tick what you want to start again. Finished marks, half-finished attempts and review questions for those lessons are removed. Your XP, streak and achievements stay.'),
    h('label.reset-row.reset-row-all', all, h('b', 'The whole course')),
    h('ul.reset-parts', parts),
    count,
  );

  const chosen = () => boxes.filter((b) => b.input.checked).map((b) => b.lessonId);
  let confirm = null;
  const sync = () => {
    for (const { input, part } of partBoxes) {
      const mine = boxes.filter((b) => b.part === part);
      const on = mine.filter((b) => b.input.checked).length;
      input.checked = on === mine.length;
      input.indeterminate = on > 0 && on < mine.length;
    }
    const n = chosen().length;
    all.checked = n === boxes.length;
    all.indeterminate = n > 0 && n < boxes.length;
    count.textContent = n ? `${plural(n, 'lesson')} will be reset.` : 'Nothing is ticked yet.';
    if (confirm) {
      confirm.disabled = n === 0;
      confirm.textContent = n === 0 ? 'Reset' : n === boxes.length ? 'Reset the course' : `Reset ${plural(n, 'lesson')}`;
    }
  };
  all.addEventListener('change', () => { for (const b of boxes) b.input.checked = all.checked; sync(); });
  for (const { input, part } of partBoxes) {
    input.addEventListener('change', () => { for (const b of boxes) if (b.part === part) b.input.checked = input.checked; sync(); });
  }
  for (const b of boxes) b.input.addEventListener('change', sync);

  const modal = openModal({
    title: `Reset progress in ${course.title}`,
    body,
    actions: [
      { label: 'Cancel', variant: 'ghost' },
      {
        label: 'Reset', variant: 'danger',
        onClick: () => {
          const ids = chosen();
          if (!ids.length) return;
          const removed = store.update((s) => resetLessons(s, clock.now(), course.id, ids));
          toast({
            icon: 'reset', hue: 'blue',
            title: ids.length === boxes.length ? `${course.title} reset` : `${plural(ids.length, 'lesson')} reset`,
            action: { label: 'Undo', onClick: () => { store.update((s) => undoReset(s, removed)); toast({ icon: 'undo', hue: 'green', title: 'Progress put back' }); } },
          });
        },
      },
    ],
  });
  confirm = modal.el.querySelector('.modal-actions .btn-danger');
  sync();
}
