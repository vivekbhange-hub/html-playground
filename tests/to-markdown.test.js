import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlToMarkdown } from '../src/lib/to-markdown.js';

// turndown needs a DOM parser; in Node it falls back to its bundled parser (domino).
test('HTML to Markdown: headings, emphasis, links, lists, code, tables, strikethrough', () => {
  const md = htmlToMarkdown(`
    <h1>Title</h1><p>Some <strong>bold</strong>, <em>italic</em> and <del>old</del> text with a <a href="https://example.com">link</a>.</p>
    <ul><li>one</li><li>two</li></ul>
    <pre><code class="language-js">const a = 1;</code></pre>
    <table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>
    <script>alert(1)</script><style>p{}</style>`);
  assert.match(md, /^# Title/m);
  assert.match(md, /\*\*bold\*\*/);
  assert.match(md, /\*italic\*/);
  assert.match(md, /~old~/);
  assert.match(md, /\[link\]\(https:\/\/example\.com\)/);
  assert.match(md, /^- {1,3}one$/m);
  assert.match(md, /```js\nconst a = 1;\n```/);
  assert.match(md, /\| A \| B \|/);
  assert.doesNotMatch(md, /alert|p\{\}/, 'scripts and styles are dropped');
});
