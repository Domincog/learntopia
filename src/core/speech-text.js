/**
 * Converts lesson markdown, KaTeX formulas and steps into clean, natural
 * spoken sentences for text-to-speech.
 *
 * Pure logic with no DOM dependencies, so it is unit-tested in Node.
 */
import { applyPronunciations } from './pronunciation.js';

const CALLOUT_LABELS = {
  tip: 'Tip', note: 'Note', key: 'Key idea', warn: 'Watch out',
  example: 'Example', think: 'Think about it', fun: 'Fun fact',
};

const SIMPLE_FRACTIONS = {
  '1/2': 'one half',
  '1/3': 'one third',
  '2/3': 'two thirds',
  '1/4': 'one quarter',
  '3/4': 'three quarters',
  '1/5': 'one fifth',
  '2/5': 'two fifths',
  '3/5': 'three fifths',
  '4/5': 'four fifths',
  '1/6': 'one sixth',
  '1/8': 'one eighth',
  '3/8': 'three eighths',
  '1/10': 'one tenth',
};

const TEX_WORDS = {
  times: 'times', cdot: 'times', div: 'divided by', pm: 'plus or minus', mp: 'minus or plus',
  le: 'is at most', leq: 'is at most', ge: 'is at least', geq: 'is at least',
  ne: 'is not equal to', neq: 'is not equal to', approx: 'is approximately',
  equiv: 'is equivalent to', propto: 'is proportional to', sim: 'is similar to',
  in: 'in', notin: 'not in', subset: 'is a subset of', subseteq: 'is a subset of',
  cup: 'union', cap: 'intersection', forall: 'for all', exists: 'there exists',
  neg: 'not', lnot: 'not', land: 'and', lor: 'or',
  implies: 'implies', Rightarrow: 'implies', iff: 'if and only if', Leftrightarrow: 'if and only if',
  to: 'to', rightarrow: 'to', longrightarrow: 'gives', mapsto: 'maps to',
  pi: 'pi', theta: 'theta', alpha: 'alpha', beta: 'beta', gamma: 'gamma',
  delta: 'delta', Delta: 'delta', epsilon: 'epsilon', varepsilon: 'epsilon',
  lambda: 'lambda', mu: 'mu', sigma: 'sigma', Sigma: 'sigma',
  phi: 'phi', varphi: 'phi', psi: 'psi', omega: 'omega', Omega: 'omega',
  rho: 'rho', tau: 'tau', chi: 'kye', infty: 'infinity',
  sin: 'sine', cos: 'cosine', tan: 'tangent', cot: 'cotangent', sec: 'secant', csc: 'cosecant',
  arcsin: 'inverse sine', arccos: 'inverse cosine', arctan: 'inverse tangent',
  log: 'log', ln: 'natural log', exp: 'exp', lim: 'limit', det: 'determinant',
  max: 'max', min: 'min', mod: 'mod', bmod: 'mod', pmod: 'mod',
  mid: 'given', gcd: 'greatest common divisor', leftrightarrow: 'in both directions',
  Longleftrightarrow: 'if and only if', xrightarrow: 'gives', square: 'blank',
  lvert: 'absolute value of', rvert: 'end absolute value',
  angle: 'angle', triangle: 'triangle', perp: 'is perpendicular to', parallel: 'is parallel to',
  sum: 'sum', prod: 'product', int: 'integral', partial: 'partial',
  ldots: 'and so on', dots: 'and so on', cdots: 'and so on',
  dd: 'd', quad: ' ', qquad: ' ', left: ' ', right: ' ', big: ' ', Big: ' ',
  displaystyle: ' ', textstyle: ' ',
};

// Keep the boundary audible when it changes which terms an operation acts on.
// A voice that drops punctuation otherwise reads √(x−3) and √x−3 identically.
function groupTerms(text) {
  const s = text.trim();
  return /[-+=]|\\(?:pm|mp|times|div|cdot)\b|\bover\b/.test(s)
    ? `open bracket ${s} close bracket` : s;
}

/**
 * Natural spoken version of a TeX formula, tuned for speech synthesis.
 * Example: "\frac{3}{4}x^2 + 1" -> "three quarters x squared plus 1".
 */
export function texToSpoken(tex, { numericFractions = false } = {}) {
  let t = String(tex == null ? '' : tex);
  t = t.replace(/\\unit\{([^{}]*)\}/g, ' $1 ');
  t = t.replace(/\\(?:begin|end)\{(?:aligned|array|matrix|pmatrix|bmatrix|cases)\}/g, ' ')
    .replace(/\\\\/g, ', ').replace(/&/g, ' ');
  // TeX also accepts single-character arguments without braces.
  t = t.replace(/\\([dt]?frac)\s*(\d)\s*([a-zA-Z0-9])/g, '\\$1{$2}{$3}')
    .replace(/\\sqrt\s*(\d)/g, '\\sqrt{$1}');
  for (let pass = 0; pass < 3; pass++) {
    t = t.replace(/\\(?:blue|red|green|orange|violet|teal|pink|yellow|gray|text|mathrm|mathbf|textbf|operatorname|mathbb|mathcal|mathsf)\{([^{}]*)\}/g, '$1');
  }
  t = t.replace(/\\vec\{([^{}]*)\}/g, ' vector $1 ');
  t = t.replace(/\\bar\{([^{}]*)\}/g, ' $1 bar ');
  t = t.replace(/\\hat\{([^{}]*)\}/g, ' $1 hat ');
  t = t.replace(/\\overline\{([^{}]*)\}/g, ' $1 ');
  for (let pass = 0; pass < 4; pass++) {
    t = t.replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, ' $1 choose $2 ');
    t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => {
      const key = `${a.trim()}/${b.trim()}`;
      if (!numericFractions && SIMPLE_FRACTIONS[key]) return ` ${SIMPLE_FRACTIONS[key]} `;
      return ` ${groupTerms(a)} over ${groupTerms(b)} `;
    });
    t = t.replace(/\\sqrt(?:\[([^{}]*)\])?\{([^{}]*)\}/g, (_, n, body) => {
      const root = n === '3' ? 'cube' : n || 'square';
      return ` the ${root} root of ${groupTerms(body)} `;
    });
  }
  t = t.replace(/\^\{?\\circ\}?/g, ' degrees');
  t = t.replace(/''/g, ' double prime ').replace(/'/g, ' prime ');
  t = t.replace(/\^(?:\{2\}|2(?!\d))/g, ' squared ').replace(/\^(?:\{3\}|3(?!\d))/g, ' cubed ');
  t = t.replace(/\^\{([^{}]*)\}/g, (_, power) => ` to the power ${groupTerms(power)} `).replace(/\^(\w)/g, ' to the power $1');
  t = t.replace(/\\log_\{([^{}]+)\}/g, ' log base $1 of ').replace(/\\log_(\w)/g, ' log base $1 of ');
  // Chemical subscripts like CO_2, H_2O, O_2 read as "C O 2", "H 2 O", "O 2".
  t = t.replace(/\b(CO|NO|SO|NH|CH)_\{?(\d+)\}?/g, (_, el, n) => ` ${el.split('').join(' ')} ${n} `);
  t = t.replace(/\b([HON])_\{?(\d+)\}?([A-Z]?)/g, (_, el, n, rest) => ` ${el} ${n}${rest ? ` ${rest}` : ''} `);
  t = t.replace(/_\{([^{}]*)\}/g, ' sub $1').replace(/_(\w)/g, ' sub $1');
  t = t.replace(/\\%/g, ' percent').replace(/\\\$/g, ' dollars ').replace(/\\[,;:! ]/g, ' ');
  // Say explicit grouping before replacing operations with their names.
  t = t.replace(/\(([^()]+)\)/g, (match, body) => {
    const grouped = groupTerms(body);
    return grouped === body.trim() ? match : ` ${grouped} `;
  });
  t = t.replace(/\\([a-zA-Z]+)/g, (_, word) => (TEX_WORDS[word] !== undefined ? ` ${TEX_WORDS[word]} ` : ' '));
  t = t.replace(/\|([^|]+)\|/g, ' the absolute value of $1 ');
  t = t.replace(/[{}\\]/g, ' ');
  // f(x), f'(x), P(A) -> "f of x", "f prime of x", "P of A"
  t = t.replace(/\b([fghPF])(\s*(?:double\s+)?prime\s*)?\(\s*([^()]+?)\s*\)/g, (_, fn, pr, arg) => `${fn}${pr ? ` ${pr.trim()}` : ''} of ${arg}`);
  t = t.replace(/</g, ' is less than ').replace(/>/g, ' is greater than ').replace(/=/g, ' equals ').replace(/\+/g, ' plus ');
  t = t.replace(/^\s*-\s*/, 'minus ').replace(/([(=,])\s*-\s*/g, '$1 minus ').replace(/\s*-\s*/g, ' minus ');
  t = t.replace(/\//g, ' over ');
  t = t.replace(/[()]/g, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

const UNIT_MAP = [
  [/°\s*C\b/g, ' degrees Celsius'],
  [/°\s*F\b/g, ' degrees Fahrenheit'],
  [/(\d)\s*°/g, '$1 degrees'],
  [/\bm\/s(?:²|\^2)\b/g, 'metres per second squared'],
  [/\bm\/s\b/g, 'metres per second'],
  [/\bkm\/h\b/g, 'kilometres per hour'],
  [/\bmmHg\b/g, 'millimetres of mercury'],
  [/(\d)\s*km\b/g, '$1 kilometres'],
  [/(\d)\s*cm\b/g, '$1 centimetres'],
  [/(\d)\s*mm\b/g, '$1 millimetres'],
  [/(\d)\s*kg\b/g, '$1 kilograms'],
  [/(\d)\s*mg\b/g, '$1 milligrams'],
  [/(\d)\s*kcal\b/g, '$1 kilocalories'],
  [/(\d)\s*kJ\b/g, '$1 kilojoules'],
  [/(\d)\s*mL\b/g, '$1 millilitres'],
  [/(\d)\s*kHz\b/g, '$1 kilohertz'],
  [/(\d)\s*Hz\b/g, '$1 hertz'],
  [/(\d)\s*bpm\b/gi, '$1 beats per minute'],
];

function expandUnitsAndSymbols(text) {
  let t = text;
  for (const [re, repl] of UNIT_MAP) t = t.replace(re, repl);
  t = t.replace(/\bBCE\b/g, 'B C E');
  t = t.replace(/(\d+)\s+CE\b/g, '$1 C E');
  t = t.replace(/(\d+)\s*–\s*(\d+)/g, '$1 to $2');
  t = t.replace(/\s*—\s*/g, ', ');
  t = t.replace(/…/g, ', ');
  t = t.replace(/\s*×\s*/g, ' times ');
  t = t.replace(/\s*÷\s*/g, ' divided by ');
  t = t.replace(/\s*≈\s*/g, ' is about ');
  t = t.replace(/\s*≠\s*/g, ' is not equal to ');
  t = t.replace(/\s*≤\s*/g, ' is at most ');
  t = t.replace(/\s*≥\s*/g, ' is at least ');
  t = t.replace(/\s*→\s*/g, ' to ');
  t = t.replace(/−\s*(\d)/g, 'minus $1');
  return t;
}

function cleanInlineCode(code) {
  let c = String(code).trim();
  if (!c) return '';
  if (c === '==') return 'double equals';
  if (c === '!=') return 'not equal to';
  if (c === '>=') return 'greater than or equal to';
  if (c === '<=') return 'less than or equal to';
  if (c === '//') return 'integer divide';
  if (c === '**') return 'power';
  c = c.replace(/==/g, ' equals ').replace(/!=/g, ' not equal to ');
  return c;
}

function endSentence(line) {
  const s = line.trim();
  if (!s) return '';
  return /[.!?…:]$/.test(s) ? s : `${s}.`;
}

/**
 * Convert lesson markdown into natural spoken text with paragraph breaks
 * preserved (newlines mark natural pauses for chunking).
 */
export function markdownToSpoken(src) {
  if (src == null || src === '') return '';
  let text = String(src).replace(/\r\n?/g, '\n');

  // Drop fenced code blocks so read-aloud does not drone through raw syntax.
  text = text.replace(/^[ \t]*```[\w-]*[ \t]*\n[\s\S]*?\n[ \t]*```[ \t]*$/gm, '\n');

  // Stash math & inline code before stripping markdown formatting.
  const stash = [];
  const keep = (spoken) => {
    stash.push(spoken);
    return `\u0000${stash.length - 1}\u0000`;
  };
  text = text.replace(/`([^`\n]+)`/g, (_, code) => keep(cleanInlineCode(code)));
  text = text.replace(/\\\$/g, '\u0001');
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => `\n${keep(texToSpoken(tex.replace(/\u0001/g, '\\$')))}\n`);
  text = text.replace(/\$([^\s$](?:[^$\n]*[^\s$])?)\$(?!\d)/g, (_, tex) => keep(` ${texToSpoken(tex.replace(/\u0001/g, '\\$'))} `));
  text = text.replace(/\u0001/g, '$');

  // Process line-by-line block structures into clean spoken lines.
  const lines = text.split('\n');
  const out = [];
  let para = [];
  let inList = false;
  const flush = () => {
    if (!para.length) return;
    const joined = para.join(' ').replace(/\s+/g, ' ').trim();
    if (joined) out.push(inList ? endSentence(joined) : joined);
    para = [];
    inList = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) { flush(); continue; }
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) { flush(); continue; }
    // Callout fence
    const callout = /^:::\s*(\w+)\s*(.*)$/.exec(trimmed);
    if (callout) {
      flush();
      const label = callout[2].trim() || CALLOUT_LABELS[callout[1].toLowerCase()] || '';
      if (label) out.push(endSentence(label));
      continue;
    }
    if (/^:::\s*$/.test(trimmed)) { flush(); continue; }
    // Table separator row
    if (/^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$/.test(trimmed)) { flush(); continue; }
    // Table data/header row
    if (trimmed.includes('|') && (trimmed.startsWith('|') || trimmed.endsWith('|') || (i + 1 < lines.length && /^\s*\|?\s*:?-+:?\s*\|/.test(lines[i + 1])))) {
      flush();
      const cells = trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()).filter(Boolean);
      if (cells.length) out.push(endSentence(cells.join(', ')));
      continue;
    }
    // Heading
    const heading = /^#{1,6}\s+(.*)$/.exec(trimmed);
    if (heading) { flush(); out.push(endSentence(heading[1])); continue; }
    // List item (keep wrapped continuation lines attached until the next item or blank line)
    const listItem = /^([-*•]|\d{1,2}[.)])\s+(.*)$/.exec(trimmed);
    if (listItem && !(para.length && !inList && /^\d/.test(trimmed) && !/^1[.)]/.test(trimmed))) {
      flush();
      inList = true;
      para.push(listItem[2]);
      continue;
    }
    // Blockquote
    if (/^>\s?/.test(trimmed)) { para.push(trimmed.replace(/^>\s?/, '')); continue; }
    para.push(trimmed);
  }
  flush();

  let joined = out.join('\n');
  // Strip inline markdown formatting while keeping words intact.
  joined = joined.replace(/\[([^\]\n]+)\]\([^)\s]+\)/g, '$1');
  joined = joined.replace(/\[([^\]\n]+)\]\{\.[a-z]+\}/g, '$1');
  joined = joined.replace(/\*\*([^\s*](?:[^*]|\*(?!\*))*?)\*\*/g, '$1');
  joined = joined.replace(/(^|[^*\w\\])\*([^\s*](?:[^*\n]*[^\s*])?)\*(?![*\w])/g, '$1$2');
  joined = joined.replace(/(^|[^\w\\])_([^\s_](?:[^_\n]*[^\s_])?)_(?!\w)/g, '$1$2');
  joined = joined.replace(/==([^=\n]+(?:=[^=\n]+)*)==/g, '$1');
  joined = joined.replace(/~~([^~\n]+)~~/g, '$1');

  // Restore stashed math & code snippets.
  joined = joined.replace(/\u0000(\d+)\u0000/g, (_, idx) => stash[Number(idx)] || '');

  // Polish units, symbols and pronunciation respellings.
  joined = expandUnitsAndSymbols(joined);
  joined = applyPronunciations(joined);

  return joined
    .split('\n')
    .map((line) => line.replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

const ABBREV_END = /\b(?:Dr|Mr|Mrs|Ms|St|Prof|vs|e\.g|i\.e|etc|approx|no|Fig)\.$/i;

/**
 * Split spoken text into crisp sentence/clause chunks (<= maxLen chars) so
 * speech synthesis stays responsive and avoids Chromium's long-utterance stall.
 */
export function chunkSpeech(text, maxLen = 170) {
  if (!text) return [];
  const chunks = [];
  const paragraphs = String(text).split(/\n+/).map((p) => p.trim()).filter(Boolean);

  for (const para of paragraphs) {
    // Split on sentence-ending punctuation followed by whitespace, keeping common abbreviations attached.
    const rawParts = para.split(/([.!?]+)\s+/);
    const sentences = [];
    let buf = '';
    for (let i = 0; i < rawParts.length; i += 2) {
      const piece = rawParts[i] || '';
      const punct = rawParts[i + 1] || '';
      buf = buf ? `${buf} ${piece}${punct}` : `${piece}${punct}`;
      if (!punct) continue;
      if (punct === '.' && ABBREV_END.test(buf)) continue;
      const trimmed = buf.trim();
      if (trimmed) sentences.push(trimmed);
      buf = '';
    }
    if (buf.trim()) sentences.push(buf.trim());

    for (const sentence of sentences) {
      if (sentence.length <= maxLen) {
        chunks.push(sentence);
        continue;
      }
      // Break long sentences at clause boundaries (; : ,)
      let rest = sentence;
      while (rest.length > maxLen) {
        const windowStr = rest.slice(0, maxLen);
        let cut = Math.max(windowStr.lastIndexOf('; '), windowStr.lastIndexOf(': '), windowStr.lastIndexOf(', '));
        if (cut < Math.floor(maxLen * 0.4)) cut = windowStr.lastIndexOf(' ');
        if (cut < 1) cut = maxLen;
        else cut += 1;
        chunks.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      if (rest) chunks.push(rest);
    }
  }
  return chunks;
}

// Keep the same option descriptions before and after the player shuffles.
export function spokenOption(option) {
  return option?.spoken || option?.text || option?.figure?.alt || '';
}

const LETTERS = 'ABCDEFGHIJKLMNOP';

/**
 * Build spoken chunks for a complete lesson step (title, body, fill-in
 * template, and displayed text options when applicable).
 */
export function stepToSpeechChunks(step, opts = {}) {
  if (!step) return [];
  const parts = [];
  if (step.title) parts.push(endSentence(applyPronunciations(expandUnitsAndSymbols(String(step.title)))));
  if (step.text) {
    const body = markdownToSpoken(step.text);
    if (body) parts.push(body);
  }
  for (const figure of step.figures || []) {
    if (figure.speakAlt && figure.alt) parts.push(endSentence(markdownToSpoken(figure.alt)));
  }
  if (step.type === 'fill' && step.template) {
    const spokenFill = markdownToSpoken(String(step.template).replace(/\[\[[^\]]+\]\]/g, 'blank'));
    if (spokenFill) parts.push(spokenFill);
  }
  if (step.type === 'choice' || step.type === 'multi') {
    const rawOptions = Array.isArray(opts.optionTexts)
      ? opts.optionTexts
      : (Array.isArray(step.options) ? step.options.map(spokenOption) : []);
    rawOptions.forEach((optText, i) => {
      if (!optText || !String(optText).trim()) return;
      const spokenOpt = markdownToSpoken(optText);
      if (spokenOpt) parts.push(`Option ${LETTERS[i] || i + 1}: ${endSentence(spokenOpt)}`);
    });
  }
  return chunkSpeech(parts.join('\n'));
}
