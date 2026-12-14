/** Course page: overview, outcomes and the lesson path. */
import { h, cx } from '../core/dom.js';
import { href, reviewHref } from '../core/router.js';
import { coursePace, lessonTime } from '../core/lesson-time.js';
import { store } from '../core/store.js';
import { clock, formatMinutes } from '../core/dates.js';
import { getCourse, getCategory, lessonsOf, countLessons, courseMinutes, pathOf, prerequisitesOf } from '../core/content.js';
import { courseStatus, canRemoveCourse, DEFAULT_PRIORITY } from '../core/rotation.js';
import { courseProgress, lessonRecord, lessonStrength, strengthLabel, dueCount } from '../core/progress.js';
import { icon } from '../ui/icon.js';
import { cover } from '../ui/covers.js';
import { bar, chip, plural, pct } from '../ui/components.js';
import { courseCard } from '../ui/course-card.js';
import { levelChip } from '../ui/path-strip.js';
import { removeFromYourCourses } from '../ui/active-courses.js';
import { courseHasProgress, openResetDialog } from '../ui/reset-progress.js';
import { toast } from '../ui/toast.js';
import { lessonDestination } from '../player/browse-model.js';
import notFound from './notfound.js';

const STRENGTH_HUE = { strong: 'green', good: 'teal', fading: 'yellow', weak: 'red' };

function lessonRow(course, lesson, number, state, now, isNext, pace) {
  const rec = lessonRecord(state, course.id, lesson.id);
  const done = !!(rec && rec.done > 0);
  const resuming = !!(rec && rec.resume);
  const dest = lessonDestination(course.id, lesson.id, rec);
  const strength = done ? lessonStrength(state, course.id, lesson.id, now) : null;
  const sl = strengthLabel(strength);

  const node = h('div', { class: cx('trail-node', done && 'is-done', isNext && 'is-next', resuming && 'is-resume') },
    done ? icon('check', { size: 22, stroke: 3 }) : resuming ? icon('play', { size: 18, filled: true }) : String(number));

  const trailing = isNext
    ? h('span.btn.btn-primary.btn-sm', resuming ? 'Resume' : done ? 'Again' : 'Start')
    : dest.browse
      ? [h('span.trail-browse-label', 'Look through'), icon('chevron-right', 20)]
      : icon('chevron-right', 22);

  return h('li', { class: cx('trail-item', isNext && 'is-next') },
    node,
    h('a.card.card-link.trail-card', { href: href(dest.path) },
      h('div.grow',
        h('div.trail-title', lesson.title),
        h('div.small.muted', lesson.summary),
        h('div.trail-meta',
          h('span.small.faint.row', { style: { '--gap': '0.3rem' } }, icon('clock', 14), lessonTime(lesson, pace)),
          resuming ? chip('In progress', { hue: 'orange' }) : null,
          sl ? chip(`Memory: ${sl.label}`, { hue: STRENGTH_HUE[sl.key], icon: 'review', title: `Predicted recall ${pct(strength)}` }) : null,
          done && rec.best >= 1 ? chip('Perfect', { hue: 'yellow', icon: 'star' }) : null,
        ),
      ),
      h('span', { class: cx('trail-cta', dest.browse && !isNext && 'is-browse') }, trailing),
    ),
  );
}

/** "A", "A and B", "A, B and C". */
const listOf = (names) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0] || '');

export default {
  title: (ctx) => { const c = getCourse(ctx.params.courseId); return c ? c.title : 'Course'; },
  live: true,
  render(ctx) {
    const course = getCourse(ctx.params.courseId);
    if (!course) return notFound.render(ctx);
    const state = store.state;
    const now = clock.now();
    const category = getCategory(course.category);
    const progress = courseProgress(state, course, now);
    const pace = coursePace(course, state);
    const next = progress.next;
    const status = courseStatus(state.rotation, course.id, progress);
    const canAdd = !progress.complete && !status;
    const canRemove = !progress.complete && !!status && canRemoveCourse(state, course);
    let number = 0;

    // Where this course sits in its learning path, and what it builds on.
    const place = pathOf(course.id);
    const builds = prerequisitesOf(course);
    const nextCourse = place && place.next;
    const pathLine = place ? h('div.course-path',
      icon('route', 16),
      h('span', `Course ${place.index + 1} of ${place.total} in the `, h('a', { href: href('/courses') }, `${place.path.title} path`)),
    ) : null;
    const buildsLine = builds.length ? h('div.course-builds',
      h('span', 'Builds on'),
      builds.map((c) => {
        const finished = courseProgress(state, c, now).complete;
        return h('a', { class: cx('chip', finished ? 'chip-green' : 'chip-outline'), href: href(`/course/${c.id}`), title: finished ? 'You have completed this course' : 'Open this course' },
          finished ? icon('circle-check', 14) : null, c.title);
      }),
    ) : null;
    // Nothing is locked, so say plainly when a learner would be starting ahead of what this course assumes.
    const missing = builds.filter((c) => !courseProgress(state, c, now).complete);
    const buildsNote = missing.length && !progress.complete ? h('p.course-builds-note',
      `This course uses what ${listOf(missing.map((c) => c.title))} ${missing.length > 1 ? 'teach' : 'teaches'}. `,
      `If those ideas are new to you, take ${missing.length > 1 ? 'them' : 'it'} first. Nothing is locked, so you can also start here.`,
    ) : null;

    const due = dueCount(state, now, course.id);
    const reviewLink = reviewHref(course.id, { practice: !due });
    const reviewLabel = due ? `Review this course (${due})` : 'Practise this course';
    const cta = progress.complete
      ? h('a.btn.btn-lg', { href: reviewLink }, icon('review', 20), reviewLabel)
      : h('a.btn.btn-primary.btn-lg', { href: href(`/learn/${course.id}/${next.id}`) },
        progress.started ? 'Continue' : 'Start course', icon('arrow-right', 20));

    // On a phone a long description would push the Start button off the first screen, so it is
    // shortened there (in CSS) and this button opens it. The button only exists while text is cut off.
    const desc = h('p.course-desc.is-clamped', { tabindex: '-1' }, course.description);
    const more = h('button.link-btn.course-desc-more', {
      type: 'button', hidden: true,
      onclick: () => { desc.classList.remove('is-clamped'); more.hidden = true; desc.focus({ preventScroll: true }); },
    }, 'Read more');
    const measure = () => { if (desc.classList.contains('is-clamped')) more.hidden = desc.scrollHeight <= desc.clientHeight + 2; };
    if (typeof ResizeObserver === 'function') new ResizeObserver(measure).observe(desc);
    else requestAnimationFrame(measure);

    const firstLesson = lessonsOf(course)[0];
    const previewLink = firstLesson
      ? h('a.link-btn.course-preview-link', { href: href(`/course/${course.id}/${firstLesson.id}`) },
        icon('eye', 16), progress.started ? 'Look through lessons' : 'Preview course')
      : null;

    return h('div', { class: cx('page course-page', `hue-${course.color}`) },
      h('a.back-link', { href: href('/courses') }, icon('arrow-left', 18), 'All courses'),
      h('header.course-hero',
        h('div.course-hero-body',
          h('div.row.row-wrap', { style: { '--gap': 'var(--s3)' } },
            h('div.eyebrow', category ? category.title : ''),
            levelChip(course.level),
          ),
          h('h1', course.title),
          desc,
          more,
          pathLine,
          buildsLine,
          buildsNote,
          h('div.row.row-wrap.small.muted', { style: { '--gap': 'var(--s4)' } },
            h('span.row', { style: { '--gap': '0.35rem' } }, icon('list', 16), plural(countLessons(course), 'lesson')),
            h('span.row', { style: { '--gap': '0.35rem' } }, icon('clock', 16), `about ${formatMinutes(courseMinutes(course, pace))}`),
            progress.strength != null ? h('span.row', { style: { '--gap': '0.35rem' } }, icon('review', 16), `memory ${pct(progress.strength)}`) : null,
          ),
          progress.started ? h('div.course-progress',
            bar(progress.pct, { label: 'Course progress' }),
            h('span.small.muted.nowrap', `${progress.done} of ${progress.total} done`),
          ) : null,
          h('div.course-hero-actions',
            cta,
            previewLink || canAdd || canRemove ? h('div.course-hero-links',
              !progress.complete && progress.strength != null
                ? h('a.link-btn', { href: reviewLink }, icon('review', 16), reviewLabel) : null,
              previewLink,
              canAdd ? h('button.link-btn', { type: 'button', onclick: () => {
                store.update(s => {
                  s.profile.onboarded = true;
                  s.rotation.weights[course.id] = DEFAULT_PRIORITY;
                  s.rotation.updatedAt = clock.now();
                });
                toast({ icon: 'check', title: 'Added to Your courses' });
              } }, 'Add to Your courses') : canRemove ? h('button.link-btn', {
                type: 'button', onclick: () => removeFromYourCourses(course),
              }, 'Remove from Your courses') : null,
            ) : null,
          ),
        ),
        h('div.course-hero-art', cover(course.cover)),
      ),

      course.outcomes && course.outcomes.length ? h('section.section.outcomes',
        h('h2', 'Course goals'),
        h('ul', course.outcomes.map((o) => h('li', icon('circle-check', 20), h('span', o)))),
      ) : null,

      h('section.section',
        h('p.small.muted', pace === null
          ? 'Times include reading, practice and feedback for the full lesson. Warm-ups and later reviews are extra.'
          : 'Full lesson times reflect your pace in this course. Warm-ups and later reviews are extra.'),
        course.chapters.map((chapter, ci) => h('div.chapter',
          h('div.chapter-head',
            h('span.chapter-num', `Part ${ci + 1}`),
            h('h2', chapter.title),
          ),
          h('ol.trail', chapter.lessons.map((lesson) => {
            number += 1;
            return lessonRow(course, lesson, number, state, now, !!next && next.id === lesson.id && !progress.complete, pace);
          })),
        )),
        // Only there once there is something to reset, and out of the way of the lessons.
        courseHasProgress(state, course) ? h('p.course-reset',
          h('button.link-btn', { type: 'button', onclick: () => openResetDialog(course) }, icon('reset', 16), 'Reset progress'),
          h('span.small.faint', 'Start this course, one part or single lessons again.'),
        ) : null,
      ),

      nextCourse ? h('section.section.course-next',
        h('h2', progress.complete ? 'Ready for the next one?' : `Next in the ${place.path.title} path`),
        h('div.grid', courseCard(nextCourse, { compact: true })),
      ) : null,
    );
  },
};
