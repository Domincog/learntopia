/** Shared options and catalog selection for validate, smoke and a11y. */
import { courses } from '../content/index.js';

function usage(message) {
  console.error(message);
  process.exit(2);
}

/** Keep catalog order. Read the outlines only, so a broken lesson can still be selected and diagnosed. */
export function lessonTargets({ course: courseId, lesson: lessonKey }) {
  const targets = [];
  for (const course of courses) {
    if (courseId && course.id !== courseId) continue;
    if (!Array.isArray(course.chapters)) continue; // validate reports malformed outlines
    for (const chapter of course.chapters) {
      for (const lesson of chapter.lessons || []) {
        if (lessonKey && lessonKey !== `${course.id}/${lesson.id}`) continue;
        targets.push({ course: course.id, lesson: lesson.id });
      }
    }
  }
  return targets;
}

export function checkOptions({ flags, values }) {
  const args = process.argv.slice(2);
  const options = {};
  const names = ['course', 'lesson', ...values, ...flags];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const name = arg.slice(2);
    if (!arg.startsWith('--') || !names.includes(name)) {
      usage(`Unknown option ${arg}.\nOptions: ${names.map((k) => `--${k}`).join(' ')}`);
    }
    if (flags.includes(name)) {
      options[name] = true;
      continue;
    }
    const value = args[++i];
    if (!value || value.startsWith('--')) usage(`${arg} needs a value.`);
    if (name === 'runs' || name === 'seeds') {
      const count = Number(value);
      if (!Number.isSafeInteger(count) || count < 1) usage(`${arg} needs a positive integer.`);
      options[name] = count;
    } else options[name] = value;
  }

  const filtered = !!(options.course || options.lesson);
  if (filtered && (options.app || options.widgets || options.pages)) {
    usage('Run page or widget checks separately from --course and --lesson.');
  }
  const lessons = lessonTargets(options);
  if (filtered && !lessons.length) usage('No lesson matched. Use --course <id> or --lesson <course>/<lesson>.');
  return { ...options, filtered, lessons };
}
