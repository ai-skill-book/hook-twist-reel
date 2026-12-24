// hook-twist-reel · plan.js — the method, as data. Pure (browser and Node).
// A reel is a list of spoken lines; every line has a role. The plan names which device opens it, where the twist sits and
// which device ends it. `lint(film, timing)` says where the script breaks the method.
export const HOOKS = {
  conflict: 'Cognitive conflict: two ideas that do not belong together, glued into one sentence (needs `a` and `b`, both said in the hook)',
  visual: 'Visual hook: a dramatic move the eye cannot leave, already running on frame one (needs `move`)',
  gap: 'Curiosity gap: a result shown, with its how or why left out; never a bare question (needs `missing` and `paid`: the line that finishes it)',
};
export const ENDINGS = {
  catharsis: 'Catharsis: the thing the start promised is delivered completely, nothing left open (needs `closes`)',
  cliffhanger: 'Cliffhanger: the last line opens the next video (needs `next`)',
  mirror: 'Mirroring: the first line comes back word for word and now means something else (needs `then` and `now`)',
};
// The four questions asked before anything is drawn. All four must be a yes; a no is fixed where it is, not by starting over.
export const ASKS = {
  known: 'How many people already know this? The topic, narrow and widened (`narrow`, `wide`), and the everyday thing said in the first 10 s (`anchor`)',
  useful: 'Is it any use? What the viewer takes away and would save or send (`take`), and the line that hands it over (`line`)',
  today: 'Can they do it today? The act (`act`), what it needs, which they already have (`needs`), and the line that says it (`line`)',
  simple: 'Would a ten-year-old follow? How one would tell it to a friend (`retell`), and every hard word with its plain form (`terms`)',
};
// The first cut: what the eye gets in half a second, whatever the hook's words are.
export const CUTS = {
  impact: 'Impact: something drops, hits, spills or is about to; already moving on frame one',
  odd: 'Odd: a thing being done the wrong way, or an illusion; "what are they doing?"',
  reaction: 'Reaction: a sudden start, a shout, a shock, and only then what caused it',
};
// How the detail nobody else has was come by. `tried` needs `proof`: who did it, and when. Never written for a trial that did not happen.
export const HOW = { read: 'read in an opened source', counted: 'worked out here from sourced numbers', tried: 'done by the person whose reel this is' };
// Words that spend the first seconds on nothing, and words that make a reel old.
export const STALL = { ko: /알려\s?드릴|알려\s?드리|알아보|알아볼|살펴보|소개해|에 대해|이번 영상|오늘 영상|오늘은|안녕하세요|꿀팁/, en: /in this video|today (we|i)\b|let'?s (talk|look|find)|i('ll| will) (show|tell)|welcome|hello|hi (guys|everyone)|did you know/i };
export const DATED = { ko: /요즘|최근|올해|작년|내년|이번 (주|달)|지난 (주|달)|유행|챌린지|화제의/, en: /\b(lately|recently|nowadays|this (year|month|week)|last (year|month|week)|trending|viral)\b/i };
export const ROLES = ['hook', 'promise', 'build', 'solved', 'twist', 'recap', 'ending'];
export const LIMITS = { hookEnds: 3.0, answerBy: 3.0, cutBy: .5, stallFor: 6, promoShare: .2, turnBy: 10, twistFrom: .45, twistTo: .82, solvedToTwist: 1.6, freshEvery: 3.0, capChars: { en: 26, ko: 14 }, cps: { en: 26, ko: 14 }, min: 15, max: 90, sentence: { en: 14, ko: 9 }, retell: { en: 90, ko: 45 } };
// Words a ten-year-old may not have yet: percentages, foreign words in Korean, very long words in English.
export const HARD = { ko: /퍼센트|%|[A-Za-z]{2,}/, en: /percent|%|\b[a-z]{12,}\b/i };

export const words = s => String(s).toLowerCase().replace(/[*]/g, '').replace(/[^\p{L}\p{N}%' ]+/gu, ' ').split(/\s+/).filter(Boolean);
export const plain = s => String(s).replace(/\*/g, '');
// A line that states an amount, in figures or spelled out ("Sixty-one.", "마흔두 번", "두 배").
export const NUMBER = /\d|\b(percent|half|thirds?|quarters?|twice|double|dozen|(twen|thir|for|fif|six|seven|eigh|nine)ty|(thir|four|fif|six|seven|eigh|nine)teen|eleven|twelve|hundreds?|thousands?|millions?|billions?)\b|퍼센트|절반|[두세네]\s?배|(열|스무|스물|서른|마흔|쉰|예순|일흔|여든|아흔)[가-힣]*\s?(번|개|명|살|배|년|일|시간)|[백천만억]\s?(번|개|명|년|배|원|킬로|미터)/i;
const has = (line, phrase) => words(line).join(' ').includes(words(phrase).join(' '));

// When a phrase has been said: the end of its last word, looking across lines. Korean words match by their beginning, as cues do.
export function saidBy(lines, phrase) {
  const w = lines.flatMap(l => l.words.map(([x, a, b]) => [words(x).join(''), b])), p = words(phrase); if (!p.length) return null;
  for (let i = 0; i + p.length <= w.length; i++) if (p.every((x, j) => w[i + j][0].startsWith(x))) return w[i + p.length - 1][1];
  return null;
}

// Lines without a recorded voice get a time from their length, so a plan can be watched before anything is spoken.
export function estimate(say, lang = 'en') {
  const ws = say.split(/\s+/).filter(Boolean), out = []; let t = .06;
  for (const w of ws) {
    const n = lang === 'ko' ? (w.match(/[가-힣]/g) || []).length + (w.match(/[0-9A-Za-z]/g) || []).length * .7 : w.replace(/[^A-Za-z0-9]/g, '').length;
    const d = lang === 'ko' ? .1 + n * .135 : .12 + n * .052; out.push([w, +t.toFixed(3), +(t + d).toFixed(3)]);
    t += d + (/[.?!]["”]?$/.test(w) ? .32 : /[,:;]$/.test(w) ? .16 : .025);
  }
  return { dur: +(t + .05).toFixed(3), words: out };
}
// Absolute times: [{ id, role, t0, t1, words: [[w, t0, t1]], caps: [{ text, t0, t1 }] }], total duration.
export function timeline(film) {
  let t = film.lead ?? .05; const lang = film.lang || 'en', L = [];
  for (const l of film.lines) {
    const v = film.voice?.lines?.[l.id], ok = v && v.say === l.say, m = ok ? v : estimate(l.say, lang);
    const t0 = t, ws = m.words.map(([w, a, b]) => [w, t0 + a, t0 + b]); let k = 0;
    const caps = (l.cap || [l.say]).map(text => { const n = text.replace(/\*/g, '').split(/\s+/).filter(Boolean).length, a = ws[Math.min(k, ws.length - 1)], b = ws[Math.min(k + n - 1, ws.length - 1)]; k += n; return { text, t0: a[1], t1: b[2] }; });
    caps.forEach((c, i) => { c.t1 = i + 1 < caps.length ? caps[i + 1].t0 : t0 + m.dur + Math.min(.25, l.gap ?? .15); });
    L.push({ ...l, t0, t1: t0 + m.dur, words: ws, caps, capWords: k, spoken: !!ok }); t = t0 + m.dur + (l.gap ?? .15);
  }
  return { lines: L, dur: +(t + (film.tail ?? .8)).toFixed(3) };
}

export function lint(film, tl = timeline(film)) {
  const out = [], bad = (rule, msg) => out.push({ rule, ok: false, msg }), good = (rule, msg) => out.push({ rule, ok: true, msg });
  const test = (rule, cond, yes, no) => cond ? good(rule, yes) : bad(rule, no);
  const p = film.plan || {}, L = tl.lines, lang = film.lang || 'en', by = r => L.filter(l => l.role === r), one = id => L.find(l => l.id === id), D = tl.dur;
  for (const l of L) if (!ROLES.includes(l.role)) bad('roles', `line "${l.id}" has role "${l.role}"; use ${ROLES.join(' · ')}`);
  const order = L.map(l => l.role), first = r => order.indexOf(r), last = r => order.lastIndexOf(r);
  test('order', first('hook') === 0 && last('ending') === L.length - 1 && first('solved') > 0 && first('twist') === last('solved') + 1 && first('ending') > last('twist'),
    order.filter((r, i) => r !== order[i - 1]).join(' → '), `must run hook → … → solved → twist → … → ending, twist straight after solved (is ${order.join(' ')})`);
  if (first('hook') < 0 || first('solved') < 0 || first('twist') < 0 || first('ending') < 0) return out;
  // start
  const h = p.hook || {}, hl = L[0], hookEnd = hl.t1;
  test('start: one device', h.type in HOOKS, `${h.type}`, `plan.hook.type must be one of ${Object.keys(HOOKS).join(' · ')}`);
  test('start: lands in 3 s', hookEnd <= LIMITS.hookEnds, `hook line ends at ${hookEnd.toFixed(2)} s`, `hook line ends at ${hookEnd.toFixed(2)} s, must be ≤ ${LIMITS.hookEnds} s`);
  if (h.type === 'conflict') test('start: the conflict is said', h.a && h.b && has(hl.say, h.a) && has(hl.say, h.b), `"${h.a}" × "${h.b}"`, 'plan.hook.a and .b must both be in the hook line');
  if (h.type === 'visual') test('start: the move is named', !!h.move, h.move, 'plan.hook.move: what moves, in one line');
  if (h.type === 'gap') { const q = one(h.paid); test('start: the gap is paid', h.missing && q && q.t0 > hookEnd, `"${h.missing}" → paid by "${h.paid}" at ${q?.t0.toFixed(1)} s`, 'plan.hook.missing and .paid (the id of a later line that finishes it)'); }
  const second = L.find(l => l.role !== 'hook'); test('start: a reason to stay by 10 s', second.t0 <= LIMITS.turnBy, `first new thing at ${second.t0.toFixed(1)} s`, `nothing but hook until ${second.t0.toFixed(1)} s`);
  // the first three seconds: something happens, the answer is given, nothing is announced
  const c0 = p.cut || {}; test('start: the first cut', c0.kind in CUTS && c0.what && c0.at <= LIMITS.cutBy, `${c0.kind}, by ${c0.at} s: ${c0.what}`, `plan.cut: .kind (${Object.keys(CUTS).join(' · ')}), .what happens, .at (seconds, ≤ ${LIMITS.cutBy})`);
  const an = p.answer || {}, when = an.says ? saidBy(L, an.says) : null, why = one(an.by);
  test('start: the answer comes first', an.question && when != null && when <= LIMITS.answerBy, `"${an.question}" → "${an.says}" by ${when?.toFixed(1)} s`, when == null ? 'plan.answer: .question (what the title makes them ask) and .says (the answer, in words that are spoken)' : `"${an.says}" is only said by ${when.toFixed(2)} s; the title's question is answered within ${LIMITS.answerBy} s, the reason comes later`);
  test('start: a reason to watch on', an.later && why && why.t0 > LIMITS.answerBy, `${an.later} → "${an.by}" at ${why?.t0.toFixed(1)} s`, 'plan.answer: .later (what the answer leaves open: how, why, is it true) and .by (the id of the line that gives it, after 3 s)');
  const warm = L.filter(l => l.t0 < LIMITS.stallFor).map(l => [l.id, l.say.match(STALL[lang] || STALL.en)?.[0]]).filter(x => x[1]); test('start: no announcing', !warm.length, `nothing said about the video itself in ${LIMITS.stallFor} s`, warm.map(x => `${x[0]}: "${x[1]}"`).join(' | ') + ' (say the thing, not that you will say it)');
  // twist
  const tw = by('twist')[0], so = by('solved').at(-1), at = tw.t0 / D;
  test('twist: where all looks solved', tw.t0 - so.t1 <= LIMITS.solvedToTwist, `solved ends ${so.t1.toFixed(1)} s, twist ${tw.t0.toFixed(1)} s`, `${(tw.t0 - so.t1).toFixed(1)} s between solved and twist`);
  test('twist: placed', at >= LIMITS.twistFrom && at <= LIMITS.twistTo, `at ${(at * 100).toFixed(0)} % of the film`, `at ${(at * 100).toFixed(0)} %; keep it in ${LIMITS.twistFrom * 100}–${LIMITS.twistTo * 100} %`);
  test('twist: overturns a belief', p.twist?.belief && p.twist?.truth && p.twist.belief !== p.twist.truth, `"${p.twist?.belief}" → "${p.twist?.truth}"`, 'plan.twist.belief (what the solved line let them think) and .truth');
  // ending
  const e = p.ending || {}, el = L.at(-1), endSay = by('ending').map(l => l.say).join(' ');
  test('ending: one device', e.type in ENDINGS, `${e.type}`, `plan.ending.type must be one of ${Object.keys(ENDINGS).join(' · ')}`);
  if (e.type === 'mirror') { const core = plain(e.line || hl.say); test('ending: the first line comes back', has(hl.say, core) && has(endSay, core) && e.then && e.now && e.then !== e.now, `"${core}": ${e.then} → ${e.now}`, 'the hook\'s words (plan.ending.line) must be in the ending word for word, with .then and .now'); }
  if (e.type === 'catharsis') test('ending: closes the promise', !!e.closes && !/\?\s*$/.test(el.say), e.closes, 'plan.ending.closes, and the last line is not a question');
  if (e.type === 'cliffhanger') test('ending: opens the next one', !!e.next, e.next, 'plan.ending.next: the video it makes them want');
  // the four questions
  const q = p.asks || {}, said = (id, name) => { const l = one(id); return !l ? `plan.asks.${name}.line must be the id of a line` : l.role === 'hook' ? `the hook cannot be the line for "${name}"` : ''; };
  const early = L.filter(l => l.t0 < LIMITS.turnBy).map(l => l.say).join(' '), k = q.known || {};
  test('asks: known to many', k.narrow && k.wide && k.narrow !== k.wide && k.anchor && has(early, k.anchor), `"${k.narrow}" → "${k.wide}", by way of "${k.anchor}"`, 'plan.asks.known: write the topic narrow and wide, and say `anchor` (a thing everybody knows) in the first 10 s');
  const u = q.useful || {}, uw = said(u.line, 'useful'); test('asks: useful', u.take && !uw, `"${u.take}" in "${u.line}"`, uw || 'plan.asks.useful.take: what would make them save it or send it');
  const d = q.today || {}, dw = said(d.line, 'today'); test('asks: doable today', d.act && d.needs && !dw, `${d.act} (needs: ${d.needs}) in "${d.line}"`, dw || 'plan.asks.today: .act, and .needs (only things they already have)');
  const s = q.simple || {}, slen = LIMITS.sentence[lang] || LIMITS.sentence.en, rlen = LIMITS.retell[lang] || LIMITS.retell.en, hard = HARD[lang] || HARD.en, knots = [];
  for (const l of L) { for (const x of l.say.split(/(?<=[.?!])\s+/)) { const n = x.split(/\s+/).filter(Boolean).length; if (n > slen) knots.push(`${l.id}: ${n} words in one sentence (≤ ${slen})`); } const m = l.say.match(hard); if (m && !Object.keys(s.terms || {}).some(t => l.say.includes(t) && s.terms[t])) knots.push(`${l.id}: "${m[0]}" (say it plainly, or explain it in plan.asks.simple.terms)`); }
  if (!s.retell || s.retell.length > rlen) knots.push(`plan.asks.simple.retell: the whole film in one sentence of ≤ ${rlen} characters`);
  test('asks: simple', !knots.length, `"${s.retell}"`, knots.join(' | '));
  // one detail others left out; a reel that can still be found next year; a product that keeps out of the way
  const de = p.detail || {}, dl = one(de.line); test('detail: one others left out', de.fact && de.how in HOW && dl && dl.role !== 'hook' && (de.how !== 'tried' || de.proof) && (de.how === 'tried' || dl.source), `"${de.fact}" in "${de.line}" (${HOW[de.how]}${de.proof ? ': ' + de.proof : ''})`, de.how === 'tried' && !de.proof ? 'plan.detail.proof: who tried it and when; if nobody did, it is "read" or "counted"' : `plan.detail: .fact, .line (a later line, with its source), .how (${Object.keys(HOW).join(' · ')})`);
  const fi = p.find || {}, fw = words(fi.search || ''), inIt = words([film.title, ...L.map(l => l.say)].join(' ')), lost = fw.filter(w => !inIt.some(x => x.startsWith(w))), old = L.map(l => [l.id, l.say.match(DATED[lang] || DATED.en)?.[0]]).filter(x => x[1]);
  test('lasts: can be searched for', fw.length && !lost.length, `"${fi.search}"`, fw.length ? `never said nor in the title: ${lost.join(', ')}` : 'plan.find.search: what someone who needs this would type');
  test('lasts: nothing that dates it', !old.length, 'no "these days", no trend', old.map(x => `${x[0]}: "${x[1]}"`).join(' | '));
  if (p.promo) { const pl = [].concat(p.promo.line || []).map(one), share = pl.reduce((n, l) => n + (l ? l.t1 - l.t0 : 0), 0) / D; test('promo: late, short, one hit', p.promo.what && pl.length && pl.every(l => l && l.role !== 'hook' && l.t0 > LIMITS.answerBy) && share <= LIMITS.promoShare, `${p.promo.what}: ${(share * 100).toFixed(0)} % of the film`, `plan.promo: .what, .line (never the hook, after ${LIMITS.answerBy} s), at most ${LIMITS.promoShare * 100} % of the film (is ${(share * 100).toFixed(0)} %)`); }
  // choice, words, facts
  test('three starts and three endings were written', ['conflict', 'visual', 'gap'].every(k => p.tried?.hooks?.[k]) && ['catharsis', 'cliffhanger', 'mirror'].every(k => p.tried?.endings?.[k]), 'all six in plan.tried', 'plan.tried.hooks / .endings: write one of each before choosing');
  const cap = LIMITS.capChars[lang] || LIMITS.capChars.en, cps = LIMITS.cps[lang] || LIMITS.cps.en, long = [], fast = [], off = [];
  for (const l of L) { for (const c of l.caps) { const n = plain(c.text).length; if (n > cap) long.push(plain(c.text)); if (n / Math.max(.05, c.t1 - c.t0) > cps) fast.push(`${plain(c.text)} (${(n / (c.t1 - c.t0)).toFixed(0)}/s)`); } if (l.cap && l.capWords !== l.words.length) off.push(`${l.id}: ${l.capWords} caption words, ${l.words.length} spoken`); }
  test('captions: a phrase at a time', !long.length, `≤ ${cap} characters`, `too long: ${long.join(' | ')}`);
  test('captions: readable', !fast.length, `≤ ${cps} characters a second`, `too fast: ${fast.join(' | ')}`);
  test('captions: the words spoken', !off.length, 'every caption word is a spoken word', off.join(' | '));
  const nums = L.filter(l => NUMBER.test(l.say) && !l.source && !l.nofact); test('facts: sourced', !nums.length, 'every line with a number names its source', `no source on: ${nums.map(l => l.id).join(', ')} (add source: "…", or nofact: true if it claims nothing)`);
  test('length', D >= LIMITS.min && D <= LIMITS.max, `${D.toFixed(1)} s`, `${D.toFixed(1)} s; keep ${LIMITS.min}–${LIMITS.max} s`);
  return out;
}
