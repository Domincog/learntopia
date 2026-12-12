/** Settings: profile, appearance, sound, learning preferences and data. */
import { h, cx, mount } from '../core/dom.js';
import { href, navigate } from '../core/router.js';
import { store } from '../core/store.js';
import { config, repoLink, supportLink } from '../config.js';
import { GOALS } from '../core/progress.js';
import { icon } from '../ui/icon.js';
import { toggle, segmented } from '../ui/components.js';
import { confirmDialog } from '../ui/modal.js';
import { toast } from '../ui/toast.js';
import { play } from '../core/audio.js';
import { speechSupported, getAvailableVoices, getResolvedVoice, subscribeVoices, speakChunks, stopSpeech, getSpeechState, subscribeSpeech } from '../core/speech.js';
import { download } from '../ui/download.js';
import { install, ensureDropboxSync } from '../app.js';

function row(label, hint, control) {
  return h('div.setting',
    h('div.grow', h('div.setting-label', label), hint ? h('div.setting-hint', hint) : null),
    h('div.setting-control', control),
  );
}

function group(title, ...rows) {
  return h('section.section', h('h2.settings-title', title), h('div.panel.settings-group', rows));
}

export default {
  title: 'Settings',
  render(ctx) {
    const s = store.state;
    const set = (fn) => store.update(fn);
    const worldUpdates = (key, label, hint) => row(label, hint, toggle({
      checked: s.settings[key] !== false, label,
      onChange: v => set(st => { st.settings[key] = v; }),
    }));
    const afterLessons = worldUpdates('worldLessons', 'After lessons', 'Show what grew on the lesson summary.');
    const afterReviews = worldUpdates('worldReviews', 'After reviews', 'Show what you restored on the review summary.');
    afterLessons.hidden = afterReviews.hidden = s.settings.world === false;
    const hasSpeech = speechSupported();
    ctx.d(() => stopSpeech());

    const name = h('input.input', { type: 'text', maxlength: 24, value: s.profile.name, placeholder: 'Your first name', 'aria-label': 'Your name', autocomplete: 'given-name', style: { maxWidth: '220px' } });
    name.addEventListener('change', () => set((st) => { st.profile.name = name.value.trim(); st.profile.onboarded = true; }));

    const goalPicker = h('div.goal-picker', { role: 'group', 'aria-label': 'Daily goal' }, GOALS.map((g) => {
      const btn = h('button', { type: 'button', class: cx('filter'), 'aria-pressed': String(s.profile.goal === g.xp), title: g.note }, `${g.label} · ${g.xp} XP`);
      btn.addEventListener('click', () => {
        set((st) => { st.profile.goal = g.xp; st.profile.onboarded = true; });
        for (const b of goalPicker.children) b.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-pressed', 'true');
      });
      return btn;
    }));

    let voiceRow = null;
    if (hasSpeech) {
      const voiceSelect = h('select.select.voice-select', { 'aria-label': 'Voice' });
      const testBtn = h('button.btn.btn-sm', { type: 'button' }, icon('volume', 15), 'Test');
      const syncTestBtn = () => {
        const active = getSpeechState().speaking && getSpeechState().id === 'settings-test';
        mount(testBtn, icon(active ? 'square' : 'volume', active ? 13 : 15), active ? 'Stop' : 'Test');
      };
      testBtn.addEventListener('click', () => {
        const st = getSpeechState();
        if (st.speaking && st.id === 'settings-test') { stopSpeech(); return; }
        speakChunks(['Welcome to Learntopia. Tap any underlined term, like alveoli or Oiler, to hear how it is said.'], {
          id: 'settings-test',
          rate: Number(store.state.settings.speechRate) || 1,
          onError: (reason) => {
            if (reason === 'unavailable') toast({ icon: 'info', hue: 'blue', title: 'No voice available', body: 'This browser does not have a speech voice installed.' });
          },
        });
      });
      voiceSelect.addEventListener('change', () => {
        stopSpeech();
        set((st) => { st.settings.speechVoice = voiceSelect.value; });
      });

      const populateVoices = () => {
        const voices = getAvailableVoices();
        const best = getResolvedVoice();
        const saved = store.state.settings.speechVoice || '';
        const autoLabel = best && !saved ? `Automatic (${best.name})` : 'Automatic (best available)';
        mount(voiceSelect,
          h('option', { value: '' }, autoLabel),
          voices.map((v) => {
            const label = v.lang && !v.name.toLowerCase().includes(v.lang.toLowerCase()) ? `${v.name} (${v.lang})` : v.name;
            return h('option', { value: v.voiceURI || v.name }, label);
          }),
        );
        voiceSelect.value = voices.some((v) => (v.voiceURI || v.name) === saved) ? saved : '';
        if (voiceRow) voiceRow.hidden = !voices.length;
      };

      voiceRow = row('Voice', 'Uses the voices built into your browser or device. Learntopia makes no requests of its own.', h('div.voice-picker', voiceSelect, testBtn));
      populateVoices();
      syncTestBtn();
      ctx.d(subscribeVoices(populateVoices));
      ctx.d(subscribeSpeech(syncTestBtn));
    }

    const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        const ok = await confirmDialog({
          title: 'Replace your current progress?',
          body: 'Importing a backup replaces everything stored in this browser with the contents of the file.',
          confirmLabel: 'Import',
        });
        if (!ok) return;
        store.importData(parsed);
        toast({ icon: 'check', hue: 'green', title: 'Progress imported' });
        ctx.rerender();
      } catch (err) {
        toast({ icon: 'alert', hue: 'red', title: 'Could not import', body: err.message });
      }
    });

    const offline = h('span.small.muted', 'Checking…');
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        offline.textContent = reg && reg.active ? 'Ready: lessons you have opened work without a connection.' : 'Not active in this browser session.';
      }).catch(() => { offline.textContent = 'Unavailable.'; });
    } else {
      offline.textContent = 'Not supported by this browser.';
    }

    const hasDropbox = () => { try { return !!localStorage.getItem('lemma:dropbox:v1'); } catch { return false; } };
    const syncHint = h('span', 'Sync automatically with Dropbox, or carry progress with a one-time link or file. No Learntopia account needed.');
    const syncBtn = h('a.btn.btn-sm', { href: href('/sync') }, icon('phone', 16), 'Sync');
    if (hasDropbox()) {
      let alive = true;
      ctx.d(() => { alive = false; });
      ensureDropboxSync().then((dbx) => {
        if (!alive) return;
        const paint = (st) => {
          if (!st.connected) {
            syncHint.textContent = 'Sync automatically with Dropbox, or carry progress with a one-time link or file. No Learntopia account needed.';
            mount(syncBtn, icon('phone', 16), 'Sync');
            return;
          }
          const who = st.account && (st.account.name || st.account.email);
          const whoPart = who ? ` (${who})` : '';
          if (st.state === 'syncing') syncHint.textContent = `Connected to Dropbox${whoPart} · Syncing…`;
          else if (st.state === 'auth_required') syncHint.textContent = `Connected to Dropbox${whoPart} · Reconnect needed.`;
          else if (st.state === 'offline') syncHint.textContent = `Connected to Dropbox${whoPart} · Offline — will sync when back online.`;
          else if (st.state === 'error') syncHint.textContent = `Connected to Dropbox${whoPart} · Sync paused.`;
          else if (st.lastSync) syncHint.textContent = `Connected to Dropbox${whoPart} · Synced ${dbx.formatRelativeTime(st.lastSync)}.`;
          else syncHint.textContent = `Connected to Dropbox${whoPart}.`;
          mount(syncBtn, icon('cloud', 16), 'Sync');
        };
        paint(dbx.status());
        ctx.d(dbx.subscribe(paint));
      }).catch(() => {});
    }

    return h('div.page.page-narrow',
      h('header.page-head', h('h1', 'Settings')),

      group('You',
        row('Name', 'Used only to greet you. It never leaves this device.', name),
        row('Daily goal', 'A small target you can hit every day beats a big one you hit sometimes.', goalPicker),
      ),

      group('Appearance',
        row('Theme', null, segmented({
          label: 'Theme', value: s.settings.theme,
          options: [{ value: 'auto', label: 'Auto', icon: 'monitor' }, { value: 'light', label: 'Light', icon: 'sun' }, { value: 'dark', label: 'Dark', icon: 'moon' }],
          onChange: (v) => set((st) => { st.settings.theme = v; }),
        })),
        row('Text size', null, segmented({
          label: 'Text size', value: s.settings.fontScale,
          options: [{ value: 0.9, label: 'Small' }, { value: 1, label: 'Normal' }, { value: 1.15, label: 'Large' }, { value: 1.3, label: 'Largest' }],
          onChange: (v) => set((st) => { st.settings.fontScale = v; }),
        })),
        row('Motion', 'Auto follows your device’s “reduce motion” setting.', segmented({
          label: 'Motion', value: s.settings.motion,
          options: [{ value: 'auto', label: 'Auto' }, { value: 'reduce', label: 'Reduced' }, { value: 'full', label: 'Full' }],
          onChange: (v) => set((st) => { st.settings.motion = v; }),
        })),
      ),

      group('Sound and touch',
        row('Sound effects', 'Soft sounds for right and wrong answers.', toggle({
          checked: s.settings.sound, label: 'Sound effects',
          onChange: (v) => { set((st) => { st.settings.sound = v; }); if (v) setTimeout(() => play('correct'), 60); },
        })),
        row('Vibration', 'A light tap on phones that support it.', toggle({
          checked: s.settings.haptics, label: 'Vibration', onChange: (v) => set((st) => { st.settings.haptics = v; }),
        })),
      ),

      group('Reading aloud',
        hasSpeech ? row('Read aloud', 'Show a quiet speaker button in lessons to read a step, hint or explanation aloud.', toggle({
          checked: s.settings.speech !== false, label: 'Read aloud',
          onChange: (v) => set((st) => { st.settings.speech = v; }),
        })) : null,
        row('Pronunciation hints', 'Subtly underline unfamiliar names and technical terms in lessons so you can tap to hear how they are said.', toggle({
          checked: s.settings.pronunciation !== false, label: 'Pronunciation hints',
          onChange: (v) => set((st) => { st.settings.pronunciation = v; }),
        })),
        hasSpeech ? row('Reading speed', null, segmented({
          label: 'Reading speed', value: Number(s.settings.speechRate) || 1,
          options: [{ value: 0.85, label: 'Slow' }, { value: 1, label: 'Normal' }, { value: 1.15, label: 'Fast' }, { value: 1.3, label: 'Faster' }],
          onChange: (v) => set((st) => { st.settings.speechRate = v; }),
        })) : null,
        voiceRow,
      ),

      group('Learning',
        row('Review session length', 'How many items in one review sitting.', segmented({
          label: 'Review session length', value: s.settings.reviewSize,
          options: [5, 10, 15, 20].map((n) => ({ value: n, label: String(n) })),
          onChange: (v) => set((st) => { st.settings.reviewSize = v; }),
        })),
        row('Review intensity', 'How likely you should be to remember an idea when it comes back. Higher means more frequent reviews.', segmented({
          label: 'Review intensity', value: s.settings.retention,
          options: [{ value: 0.85, label: 'Relaxed 85%' }, { value: 0.9, label: 'Balanced 90%' }, { value: 0.95, label: 'Thorough 95%' }],
          onChange: (v) => set((st) => { st.settings.retention = v; }),
        })),
        row('Warm-up questions', 'Start a lesson with one or two due review questions from earlier in the same course.', toggle({
          checked: s.settings.warmup !== false, label: 'Warm-up questions', onChange: (v) => set((st) => { st.settings.warmup = v; }),
        })),
        supportLink() ? row('Support note', `Show one short note about supporting ${config.name} when you finish a course. It never appears during a lesson.`, toggle({
          checked: s.settings.supportNote !== false, label: 'Support note', onChange: (v) => set((st) => { st.settings.supportNote = v; }),
        })) : null,
        row('Ask how sure I am', 'In reviews, rate your confidence before checking. It sharpens the schedule and your self-knowledge.', toggle({
          checked: s.settings.confidence, label: 'Ask how sure I am', onChange: (v) => set((st) => { st.settings.confidence = v; }),
        })),
      ),

      group('My World',
        row('Show My World', 'Turn this off to hide the map and all updates on this device. Your learning progress stays safe.', toggle({
          checked: s.settings.world !== false, label: 'Show My World',
          onChange: v => {
            afterLessons.hidden = afterReviews.hidden = !v;
            set(st => { st.settings.world = v; });
          },
        })),
        afterLessons, afterReviews,
      ),

      group('Your data',
        h('p.small.muted', { style: { marginBottom: 'var(--s3)' } },
          `${config.name} has no accounts and no servers. Your progress is stored in this browser`,
          store.persistent ? '' : ' — and this browser is blocking storage, so it will be lost when you close the tab',
          '. Sync it across devices with your own Dropbox or a link, or download a backup to keep it safe.'),
        row('Sync devices', syncHint, syncBtn),
        row('Back up', 'Download everything as one file.', h('button.btn.btn-sm', {
          type: 'button',
          onclick: () => { download(`${config.name.toLowerCase()}-progress-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(store.exportData(), null, 2)); toast({ icon: 'download', hue: 'blue', title: 'Backup downloaded' }); },
        }, icon('download', 16), 'Export')),
        row('Restore', 'Load a backup file. This replaces what is here.', h('span', fileInput, h('button.btn.btn-sm', { type: 'button', onclick: () => fileInput.click() }, icon('upload', 16), 'Import'))),
        row('Offline use', null, offline),
        install.prompt ? row('Install', `Add ${config.name} to your home screen or desktop.`, h('button.btn.btn-sm', {
          type: 'button',
          onclick: async () => { const p = install.prompt; if (!p) return; p.prompt(); try { await p.userChoice; } catch { /* dismissed */ } install.prompt = null; ctx.rerender(); },
        }, icon('download', 16), 'Install app')) : null,
        row('Start over', 'Erase all progress in this browser. To start one course, one part or one lesson again, use "Reset progress" at the bottom of that course\u2019s page.', h('button.btn.btn-sm.btn-danger', {
          type: 'button',
          onclick: async () => {
            const linked = hasDropbox();
            const ok = await confirmDialog({
              title: 'Erase all progress?',
              body: linked
                ? 'Your streak, XP, finished lessons and review schedule will be permanently deleted from this browser. Dropbox sync will also be disconnected on this device (the file in your Dropbox stays untouched).'
                : 'Your streak, XP, finished lessons and review schedule will be permanently deleted from this browser. This cannot be undone.',
              confirmLabel: 'Erase everything', danger: true,
            });
            if (!ok) return;
            if (linked) {
              try { await (await ensureDropboxSync()).disconnect({ revoke: true }); } catch { /* ignore */ }
            }
            store.reset();
            toast({ icon: 'trash', hue: 'red', title: 'All progress erased' });
            navigate('/');
          },
        }, icon('trash', 16), 'Reset')),
      ),

      h('section.section.center.small.faint',
        h('p', `${config.name} ${config.version} · `, h('a', { href: href('/about') }, 'How it works'), ' · ',
          supportLink() ? [h('a', { href: href('/support') }, `Support ${config.name}`), ' · '] : null,
          repoLink() ? [h('a', { href: repoLink(), target: '_blank', rel: 'noopener noreferrer' }, 'Source code'), ' · '] : null,
          h('a', { href: href('/dev') }, 'Developer tools')),
      ),
    );
  },
};
