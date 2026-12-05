// Cast design sheet (kit rule D19): cd projects/<slug> && node ~/.claude/skills/stickguy-remastered/scripts/castsheet.mjs <out.jpg> ["name:expr:L:R:propL:propR,..."]
// Draws every CAST entry of <slug>_cast.js with the built web/toon.js (run build_toon.py first). Optional list = extra poses.
import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import { pathToFileURL } from 'url';
const KIT = process.env.STICKGUY_KIT || path.join(os.homedir(), 'stickguy-kit');   // where setup.sh installed the kit
const { chromium } = await import(pathToFileURL(path.join(KIT, 'tools', 'node_modules', 'playwright', 'index.mjs')).href);
const [,, out = 'stills/cast_sheet.jpg', extra = ''] = process.argv;
const castFile = fs.readdirSync('.').find((f) => f.endsWith('_cast.js'));
const src = fs.readFileSync(castFile, 'utf8'), i = src.indexOf('export const CAST');
const CAST = src.slice(i).replace('export const CAST =', 'const CAST =');
const cells = Object.keys(eval('(' + src.slice(i).replace(/export const CAST\s*=\s*/, '').replace(/;\s*$/, '') + ')')).map((k) => ({ who: k, o: { expr: k === 'shade' ? 'neutral' : 'smile' } }));
// extra pose = who:expr:L:R:propL:propR[:key=value...]; keys: lean, headTilt, squash (numbers), fx=sweat+blush (list), look
for (const e of extra.split(',').filter(Boolean)) { const parts = e.split(':'), kv = parts.filter((s) => s.includes('=')), [who, expr, L, R, propL, propR] = parts.filter((s) => !s.includes('='));
  const o = { expr, L: L || 'hang', R: R || 'hang', propL: propL || null, propR: propR || null };
  for (const s of kv) { const [k, v] = s.split('='); o[k] = k === 'fx' ? v.split('+') : (isNaN(+v) ? v : +v); }
  cells.push({ who, o }); }
const cols = 7, cw = 330, ch = 600, rows = Math.ceil(cells.length / cols);
const html = `<!doctype html><html><body style="margin:0"><canvas id="c" width="${cols * cw}" height="${rows * ch + 60}"></canvas><script type="module">
import { rick } from './toon.js'; ${CAST}
const cells = ${JSON.stringify(cells)}; const c = document.getElementById('c'), g = c.getContext('2d');
g.fillStyle = '#7f93a6'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.font = 'bold 34px Arial'; g.fillText('${castFile.replace('_cast.js', '')} - cast design sheet', 20, 44);
cells.forEach((k, n) => { const x = (n % ${cols}) * ${cw}, y = 60 + Math.floor(n / ${cols}) * ${ch};
  g.fillStyle = (n + Math.floor(n / ${cols})) % 2 ? '#8aa0b3' : '#91a7ba'; g.fillRect(x, y, ${cw}, ${ch});
  g.save(); g.translate(x + ${cw} / 2, y + 520); const s = (CAST[k.who].kid ? 1.12 : 1.15) * 0.5; g.scale(s, s); rick(g, CAST[k.who], k.o); g.restore();
  g.fillStyle = '#10161f'; g.font = 'bold 24px Arial'; g.textAlign = 'center'; g.fillText(k.who + (k.o.expr !== 'smile' ? ' (' + k.o.expr + ')' : ''), x + ${cw} / 2, y + 570); g.textAlign = 'left'; });
window.ready = true;</script></body></html>`;
fs.writeFileSync('web/_castsheet.html', html);
const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage({ viewport: { width: cols * cw, height: rows * ch + 60 } });
pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/_castsheet.html`);
await pg.waitForFunction(() => window.ready, null, { timeout: 60000 });
fs.mkdirSync(path.dirname(out), { recursive: true });
await pg.locator('#c').screenshot({ path: out, type: 'jpeg', quality: 92 });
console.log('wrote', out, cells.length, 'cards'); await br.close(); srv.close(); fs.unlinkSync('web/_castsheet.html');
