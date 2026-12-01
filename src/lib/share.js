// Share links carry the whole playground in the URL fragment (#code=…): JSON, deflated, base64url.
// Browsers never send the fragment to the server, so sharing uploads nothing.
import { deflateSync, inflateSync, strToU8, strFromU8 } from 'fflate';

const toB64url = (u8) => {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const fromB64url = (s) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  const u8 = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u8[i] = b.charCodeAt(i);
  return u8;
};

/** state: { html, css, js } → URL-safe string */
export function encode(state) {
  const clean = { h: String(state.html ?? ''), c: String(state.css ?? ''), j: String(state.js ?? '') };
  return toB64url(deflateSync(strToU8(JSON.stringify(clean)), { level: 9 }));
}

/** Reads #code=… back into { html, css, js }, or null if missing or damaged. Only strings are accepted. */
export function decode(fragment) {
  const m = String(fragment).match(/(?:^#?|&)code=([A-Za-z0-9_-]+)/);
  if (!m) return null;
  try {
    const o = JSON.parse(strFromU8(inflateSync(fromB64url(m[1]))));
    if (!o || typeof o !== 'object') return null;
    const str = (v) => (typeof v === 'string' ? v : '');
    return { html: str(o.h), css: str(o.c), js: str(o.j) };
  } catch {
    return null;
  }
}

export const LONG_LINK = 8000;
