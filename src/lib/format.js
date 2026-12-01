// Beautify with js-beautify; minify CSS with csso and JS with terser (both loaded only when used);
// minify HTML with a small, conservative routine of our own.
import beautify from 'js-beautify';

const OPTS = { indent_size: 2, end_with_newline: true, preserve_newlines: true, max_preserve_newlines: 2 };

export function beautifyCode(code, lang) {
  const src = String(code ?? '');
  if (lang === 'css') return beautify.css(src, OPTS);
  if (lang === 'js') return beautify.js(src, { ...OPTS, space_after_anon_function: true });
  return beautify.html(src, { ...OPTS, indent_inner_html: true, wrap_line_length: 0, extra_liners: [] });
}

const KEEP = /<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;

/**
 * Safe HTML minifier: drops comments (except conditional comments), collapses runs of whitespace and
 * removes whitespace between tags. Leaves <pre>, <textarea>, <script> and <style> exactly as they are.
 */
export function minifyHtml(code) {
  const kept = [];
  let s = String(code ?? '').replace(KEEP, (m) => `\u0000${kept.push(m) - 1}\u0000`);
  s = s.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
  s = s.replace(/\s+/g, ' ');
  // Whitespace between tags goes, including next to a kept block (marked by \u0000).
  s = s.replace(/(>|\u0000)\s+(<|\u0000)/g, '$1$2');
  s = s.trim();
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[+i]);
}

export async function minifyCode(code, lang) {
  const src = String(code ?? '');
  if (lang === 'css') {
    const { minify } = await import('csso');
    return minify(src).css;
  }
  if (lang === 'js') {
    const { minify } = await import('terser');
    const out = await minify(src, { compress: true, mangle: true, format: { comments: false } });
    return out.code ?? '';
  }
  return minifyHtml(src);
}

/** Guesses the language of pasted code. */
export function guessLang(code) {
  const s = String(code).trim();
  if (/^</.test(s)) return 'html';
  if (/^[^{}]*\{[^{}]*:[^{}]*;?\s*\}/m.test(s) && !/\b(function|const|let|var|=>|return)\b/.test(s)) return 'css';
  return 'js';
}
