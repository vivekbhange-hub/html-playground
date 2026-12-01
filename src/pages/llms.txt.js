// /llms.txt: a plain summary for AI search and answer engines.
import { SITE, PAGES } from '../data/site.js';

export function GET() {
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.name} (${SITE.origin}) is a free, open-source HTML, CSS and JavaScript playground that runs in the browser, with a live preview and a console. It also has an HTML viewer, an HTML/CSS/JS formatter and minifier, and an HTML to Markdown converter. Code is never uploaded.`,
    '',
    'Key facts:',
    `- Price: free, no sign-up. Licence: MIT. Source: ${SITE.repo}`,
    '- Security: the preview runs in an iframe with sandbox="allow-scripts" (no same-origin), loaded from a page with its own Content-Security-Policy that blocks all network access unless the person turns on "Allow network". Shared code does not run until the person presses Run.',
    '- Share links carry the code in the URL fragment; nothing is stored on a server. Drafts stay in local storage.',
    `- Made by ${SITE.author} (${SITE.authorUrl}).`,
    '',
    '## Pages',
    '',
    ...Object.values(PAGES).map((p) => `- [${p.h1}](${new URL(p.path, SITE.origin).href}): ${p.description}`),
    '',
    '## Related',
    '',
    `- [Markdown Preview](${SITE.markdown}/): live Markdown editor by the same author.`,
    `- [Private PDF](${SITE.pdf}/): PDF tools that run in the browser.`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
