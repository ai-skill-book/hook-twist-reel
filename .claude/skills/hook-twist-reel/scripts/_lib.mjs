// Shared by the scripts: arguments, a static server, Playwright, the page contract.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const A = process.argv.slice(2);
export const flag = n => A.includes('--' + n), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; };
export function project(usage) { const p = A.find((a, i) => !a.startsWith('--') && !(i && A[i - 1].startsWith('--') && !['no-brief', 'quick', 'lines', 'beats', 'sound'].includes(A[i - 1].slice(2)))); if (!p || !fs.existsSync(path.join(p, 'film.js'))) { console.error(usage); process.exit(2); } return path.resolve(p); }
export async function film(dir) { const f = (await import(pathToFileURL(path.join(dir, 'film.js')) + '?v=' + Date.now())).default, v = path.join(dir, 'voice.json'); f.voice = fs.existsSync(v) ? JSON.parse(fs.readFileSync(v)) : null; return f; }
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.otf': 'font/otf', '.woff2': 'font/woff2' };
export async function serve(dir) { // serves the project, and the skill's lib/ when the project (starter, example) points up to it
  const root = path.parse(dir).root, blocked = []; const s = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => s.listen(0, '127.0.0.1', r)); return { url: `http://127.0.0.1:${s.address().port}/${path.relative(root, dir).split(path.sep).join('/')}/index.html`, close: () => s.close(), blocked };
}
const need = createRequire(import.meta.url); let pw; try { pw = need('playwright'); } catch { pw = need(need.resolve('playwright', { paths: [process.cwd(), '/usr/lib/node_modules', '/usr/local/lib/node_modules', '/opt/node22/lib/node_modules'] })); }
export const launch = () => pw.chromium.launch();
export async function open(b, url, { scale = 1, more = '' } = {}) {
  const page = await b.newPage({ viewport: { width: 540, height: 960 } }); page.errs = []; page.asked = [];
  page.on('pageerror', e => page.errs.push(e.message)); page.on('console', m => m.type() === 'error' && page.errs.push(m.text())); page.on('request', r => page.asked.push(r.url()));
  await page.goto(`${url}?render=1&scale=${scale}${more}`); await page.waitForFunction(() => window.__ready, null, { timeout: 30000 }).catch(() => { throw Error('page not ready: ' + page.errs.join(' | ')); }); return page;
}
export const grab = async (page, t, type = 'image/jpeg', q = .95) => Buffer.from(await page.evaluate(async ([t, type, q]) => { await seek(t); const b = await new Promise(r => document.getElementById('film').toBlob(r, type, q)); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, [t, type, q]), 'base64');
