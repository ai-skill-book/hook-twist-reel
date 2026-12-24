// 「마흔두 번」 — the starter: 7 lines, ~28 s, Korean. hook: gap (it reaches the moon; how?) · ending: catharsis.
import { W, TAU, E, clamp, lerp, seg, ramp, pop, hit, hash, mix } from '../lib/kit.js';
import { noise } from '../lib/principles.js';

const TEAL = '#0d6b66', PINK = '#ff7a66', NIGHT = '#1c1f5e', PAPER = '#fff8e6', INK = '#16201f', GY = 1225;

export default {
  title: '종이를 마흔두 번 접으면', lang: 'ko', fps: 30, tail: 1.3, credit: 'jungrok5.github.io/motion-skills',
  voiceAs: { name: 'M2', speed: 1.1 }, music: { bpm: 120, root: 43 },
  plan: {
    topic: '종이접기로 보는 두 배의 힘', audience: '숫자가 어려운 사람',
    hook: { type: 'gap', missing: '종이가 어떻게 달까지 가는지', paid: 'moon' },
    cut: { kind: 'impact', what: '종이가 탁 내려앉아 바로 접히기 시작한다', at: .16 },
    answer: { question: '종이를 마흔두 번 접으면 어떻게 될까?', says: '달에 닿습니다', later: '종이가 어떻게 달까지 가는지, 정말 되는지', by: 'moon' },
    detail: { fact: '1.2 km짜리 휴지도 열두 번에서 막혔다', line: 'stuck', how: 'read' },
    find: { search: '종이 마흔두 번 접으면' },
    twist: { belief: '마흔두 번 접으면 달에 닿는다', truth: '1.2 km짜리 휴지도 열두 번에서 막혔다' },
    ending: { type: 'catharsis', closes: '왜 막히는지, 달까지 몇 번이 남았는지 모두 답한다' },
    asks: {
      known: { narrow: '지수 증가와 종이접기의 한계', wide: '누구나 한 번쯤 해 본 종이접기', anchor: '종이' },
      useful: { take: '친구에게 바로 해 볼 수 있는 장난', line: 'try' },
      today: { act: '아무 종이나 꺼내 친구에게 접어 보라고 한다', needs: '종이 한 장', line: 'try' },
      simple: { retell: '종이를 42번 접으면 달까지 간대. 근데 진짜로는 금방 막혀.', terms: {} },
    },
    tried: {
      hooks: { conflict: '달까지 가는 데 필요한 건 종이 한 장입니다.', visual: '종이 한 장이 접히고 접혀 빌딩보다 높아진다.', gap: '종이를 마흔두 번 접으면, 달에 닿습니다.' },
      endings: { catharsis: '달까지는, 서른 번 남았습니다.', cliffhanger: '그런데 백세 번을 접으면, 이야기가 달라집니다.', mirror: '종이를 마흔두 번 접으면, 달에 닿습니다. 접을 수만 있다면.' },
    },
  },
  lines: [
    { id: 'hook', role: 'hook', say: '종이를 마흔두 번 접으면, 달에 닿습니다.', cap: ['종이를', '*마흔두 번* 접으면,', '*달에 닿습니다.*'], gap: .35, source: '0.1 mm × 2^42 = 439,805 km; mean distance to the Moon 384,400 km (NASA)' },
    { id: 'mug', role: 'build', say: '접을 때마다 두께는 두 배. 열 번이면 머그컵 높이입니다.', cap: ['접을 때마다', '두께는 *두 배.*', '*열 번*이면', '머그컵 높이입니다.'], gap: .2, source: '0.1 mm × 2^10 = 10.2 cm' },
    { id: 'tower', role: 'build', say: '스물세 번이면, 세상에서 가장 높은 빌딩을 넘습니다.', cap: ['*스물세 번*이면,', '세상에서', '가장 높은 빌딩을', '*넘습니다.*'], gap: .2, source: '0.1 mm × 2^23 = 839 m; Burj Khalifa 828 m (CTBUH)' },
    { id: 'moon', role: 'solved', say: '그래서 마흔두 번이면, 정말 달에 닿습니다.', cap: ['그래서', '*마흔두 번*이면,', '*정말 달에* 닿습니다.'], gap: .8, source: '0.1 mm × 2^42 = 439,805 km; mean distance to the Moon 384,400 km (NASA)' },
    { id: 'stuck', role: 'twist', say: '그런데 실제로는, 1.2킬로미터짜리 휴지도 열두 번에서 막혔습니다.', cap: ['그런데 실제로는,', '1.2킬로미터짜리', '휴지도', '*열두 번*에서', '*막혔습니다.*'], gap: .3, source: 'Britney Gallivan, 2002: 12 folds, about 4,000 ft (1.2 km) of toilet paper' },
    { id: 'try', role: 'recap', say: '아무 종이나 꺼내, 친구에게 접어 보라고 하세요. 금방 막힙니다.', cap: ['아무 종이나 꺼내,', '*친구에게*', '접어 보라고 하세요.', '*금방 막힙니다.*'], gap: .25 },
    { id: 'end', role: 'ending', say: '두께가 두 배면, 길이는 절반이니까요. 달까지는, 서른 번 남았습니다.', cap: ['두께가 *두 배면,*', '길이는 *절반*이니까요.', '달까지는,', '*서른 번* 남았습니다.'], gap: .2, source: '42 − 12 = 30' },
  ],
  sfx: T => [[.16, 'thud', .9, 1.2], [T.cue('hook', '달에'), 'whoosh', .5, .8], ...folds(T).map((t, i) => [t, 'whoosh', .45, 1.2 + i * .1]), ...folds(T).map((t, i) => [t + .26, 'tick', 1, .6 + i * .08]), [T.cue('mug', '열'), 'thud', .9], [T.at('tower') - .1, 'riser', .7, 1.1], [T.cue('tower', '넘습니다'), 'thud', 1], [T.at('moon') - .05, 'riser', .8, 1.5], [T.cue('moon', '달에') + .1, 'ding', 1.2], [T.twist - .5, 'stop', 1], [T.twist, 'thud', 1.2], [T.cue('stuck', '막혔습니다'), 'thud', 1.3, .8], ...tries(T).map((t, i) => [t, 'whoosh', .4, 1.2 + i * .1]), ...tries(T).slice(0, -1).map((t, i) => [t + .26, 'tick', 1, .6 + i * .08]), [T.cue('try', '막힙니다'), 'thud', .5, .8], [T.cue('end', '두') , 'thud', .6], [T.cue('end', '절반'), 'thud', .8, .8], [T.cue('end', '서른'), 'ding', 1, 1.2]],
  scene(T, k) {
    const g = k.g, F = folds(T), tA = T.at('mug') - .08, tB = T.at('tower') - .08, tC = T.at('moon') - .08, tw = T.twist, tT = T.at('try') - .05, tK = T.cue('try', '막힙니다'), tE = T.at('end') - .05, tL = T.cue('hook', '달에'), t10 = T.cue('mug', '열'), tOver = T.cue('tower', '넘습니다'), tM = T.cue('moon', '달에') + .1, t12 = T.cue('stuck', '열두'), tX = T.cue('stuck', '막혔습니다'), t2 = T.cue('end', '두'), tH = T.cue('end', '절반'), t30 = T.cue('end', '서른');
    const count = (n, t, t0, c = PAPER, x = 80, y = 455) => { const s = 1 + .16 * hit(t, t0, .2); k.at(x, y, 0, s, () => { const w = k.text(String(n), 0, 0, 230, c, { align: 'left' }); k.text('번', w + 18, 0, 84, c, { align: 'left' }); }); };
    // one sheet, folded over and over: the far half swings across, the camera moves in so it keeps its size
    const sheet = (t, x, y, F = folds(T), stop = 1e9) => { let i = -1; F.forEach((a, n) => { if (t >= a) i = n; }); const u = i < 0 ? 0 : i === F.length - 1 && stop < 1e9 ? .3 * Math.abs(Math.sin(seg(t, F[i], stop + .9) * Math.PI * 3)) : E.inOut(seg(t, F[i], F[i] + .28)), n = Math.max(i, 0), flip = n % 2, w = flip ? 509 : 720, h = flip ? 763 : 540, th = 2.75 * 2 ** (n + u) // folded half × √2 = the next sheet, so the folds join
      k.at(x, y, -.12 + Math.sin(t * .9) * .015, 1, () => { k.shadow(30, h * .42 + th, w * 1.1, 200, .35); const z = 1 + u * (Math.SQRT2 - 1), a = w / 2 * z, b = h / 2 * z, c = Math.cos(Math.PI * u), lift = Math.sin(Math.PI * u) * 90;
        const cx = flip ? 0 : a * .5 * u, cy = flip ? b * .5 * u : 0; g.translate(cx, cy); const face = (p, f) => { g.beginPath(); p.forEach((v, j) => j ? g.lineTo(...v) : g.moveTo(...v)); g.closePath(); g.fillStyle = f; g.fill(); };
        for (let e = Math.min(24, Math.ceil(th / 4)); e > 0; e--) face(flip ? [[-a, -b + 0], [a, -b], [a, 0], [-a, 0]].map(v => [v[0], v[1] + e * 4]) : [[-a, -b], [0, -b], [0, b], [-a, b]].map(v => [v[0], v[1] + e * 4]), e % 2 ? '#e2d3ae' : '#f6ead0');
        face(flip ? [[-a, -b], [a, -b], [a, 0], [-a, 0]] : [[-a, -b], [0, -b], [0, b], [-a, b]], PAPER); const q = mix(PAPER, '#cdbb92', Math.sin(Math.PI * u) * .9);
        face(flip ? [[-a, 0], [a, 0], [a + lift * .4, b * c - lift], [-a - lift * .4, b * c - lift]] : [[0, -b], [0, b], [a * c, b + lift * .35 - lift * .5], [a * c, -b - lift * .35 - lift * .5]], q); g.strokeStyle = 'rgba(120,96,50,.35)'; g.lineWidth = 3; g.setLineDash([16, 14]); g.beginPath(); flip ? (g.moveTo(-a, 0), g.lineTo(a, 0)) : (g.moveTo(0, -b), g.lineTo(0, b)); g.stroke(); g.setLineDash([]); }); };
    // the pile seen from the side: layers and their round folds
    const pile = (x, y, w, h, { lines = 12, c = PAPER } = {}) => { if (h < 1) return; const r = Math.min(h / 2, 34, w / 2); k.rect(x - w / 2, y - h, w, h, r); g.fillStyle = c; g.fill(); g.save(); k.rect(x - w / 2, y - h, w, h, r); g.clip(); const q = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.35, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(96,66,20,.42)'); g.fillStyle = q; g.fillRect(x - w / 2, y - h, w, h); g.strokeStyle = 'rgba(126,98,48,.5)'; g.lineWidth = Math.max(1.5, Math.min(4, h / lines / 5)); for (let i = 1; i < lines; i++) { const yy = y - h * i / lines, s = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(x - s * w / 2, yy); g.lineTo(x + s * (w / 2 - 26), yy); g.stroke(); } g.restore(); };
    const stars = (a, t) => { for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${a * (.35 + .65 * hash(i, 3)) * (.7 + .3 * Math.sin(t * 2 + i))})`; g.beginPath(); g.arc(hash(i) * W, 240 + hash(i, 2) * 900, 2 + hash(i, 5) * 3.5, 0, TAU); g.fill(); } };
    const moon = (x, y, r, glow = 0) => { if (glow) { const q = g.createRadialGradient(x, y, r * .8, x, y, r * 2.6); q.addColorStop(0, `rgba(255,240,190,${.5 * glow})`); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#ffeebc'; g.fill(); g.clip(); for (const [a, b, c] of [[-.35, -.2, .24], [.25, .3, .3], [.3, -.4, .14], [-.2, .5, .12], [-.62, .3, .1]]) { g.fillStyle = 'rgba(190,150,80,.4)'; g.beginPath(); g.arc(x + a * r, y + b * r, c * r, 0, TAU); g.fill(); } g.fillStyle = 'rgba(60,40,90,.28)'; g.beginPath(); g.arc(x, y, r * 1.02, 0, TAU); g.arc(x - r * .3, y - r * .22, r * 1.05, 0, TAU, true); g.fill(); g.restore(); };
    const earth = y => { g.fillStyle = '#17635f'; g.beginPath(); g.ellipse(W / 2, y + 1500, 1700, 1500, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(W / 2, y + 1500, 1700, 1500, 0, 0, TAU); g.ellipse(W / 2, y + 1530, 1700, 1500, 0, 0, TAU, true); g.fill(); };
    const step = (t, a, b, n0, n1) => Math.round(lerp(n0, n1, E.linear(seg(t, a, b))));
    return {
      draw(t) {
        if (t < tA) { k.field(TEAL, { floor: 0 }); // the sheet slaps down and folds; then the camera pulls back and there is the moon, with nothing in between yet
          const o = ramp(t, tL - .12, .55, E.inOut), in0 = E.in(seg(t, 0, .16)), hitS = hit(t, .16, .3), q = lerp(1.5, 1, in0) * (1 + .04 * seg(t, 0, tA)) * lerp(1, .2, o) * (1 - .03 * hitS); if (o > 0) { k.field(mix(TEAL, NIGHT, o), { dark: lerp(.3, .4, o), floor: 0 }); stars(o, t); }
          if (o > .3) { const m = pop(t, tL + .1, .5, 1.4), d = ramp(t, tL + .3, .5, E.out); moon(W / 2, 470, 150 * m, .8 * clamp(m)); for (let i = 0; i < 9; i++) if (d * 9 > i) { g.fillStyle = 'rgba(255,248,230,.75)'; g.beginPath(); g.arc(W / 2, 1010 - i * 44, 7, 0, TAU); g.fill(); } }
          g.save(); g.translate(W / 2 + noise(t * 32, 1) * hitS * 14, lerp(780, 1140, o) + noise(t * 32, 2) * hitS * 14); g.rotate(.18 * (1 - in0)); g.scale(q, q); sheet(t, 0, 0); g.restore(); }
        else if (t < tB) { // ten folds beside a mug
          k.field(TEAL, { floor: GY - 60 }); const n = step(t, T.cue('mug', '두께는'), t10, 1, 10), at = t10 - (10 - n) * (t10 - T.cue('mug', '두께는')) / 9, h = 400 * 2 ** (n - 10 + .0), e = lerp(n > 1 ? h / 2 : h, h, pop(t, at - .02, .22, 1.6)), m = pop(t, t10 - .12, .5, 1.3), z = 1 + .04 * seg(t, tA, tB);
          count(n, t, n === 10 ? at : -9); g.save(); g.translate(W / 2, GY); g.scale(z, z); g.translate(-W / 2, -GY); k.shadow(330, GY, 480, 90, .4); pile(330, GY, 380, Math.max(7, e), { lines: Math.max(2, Math.min(26, 2 ** (n - 4))) });
          if (m > 0) k.at(745, GY, 0, m, () => { k.shadow(10, 0, 360, 80, .4); g.lineWidth = 46; g.strokeStyle = '#e6533c'; g.beginPath(); g.arc(148, -205, 92, -1.35, 1.35); g.stroke(); k.poly([[-150, -400], [150, -400], [138, 0], [-138, 0]], [14, 14, 50, 50]); g.fillStyle = '#ff6a4f'; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-120, -400, 34, 400); g.fillStyle = 'rgba(90,10,0,.2)'; g.fillRect(66, -400, 100, 400); g.restore(); g.fillStyle = '#8f2d1c'; g.beginPath(); g.ellipse(0, -396, 150, 26, 0, 0, TAU); g.fill(); k.text('10 cm', 0, -170, 68, '#fff'); for (let i = 0; i < 3; i++) k.line(Array.from({ length: 14 }, (_, j) => [-60 + i * 60 + Math.sin(j * .7 + t * 3 + i) * 14, -440 - j * 11]), 10 * (1 - .3 * i), 'rgba(255,255,255,.35)', 1); }); g.restore(); }
        else if (t < tC) { // twenty-three: over the tallest tower
          const u = seg(t, tB, tC); k.field(mix(TEAL, '#174a86', E.inOut(u)), { floor: GY - 30 }); const n = step(t, tB + .1, tOver, 11, 23), at = tOver - (23 - n) * (tOver - tB - .1) / 12, H1 = 660, h = H1 * 1.013 * 2 ** ((n - 23) * .55), e = lerp(h / 1.46, h, pop(t, at - .02, .2, 1.4)); 
          for (let i = 0; i < 9; i++) { const bw = 80 + hash(i, 2) * 70, bh = 60 + hash(i, 3) * 130; g.fillStyle = 'rgba(8,30,50,.32)'; g.fillRect(-20 + i * 130, GY - bh, bw, bh); }
          k.at(740, GY, 0, [1, pop(t, tB, .5, 1.1)], () => { g.fillStyle = '#c9dcec'; for (const [a, b] of [[150, 210], [120, 345], [88, 465], [56, 565], [26, 620], [8, H1]]) { g.fillRect(-a / 2, -b, a, b); } g.fillStyle = 'rgba(10,40,70,.28)'; for (const [a, b] of [[150, 210], [120, 345], [88, 465], [56, 565], [26, 620]]) g.fillRect(a * .12, -b, a * .38, b); g.fillStyle = 'rgba(10,40,70,.3)'; for (let i = 1; i < 16; i++) g.fillRect(-60, -i * 34, 120 - i * 5, 4); }); k.text('828 m', 900, GY - 530, 54, '#fff', { a: ramp(t, tB + .4, .3) });
          count(n, t, n === 23 ? at : -9); pile(330, GY, 250, Math.max(6, e), { lines: 34 }); const o = pop(t, tOver, .35, 1.8); if (o > 0) k.at(330, GY - H1 * 1.013 - 0, 0, 1, () => k.burst(0, 0, seg(t, tOver, tOver + .6), '#fff', { up: 1, r0: 150, r1: 270 })); }
        else if (t < tw - .02) { // forty-two: the moon
          const u = seg(t, tC, tM), up = E.inOut(u); k.field(mix('#174a86', NIGHT, ramp(t, tC, .7)), { dark: .45, light: .1, cy: 460 }); stars(ramp(t, tC, .8), t); earth(GY - 70 + 40 * up); const n = step(t, tC + .05, tM, 24, 42), top = lerp(GY - 220, 640, E.in(u)), land = hit(t, tM, .35), gl = pop(t, tM, .5, 1.2);
          moon(W / 2, 500 - land * 14, 150 + 10 * gl, .5 + .5 * gl); pile(W / 2, GY - 20, 104 - 30 * up, GY - 20 - top, { lines: 60 }); k.burst(W / 2, 520, seg(t, tM, tM + .8), '#ffeebc', { n: 20, r0: 190, r1: 420, w: 12 }); k.at(0, 0, 0, 1, () => count(n, t, n === 42 ? tM : -9, PAPER, 50, 1000)); const c = pop(t, tM + .22, .35, 1.8); if (c > 0) k.at(800, 910, -.04, c, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 104, 0, TAU); g.fill(); k.check(0, 0, 106, NIGHT, ramp(t, tM + .28, .25, E.out)); }); }
        else if (t < tT) { // the twist: a real strip stops at twelve
          k.field(PINK, { floor: GY - 60 }); const n = step(t, tw, t12, 42, 12), roll = 1 - ramp(t, tw + .6, t12 - tw - .3, E.inOut), sh = hit(t, tX, .4) * 16; g.save(); g.translate(noise(t * 32, 1) * sh, noise(t * 32, 2) * sh); count(n, t, t < t12 ? tw : t12, INK);
          const push = t > t12 ? Math.sin(seg(t, t12, tX) * Math.PI * 3) * 12 : 0, w = 400 - push, h = lerp(60, 430, 1 - roll) + push; k.shadow(400, GY, 560, 100, .35); pile(400, GY, w, h, { lines: 30, c: '#fff' });
          const r = 60 + 150 * roll, x = 845 - 20 * (1 - roll); if (roll > .02) { k.shadow(x, GY, r * 2.3, 60, .3); k.line([[400, GY - h + 8], [x, GY - 2 * r + 4]], 12, '#fff', 1); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, GY - r, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(160,110,90,.45)'; g.lineWidth = 4; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(x, GY - r, r * (1 - i * .13), roll * 22 + i, roll * 22 + i + 5.2); g.stroke(); } g.fillStyle = '#c98a63'; g.beginPath(); g.arc(x, GY - r, 34, 0, TAU); g.fill(); g.fillStyle = '#7d4a30'; g.beginPath(); g.arc(x, GY - r, 24, 0, TAU); g.fill(); }
          const f = ramp(t, t12, .25, E.out) * (1 - 0); if (f > 0) for (const s of [-1, 1]) k.at(400 + s * (w / 2 + 70 + 46 * (1 - f) + push * .6), GY - h / 2, s > 0 ? Math.PI : 0, 1, () => k.line([[-86, 0], [0, 0], [-40, -40], [0, 0], [-40, 40]], 26, INK, f)); const x1 = pop(t, tX, .35, 1.7); if (x1 > 0) k.at(800, 830, -.08, x1, () => { g.fillStyle = INK; k.rect(-170, -92, 340, 176, 26); g.fill(); k.text('막힘', 0, 42, 124, PINK); }); g.restore(); }
        else if (t < tE) { // your turn: any sheet, and the last fold springs back
          k.field(PINK, { floor: 0 }); const sh = hit(t, tK, .4) * 10, z = pop(t, tT, .4, 1.3) * (1 + .04 * seg(t, tT, tE)); g.save(); g.translate(W / 2 + noise(t * 32, 1) * sh, 800 + noise(t * 32, 2) * sh); g.scale(z, z); sheet(t, 0, 0, tries(T), tK); g.restore(); const x1 = pop(t, tK, .35, 1.7); if (x1 > 0) k.at(790, 1150, -.08, x1, () => { g.fillStyle = INK; k.rect(-170, -92, 340, 176, 26); g.fill(); k.text('막힘', 0, 42, 124, PINK); });
        }
        else { // the answer: thicker is shorter, and the moon is thirty folds away
          const go = ramp(t, t30 - .75, .7, E.inOut); k.field(mix(PINK, NIGHT, go), { floor: go < .5 ? GY - 60 : 0, dark: .4 }); if (go) { stars(go, t); g.save(); g.globalAlpha = go; earth(GY - 40); g.restore(); }
          const a = pop(t, t2, .45, 1.5), b = ramp(t, tH - .1, .35, E.back), s = lerp(1, .16, go), w = lerp(820, 410, b), h = lerp(120, 240, a) , y = GY + 6; k.at(W / 2, lerp(GY, y, go), 0, s, () => { k.shadow(20, 0, w * 1.15, 110, .35); pile(0, 0, w, h, { lines: 14 }); if (go < .3) { const q = a * (1 - go * 3.3); k.line([[-w / 2 - 60, 0], [-w / 2 - 60, -h]], 14, INK, q); k.text('×2', -w / 2 - 130 - (w > 700 ? -190 : 0), -h - 44, 104, INK, { a: clamp(q) }); const r = b * (1 - go * 3.3); if (r > .01) { k.line([[-w / 2, 74], [w / 2, 74]], 14, INK, r); k.text('절반', w / 2 + 120, 104, 92, INK, { a: clamp(r) }); } } });
          if (go > .4) { moon(W / 2, 470, 150, ramp(t, t30 - .2, .6)); const n = 30, q = seg(t, t30 - .1, t30 + .75); for (let i = 0; i < n; i++) { const o = clamp(q * n - i); if (o > 0) { g.fillStyle = `rgba(255,248,230,${.25 + .6 * o})`; k.rect(W / 2 - 46 * o, GY - 62 - i * 17.6, 92 * o, 8, 4); g.fill(); } } const p = pop(t, t30, .4, 1.6); if (p > 0) k.at(815, 900, 0, p, () => k.text('-30', 0, 60, 190, PAPER)); } }
      },
      caption: t => t >= tw - .02 && t < t30 - .4 ? { ink: INK, mark: '#7a0f00' } : { ink: '#fff', mark: '#ffe07a' },
      creditInk: t => t >= tw - .02 && t < t30 - .4 ? 'rgba(22,32,31,.65)' : 'rgba(255,255,255,.75)',
    };
  },
};
function tries(T) { const a = T.cue('try', '꺼내') + .1, b = T.cue('try', '금방'); return Array.from({ length: 6 }, (_, i) => a + (b - a) * i / 5); }
function folds(T) { const a = .24, b = T.cue('hook', '달에') + .05; return Array.from({ length: 6 }, (_, i) => a + (b - a) * i / 6); }
