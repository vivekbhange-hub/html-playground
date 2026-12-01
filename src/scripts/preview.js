// The sandboxed preview. Each run gets a brand-new iframe (sandbox="allow-scripts", no allow-same-origin),
// so old code is thrown away completely, and the new frame has an opaque origin with its own strict CSP.
// Messages are accepted only from that exact frame (event.source) and only with this run's id.
import { buildDocument } from '../lib/frame-doc.js';

const LEVELS = new Set(['log', 'info', 'warn', 'error', 'debug']);

export function createPreview(host, { onConsole, onRun } = {}) {
  let frame = null;
  let runId = null;
  let pendingDoc = null;
  let network = false;

  window.addEventListener('message', (e) => {
    if (!frame || e.source !== frame.contentWindow) return;
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'hp-ready' && pendingDoc !== null) {
      // The frame's origin is opaque, so '*' is the only target that reaches it. The document is the
      // person's own code, so there is nothing secret in it.
      frame.contentWindow.postMessage({ type: 'hp-run', doc: pendingDoc }, '*');
      pendingDoc = null;
      return;
    }
    if (d.hp === runId && LEVELS.has(d.level) && typeof d.text === 'string') onConsole?.(d.level, d.text.slice(0, 5000));
  });

  function mount() {
    frame?.remove();
    frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('allow', '');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.setAttribute('title', 'Preview of your code');
    frame.src = network ? '/frame-net/' : '/frame/';
    host.replaceChildren(frame);
  }

  return {
    run(state) {
      runId = crypto.randomUUID();
      pendingDoc = buildDocument(state, runId);
      mount();
      onRun?.();
    },
    stop() {
      frame?.remove();
      frame = null;
      runId = null;
      pendingDoc = null;
    },
    setNetwork(on) { network = !!on; },
    get running() { return !!frame; },
  };
}

/** Renders console lines safely (text only, never HTML). */
export function consoleView(list) {
  let count = 0;
  return {
    add(level, text) {
      if (count > 1000) list.firstElementChild?.remove();
      const li = document.createElement('li');
      li.className = `c-${level}`;
      li.textContent = text;
      list.append(li);
      count++;
      list.scrollTop = list.scrollHeight;
    },
    clear() { list.replaceChildren(); count = 0; },
  };
}
