/**
 * Look-through / preview view for a lesson (#/course/:courseId/:lessonId).
 *
 * Lets learners quickly skim a completed lesson (takeaways, teaching screens,
 * diagrams, interactive figures, answers and explanations) without redoing it,
 * or preview an unstarted course/lesson without touching saved progress.
 */
import { h, cx, mount } from '../core/dom.js';
import { href, navigate } from '../core/router.js';
import { coursePace, lessonTime } from '../core/lesson-time.js';
import { store } from '../core/store.js';
import { getCourse, lessonsOf, lessonMeta, loadLesson } from '../core/content.js';
import { lessonRecord } from '../core/progress.js';
import { md, mdInline, renderMath } from '../core/markdown.js';
import { highlight } from '../core/highlight.js';
import { mdBlock, mdSpan, LETTERS } from '../player/ui.js';
import { enhancePronunciation, dismissPronunciation } from '../player/pronounce.js';
import {
  resolveLessonSteps, browseShuffle, formatSimpleAnswer, lessonNeighbors,
} from '../player/browse-model.js';
import { createWidget } from '../widgets/index.js';
import { icon } from '../ui/icon.js';
import { mascot } from '../ui/mascot.js';
import { chip, segmented, loadingBlock, plural } from '../ui/components.js';
import notFound from './notfound.js';

const TOKEN_BASE = 0xE000;

/** Syntax-highlighted Python code listing with line numbers (matching player/types/code.js). */
function codeListing(source, lang = 'python') {
  const pre = h('pre.code.has-lines', { 'data-lang': lang });
  String(source).replace(/\s+$/, '').split('\n').forEach((line, i) => {
    pre.appendChild(h('span.code-line',
      h('span.code-num', { 'aria-hidden': 'true' }, String(i + 1)),
      h('code', { html: highlight(line, lang) || '&nbsp;' }),
    ));
  });
  return pre;
}

/**
 * Lazy widget mounting manager: mounts widgets when they come within 400px of
 * the viewport and destroys every mounted instance when the page is torn down.
 */
function createWidgetManager(disposer) {
  let destroyed = false;
  const pending = new Map(); // slot -> mountFn
  const mounted = new Set();

  const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const fn = pending.get(entry.target);
        if (!fn) continue;
        pending.delete(entry.target);
        observer.unobserve(entry.target);
        fn();
      }
    }, { rootMargin: '400px 0px' })
    : null;

  disposer(() => {
    destroyed = true;
    if (observer) observer.disconnect();
    pending.clear();
    for (const w of mounted) {
      try { w.destroy(); } catch (err) { console.error(err); }
    }
    mounted.clear();
  });

  function createSlot(spec, env = {}) {
    const slot = h('div.browse-widget-slot', h('div.browse-widget-placeholder', { 'aria-hidden': 'true' }));
    let widget = null;
    let loading = false;
    let desiredState = null;
    let stateApplied = false;
    let generation = 0;

    async function doMount() {
      if (destroyed || loading || widget) return;
      loading = true;
      const myGen = ++generation;
      try {
        const w = await createWidget(spec, env);
        if (destroyed || myGen !== generation) {
          try { w.destroy(); } catch { /* ignore */ }
          return;
        }
        widget = w;
        mounted.add(w);
        mount(slot, w.el);
        if (desiredState !== null) {
          try { w.setState(desiredState); stateApplied = true; } catch (err) { console.error(err); }
        }
      } finally {
        loading = false;
      }
    }

    if (observer) {
      pending.set(slot, doMount);
      observer.observe(slot);
    } else {
      doMount();
    }

    return {
      el: slot,
      applyState(state) {
        desiredState = state;
        if (widget && state !== null) {
          try { widget.setState(state); stateApplied = true; } catch (err) { console.error(err); }
        }
      },
      reset() {
        desiredState = null;
        if (!stateApplied) return;
        stateApplied = false;
        generation += 1;
        if (widget) {
          mounted.delete(widget);
          try { widget.destroy(); } catch { /* ignore */ }
          widget = null;
        }
        loading = false;
        mount(slot, h('div.browse-widget-placeholder', { 'aria-hidden': 'true' }));
        if (observer) {
          pending.set(slot, doMount);
          observer.observe(slot);
        } else {
          doMount();
        }
      },
    };
  }

  return { createSlot };
}

/** Step-type specific body renderer; returns { el, setRevealed(open) }. */
function renderStepBody(entry, widgets, pronounceSeen) {
  const { step, rng, kind } = entry;

  if (step.type === 'info') {
    return { el: null, setRevealed() {} };
  }

  if (step.type === 'choice' || step.type === 'multi') {
    const multi = step.type === 'multi';
    const poll = kind === 'poll';
    const n = step.options.length;
    const identity = Array.from({ length: n }, (_, i) => i);
    const order = step.shuffle ? browseShuffle(n, rng, false) : identity;
    const hasFigures = step.options.some((o) => o.figure);
    const hasPhotos = step.options.some((o) => o.figure && o.figure.type === 'photo');
    const plainLen = (t) => String(t || '').replace(/\\[a-zA-Z]+/g, 'x').replace(/[${}*_`\\]/g, '').length;
    const allShort = step.options.every((o) => plainLen(o.text) <= 18);
    const cols = step.columns || (hasFigures ? 2 : allShort && n <= 8 ? 2 : 1);

    const rows = [];
    const list = h('ul', {
      class: cx('browse-options', multi && 'is-multi', cols > 1 && 'is-grid', hasFigures && 'has-figures', hasPhotos && 'has-photos'),
      style: { '--cols': cols },
    });

    order.forEach((idx, pos) => {
      const opt = step.options[idx];
      const figBox = opt.figure
        ? h('span.browse-option-fig', widgets.createSlot(opt.figure, { rng, readOnly: true, compact: true }).el)
        : null;
      const mark = h('span.browse-option-mark', { 'aria-hidden': 'true' });
      const textSpan = opt.text ? mdSpan(opt.text) : null;
      const li = h('li.browse-option',
        h('span.browse-option-key', { 'aria-hidden': 'true' }, LETTERS[pos] || String(pos + 1)),
        h('span.browse-option-body', figBox, textSpan),
        mark,
      );
      rows.push({ li, opt, mark });
      list.appendChild(li);
    });

    let credits = null;
    if (hasPhotos) {
      credits = h('details.option-credits', h('summary', 'Picture credits'));
      import('../widgets/photo.js').then(({ creditLine }) => {
        const items = order
          .map((idx, pos) => [LETTERS[pos] || String(pos + 1), step.options[idx].figure])
          .filter(([, fig]) => fig && fig.type === 'photo' && creditLine(fig));
        if (!items.length) { credits.hidden = true; return; }
        credits.appendChild(h('ul', items.map(([letter, fig]) =>
          h('li', h('b', `${letter} `), fig.sourceUrl
            ? h('a', { href: fig.sourceUrl, target: '_blank', rel: 'noopener noreferrer' }, creditLine(fig))
            : creditLine(fig)))));
      }).catch(() => { credits.hidden = true; });
    }

    const wrap = h('div.browse-body',
      multi ? h('p.browse-sublabel', 'Select all that apply') : null,
      list,
      credits,
    );

    return {
      el: wrap,
      setRevealed(open) {
        if (poll) return;
        for (const { li, opt, mark } of rows) {
          const right = open && !!opt.correct;
          li.classList.toggle('is-correct', right);
          li.classList.toggle('is-dim', open && !opt.correct);
          mark.textContent = '';
          if (right) mark.appendChild(icon('check', { size: 18, stroke: 3 }));
        }
      },
    };
  }

  if (step.type === 'fill') {
    let src = '';
    for (const part of step.parts) src += part.text != null ? part.text : String.fromCharCode(TOKEN_BASE + part.blank);
    let html = md(src);
    html = html.replace(/[\uE000-\uE0FF]/g, (ch) => `<span class="browse-blank" data-blank="${ch.charCodeAt(0) - TOKEN_BASE}"></span>`);
    const el = h('div.browse-fill.md', { html });
    const slots = [];
    el.querySelectorAll('[data-blank]').forEach((span) => {
      const blank = step.blanks[Number(span.dataset.blank)];
      const answer = blank.kind === 'select' ? blank.answer : blank.answers[0];
      slots.push({ span, answer });
    });

    return {
      el,
      setRevealed(open) {
        for (const { span, answer } of slots) {
          span.classList.toggle('is-revealed', open);
          span.textContent = open ? answer : '_____';
          if (!open) span.setAttribute('aria-label', 'blank');
          else span.removeAttribute('aria-label');
        }
      },
    };
  }

  if (step.type === 'numeric' || step.type === 'short' || step.type === 'expr' || step.type === 'slider') {
    const ans = formatSimpleAnswer(step);
    const rangeLine = step.type === 'slider'
      ? h('p.small.muted.browse-range',
        'Scale: ',
        ans.labels && ans.labels[0] ? `${ans.labels[0]} (${ans.min})` : ans.min,
        ' to ',
        ans.labels && ans.labels[1] ? `${ans.labels[1]} (${ans.max})` : ans.max,
        ans.unit ? [' ', mdSpan(ans.unit)] : null)
      : null;

    const valueNode = ans.isExpr
      ? (ans.tex ? h('span.browse-answer-math', { html: renderMath(ans.tex, false) }) : h('code', ans.value))
      : h('strong.browse-answer-val', ans.value);

    const answerBox = h('div.browse-answer', { hidden: true },
      h('span.browse-answer-label', 'Answer'),
      h('span.browse-answer-content',
        ans.prefix ? mdSpan(ans.prefix) : null,
        valueNode,
        ans.unit ? mdSpan(ans.unit) : null,
      ),
    );

    const wrap = h('div.browse-body', rangeLine, answerBox);
    return {
      el: wrap,
      setRevealed(open) { answerBox.hidden = !open; },
    };
  }

  if (step.type === 'order') {
    const n = step.items.length;
    const shuffled = browseShuffle(n, rng, true);
    const list = h('ol', { class: cx('browse-order', step.code && 'is-code') });
    const makeItem = (idx, pos, revealed) => h('li', { class: cx('browse-order-item', revealed && 'is-revealed') },
      h('span.browse-order-num', { 'aria-hidden': 'true' }, revealed ? String(pos + 1) : '·'),
      step.code
        ? h('pre.sort-code', { html: highlight(step.items[idx], step.lang || 'python') || '&nbsp;' })
        : mdSpan(step.items[idx], 'browse-order-text'),
    );
    const wrap = h('div.browse-body',
      step.labels && step.labels[0] ? h('div.sort-label', step.labels[0]) : null,
      list,
      step.labels && step.labels[1] ? h('div.sort-label', step.labels[1]) : null,
    );
    return {
      el: wrap,
      setRevealed(open) {
        const seq = open ? step.items.map((_, i) => i) : shuffled;
        mount(list, seq.map((idx, pos) => makeItem(idx, pos, open)));
      },
    };
  }

  if (step.type === 'match') {
    const shuffledRight = browseShuffle(step.pairs.length, rng, true).map((i) => step.pairs[i][1]);
    const container = h('div.browse-body');
    return {
      el: container,
      setRevealed(open) {
        if (open) {
          mount(container, h('div.browse-match-pairs', step.pairs.map(([left, right]) =>
            h('div.browse-match-row.is-revealed',
              h('div.browse-match-left', mdSpan(left)),
              h('span.browse-match-arrow', { 'aria-hidden': 'true' }, '→'),
              h('div.browse-match-right', mdSpan(right)),
            ))));
        } else {
          mount(container,
            h('div.browse-match-unsolved',
              h('ul.browse-match-lefts', step.pairs.map(([left]) => h('li', mdSpan(left)))),
              h('div.browse-match-pool',
                h('div.browse-sublabel', 'Matches to place'),
                h('div.browse-chips', shuffledRight.map((r) => h('span.browse-chip', mdSpan(r)))),
              ),
            ));
        }
      },
    };
  }

  if (step.type === 'bucket') {
    const shuffled = browseShuffle(step.items.length, rng, true).map((i) => step.items[i]);
    const container = h('div.browse-body');
    return {
      el: container,
      setRevealed(open) {
        if (open) {
          mount(container, h('div.browse-buckets', { style: { '--cols': Math.min(step.buckets.length, 3) } },
            step.buckets.map((title, bi) => {
              const items = step.items.filter((it) => it.bucket === bi);
              return h('div.browse-bucket.is-revealed',
                h('div.browse-bucket-title', mdSpan(title)),
                h('div.browse-bucket-items', items.map((it) => h('span.browse-chip.is-right', mdSpan(it.text)))),
              );
            })));
        } else {
          mount(container,
            h('div.browse-bucket-unsolved',
              h('div.browse-bucket-names', step.buckets.map((title) => h('span.browse-bucket-pill', mdSpan(title)))),
              h('div.browse-chips', shuffled.map((it) => h('span.browse-chip', mdSpan(it.text)))),
            ));
        }
      },
    };
  }

  if (step.type === 'interact') {
    const slot = widgets.createSlot(step.widget, { rng });
    return {
      el: h('div.browse-interact', slot.el),
      setRevealed(open) {
        // Ungraded explorations stay fresh and interactive; graded steps show their solution state.
        if (entry.solutionState === null) return;
        if (open) slot.applyState(entry.solutionState);
        else slot.reset();
      },
    };
  }

  if (step.type === 'reflect') {
    const body = mdBlock(step.model);
    enhancePronunciation(body, pronounceSeen);
    const model = h('div.reflect-model', { hidden: true },
      h('div.eyebrow', step.personal ? 'One way to look at it' : 'One good answer'),
      body,
    );
    return {
      el: model,
      setRevealed(open) { model.hidden = !open; },
    };
  }

  if (step.type === 'code') {
    const starter = typeof step.starter === 'string' ? step.starter.replace(/^\n+|\s+$/g, '') : '';
    const starterBlock = starter
      ? h('div.browse-code-starter', h('div.browse-sublabel', 'Starter code'), codeListing(starter, 'python'))
      : null;

    const solutionWrap = h('div.browse-code-solution', { hidden: true });
    let solutionLoaded = false;

    async function ensureSolution() {
      if (solutionLoaded) return;
      solutionLoaded = true;
      const outSlot = h('div.browse-code-solution-out', { hidden: true });
      mount(solutionWrap,
        h('div.browse-code-solution-head', 'Solution'),
        h('div.browse-code-solution-body', codeListing(step.solution, 'python'), outSlot),
      );
      try {
        const [{ run }, { normalizeOutput }] = await Promise.all([
          import('../lang/minipy.js'),
          import('../lang/check-code-step.js'),
        ]);
        const res = run(step.solution, { maxSteps: step.maxSteps });
        const printed = normalizeOutput(res.stdout);
        if (printed) {
          mount(outSlot, 'It prints:', h('pre', printed));
          outSlot.hidden = false;
        }
      } catch { /* ignore interpreter errors in preview */ }
    }

    const wrap = h('div.browse-body', starterBlock, solutionWrap);
    return {
      el: wrap,
      setRevealed(open) {
        solutionWrap.hidden = !open;
        if (open) ensureSolution();
      },
    };
  }

  return { el: null, setRevealed() {} };
}

/** Build one step card on the look-through page. */
function renderStepCard(entry, widgets, pronounceSeen, initialOpen, onSingleToggle) {
  if (entry.error || !entry.step) {
    return {
      el: h('li.browse-step',
        h('div.browse-step-head', h('span.browse-step-num', String(entry.number))),
        h('p.small.muted', 'This step could not be shown here.'),
      ),
      entry,
      isOpen: () => false,
      setOpen() {},
    };
  }

  const { step, kind } = entry;
  const badges = [];
  if (kind === 'teach') badges.push(chip('Learn', { hue: 'blue', icon: 'lightbulb' }));
  if (kind === 'explore') badges.push(chip('Explore', { hue: 'teal', icon: 'hand' }));
  if (kind === 'predict') badges.push(chip('Prediction', { hue: 'violet', icon: 'telescope' }));
  if (kind === 'poll') badges.push(chip('Your view', { hue: 'violet', icon: 'telescope' }));
  if (kind === 'reflect') badges.push(chip('Reflect', { hue: 'violet', icon: 'message' }));
  if (step.stretch) badges.push(chip('Challenge', { hue: 'yellow', icon: 'star' }));

  const textEl = step.text ? mdBlock(step.text, 'md browse-step-text') : null;
  if (textEl) enhancePronunciation(textEl, pronounceSeen);

  const figuresEl = step.figures && step.figures.length
    ? h('div', { class: cx('step-figures browse-figures', step.figures.length > 1 && 'is-two') },
      step.figures.map((spec) => h('div.step-figure', widgets.createSlot(spec, { rng: entry.rng }).el)))
    : null;

  const body = renderStepBody(entry, widgets, pronounceSeen);

  let explainEl = null;
  if (step.explain) {
    const explainBody = mdBlock(step.explain);
    enhancePronunciation(explainBody, pronounceSeen);
    const explainTitle = kind === 'predict' || kind === 'poll'
      ? 'What is going on'
      : kind === 'explore' ? 'What it shows' : 'Why';
    explainEl = h('div.explain-card.browse-explain', { hidden: true },
      h('div.explain-head', icon('message', 15), explainTitle),
      explainBody,
    );
  }

  let open = entry.revealable ? !!initialOpen : false;
  let revealBtn = null;

  function applyOpen(next) {
    open = !!next;
    body.setRevealed(open);
    if (explainEl) explainEl.hidden = !open;
    if (revealBtn) {
      revealBtn.setAttribute('aria-expanded', String(open));
      mount(revealBtn,
        icon(open ? 'chevron-up' : 'chevron-down', 16),
        open ? entry.labels.hide : entry.labels.show,
      );
    }
  }

  if (entry.revealable) {
    revealBtn = h('button.browse-reveal-btn', {
      type: 'button',
      'aria-expanded': String(open),
      onclick: () => {
        applyOpen(!open);
        onSingleToggle();
      },
    });
  }

  // Initialise rendered state for every step type (including shuffled hidden state for order/match/bucket/fill).
  applyOpen(open);

  const el = h('li', {
    class: cx('browse-step', entry.isKeyIdea && 'is-idea', step.tone === 'sober' && 'is-sober'),
    dataset: { type: step.type, kind },
  },
    h('div.browse-step-head',
      h('span.browse-step-num', { 'aria-label': `Step ${entry.number}` }, String(entry.number)),
      badges.length ? h('div.browse-step-badges', badges) : null,
    ),
    step.title ? h('h3.browse-step-title', step.title) : null,
    textEl,
    figuresEl,
    body.el,
    explainEl,
    revealBtn ? h('div.browse-step-foot', revealBtn) : null,
  );

  return {
    el,
    entry,
    isOpen: () => open,
    setOpen: applyOpen,
  };
}

/** Compact native lesson switcher grouped by course chapters. */
function lessonJumpSelect(course, lessonId, state) {
  let num = 0;
  const select = h('select.select.browse-jump', {
    'aria-label': `Jump to a lesson in ${course.title}`,
    onchange: () => {
      if (select.value && select.value !== lessonId) {
        navigate(`/course/${course.id}/${select.value}`);
      }
    },
  },
    course.chapters.map((chapter, ci) => h('optgroup', { label: `Part ${ci + 1} · ${chapter.title}` },
      chapter.lessons.map((l) => {
        num += 1;
        const rec = lessonRecord(state, course.id, l.id);
        const done = !!(rec && rec.done > 0);
        return h('option', { value: l.id, selected: l.id === lessonId },
          `${num}. ${l.title}${done ? ' ✓' : ''}`);
      }))),
  );
  return h('div.browse-jump-wrap', select);
}

export default {
  title: (ctx) => {
    const m = lessonMeta(ctx.params.courseId, ctx.params.lessonId);
    return m ? m.title : 'Lesson';
  },
  async render(ctx) {
    const { courseId, lessonId } = ctx.params;
    const course = getCourse(courseId);
    const meta = lessonMeta(courseId, lessonId);
    if (!course || !meta) return notFound.render(ctx);

    const state = store.state;
    const list = lessonsOf(course);
    const nav = lessonNeighbors(list, lessonId);
    const number = nav.index + 1;
    const rec = lessonRecord(state, courseId, lessonId);
    const done = !!(rec && rec.done > 0);
    const resuming = !!(rec && rec.resume);

    const root = h('div', { class: cx('page page-narrow browse-page', `hue-${course.color}`) },
      loadingBlock('Loading lesson…'),
    );

    let lesson;
    try {
      lesson = await loadLesson(courseId, lessonId);
    } catch (err) {
      console.error(err);
      return h('div.page.page-narrow', h('div.empty',
        mascot('oops', { size: 140 }),
        h('h1', 'This lesson could not be loaded'),
        h('p', 'It may not be published yet, or you may be offline.'),
        h('a.btn.btn-primary', { href: href(`/course/${courseId}`) }, 'Back to course'),
      ));
    }

    ctx.d(() => dismissPronunciation());
    const widgets = createWidgetManager(ctx.d);
    const pronounceSeen = new Set();
    const entries = resolveLessonSteps(lesson, courseId, lessonId);
    const keyIdeaCount = entries.filter((e) => e.isKeyIdea).length;
    const sober = lesson.tone === 'sober';

    const learnHref = href(`/learn/${courseId}/${lessonId}?go=1${done && !resuming ? '&fresh=1' : ''}`);
    const ctaLabel = resuming ? 'Resume lesson' : done ? 'Practise again' : 'Start lesson';
    const makeCtaIcon = () => (done && !resuming ? icon('reset', 18) : icon('arrow-right', 18));

    const statusChip = resuming
      ? chip('In progress', { hue: 'orange' })
      : done
        ? chip('Completed', { hue: 'green', icon: 'circle-check' })
        : chip('Preview', { outline: true, icon: 'eye' });

    const recapItems = (lesson.recap || []).map((line) => {
      const span = h('span', { html: mdInline(line) });
      enhancePronunciation(span, pronounceSeen);
      return h('li',
        sober ? h('span.browse-recap-dot', { 'aria-hidden': 'true' }, '•') : icon('check', { size: 18, stroke: 3 }),
        span,
      );
    });

    const recapCard = recapItems.length
      ? h('section.panel.browse-recap',
        h('h2.eyebrow', done ? 'What you learned' : 'What this lesson covers'),
        h('ul.summary-recap', recapItems),
      )
      : null;

    let filter = 'all';
    const initialOpen = done;
    const cards = [];

    const answersBtn = h('button.filter.browse-answers-btn', {
      type: 'button',
      'aria-pressed': String(initialOpen),
    });

    function visibleRevealableCards() {
      return cards.filter((c) => !c.el.hidden && c.entry.revealable);
    }

    function syncAnswersButton() {
      const vis = visibleRevealableCards();
      answersBtn.hidden = vis.length === 0;
      if (!vis.length) return;
      const allShown = vis.every((c) => c.isOpen());
      answersBtn.setAttribute('aria-pressed', String(allShown));
      mount(answersBtn, icon(allShown ? 'eye-off' : 'eye', 16), allShown ? 'Hide answers' : 'Show answers');
    }

    answersBtn.addEventListener('click', () => {
      const vis = visibleRevealableCards();
      const next = !vis.every((c) => c.isOpen());
      for (const c of vis) c.setOpen(next);
      syncAnswersButton();
    });

    for (const entry of entries) {
      cards.push(renderStepCard(entry, widgets, pronounceSeen, initialOpen, syncAnswersButton));
    }

    function applyFilter(next) {
      filter = next;
      for (const c of cards) {
        c.el.hidden = filter === 'ideas' && !c.entry.isKeyIdea;
      }
      syncAnswersButton();
    }

    const filterControl = keyIdeaCount > 0 && keyIdeaCount < entries.length
      ? segmented({
        label: 'Show steps',
        value: filter,
        options: [
          { value: 'all', label: `All steps (${entries.length})` },
          { value: 'ideas', label: `Key ideas (${keyIdeaCount})` },
        ],
        onChange: applyFilter,
      })
      : null;

    syncAnswersButton();

    const pager = nav.prev || nav.next
      ? h('nav.browse-pager', { 'aria-label': 'Other lessons in this course' },
        nav.prev
          ? h('a.card.card-link.browse-pager-card.is-prev', { href: href(`/course/${courseId}/${nav.prev.id}`) },
            h('span.eyebrow', icon('arrow-left', 14), `Lesson ${nav.index}`),
            h('span.browse-pager-title', nav.prev.title))
          : h('span'),
        nav.next
          ? h('a.card.card-link.browse-pager-card.is-next', { href: href(`/course/${courseId}/${nav.next.id}`) },
            h('span.eyebrow', `Lesson ${nav.index + 2}`, icon('arrow-right', 14)),
            h('span.browse-pager-title', nav.next.title))
          : h('span'),
      )
      : null;

    const ctaButton = () => h('a.btn.btn-primary', { href: learnHref },
      done && !resuming ? makeCtaIcon() : null,
      ctaLabel,
      done && !resuming ? null : makeCtaIcon());

    mount(root,
      h('div.browse-bar',
        h('a.back-link', { href: href(`/course/${courseId}`) }, icon('arrow-left', 18), course.title),
        list.length > 1 ? lessonJumpSelect(course, lessonId, state) : null,
      ),

      h('header.browse-header',
        h('div.row.row-wrap', { style: { '--gap': 'var(--s2) var(--s3)' } },
          h('div.eyebrow', `Lesson ${number} of ${nav.total} · ${meta.chapterTitle}`),
          statusChip,
        ),
        h('h1', meta.title),
        meta.summary ? h('p.browse-summary.muted', meta.summary) : null,
        h('div.browse-actions',
          ctaButton(),
          h('div.small.muted.row.row-wrap', { style: { '--gap': 'var(--s3)' } },
            h('span.row', { style: { '--gap': '0.35rem' } }, icon('clock', 15), `${lessonTime(meta, coursePace(course, state))} for the full lesson`),
            h('span.row', { style: { '--gap': '0.35rem' } }, icon('list', 15), plural(entries.length, 'step')),
          ),
        ),
        resuming
          ? h('p.small.faint.browse-note', 'Looking through does not change your saved place.')
          : !done
            ? h('p.small.faint.browse-note', 'Preview — nothing here changes your progress.')
            : null,
      ),

      recapCard,

      h('section.browse-steps-section',
        h('h2.sr-only', 'Lesson steps'),
        h('div.browse-controls', filterControl, answersBtn),
        h('ol.browse-steps', cards.map((c) => c.el)),
      ),

      lesson.next ? h('p.summary-teaser.browse-teaser', { html: mdInline(lesson.next) }) : null,

      pager,

      h('div.browse-foot',
        ctaButton(),
        h('a.btn.btn-ghost', { href: href(`/course/${courseId}`) }, `Back to ${course.title}`),
      ),
    );

    return root;
  },
};
