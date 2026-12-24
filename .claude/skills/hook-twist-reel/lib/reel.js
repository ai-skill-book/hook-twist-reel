// hook-twist-reel · reel.js — the engine. reel(film) plays a film on <canvas id="film">: every frame is seek(t).
// The role of the line being spoken drives the page: captions, the flip at the twist, the sound's shape, the checks.
import { timeline, lint, plain, words } from './plan.js';
import { Kit, W, H, E, clamp, lerp, seg, pop, hash, alpha } from './kit.js';
import { score } from './sound.js';

const Q = new URLSearchParams(location.search), here = import.meta.url;
const face = (f, w) => new FontFace('Pretendard', `url(${new URL('fonts/' + f, here)})`, { weight: String(w) });

export async function reel(film) {
  const cv = document.getElementById('film'), scale = +(Q.get('scale') || 1), FPS = film.fps || 30;
  cv.width = W * scale; cv.height = H * scale; const g = cv.getContext('2d', { willReadFrequently: Q.has('render') });
  document.title = film.title; if (film.lang) document.documentElement.lang = film.lang;
  if (film.voice === undefined) film.voice = await fetch('voice.json').then(r => r.ok ? r.json() : null).catch(() => null);
  const fonts = await Promise.all([face('Pretendard-Black.subset.otf', 900), face('Pretendard-Bold.subset.otf', 700)].map(f => f.load())); fonts.forEach(f => document.fonts.add(f));
  const tl = timeline(film), D = tl.dur, L = tl.lines, k = new Kit(g);
  const line = id => { const l = L.find(l => l.id === id); if (!l) throw Error(`no line "${id}"`); return l; };
  const T = {
    dur: D, lines: L, line, at: id => line(id).t0, end: id => line(id).t1,
    // The moment a word (or phrase) is said: T.cue('fix', 'freezer'). `n` picks the n-th time it is said in that line.
    cue(id, phrase, n = 0) { const l = line(id), ws = l.words.map(w => words(w[0]).join('')), p = phrase.split(/\s+/).map(w => words(w).join('')); for (let i = 0; i <= ws.length - p.length; i++) if (p.every((q, j) => ws[i + j] === q || (film.lang === 'ko' && ws[i + j].startsWith(q))) && n-- === 0) return l.words[i][1]; throw Error(`cue: "${phrase}" is not said in "${id}" (${l.say})`); },
    twist: L.find(l => l.role === 'twist')?.t0 ?? D, solved: L.findLast(l => l.role === 'solved')?.t1 ?? D, ending: L.find(l => l.role === 'ending')?.t0 ?? D,
  };
  const scene = film.scene(T, k); let sfx = null; const cues = () => sfx ||= (film.sfx ? film.sfx(T) : []);
  // grain: a few fixed tiles, one per frame
  const tiles = Array.from({ length: 4 }, (_, n) => { const c = new OffscreenCanvas(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256); for (let i = 0; i < 65536; i++) { const v = 128 + (hash(i, 7 + n) + hash(i, 31 + n) - 1) * 150; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); return c; });
  const cap = { y: 1440, size: film.lang === 'ko' ? 100 : 98, ...(film.caption || {}) };

  function captions(t) {
    let c = null, l = null; for (const q of L) for (const p of q.caps) if (t >= p.t0 - .04 && t < p.t1) { c = p; l = q; } if (!c) return;
    const S = { ink: '#ffffff', mark: '#ffe14a', edge: 'rgba(0,0,0,.0)', ...(scene.caption?.(t, l) || {}) }, a = seg(t, c.t0 - .04, c.t0 + .1), s = .93 + .07 * pop(t, c.t0 - .04, .26, 1.4);
    const parts = c.text.split(/(\*[^*]+\*)/).filter(Boolean); let size = cap.size; g.save(); k.font(size); g.letterSpacing = `${-.022 * size}px`; let w = g.measureText(plain(c.text)).width; if (w > 860) { size *= 860 / w; w = 860; k.font(size); g.letterSpacing = `${-.022 * size}px`; }
    g.translate(W / 2 - 30, cap.y); g.scale(s, s); g.globalAlpha = E.out(a);
    if (S.box) { g.fillStyle = S.box; k.rect(-w / 2 - 34, -size * .98, w + 68, size * 1.36, 20); g.fill(); }
    let x = -w / 2; for (const p of parts) { const m = p[0] === '*', s2 = plain(p); k.font(size); g.letterSpacing = `${-.022 * size}px`; const pw = g.measureText(s2).width; k.text(s2, x, 0, size, m ? S.mark : S.ink, { align: 'left', track: -.022, tag: 'caption' }); x += pw; }
    g.restore();
  }
  function draw(t) {
    t = clamp(t, 0, D - 1e-4); k.texts = []; g.setTransform(scale, 0, 0, scale, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
    g.save(); scene.draw(t); g.restore(); captions(t);
    if (film.credit) k.text(film.credit, 70, 214, 26, scene.creditInk?.(t) || 'rgba(255,255,255,.72)', { align: 'left', w: 700, track: 0, tag: 'credit' });
    const f = Math.round(t * FPS); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = Q.has('nograin') ? 0 : film.grain ?? .13; const p = g.createPattern(tiles[f % 4], 'repeat'); p.setTransform(new DOMMatrix([1.5, 0, 0, 1.5, Math.floor(hash(f, 3) * 256), Math.floor(hash(f, 5) * 256)])); g.fillStyle = p; g.fillRect(0, 0, W, H); g.restore();
    window.__t = t;
  }
  Object.assign(window, {
    DURATION: D, FPS, SIZE: [W, H], seek: async t => { draw(t); }, renderAt: draw,
    filmInfo: () => ({ title: film.title, lang: film.lang || 'en', dur: D, fps: FPS, plan: film.plan, spoken: L.every(l => l.spoken), lines: L, twist: T.twist, solved: T.solved, ending: T.ending, sfx: cues(), music: film.music || {} }),
    lintFilm: () => lint(film, tl), frameTexts: () => k.texts, fontsOk: () => fonts.every(f => f.status === 'loaded'),
  });
  draw(+(Q.get('t') || 0)); window.__ready = true;
  if (Q.has('render') || Q.has('t')) return;

  // live player: click / space plays with the code's own music and effects (the voice is only in the MP4)
  let t = 0, on = true, prev = performance.now(), ac = null, src = null, buf = null;
  const sound = () => { src?.stop(); src = null; if (!ac || !on) return; if (!buf) { const m = score({ dur: D, lines: L, twist: T.twist, ending: T.ending, plan: film.plan, sfx: cues(), music: film.music, voice: false }); buf = ac.createBuffer(1, m.length, 32000); buf.copyToChannel(m, 0); } src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination); src.start(0, t); };
  const hint = document.getElementById('hint'); const say = s => { if (hint) hint.textContent = s; };
  say('♪ click for sound');
  const toggle = () => { if (!ac) { ac = new AudioContext({ sampleRate: 32000 }); on = true; t = 0; say(''); } else on = !on; sound(); };
  cv.addEventListener('click', toggle);
  addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); toggle(); } const j = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (j) { t = clamp(t + j, 0, D); sound(); } const r = { 1: 0, 2: T.solved - 2, 3: T.twist - .3, 4: T.ending - .3 }[e.key]; if (r != null) { t = Math.max(0, r); sound(); } });
  const loop = n => { const dt = Math.min(.1, (n - prev) / 1000); prev = n; if (on) { t += dt; if (t >= D) { t = 0; sound(); } draw(t); } requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
