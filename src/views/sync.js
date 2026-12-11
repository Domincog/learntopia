/**
 * Sync devices: keep progress in step across your phone and computer.
 *
 *   #/sync              connect Dropbox for automatic sync, or use a link / file
 *   #/sync?d=lt1.…      a one-time sync link opened on the receiving device
 *
 * Learntopia still has no accounts and no server of its own. Dropbox sync talks
 * straight from the browser to a single file inside the app's sandboxed Dropbox
 * folder (OAuth 2.0 PKCE), while one-time links and files remain available with
 * no cloud storage at all. Both paths use the same lossless merge in
 * src/core/sync.js.
 */
import { h, mount } from '../core/dom.js';
import { href, replaceAddress } from '../core/router.js';
import { store } from '../core/store.js';
import { config } from '../config.js';
import { clock, dayKey, formatDay } from '../core/dates.js';
import { encodeSync, decodeSync, syncLink, mergeStates, describe } from '../core/sync.js';
import { ensureDropboxSync } from '../app.js';
import { icon } from '../ui/icon.js';
import { plural, chip, toggle } from '../ui/components.js';
import { confirmDialog } from '../ui/modal.js';
import { toast } from '../ui/toast.js';
import { download } from '../ui/download.js';

// What this page is holding between renders. It is gone when the tab is closed.
let incoming = null;   // { state } read from a link, a pasted code or a file, waiting for a decision
let problem = null;    // why the last link or file could not be read
let merged = null;     // { before, summary, otherBehind } after a merge, for the summary and Undo

const number = (n) => n.toLocaleString('en-US');

/** "5 finished lessons, 32 review items and 210 XP". */
function gains(summary) {
  const parts = [];
  if (summary.lessons) parts.push(plural(summary.lessons, 'finished lesson'));
  if (summary.cards) parts.push(plural(summary.cards, 'review item'));
  if (summary.cardsUpdated) parts.push(`${plural(summary.cardsUpdated, 'review item')} brought up to date`);
  if (summary.xp) parts.push(`${number(summary.xp)} XP`);
  if (summary.days) parts.push(plural(summary.days, 'active day'));
  if (summary.achievements) parts.push(plural(summary.achievements, 'achievement'));
  if (summary.puzzles) parts.push(plural(summary.puzzles, 'daily puzzle'));
  if (!parts.length) return '';
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
}

/** "42 finished lessons · 310 review items · level 7". */
function facts(info) {
  if (info.empty) return 'No progress yet';
  return [plural(info.lessons, 'finished lesson'), plural(info.cards, 'review item'), `level ${info.level}`, info.lastDay ? `last active ${formatDay(info.lastDay)}` : null]
    .filter(Boolean).join(' · ');
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = h('textarea', { style: { position: 'fixed', opacity: '0', top: '0', left: '0' }, 'aria-hidden': 'true', tabindex: '-1' });
    area.value = text;
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
    area.remove();
    return ok;
  }
}

function statusChip(status) {
  if (status.connecting) return chip('Connecting…', { hue: 'blue' });
  if (!status.connected) return null;
  if (status.state === 'syncing') return chip('Syncing…', { hue: 'blue' });
  if (status.state === 'auth_required') return chip('Reconnect needed', { hue: 'orange', icon: 'alert' });
  if (status.state === 'offline') return chip('Offline', { icon: 'offline' });
  if (status.state === 'error') return chip('Sync paused', { hue: 'orange', icon: 'alert' });
  if (status.auto === false) return chip('Auto-sync off', { icon: 'pause' });
  if (status.dirty) return chip('Sync pending', { icon: 'clock' });
  return chip('Connected', { hue: 'green', icon: 'check' });
}

function exactTimeTitle(at) {
  if (!at) return null;
  try { return new Date(at).toLocaleString(); } catch { return null; }
}

function buildDropboxPanel(dbx, status, { onConnectedChanged, preparedAuthUrl = null }) {
  const head = h('div.sync-dropbox-head',
    h('h2', { id: 'sync-dropbox-title' }, icon('cloud', 20), 'Dropbox'),
    statusChip(status),
  );

  const connectControl = (label) => preparedAuthUrl
    ? h('a.btn.btn-primary', {
      href: preparedAuthUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      onclick: () => { dbx.activatePreparedCodeConnect(); },
    }, icon('cloud', 18), label)
    : h('button.btn.btn-primary', {
      type: 'button',
      onclick: () => dbx.startConnect(),
    }, icon('cloud', 18), label);

  // Connecting (completing OAuth redirect or code exchange)
  if (status.connecting) {
    return h('section.panel.sync-panel.sync-dropbox', { 'aria-labelledby': 'sync-dropbox-title' },
      head,
      h('div.sync-busy', { role: 'status' }, h('div.spinner'), h('span', 'Connecting to Dropbox and syncing your progress…')),
    );
  }

  // Waiting for Joplin-style pasted authorization code (initial connect or reconnect)
  if (status.pendingCode) {
    const codeInput = h('input.input', {
      type: 'text',
      id: 'sync-dropbox-code',
      placeholder: 'Paste authorization code here',
      autocomplete: 'off',
      autocapitalize: 'off',
      spellcheck: false,
    });
    const finish = async () => {
      const res = await dbx.finishCodeConnect(codeInput.value);
      if (res.ok) {
        toast({ icon: 'check', hue: 'green', title: 'Dropbox connected' });
        onConnectedChanged();
      }
    };
    codeInput.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); finish(); } });
    requestAnimationFrame(() => { try { codeInput.focus({ preventScroll: true }); } catch { /* ignore */ } });

    return h('section.panel.sync-panel.sync-dropbox', { 'aria-labelledby': 'sync-dropbox-title' },
      head,
      h('p', 'Approve access in the Dropbox tab, copy the authorization code it shows you, and paste it below.'),
      status.pendingCode.authUrl
        ? h('p.small', h('a', { href: status.pendingCode.authUrl, target: '_blank', rel: 'noopener noreferrer' }, 'Open Dropbox authorization page', ' ', icon('external', 14)))
        : null,
      status.lastError ? h('p.sync-problem', { role: 'alert' }, icon('alert', 18), h('span', status.lastError)) : null,
      h('label.small.muted', { for: 'sync-dropbox-code' }, 'Authorization code'),
      codeInput,
      h('div.sync-actions',
        h('button.btn.btn-primary', { type: 'button', onclick: finish }, icon('check', 18), 'Finish connecting'),
        h('button.btn.btn-ghost', { type: 'button', onclick: () => dbx.cancelConnect() }, 'Cancel'),
      ),
    );
  }

  // Connected
  if (status.connected) {
    const acct = status.account;
    const who = acct && acct.name
      ? [h('b', acct.name), acct.email ? ` (${acct.email})` : null]
      : acct && acct.email
        ? [h('b', acct.email)]
        : ['your Dropbox account'];

    const syncedText = status.state === 'syncing'
      ? 'Syncing now…'
      : status.lastSync
        ? `Last synced ${dbx.formatRelativeTime(status.lastSync)}`
        : 'Ready to sync';

    const fileDisplay = `Apps/${status.folderName}${status.filePath}`;
    const summary = status.lastSummary && status.lastSummary.changed ? status.lastSummary : null;
    const pulledText = summary ? gains(summary) : '';
    const pulledNote = !summary ? null : pulledText
      ? h('p', 'Brought over from Dropbox: ', h('b', pulledText), '.')
      : summary.cleared
        ? h('p', `${plural(summary.cleared, 'lesson')} reset on another device ${summary.cleared === 1 ? 'was' : 'were'} cleared here too.`)
        : summary.rotation
          ? h('p', 'Your active courses and priorities were brought up to date from Dropbox.')
          : null;

    const syncBtn = status.state === 'auth_required'
      ? connectControl('Reconnect Dropbox')
      : h('button.btn.btn-primary', {
        type: 'button',
        disabled: status.state === 'syncing',
        onclick: async () => {
          const res = await dbx.syncNow({ manual: true });
          if (res.ok) {
            const added = res.localChanged && res.summary ? gains(res.summary) : '';
            const body = added
              ? `Brought over ${added}.`
              : res.outcome === 'pushed'
                ? 'Your latest progress is saved in Dropbox.'
                : 'This device and Dropbox are already in step.';
            toast({ icon: 'check', hue: 'green', title: 'Synced with Dropbox', body });
          } else if (res.kind !== 'offline') {
            toast({ icon: 'alert', hue: 'red', title: 'Could not sync', body: res.error });
          }
        },
      }, icon('refresh', { size: 18, cls: status.state === 'syncing' ? 'sync-spin' : '' }), status.state === 'syncing' ? 'Syncing…' : 'Sync now');

    const disconnectBtn = h('button.btn.btn-ghost', {
      type: 'button',
      onclick: async () => {
        const ok = await confirmDialog({
          title: 'Disconnect Dropbox on this device?',
          body: 'Your local progress and the progress file in your Dropbox will both stay intact. This device will simply stop syncing automatically.',
          confirmLabel: 'Disconnect',
        });
        if (!ok) return;
        await dbx.disconnect({ revoke: true });
        toast({ icon: 'cloud', hue: 'blue', title: 'Dropbox disconnected' });
        onConnectedChanged();
      },
    }, 'Disconnect');

    return h('section.panel.sync-panel.sync-dropbox', { 'aria-labelledby': 'sync-dropbox-title' },
      head,
      h('p.sync-facts', 'Connected to ', who),
      h('p.small.muted', { title: exactTimeTitle(status.lastSync) },
        h('code.sync-path', fileDisplay), ' · ', syncedText),

      status.state === 'offline'
        ? h('p.small.muted', status.lastError || 'You are offline. Progress stays saved on this device and will sync once you are back online.')
        : status.lastError
          ? h('p.sync-problem', { role: 'alert' }, icon('alert', 18), h('span', status.lastError))
          : null,

      pulledNote
        ? h('div.sync-dropbox-note',
          pulledNote,
          h('a.link-btn.small', { href: href('/') }, 'Carry on learning →'),
        )
        : null,

      h('div.sync-actions', syncBtn, disconnectBtn),

      h('div.sync-auto-row',
        h('div.grow',
          h('div.setting-label', 'Automatic sync'),
          h('div.setting-hint', `Sync quietly when you open ${config.name} and after you finish lessons or reviews.`),
        ),
        toggle({
          checked: status.auto,
          label: 'Automatic sync',
          onChange: (v) => dbx.setAutoSync(v),
        }),
      ),
    );
  }

  // Disconnected — default state
  if (status.configured) {
    return h('section.panel.sync-panel.sync-dropbox', { 'aria-labelledby': 'sync-dropbox-title' },
      head,
      h('p', `Sync automatically across your phone and computer using a single file inside a dedicated `, h('code.sync-path', `Apps/${status.folderName}`), ` folder in your own Dropbox. ${config.name} cannot see any other files, and nothing passes through a ${config.name} server.`),
      status.lastError ? h('p.sync-problem', { role: 'alert' }, icon('alert', 18), h('span', status.lastError)) : null,
      h('div.sync-actions', connectControl('Connect Dropbox')),
      h('p.small.muted', 'Progress from each device is merged without throwing anything away. Theme, sound and voice preferences stay specific to each device.'),
    );
  }

  // Disconnected — self-hosted copy without a built-in App Key in src/config.js
  const appKeyInput = h('input.input', {
    type: 'text',
    id: 'sync-dropbox-appkey',
    placeholder: 'Paste your Dropbox App key',
    autocomplete: 'off',
    autocapitalize: 'off',
    spellcheck: false,
  });
  const startCustom = () => dbx.startConnect({ customAppKey: appKeyInput.value });
  appKeyInput.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); startCustom(); } });

  return h('section.panel.sync-panel.sync-dropbox', { 'aria-labelledby': 'sync-dropbox-title' },
    head,
    h('p', `Sync automatically across devices using a single file in your own Dropbox. Everything talks directly from your browser to Dropbox — ${config.name} has no server of its own.`),
    status.lastError ? h('p.sync-problem', { role: 'alert' }, icon('alert', 18), h('span', status.lastError)) : null,
    h('details.sync-details', { open: !!status.lastError },
      h('summary', 'Set up with a Dropbox App key'),
      h('div.sync-custom-key',
        h('p.small.muted', 'Create a free Scoped App Folder app in the ', h('a', { href: 'https://www.dropbox.com/developers/apps/create', target: '_blank', rel: 'noopener noreferrer' }, 'Dropbox App Console'), ', enable ', h('code', 'files.metadata.read'), ', ', h('code', 'files.content.read'), ', ', h('code', 'files.content.write'), ' and ', h('code', 'account_info.read'), ', then paste the public App key (never the App secret) below.'),
        h('label.small.muted', { for: 'sync-dropbox-appkey' }, 'Dropbox App key'),
        appKeyInput,
        h('div.sync-actions',
          h('button.btn.btn-primary', { type: 'button', onclick: startCustom }, icon('cloud', 18), 'Connect Dropbox'),
        ),
      ),
    ),
  );
}

export default {
  title: 'Sync devices',
  async render(ctx) {
    const now = clock.now();

    // A sync link was opened: read it, then take it out of the address so that it does not stay in the history.
    if (ctx.query && ctx.query.d) {
      try { incoming = { state: await decodeSync(ctx.query.d, now) }; problem = null; merged = null; } catch (err) { incoming = null; problem = err.message; }
      replaceAddress('/sync');
    }

    const dbx = await ensureDropboxSync();
    const state = store.state;
    const mine = describe(state);
    const take = async (text) => {
      try { incoming = { state: await decodeSync(text, clock.now()) }; problem = null; merged = null; } catch (err) { incoming = null; problem = err.message; }
      ctx.rerender();
    };

    /* ---- a snapshot is waiting for a decision ---- */
    let incomingPanel = null;
    if (incoming) {
      const theirs = describe(incoming.state);
      const preview = mergeStates(state, incoming.state, now);
      const otherBehind = mergeStates(incoming.state, state, now).summary.changed;
      const nothing = !preview.summary.changed;
      const adds = gains(preview.summary);
      const clears = preview.summary.cleared;
      incomingPanel = h('section.panel.sync-panel.sync-incoming', { id: 'sync-incoming', tabindex: '-1', 'aria-labelledby': 'sync-incoming-title' },
        h('h2', { id: 'sync-incoming-title' }, 'Progress from another device'),
        h('p.sync-facts', theirs.name ? h('b', `${theirs.name}: `) : null, facts(theirs)),
        nothing
          ? h('p', 'This device already has everything in that snapshot. There is nothing to merge.')
          : adds
            ? h('p', 'Merging adds to this device: ', h('b', adds), '. Each lesson and review item keeps whichever side is further along.')
            : clears || preview.summary.rotation ? null : h('p', 'Merging brings a few details up to date here (streak and statistics). No lessons change.'),
        clears ? h('p', { class: adds ? 'small muted' : null }, `${adds ? 'It also clears' : 'Merging clears'} ${plural(clears, 'lesson')} here that you reset on the other device${adds ? '' : '. Everything else stays as it is'}.`) : null,
        preview.summary.rotation ? h('p', 'Up Next will use the active courses and priorities chosen on the other device.') : null,
        nothing && otherBehind ? h('p.small.muted', 'The other device is the one that is behind. Send it a link from this device, below.') : null,
        h('div.sync-actions',
          nothing ? null : h('button.btn.btn-primary', {
            type: 'button',
            onclick: () => {
              const before = JSON.parse(JSON.stringify(store.state));
              const result = mergeStates(store.state, incoming.state, clock.now());
              store.replace(result.state);
              store.update((s) => { s.flags.lastSync = clock.now(); }, { silent: true });
              merged = { before, summary: result.summary, otherBehind };
              incoming = null;
              toast({ icon: 'check', hue: 'green', title: 'Progress merged' });
              ctx.rerender();
            },
          }, icon('check', 18), 'Merge into this device'),
          h('button.btn.btn-ghost', { type: 'button', onclick: () => { incoming = null; ctx.rerender(); } }, nothing ? 'OK' : 'Not now'),
        ),
      );
    }

    /* ---- a merge has just happened ---- */
    let mergedPanel = null;
    if (merged) {
      mergedPanel = h('section.panel.sync-panel.sync-done', { id: 'sync-incoming', tabindex: '-1', 'aria-labelledby': 'sync-done-title' },
        h('h2', { id: 'sync-done-title' }, icon('circle-check', 22), 'Merged'),
        gains(merged.summary) ? h('p', 'Added to this device: ', h('b', gains(merged.summary)), '.') : null,
        merged.summary.cleared ? h('p', `${plural(merged.summary.cleared, 'lesson')} that you reset on the other device ${merged.summary.cleared === 1 ? 'was' : 'were'} cleared here too.`) : null,
        merged.summary.rotation ? h('p', 'Your active courses and priorities are up to date.') : null,
        !gains(merged.summary) && !merged.summary.cleared && !merged.summary.rotation ? h('p', 'A few details were brought up to date (streak and statistics).') : null,
        merged.otherBehind
          ? h('p', 'The other device does not have everything from this one yet. To bring it level, send it a link from here, below.')
          : h('p.muted', 'Both devices now hold the same progress.'),
        h('div.sync-actions',
          h('a.btn.btn-primary', { href: href('/') }, 'Carry on learning', icon('arrow-right', 18)),
          h('button.btn.btn-ghost', {
            type: 'button',
            onclick: () => { store.replace(merged.before); merged = null; toast({ icon: 'undo', hue: 'blue', title: 'Merge undone' }); ctx.rerender(); },
          }, icon('undo', 18), 'Undo'),
        ),
      );
    }

    /* ---- Dropbox automatic sync ---- */
    const initialStatus = dbx.status();
    let prevConnected = initialStatus.connected;
    let preparedAuthUrl = null;
    let alive = true;
    ctx.d(() => { alive = false; });

    const dropboxHost = h('div.sync-dropbox-host');
    const refreshPrepared = (status) => {
      if (status.pendingCode || status.connecting) return;
      if (status.connected && status.state !== 'auth_required') return;
      if (!status.configured && !status.connected) return;
      dbx.prepareCodeConnect().then((prep) => {
        if (!alive) return;
        const nextUrl = prep ? prep.authUrl : null;
        if (nextUrl === preparedAuthUrl) return;
        preparedAuthUrl = nextUrl;
        const cur = dbx.status();
        if (!cur.pendingCode && !cur.connecting && (!cur.connected || cur.state === 'auth_required')) {
          mount(dropboxHost, buildDropboxPanel(dbx, cur, { onConnectedChanged: () => ctx.rerender(), preparedAuthUrl }));
        }
      }).catch(() => {});
    };

    const drawDropbox = (status) => {
      if (status.connected !== prevConnected) {
        prevConnected = status.connected;
        ctx.rerender();
        return;
      }
      if (status.pendingCode) preparedAuthUrl = null;
      else refreshPrepared(status);
      mount(dropboxHost, buildDropboxPanel(dbx, status, { onConnectedChanged: () => ctx.rerender(), preparedAuthUrl }));
    };
    mount(dropboxHost, buildDropboxPanel(dbx, initialStatus, { onConnectedChanged: () => ctx.rerender(), preparedAuthUrl }));
    refreshPrepared(initialStatus);
    ctx.d(dbx.subscribe(drawDropbox));

    /* ---- send from this device ---- */
    const linkBox = h('textarea.textarea.sync-link', { readonly: true, rows: 3, 'aria-label': 'Sync link', onfocus: (ev) => ev.target.select() });
    const sizeNote = h('p.small.muted', { hidden: true }, 'You have a lot of progress, so this link is long. If an app cuts it short, save the file instead and open it on the other device.');
    const copyBtn = h('button.btn.btn-primary', { type: 'button', disabled: true }, icon('copy', 18), 'Copy sync link');
    const shareBtn = typeof navigator.share === 'function' ? h('button.btn', { type: 'button', disabled: true }, icon('share', 18), 'Share…') : null;
    const fileBtn = h('button.btn', {
      type: 'button',
      onclick: () => {
        download(`${config.name.toLowerCase()}-progress-${new Date(clock.now()).toISOString().slice(0, 10)}.json`, JSON.stringify(store.exportData(), null, 2));
        toast({ icon: 'download', hue: 'blue', title: 'File saved', body: 'Open it from this page on the other device.' });
      },
    }, icon('download', 18), 'Save as a file');
    let link = '';
    if (!mine.empty) {
      encodeSync(state).then((code) => {
        link = syncLink(code, location.href);
        linkBox.value = link;
        copyBtn.disabled = false;
        if (shareBtn) shareBtn.disabled = false;
        sizeNote.hidden = link.length < 30000;
      });
      copyBtn.addEventListener('click', async () => {
        if (await copyText(link)) toast({ icon: 'copy', hue: 'green', title: 'Sync link copied', body: 'Send it to yourself and open it on the other device.' });
        else toast({ icon: 'alert', hue: 'red', title: 'Could not copy', body: 'Open "Show the link" and copy it by hand.' });
      });
      if (shareBtn) shareBtn.addEventListener('click', () => { navigator.share({ title: `My ${config.name} progress`, url: link }).catch(() => { /* closed without sharing */ }); });
    }
    const sendPanel = h('section.panel.sync-panel', { 'aria-labelledby': 'sync-send-title' },
      h('h2', { id: 'sync-send-title' }, icon('upload', 20), 'From this device'),
      h('p.sync-facts', facts(mine)),
      mine.empty
        ? h('p.muted', 'There is nothing to send yet. Come back after a lesson, or bring progress in from your other device.')
        : [
          h('p', 'Make a link that carries your progress, send it to yourself (a message, an email, a note), and open it on the other device.'),
          h('div.sync-actions', copyBtn, shareBtn, fileBtn),
          sizeNote,
          h('details.sync-details', h('summary', 'Show the link'), linkBox),
          h('p.small.muted', `The link includes your progress, active courses, learning preferences and the name you entered. It is not uploaded anywhere: ${config.name} has no server to send it to. Anyone you give the link to can copy that progress, so keep it to yourself.`),
        ],
    );

    /* ---- bring progress in ---- */
    const paste = h('textarea.textarea', { rows: 3, id: 'sync-paste', placeholder: 'Paste a sync link here', autocomplete: 'off', autocapitalize: 'off', spellcheck: false });
    const fileInput = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = '';
      if (file) take(await file.text());
    });
    const receivePanel = h('section.panel.sync-panel', { 'aria-labelledby': 'sync-receive-title' },
      h('h2', { id: 'sync-receive-title' }, icon('download', 20), 'To this device'),
      h('p', 'Open a sync link on this device and it arrives here by itself. You can also paste it, or choose a saved file.'),
      problem ? h('p.sync-problem', { role: 'alert' }, icon('alert', 18), h('span', problem)) : null,
      h('label.small.muted', { for: 'sync-paste' }, 'Sync link'),
      paste,
      h('div.sync-actions',
        h('button.btn', { type: 'button', onclick: () => take(paste.value) }, 'Continue'),
        fileInput,
        h('button.btn.btn-ghost', { type: 'button', onclick: () => fileInput.click() }, icon('file', 18), 'Choose a file'),
      ),
    );

    const manualPanels = mine.empty ? [receivePanel, sendPanel] : [sendPanel, receivePanel];
    const manualBlock = initialStatus.connected
      ? h('details.sync-manual', { open: !!problem },
        h('summary', 'Sync manually with a link or file instead'),
        h('div.sync-manual-body', manualPanels),
      )
      : [
        h('div.sync-divider-label', 'Or sync without Dropbox'),
        ...manualPanels,
      ];

    const top = incomingPanel || mergedPanel;
    if (top) requestAnimationFrame(() => { try { top.focus({ preventScroll: true }); top.scrollIntoView({ block: 'nearest' }); } catch { /* ignore */ } });

    const lastSync = state.flags && state.flags.lastSync;
    return h('div.page.page-narrow.sync-page',
      h('a.back-link', { href: href('/settings') }, icon('arrow-left', 18), 'Settings'),
      h('header.page-head',
        h('h1', 'Sync devices'),
        h('p.muted', `Keep your progress in step across your phone and computer — automatically through your own Dropbox, or by hand with a link or file. ${config.name} has no accounts and no server of its own.`),
      ),
      top,
      dropboxHost,
      manualBlock,
      !initialStatus.connected && lastSync ? h('p.small.faint.center', `Last manual merge on this device: ${formatDay(dayKey(lastSync))}.`) : null,
    );
  },
};
