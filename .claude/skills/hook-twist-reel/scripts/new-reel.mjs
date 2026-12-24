// hook-twist-reel · new-reel.mjs — start a project.
//   node <skill>/scripts/new-reel.mjs my-reel --title "…" [--lang ko|en] [--hook conflict|visual|gap] [--ending catharsis|cliffhanger|mirror]
//   … --refresh    re-copy lib/ into an existing project
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { HOOKS, ENDINGS } from '../lib/plan.js';
const S = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i < 0 ? d : A[i + 1]; }, dir = A[0];
if (!dir || dir.startsWith('--')) { console.error('usage: new-reel.mjs <folder> --title "…" [--lang ko|en] [--hook …] [--ending …]'); process.exit(2); }
fs.mkdirSync(dir, { recursive: true }); fs.cpSync(path.join(S, 'lib'), path.join(dir, 'lib'), { recursive: true }); if (A.includes('--refresh')) { console.log('lib/ refreshed'); process.exit(0); }
if (fs.existsSync(path.join(dir, 'film.js'))) { console.error(`${dir}/film.js exists; not overwriting (use --refresh for lib/)`); process.exit(1); }
const hook = opt('hook', 'gap'), end = opt('ending', 'catharsis'); if (!HOOKS[hook] || !ENDINGS[end]) { console.error(`--hook ${Object.keys(HOOKS).join('|')}  --ending ${Object.keys(ENDINGS).join('|')}`); process.exit(2); }
const f = { conflict: "a: 'Replace:', b: 'Replace:'", visual: "move: 'Replace:'", gap: "missing: 'Replace:', paid: 'done'" }[hook], e = { catharsis: "closes: 'Replace:'", cliffhanger: "next: 'Replace:'", mirror: "line: 'Replace:', then: 'Replace:', now: 'Replace:'" }[end], v = { __TITLE__: opt('title', path.basename(dir)).replace(/'/g, "\\'"), __LANG__: opt('lang', 'ko'), __HOOK__: hook, __ENDING__: end, __HOOK_FIELDS__: f, __ENDING_FIELDS__: e };
for (const n of ['film.js', 'index.html', 'BRIEF.md']) { let s = fs.readFileSync(path.join(S, 'templates', n), 'utf8'); for (const [a, b] of Object.entries(v)) s = s.split(a).join(b); fs.writeFileSync(path.join(dir, n), s); }
fs.writeFileSync(path.join(dir, '.gitignore'), 'out/\ncache/\n'); console.log(`${dir}: film.js, index.html, BRIEF.md, lib/\nnext: fill BRIEF.md, then film.js's plan and lines → node ${path.relative('.', S) || '.'}/scripts/plan.mjs ${dir}`);
