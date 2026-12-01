# HTML Playground

**A free HTML, CSS and JavaScript playground with a sandboxed live preview and a console.**
Plus an HTML viewer, a formatter and minifier, and an HTML to Markdown converter. Runs in your browser; nothing is uploaded.

**Live:** https://html.vivekbhange.tech

## Pages

- **[Playground](https://html.vivekbhange.tech/)**: HTML, CSS and JavaScript tabs, live preview with auto-run, a console for logs and errors, Run/Stop, share links, download as one `.html` file, open an `.html` file (inline `<style>` and `<script>` are split into their tabs).
- **[HTML viewer](https://html.vivekbhange.tech/html-viewer/)**: paste or open an `.html` file and see it rendered next to the source. Scripts stay off unless you turn them on.
- **[Formatter](https://html.vivekbhange.tech/html-formatter/)**: beautify HTML, CSS and JS (js-beautify) or minify them (csso for CSS, terser for JS, a conservative built-in minifier for HTML).
- **[HTML to Markdown](https://html.vivekbhange.tech/html-to-markdown/)**: turndown with GitHub tables and strikethrough; opens the result in [Markdown Preview](https://markdown.vivekbhange.tech).

## Security model

Share links mean the code in the editor may come from a stranger, so the preview is built to be untrusted:

- The preview is an `<iframe sandbox="allow-scripts">`, with **no** `allow-same-origin`, `allow-top-navigation`, `allow-popups` or `allow-forms`. It gets an opaque origin, so code in it cannot read the playground page, its drafts (localStorage) or cookies, cannot navigate the top window, open windows or submit forms.
- Each run gets a **new iframe** loaded from `/frame/` (or `/frame-net/`), a static page with its **own Content-Security-Policy** set in `public/_headers` (the page policy is detached with `!`). By default it allows inline code only and **no network at all** (`default-src 'none'; connect-src 'none'`, images only from `data:`/`blob:`). The "Allow network" toggle switches to `/frame-net/`, which permits `https:` requests while staying sandboxed. The toggle is never stored in share links.
- The frame accepts one document from its parent and writes it into itself. The parent accepts messages only when `event.source` is the current frame's window and the message carries the current run's random id; console text is rendered with `textContent`, never as HTML.
- **Shared links never auto-run.** A banner explains, and nothing runs until you press Run. Shared code is not saved over your draft.
- `alert()`, `confirm()` and `prompt()` are routed to the console instead of opening dialogs. Console output is capped at 500 messages per run.
- The HTML viewer with scripts off uses `<iframe sandbox="" srcdoc>`, so nothing in the file can run.
- HTML to Markdown parses with `DOMParser` (inert), removes `on*` attributes and active elements, then converts.
- The playground pages themselves only allow scripts from this site (`script-src 'self'`) and connections to this site.

## Run it locally

Requires Node 22.23.4 or newer (see `.nvmrc`).

```sh
npm install
npm run dev      # http://localhost:4380
npm test         # share codec, preview document builder, formatter, HTML to Markdown
npm run build    # static site in dist/
```

Note: `astro dev` does not apply `public/_headers`, so the preview's network block is only enforced on Cloudflare Pages (or any server that applies those headers).

## How it works

| File | Job |
|---|---|
| `src/lib/frame-doc.js` | Builds the preview document from the three editors, with the console bridge injected first; makes the standalone download; splits an `.html` file into tabs. |
| `src/scripts/preview.js` | Creates a fresh sandboxed iframe per run, hands it the document, and filters messages by source and run id. |
| `public/frame/index.html` | The sandboxed frame page. Waits for one document from its parent and writes it in. |
| `public/_headers` | Page CSP, and the separate preview CSPs for `/frame/` (no network) and `/frame-net/`. |
| `src/lib/share.js` | Share links: JSON, deflated (fflate), base64url, in the URL fragment. |
| `src/lib/format.js`, `src/lib/to-markdown.js` | Formatter and converter wrappers. |

## Deploy

Static site. On Cloudflare Pages: build command `npm run build`, output folder `dist`, environment variable `NODE_VERSION=22.23.4`.

## Limits

- The editors are plain text boxes, without syntax highlighting while you type.
- An infinite loop in the preview cannot freeze the page in Chrome and Edge (which run sandboxed frames in their own process). In other browsers it can; press Stop, or reload (your draft is saved).
- No module imports or npm packages in the preview unless "Allow network" is on and you load them from a CDN.

## Roadmap

- Syntax highlighting and autocomplete in the editors (CodeMirror)
- Several files per project
- Templates (Tailwind, React via CDN) behind the network toggle

## Author

Built by [Vivek Bhange](https://vivekbhange.tech), Full-Stack AI Engineer.
See this project on my portfolio: https://vivekbhange.tech/projects/html-playground/
More free tools: https://vivekbhange.tech/tools/

## Licence

MIT. Built on js-beautify (MIT), turndown (MIT), csso (MIT), terser (BSD-2-Clause) and fflate (MIT).
