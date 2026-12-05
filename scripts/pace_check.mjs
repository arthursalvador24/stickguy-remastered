// Check a story's camera pacing against its theme before rendering stills.
// Usage (from projects/<slug>): node $SK/pace_check.mjs web/story.js [whatif|drama|horror]
// The module must export SHOTS and TOTAL; the theme comes from the argument or the module's THEME export.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { paceCheck, PACE } from './flight.js';

const [file, arg] = process.argv.slice(2);
if (!file) { console.error('usage: node pace_check.mjs <story.js> [whatif|drama|horror]'); process.exit(2); }
const M = await import(pathToFileURL(path.resolve(file)).href);
const theme = arg || M.THEME || 'whatif';
if (!PACE[theme]) { console.error(`unknown theme ${theme}`); process.exit(2); }
if (!M.SHOTS || !M.TOTAL) { console.error(`${file} must export SHOTS and TOTAL`); process.exit(2); }
const r = paceCheck(M.SHOTS, M.TOTAL, theme, M.FPS || 30);
const fmt = (h) => `  frame ${String(h.f).padStart(5)}  shot ${h.shot}  held ${h.s.toFixed(2)} s`;
console.log(`${file}: theme ${theme}, ${r.comps} compositions, one every ${r.mean.toFixed(2)} s (theme range ${r.gap[0]}-${r.gap[1]} s)`);
if (r.short.length) console.log(`TOO SHORT for ${theme} (${r.short.length}): merge with a neighbour or give it a snap only if it is a scare`), r.short.forEach((h) => console.log(fmt(h)));
if (r.long.length) console.log(`TOO LONG for ${theme} (${r.long.length}): add a composition (a reaction, an insert, a reveal)`), r.long.forEach((h) => console.log(fmt(h)));
const ok = r.mean >= r.gap[0] && r.mean <= r.gap[1] && r.short.length + r.long.length <= Math.ceil(r.comps * 0.15);
console.log(ok ? 'PACE OK' : 'PACE OFF: fix the compositions above, then check again');
process.exit(ok ? 0 : 1);
