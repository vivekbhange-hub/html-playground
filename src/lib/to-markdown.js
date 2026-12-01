// HTML to Markdown with turndown and its GitHub plugin (tables, strikethrough, task lists).
// In the browser the HTML is parsed with DOMParser (an inert document: no scripts run, nothing loads),
// and event-handler attributes and active elements are stripped before turndown sees it, so nothing in
// pasted HTML can ever execute, even if a library later copies nodes somewhere else.
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const ACTIVE = 'script, style, noscript, iframe, frame, object, embed, template, link, meta, base, form';

export function createConverter(options = {}) {
  const td = new TurndownService({
    headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*', ...options,
  });
  td.use(gfm);
  td.remove(['script', 'style', 'noscript', 'iframe', 'object', 'embed', 'template']);
  return td;
}

/** Parses HTML into an inert, cleaned body element (browser only). */
export function inertBody(html) {
  const src = String(html ?? '');
  // DOMParser gives an inert document: nothing in it runs or loads. (Chrome still logs a CSP report when it
  // parses an on* attribute; nothing executes.) The Sanitizer API's Document.parseHTML() is not used because
  // its default configuration drops images, which Markdown needs.
  const doc = new DOMParser().parseFromString(src, 'text/html');
  doc.querySelectorAll(ACTIVE).forEach((el) => el.remove());
  for (const el of doc.body.querySelectorAll('*')) {
    for (const a of [...el.attributes]) {
      if (/^on/i.test(a.name) || (/^(href|src|xlink:href|action|formaction)$/i.test(a.name) && /^\s*(javascript|vbscript|data:text\/html)/i.test(a.value))) el.removeAttribute(a.name);
    }
  }
  return doc.body;
}

let shared;
export function htmlToMarkdown(html, options) {
  const td = options ? createConverter(options) : (shared ??= createConverter());
  const input = typeof DOMParser !== 'undefined' ? inertBody(html) : String(html ?? '');
  return td.turndown(input).trim() + '\n';
}
