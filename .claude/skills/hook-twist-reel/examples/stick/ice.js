// The hero of 「Ice Cube」: a block of ice with a key frozen in it, its puddle, and its shards. Canvas 2D, drawn from a turning box.
import { TAU, E, clamp, lerp, seg, hash, mix, alpha } from '../../lib/kit.js';
import { noise } from '../../lib/principles.js';
const P = .5, CP = Math.cos(P), SP = Math.sin(P);

export function key(k, x, y, s, r = 0, { tint = 0, shine = 0, big = 0 } = {}) {
  k.at(x, y, r, s / 150, g => {
    const body = tint ? alpha('#ffd35a', 1 - tint * .35) : '#ffd35a', part = () => { g.beginPath(); g.arc(0, -78, 62, 0, TAU); g.moveTo(28, -78); g.arc(0, -78, 28, 0, TAU, true); g.rect(-13, -22, 26, 190); g.rect(8, 98, 48, 24); g.rect(8, 140, 36, 26); };
    if (big) { g.save(); g.translate(10, 14); part(); g.fillStyle = 'rgba(90,20,0,.28)'; g.fill('nonzero'); g.restore(); }
    part(); g.fillStyle = body; g.fill(); g.save(); part(); g.clip(); g.fillStyle = 'rgba(190,96,0,.55)'; g.beginPath(); g.arc(9, -70, 62, 0, TAU); g.arc(-3, -84, 62, 0, TAU, true); g.fill(); g.fillRect(4, -20, 9, 200); g.fillRect(8, 114, 50, 8); g.fillRect(8, 158, 40, 8); g.fillStyle = 'rgba(255,250,215,.9)'; g.fillRect(-10, -20, 6, 186); g.beginPath(); g.arc(0, -78, 55, 2.5, 4.5); g.arc(0, -78, 48, 4.5, 2.5, true); g.fill();
    if (shine > 0 && shine < 1) { g.fillStyle = 'rgba(255,255,255,.8)'; g.translate(lerp(-190, 190, shine), 0); g.rotate(.5); g.fillRect(-16, -260, 32, 560); } g.restore();
  });
}
export function puddle(k, x, y, r, t, c) {
  const g = k.g, ring = q => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = TAU * i / 48, w = r * q * (1 + .07 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5 + 2.2)); g.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w * .27); } g.closePath(); };
  ring(1); g.fillStyle = alpha(c, .36); g.fill(); g.lineWidth = 5; g.strokeStyle = alpha('#ffffff', .55); g.stroke(); ring(.9); g.save(); g.clip(); g.fillStyle = alpha('#ffffff', .22); g.beginPath(); g.ellipse(x - r * .3, y - r * .1, r * .6, r * .08, 0, 0, TAU); g.fill(); g.restore();
}
// x, y: the middle of the base on the ground. s: side in px. h: height in sides. melt 0..1 rounds and slumps it.
export function ice(k, { x, y, s, h = 1, yaw = .62, rot = 0, melt = 0, t = 0, field = '#f0523a', key: hasKey = 1, crack = 0, glint = 0, frost = 0, small = 0, body = null }) {
  const g = k.g, c = Math.cos(yaw), q = Math.sin(yaw), hw = s / 2 * (.86 - .1 * melt), hh = s * h * .86, slump = 1 + melt * .16;
  const pr = (X, Y, Z) => { const m = lerp(slump, 1 - melt * .12, clamp(Y / hh)); X *= m; Z *= m; return [(X * c - Z * q), -Y * CP + (X * q + Z * c) * SP]; };
  const B = [[-hw, -hw], [hw, -hw], [hw, hw], [-hw, hw]].map(([a, b]) => ({ a, b, lo: pr(a, 0, b), hi: pr(a, hh, b), z: a * q + b * c })), order = [...B].sort((a, b) => b.z - a.z), front = order[0], i = B.indexOf(front), L = B[(i + 1) % 4], R = B[(i + 3) % 4], back = B[(i + 2) % 4], [l, r] = L.lo[0] < R.lo[0] ? [L, R] : [R, L];
  const rad = s * (.05 + melt * .16), lit = body || '#a9dcfa', tone = (m, a) => alpha(mix(field, lit, m), a);
  const faces = [{ p: [l.lo, front.lo, front.hi, l.hi], kind: 'l' }, { p: [front.lo, r.lo, r.hi, front.hi], kind: 'r' }, { p: [l.hi, front.hi, r.hi, back.hi], kind: 't' }], sil = [l.lo, front.lo, r.lo, r.hi, back.hi, l.hi];
  g.save(); g.translate(x, y); g.rotate(rot); g.translate(0, -(front.lo[1]) * .42);
  // body: what is behind shows through, colder and brighter
  k.poly(sil, rad); g.save(); g.clip(); g.fillStyle = tone(.8, .97); g.fillRect(-s, -s * 3, s * 2, s * 4);
  const light = g.createLinearGradient(l.lo[0], back.hi[1], r.lo[0], front.lo[1]); light.addColorStop(0, 'rgba(255,255,255,.75)'); light.addColorStop(.42, 'rgba(255,255,255,.08)'); light.addColorStop(1, alpha(mix(field, '#0b4f9e', .85), .5)); g.fillStyle = light; g.fillRect(-s, -s * 3, s * 2, s * 4);
  g.lineWidth = s * .012; g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(...back.hi); g.lineTo(...back.lo); g.moveTo(...l.lo); g.lineTo(...back.lo); g.lineTo(...r.lo); g.stroke();
  const mid = [(front.lo[0] + back.lo[0]) / 2, (front.lo[1] + back.hi[1]) / 2 + s * .02], ks = s * .44 * Math.min(1, .35 + h * .65), show = f => { if (hasKey) { g.save(); g.globalAlpha *= hasKey; f(); g.restore(); } };
  for (const f of faces) { // the key, bent by each face it is seen through
    g.save(); k.poly(f.p, f.kind === 't' ? rad * .7 : 0); g.clip(); const [dx, dy, sc, ro] = { l: [-s * .035, s * .03, 1.04, .42], r: [s * .05, -s * .015, .97, .5], t: [s * .01, -s * .1, .86, .36] }[f.kind]; show(() => key(k, mid[0] + dx, mid[1] + dy, ks * sc, ro, { tint: f.kind === 't' ? .8 : .25 }));
    const a = f.p[0], b = f.p[2], gr = g.createLinearGradient(a[0], b[1], b[0], a[1]), st = { l: [.42, .02, .2], r: [.1, .02, 0], t: [.72, .4, .55] }[f.kind]; gr.addColorStop(0, `rgba(255,255,255,${st[0]})`); gr.addColorStop(.55, `rgba(255,255,255,${st[1]})`); gr.addColorStop(1, `rgba(255,255,255,${st[2]})`); g.fillStyle = gr; g.fillRect(-s, -s * 3, s * 2, s * 4); if (f.kind === 'r') { g.fillStyle = alpha(mix(field, '#0b3f86', .7), .24); g.fillRect(-s, -s * 3, s * 2, s * 4); } g.restore();
  }
  // trapped air: a column of bubbles rising through the middle
  for (let n = 0; n < (small ? 12 : 34); n++) { const u = hash(n, 3), bx = mid[0] + (hash(n, 5) - .5) * s * .62, by = lerp(front.lo[1] - s * .1, back.hi[1] + s * .16, u), br = s * (.004 + .011 * hash(n, 7) ** 2); g.fillStyle = `rgba(255,255,255,${.35 + .4 * hash(n, 9)})`; g.beginPath(); g.ellipse(bx, by, br, br * 1.7, 0, 0, TAU); g.fill(); }
  // a soft sheet of light on the left face, and a passing glint
  const bar = (u, w, a) => { const X = lerp(l.lo[0] - s * .2, r.lo[0] + s * .2, u); g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(X, -s * 2.4); g.lineTo(X + w, -s * 2.4); g.lineTo(X + w - s * .7, s * .5); g.lineTo(X - s * .7, s * .5); g.fill(); };
  bar(.62, s * .07, .2); bar(.72, s * .025, .26); if (glint > 0 && glint < 1) { bar(lerp(.1, 1.5, glint), s * .16, .55); bar(lerp(.1, 1.5, glint) + .12, s * .04, .5); }
  if (frost) { const e = g.createRadialGradient(mid[0], mid[1], s * .22, mid[0], mid[1], s * .72); e.addColorStop(0, 'rgba(255,255,255,0)'); e.addColorStop(1, `rgba(255,255,255,${.5 * frost})`); g.fillStyle = e; g.fillRect(-s, -s * 3, s * 2, s * 4); }
  if (crack) cracks(g, front, l, r, s, hh, crack); g.restore();
  // edges: ice reads by its rims
  g.lineJoin = 'round'; g.lineCap = 'round'; const edge = (p, w, a) => { g.lineWidth = s * w; g.strokeStyle = `rgba(255,255,255,${a})`; g.beginPath(); p.forEach((v, n) => n ? g.lineTo(...v) : g.moveTo(...v)); g.stroke(); }, near = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], cut = Math.min(.3, .05 + melt * .3);
  edge([near(l.hi, front.hi, cut), near(front.hi, l.hi, cut)], .022, .95); edge([near(front.hi, r.hi, cut), near(r.hi, front.hi, cut)], .018, .8); edge([near(front.hi, front.lo, cut), near(front.lo, front.hi, cut)], .02, .85);
  k.poly(sil, rad); g.lineWidth = s * .012; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke();
  g.fillStyle = '#fff'; k.poly([near(l.hi, front.hi, .12), near(l.hi, front.hi, .34), near(near(l.hi, front.hi, .34), near(l.lo, front.lo, .34), .1), near(near(l.hi, front.hi, .12), near(l.lo, front.lo, .12), .1)].map(v => [v[0], v[1] + s * .035]), s * .02); g.globalAlpha *= .85 * (1 - melt * .6); g.fill(); g.restore();
}
function cracks(g, front, l, r, s, hh, u) { // from a point on the front edge, branching over both faces
  const o = [front.hi[0], lerp(front.hi[1], front.lo[1], .42)]; g.lineJoin = 'miter'; g.lineCap = 'butt';
  for (let n = 0; n < 9; n++) { const a = TAU * (n + hash(n, 21) * .7) / 9, len = s * (.35 + .55 * hash(n, 22)) * clamp(u * 1.5 - hash(n, 23) * .45); if (len <= 0) continue; let p = o, d = a; const pts = [o]; for (let j = 0; j < 7; j++) { d += (hash(n * 9 + j, 24) - .5) * 1.1; d = lerp(d, a, .35); p = [p[0] + Math.cos(d) * len / 7, p[1] + Math.sin(d) * len / 7]; pts.push(p); if (j === 3) { const b = d + (hash(n, 26) > .5 ? .8 : -.8); g.lineWidth = s * .006; g.strokeStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.moveTo(...p); g.lineTo(p[0] + Math.cos(b) * len * .3, p[1] + Math.sin(b) * len * .3); g.stroke(); } }
    for (const [w, c, ox] of [[.022, 'rgba(255,255,255,.35)', 0], [.009, '#fff', 0], [.005, 'rgba(10,40,90,.55)', s * .008]]) { g.lineWidth = s * w; g.strokeStyle = c; g.beginPath(); pts.forEach((v, j) => j ? g.lineTo(v[0] + ox, v[1] + ox) : g.moveTo(v[0] + ox, v[1] + ox)); g.stroke(); } }
}
// Shards: thrown once, falling under gravity, bouncing and coming to rest on the floor.
export function shards(k, x, y, floor, q, { n = 40, s = 480 } = {}) {
  const g = k.g, G = 3600; for (let i = 0; i < n; i++) { const a = TAU * hash(i, 41), sp = 380 + 1250 * hash(i, 42), sz = s * (.05 + .17 * hash(i, 43) ** 1.6), fl = floor + 110 * (hash(i, 44) - .5); let px = x + Math.cos(a) * s * .5 * Math.sqrt(hash(i, 45)), py = y + Math.sin(a) * s * .5 * Math.sqrt(hash(i, 46)), vx = Math.cos(a) * sp * .8, vy = Math.sin(a) * sp * .7 - 760, tt = q, w = (hash(i, 47) - .5) * 14, ro = hash(i, 48) * TAU, moving = 1;
    for (let b = 0; b < 4; b++) { const disc = vy * vy + 2 * G * (fl - py), hitT = (-vy + Math.sqrt(Math.max(0, disc))) / G; if (tt < hitT) { px += vx * tt; py += vy * tt + G * tt * tt / 2; ro += w * tt; tt = 0; break; } px += vx * hitT; ro += w * hitT; py = fl; vy = -(vy + G * hitT) * .3; vx *= .45; w *= .4; tt -= hitT; if (b === 3) moving = 0; }
    const m = 3 + (hash(i, 49) * 3 | 0), pts = Array.from({ length: m }, (_, j) => { const A = TAU * (j + .7 * hash(i * 7 + j, 50)) / m, R = sz * (.55 + .5 * hash(i * 5 + j, 51)); return [Math.cos(A) * R, Math.sin(A) * R]; }), hgt = clamp((fl - py) / 500);
    g.fillStyle = `rgba(60,10,0,${.2 * (1 - hgt)})`; g.beginPath(); g.ellipse(px + 8, fl + sz * .32, sz * .8, sz * .2, 0, 0, TAU); g.fill();
    k.at(px, py, ro, 1, () => { k.poly(pts, sz * .06); const gr = g.createLinearGradient(-sz, -sz, sz, sz); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(190,228,250,.62)'); gr.addColorStop(1, 'rgba(120,180,225,.72)'); g.fillStyle = gr; g.fill(); g.lineWidth = 3.5; g.strokeStyle = 'rgba(255,255,255,.95)'; g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(...pts[0]); g.lineTo(0, 0); g.lineTo(...pts[1]); g.moveTo(0, 0); g.lineTo(...pts[2]); g.stroke(); });
  }
}
