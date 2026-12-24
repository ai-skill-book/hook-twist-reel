// hook-twist-reel · plan.mjs — the script against the method, before anything is drawn (no browser, instant).
//   node <skill>/scripts/plan.mjs my-reel          the beat table and the lint
//   node <skill>/scripts/plan.mjs my-reel --lines  the lines as JSON (what voice.py reads)
import { film, project, flag } from './_lib.mjs'; import { timeline, lint } from '../lib/plan.js';
const dir = project('usage: plan.mjs <reel folder> [--lines]'), f = await film(dir);
if (flag('lines')) { console.log(JSON.stringify({ lang: f.lang || 'en', voice: f.voiceAs || {}, lines: f.lines.map(({ id, say, read }) => ({ id, say, read: read || say })) })); process.exit(0); }
const tl = timeline(f); console.log(`${f.title} · ${tl.dur.toFixed(1)} s · ${tl.lines.every(l => l.spoken) ? 'recorded voice' : 'ESTIMATED timing (run voice.py)'}\n`);
for (const l of tl.lines) console.log(`${l.t0.toFixed(1).padStart(5)}  ${l.role.padEnd(8)} ${l.id.padEnd(9)} ${l.say}`);
console.log(); const r = lint(f, tl); for (const x of r) console.log(`${x.ok ? 'ok  ' : 'FAIL'} ${x.rule}: ${x.msg}`); process.exit(r.every(x => x.ok) ? 0 : 1);
