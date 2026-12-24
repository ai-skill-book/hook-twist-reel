// hook-twist-reel · kit.js — drawing helpers on a 1080×1920 canvas. Pure functions of their arguments.
import { clamp, lerp, E, smooth } from './principles.js';
export { clamp, lerp, E, smooth };
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const hash = (i, s = 1) => { let x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
export const seg = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
export const ramp = (t, a, d, e = E.inOut) => e(seg(t, a, a + d));
// Overshoots and settles: 0 before a, 1 after. The pop-in for anything with weight.
export const pop = (t, a, d = .5, k = 1.7) => { const u = seg(t, a, a + d) - 1; return t < a ? 0 : 1 + (k + 1) * u * u * u + k * u * u; };
// A hit: 0 → 1 at once, then decays (shake, flash).
export const hit = (t, a, d = .35) => t < a ? 0 : Math.exp(-(t - a) / d * 3.2);
export const rgb = c => Array.isArray(c) ? c : c[0] === 'r' ? c.match(/[\d.]+/g).slice(0, 3).map(Number) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, u) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], u))).join(',')})`; };
export const alpha = (c, a) => `rgba(${rgb(c).join(',')},${a})`;

export class Kit {
  constructor(g) { this.g = g; this.texts = []; }
  save(f) { const g = this.g; g.save(); f(g); g.restore(); }
  at(x, y, r, s, f) { const g = this.g; g.save(); g.translate(x, y); if (r) g.rotate(r); if (Array.isArray(s)) g.scale(s[0], s[1]); else if (s !== 1) g.scale(s, s); f(g); g.restore(); }
  // The field: one colour, lit from the upper left. `floor` (y) gives it a ground.
  field(c, { light = .16, dark = .3, cx = 420, cy = 620, floor = 0 } = {}) {
    const g = this.g; g.fillStyle = mix(c, c, 0); g.fillRect(-60, -60, W + 120, H + 120);
    let q = g.createRadialGradient(cx, cy, 60, cx, cy, 1250); q.addColorStop(0, `rgba(255,255,255,${light})`); q.addColorStop(.45, 'rgba(255,255,255,0)'); q.addColorStop(1, `rgba(0,0,0,${dark})`);
    g.fillStyle = q; g.fillRect(-60, -60, W + 120, H + 120);
    if (floor) { q = g.createLinearGradient(0, floor, 0, floor + 420); q.addColorStop(0, 'rgba(0,0,0,.13)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-60, floor, W + 120, H - floor + 60); }
  }
  // A cast shadow on the ground: tight at the contact, wide and faint further out.
  shadow(x, y, w, h, a = .4) { const g = this.g; for (const [k, o] of [[1.5, .35], [1.12, .5], [.86, .7]]) { g.save(); g.translate(x, y); g.scale(w * k / 2, h * k / 2); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(0,0,0,${a * o})`); q.addColorStop(.55, `rgba(0,0,0,${a * o * .55})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } }
  // A polygon with rounded corners (r per corner or one).
  poly(pts, r = 0) { const g = this.g, n = pts.length; g.beginPath(); for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(Array.isArray(r) ? r[i] : r, la / 2, lc / 2), s = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], e = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q]; i ? g.lineTo(...s) : g.moveTo(...s); g.quadraticCurveTo(b[0], b[1], ...e); } g.closePath(); }
  rect(x, y, w, h, r = 0) { this.g.beginPath(); this.g.roundRect(x, y, w, h, r); }
  line(pts, w, c, u = 1, { cap = 'round' } = {}) { // a polyline drawn on to fraction u; returns the pen's point
    const g = this.g; let L = 0; const d = pts.map((p, i) => i ? (L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0), to = L * clamp(u); let e = pts[0];
    g.lineWidth = w; g.strokeStyle = c; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) { if (d[i] <= to) { g.lineTo(...pts[i]); e = pts[i]; } else { const q = (to - d[i - 1]) / (d[i] - d[i - 1] || 1); e = [lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]; g.lineTo(...e); break; } }
    if (u > 0) g.stroke(); return e;
  }
  font(size, w = 900) { this.g.font = `${w} ${size}px Pretendard`; }
  // Text on the picture. Registered, so the check can test size, overlap and the safe zone.
  text(s, x, y, size, c, { align = 'center', w = 900, u = 1, a = 1, track = -.02, box = null, tag = 'art' } = {}) {
    const g = this.g; if (a <= 0 || u <= 0) return 0; g.save(); this.font(size, w); g.letterSpacing = `${track * size}px`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.globalAlpha *= a;
    const tw = g.measureText(s).width, x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
    if (box) { g.fillStyle = box; this.rect(x0 - size * .34, y - size * 1.02, (tw + size * .68), size * 1.36, size * .22); g.fill(); }
    if (u < 1) { g.beginPath(); g.rect(x0 - 20, y - size * 1.3, (tw + 40) * u, size * 1.8); g.clip(); }
    const m = g.getTransform(), k = g.canvas.width / W; g.fillStyle = c; g.fillText(s, x, y);
    if (g.globalAlpha > .5) { const P = (px, py) => [(m.a * px + m.c * py + m.e) / k, (m.b * px + m.d * py + m.f) / k], q = [P(x0, y - size * .74), P(x0 + tw, y - size * .74), P(x0, y + size * .06), P(x0 + tw, y + size * .06)], xs = q.map(v => v[0]), ys = q.map(v => v[1]); this.texts.push({ s, tag, size: size * Math.hypot(m.a, m.b) / k, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }); }
    g.restore(); return tw;
  }
  // The mark that says "solved": a tick drawn on with a hit.
  check(x, y, s, c, u, w = .2) { return this.line([[x - s * .5, y + s * .02], [x - s * .12, y + s * .4], [x + s * .56, y - s * .42]], s * w, c, u); }
  // Streaks thrown out of a hit, all round or (up) only above it, so none lands in the caption.
  burst(x, y, u, c, { n = 12, r0 = 90, r1 = 260, w = 12, seed = 1, up = 0 } = {}) { if (u <= 0 || u >= 1) return; const g = this.g, e = E.out(u); g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = up ? -Math.PI * (i + .2 + hash(i, seed) * .6) / n : TAU * (i + hash(i, seed) * .6) / n, l = .6 + hash(i, seed + 3) * .6, a0 = lerp(r0, r1 * l, Math.max(0, e * 1.25 - .25)), a1 = lerp(r0, r1 * l, e) + 8; g.lineWidth = w * (1 - u) + .5; g.beginPath(); g.moveTo(x + Math.cos(a) * a0, y + Math.sin(a) * a0); g.lineTo(x + Math.cos(a) * a1, y + Math.sin(a) * a1); g.stroke(); } }
}
