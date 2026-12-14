# Contributing to Learntopia

Thank you for wanting to help. Learntopia gets better every time someone fixes a confusing sentence, adds a hint to a hard question or writes a new lesson.

## Ways to contribute

| You want to… | Start here |
|--------------|-----------|
| Fix a typo, a wrong answer or an unclear explanation | Edit the lesson file under `content/courses/…` and open a pull request |
| Check whether a beginner can learn and apply a skill | [How to review a course](docs/COURSE-QUALITY.md) |
| Improve a lesson (better hints, feedback for a common mistake, a clearer figure) | [docs/AUTHORING.md](docs/AUTHORING.md) |
| Write a new lesson or course | [docs/AUTHORING.md](docs/AUTHORING.md) |
| Correct or write a health, money or psychology lesson | [docs/HEALTH.md](docs/HEALTH.md) first: sources, safety wording and review are stricter there |
| Build an interactive figure | [docs/WIDGETS.md](docs/WIDGETS.md) |
| Fix a bug or improve the app | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Improve accessibility | Any of the above; please describe how you tested |
| Question the pedagogy | [docs/LEARNING-SCIENCE.md](docs/LEARNING-SCIENCE.md), then open an issue with sources |

## Set up

```bash
node tools/serve.mjs
```

Open <http://localhost:8080>. There is nothing to install for normal work. Before sending a change, run:

```bash
npm test
```

```bash
npm run validate
```

For a quick check while editing, `validate`, `smoke` and `a11y` accept `--course <id>` or `--lesson <course>/<lesson>`. Use the ids in the course outline. An unknown target exits with status 2. Run page and widget checks separately from lesson checks.

If you changed a lesson or a widget, also run the browser smoke test for it (see [browser dependencies](README.md#check-your-work)). For example, to check the lesson on lines in Algebra, run

```bash
node tools/smoke.mjs --lesson algebra/lines --shots /tmp/shots/desktop
node tools/smoke.mjs --lesson algebra/lines --mobile --runs 1 --shots /tmp/shots/phone
node tools/a11y.mjs --lesson algebra/lines
node tools/outline.mjs algebra/lines
```

The default smoke test plays the lesson at both widths but saves screenshots only on the first run. The second command captures the phone layout. Inspect both sets of screenshots and read the outline to check that each idea is taught before it is tested.

For changes to the app shell, run `node tools/smoke.mjs --app` and `node tools/a11y.mjs --pages`. For a shared widget change, `node tools/smoke.mjs --widgets` checks the gallery. Add `--dark` to either browser tool to check the dark theme.

## What makes a good pull request

- **One thing at a time.** A fix to one lesson, or one new lesson, or one feature.
- **Say why.** For content changes: what was confusing or wrong? For pedagogy changes: what is the evidence?
- **Checks pass.** `npm test` and `npm run validate` are green; new lessons pass the smoke test.
- **It works on a phone, in dark mode and with a keyboard.**
- **No new dependencies and no build step.** If you think one is truly needed, open an issue first.

## Lesson quality checklist

See the full checklist at the end of [docs/AUTHORING.md](docs/AUTHORING.md). Teach one idea per lesson. Open with a prediction, teach each new thing before asking about it, include hands-on practice and explain every answer. Check every fact. Pick [3–5 standalone reviews](docs/AUTHORING.md#review-steps) that include a varied example and a task beyond picking options. Regenerate the review index with `node tools/gen-precache.mjs`.

## Code style

- Modern JavaScript modules, two-space indentation, single quotes, semicolons.
- Small files with a header comment saying what the module is for.
- No frameworks. Use `h()` / `s()` from `src/core/dom.js`.
- Colours and sizes come from the CSS custom properties in `assets/css/tokens.css`.
- Pure logic (anything without the DOM) gets a unit test in `tests/`.
- Keep supporting older devices in mind: avoid CSS nesting, regex lookbehind and other features missing from Safari 15.

## Stable ids

Learner progress is stored under course ids, lesson ids and the ids of review steps. **Do not rename them** once published. If a lesson must be restructured, keep the ids of its review steps or accept that those items will drop out of learners' review schedules.

## Licensing of contributions

By contributing you agree that your code is released under the [MIT license](LICENSE) and your lesson content under [CC BY-SA 4.0](LICENSE-CONTENT.md). Only submit material you have the right to license this way. Do not copy text, problems or figures from other courses, textbooks or websites.

## Conduct

Be kind, be specific, assume good faith. See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
