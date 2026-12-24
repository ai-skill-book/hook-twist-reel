// 「당신의 기억은 얼음입니다」 — how to make what you learn stick. hook: conflict (기억 × 얼음) · ending: mirror.
import { W, H, TAU, E, clamp, lerp, seg, ramp, pop, hit, hash, mix, alpha } from '../../lib/kit.js';
import { keys, noise } from '../../lib/principles.js';
import { ice, key, puddle, shards } from './ice.js';

const CORAL = '#f0523a', NAVY = '#12348f', SUN = '#ffbf1f', INK = '#1a1410', PALE = '#eaf7ff';

export default {
  title: '당신의 기억은 얼음입니다', lang: 'ko', fps: 30, seed: 5, tail: 2.1,
  credit: 'jungrok5.github.io/motion-skills', voiceAs: { name: 'F3', speed: 1.15 }, music: { bpm: 116, root: 45 },
  plan: {
    topic: '배운 것을 오래 기억하는 법', audience: '다시 읽으면서 공부하는 사람',
    hook: { type: 'conflict', a: '기억', b: '얼음' },
    cut: { kind: 'impact', what: '열쇠가 든 얼음이 떨어져 바닥을 친다', at: .3 },
    answer: { question: '배운 걸 왜 자꾸 잊어버릴까?', says: '녹고 있습니다', later: '얼마나 빨리 녹는지, 어떻게 막는지', by: 'day' },
    detail: { fact: '네 번 읽은 쪽은 열에 넷, 한 번 읽고 세 번 떠올린 쪽은 열에 여섯', line: 'once', how: 'read' },
    find: { search: '기억 다시 읽기' },
    twist: { belief: '알맞은 날에 다시 보기만 하면 된다', truth: '다시 읽으면 열에 넷, 떠올리면 열에 여섯이 남는다' },
    ending: { type: 'mirror', line: '당신의 기억은 얼음입니다.', then: '녹으니까 지켜야 한다', now: '꺼낼 것이 안에 얼어 있으니 깨야 한다' },
    asks: {
      known: { narrow: '시험 효과: 인출 연습과 장기 기억', wide: '공부해도 자꾸 잊어버리는 사람 모두', anchor: '기억' },
      useful: { take: '시험, 발표, 외국어에 바로 쓰는 외우는 법', line: 'polish' },
      today: { act: '책을 덮고, 안 보고 말해 본다', needs: '지금 읽던 책', line: 'polish' },
      simple: { retell: '또 읽지 말고, 책을 덮고 말해 봐야 안 잊어버린대.', terms: {} },
    },
    tried: {
      hooks: { conflict: '당신의 기억은 얼음입니다.', visual: '열쇠가 든 얼음이 1초 만에 3분의 1로 주저앉는다.', gap: '두 반이 같은 글을 공부했습니다. 한 반은 열에 넷만 남았습니다. 다른 반은 한 가지를 더 했습니다.' },
      endings: { mirror: '당신의 기억은 얼음입니다. 바라보지만 말고, 깨뜨리세요.', catharsis: '책을 덮고 말해 보세요. 이제 당신 것입니다.', cliffhanger: '그런데 이게 두 배로 잘 되는 시간이 있습니다. 다음 영상에서.' },
    },
  },
  lines: [
    { id: 'hook', role: 'hook', say: '당신의 기억은 얼음입니다.', cap: ['당신의 *기억은*', '*얼음입니다.*'], gap: .12, nofact: true },
    { id: 'melt', role: 'promise', say: '벌써 녹고 있습니다.', cap: ['벌써 *녹고* 있습니다.'], gap: .3 },
    { id: 'ebb', role: 'build', say: '1885년, 한 학자가 목록을 외우고, 얼마나 빨리 사라지는지 쟀습니다.', cap: ['*1885년,*', '한 학자가', '목록을 외우고,', '얼마나 빨리', '*사라지는지* 쟀습니다.'], gap: .15, source: 'Ebbinghaus 1885, ch. 7: savings 58 / 44 / 36 / 34 % after 20 min / 1 h / 9 h / 1 day' },
    { id: 'day', role: 'build', say: '하루 만에, 3분의 2가 사라졌습니다.', cap: ['하루 만에,', '*3분의 2가*', '사라졌습니다.'], gap: .35, source: 'Ebbinghaus 1885, ch. 7: 33.7 % saved after 24 h' },
    { id: 'fix', role: 'build', say: '해결은 쉬워 보입니다. 다시 얼리면 되니까요. 사라지기 전에.', cap: ['해결은 쉬워 보입니다.', '다시 *얼리면* 되니까요.', '사라지기 전에.'], gap: .15 },
    { id: 'days', role: 'build', say: '하루 뒤. 사흘 뒤. 일주일 뒤에 다시 봅니다.', cap: ['*하루* 뒤.', '*사흘* 뒤.', '*일주일* 뒤에', '다시 봅니다.'], gap: .15, source: 'Spacing effect: Cepeda et al. 2006, Psychol. Bull. 132(3); the days are an example schedule' },
    { id: 'done', role: 'solved', say: '그때마다 더 천천히 녹습니다. 문제가 해결됐습니다.', cap: ['그때마다', '더 *천천히* 녹습니다.', '문제가 *해결됐습니다.*'], gap: .75 },
    { id: 'but', role: 'twist', say: '그런데, 다시 읽기는 틀린 방법입니다.', cap: ['그런데, *다시 읽기는*', '*틀린* 방법입니다.'], gap: .2 },
    { id: 'four', role: 'twist', say: '같은 글을 네 번 읽은 학생들. 일주일 뒤, 열에 넷을 떠올렸습니다.', cap: ['같은 글을 *네 번*', '읽은 학생들.', '일주일 뒤,', '*열에 넷을*', '떠올렸습니다.'], gap: .2, source: 'Roediger & Karpicke 2006, Psychol. Sci. 17(3), exp. 2: SSSS 40 % after a week' },
    { id: 'once', role: 'twist', say: '한 번 읽고, 세 번 떠올린 학생들은? 열에 여섯입니다.', cap: ['*한 번* 읽고,', '세 번 *떠올린*', '학생들은?', '*열에 여섯입니다.*'], gap: .4, source: 'Roediger & Karpicke 2006, exp. 2: STTT 61 % after a week' },
    { id: 'polish', role: 'recap', say: '다시 읽기는 얼음을 닦기만 합니다. 책을 덮고, 안 보고 말해 보세요.', cap: ['다시 읽기는', '얼음을 *닦기만* 합니다.', '책을 *덮고,*', '안 보고 *말해* 보세요.'], gap: .35 },
    { id: 'end', role: 'ending', say: '당신의 기억은 얼음입니다. 바라보지만 말고, 깨뜨리세요.', cap: ['당신의 *기억은*', '*얼음입니다.*', '바라보지만 말고,', '*깨뜨리세요.*'], gap: .2, nofact: true },
  ],
  sfx: T => [
    [.3, 'thud', 1.1], [T.cue('hook', '얼음'), 'ding', .7], [T.cue('melt', '녹고'), 'drip', 1], [T.end('melt') + .1, 'drip', .8, 1.2],
    [T.cue('ebb', '1885') - .1, 'whoosh', .8], ...[0, 1, 2, 3].map(i => [slide(T)[i + 1], 'tick', 1, 1 + i * .12]), [T.cue('day', '3분의'), 'thud', .8],
    [T.cue('fix', '다시') - .35, 'whoosh', 1.1, 1.2], ...['하루', '사흘', '일주일'].map((w, i) => [T.cue('days', w), 'thud', .8, 1 + i * .15]), ...['하루', '사흘', '일주일'].map((w, i) => [T.cue('days', w), 'ding', .5, 1 + i * .12]),
    [T.cue('done', '해결'), 'ding', .5, 1.33], [T.twist - .5, 'stop', 1], [T.twist, 'whoosh', 1.2, .8], [T.twist + .12, 'thud', 1],
    [T.cue('four', '열에'), 'thud', .9], [T.cue('once', '열에') - .7, 'riser', .35, .7], [T.cue('once', '열에'), 'thud', .55], [T.cue('once', '열에') + .75, 'ding', .7, 1.2],
    [T.at('polish') - .1, 'whoosh', .8], [T.cue('polish', '덮고'), 'crack', 1.1], [T.cue('polish', '말해'), 'crack', 1.3],
    [T.cue('end', '깨뜨리세요') - .75, 'riser', .6, .72], [T.cue('end', '깨뜨리세요'), 'shatter', .65], [T.cue('end', '깨뜨리세요') + 1.82, 'tick', 1.6, .5], [T.cue('end', '깨뜨리세요') + 1.86, 'ding', 1, 1.5],
  ],
  scene(T, k) {
    const g = k.g, S = slide(T), GY = 1225, S0 = 580; // the ground line the cube stands on
    const tM = T.cue('melt', '녹고'), t85 = T.cue('ebb', '1885') - .1, tG = T.cue('day', '3분의'), tF = T.cue('fix', '다시') - .3, dA = T.cue('days', '하루'), dB = T.cue('days', '사흘'), dC = T.cue('days', '일주일'), tS = T.cue('done', '해결'), tw = T.twist, t4 = T.at('four'), t40 = T.cue('four', '열에'), t1 = T.at('once'), t61 = T.cue('once', '열에'), tP = T.at('polish') - .05, tC1 = T.cue('polish', '덮고'), tC2 = T.cue('polish', '말해'), tE = T.at('end') - .05, tB = T.cue('end', '깨뜨리세요');
    const kept = [1, .58, .44, .358, .337], LX = [190, 355, 520, 685, 850], base = 1195, top = 700;
    // ---- shot 1: the drop
    const drop = keys([{ t: 0, y: -330, r: -.2 }, { t: .3, y: 0, r: .02, e: 'in' }, { t: .42, y: -54, r: -.05, e: 'out' }, { t: .55, y: 0, r: 0, e: 'in' }]);
    function hookShot(t) {
      k.field(CORAL, { floor: GY - 70 }); const d = drop(t), sh = hit(t, .3, .4) * 14, m = ramp(t, tM - .5, 1.7, E.in), u = 1 - m * .2, fly = -d.y / 330;
      g.save(); g.translate(noise(t * 30, 3) * sh, noise(t * 30, 4) * sh); const z = 1 + .05 * seg(t, 0, t85); g.translate(W / 2, GY); g.scale(z, z); g.translate(-W / 2, -GY);
      k.shadow(W / 2 + 40, GY - 20, 900 * (1 - fly * .45), 190 * (1 - fly * .45), .5 * (1 - fly * .75)); if (t > tM - .3) puddle(k, W / 2 + 10, GY - 8, 320 + 200 * m, t, PALE);
      k.burst(W / 2, GY - 6, seg(t, .3, .85), alpha('#ffffff', .8), { n: 16, r0: 320, r1: 560, w: 10, up: 1 });
      ice(k, { x: W / 2, y: GY + d.y, s: S0, h: u, yaw: .62 + .1 * E.inOut(seg(t, .3, t85)), rot: d.r, melt: m * .55, t, field: CORAL, glint: seg(t, T.cue('hook', '얼음'), T.cue('hook', '얼음') + .7), key: 1 });
      for (let i = 0; i < 4; i++) { const t0 = tM + i * .33, q = seg(t, t0, t0 + .55); if (q > 0 && q < 1) dripAt(k, W / 2 + [-210, 150, -50, 235][i], GY - 450 * u + 450 * u * E.in(q) - 10, 13 - i, q); }
      g.restore();
    }
    // ---- shot 2: it slides through a day and its height is the curve
    const slideX = keys(S.map((t, i) => ({ t, x: LX[i], e: 'inOut' }))), slideH = keys(S.map((t, i) => ({ t, h: kept[i], e: 'inOut' })));
    function curveShot(t) {
      k.field(CORAL, { floor: base - 30, cy: 760 }); const z = 1 + .035 * seg(t, t85, S[0]) * (1 - ramp(t, S[0], .8)) + .05 * E.inOut(seg(t, S[4], tF + .4)); const a = pop(t, t85, .5, 1.1), full = top;
      k.text('1885', 80, 430, 200, '#fff', { align: 'left', u: ramp(t, t85, .4), a: .97 }); k.text('헤르만 에빙하우스', 88, 492, 40, 'rgba(255,255,255,.85)', { align: 'left', w: 700, u: ramp(t, T.cue('ebb', '학자가'), .5), track: 0 });
      g.save(); g.translate(860, base); g.scale(z, z); g.translate(-860, -base);
      const x = slideX(t).x, h = slideH(t).h, hh = base - full; // the trace of the cube's top edge
      g.globalAlpha = clamp(a); for (let i = 0; i < 5; i++) { const on = ramp(t, S[i] - .05, .3, E.out); if (!on) continue; g.fillStyle = 'rgba(0,0,0,.16)'; k.rect(LX[i] - 5, base + 26, 10, 26 * on, 5); g.fill(); k.text(['0', '20분', '1시간', '9시간', '하루'][i], LX[i], base + 92, 34, '#fff', { a: on, w: 700, track: 0 }); }
      g.globalAlpha = 1; const pts = []; for (let i = 0; i <= 60; i++) { const q = lerp(S[0], Math.max(S[0] + .01, Math.min(t, S[4])), i / 60), p = slideX(q).x, y = base - hh * slideH(q).h - 64; pts.push([p, y]); }
      if (t > S[0]) { g.save(); g.setLineDash([2, 26]); k.line(pts, 12, '#fff'); g.restore(); }
      const wet = [[LX[0], base + 4], [Math.max(x, LX[0] + 1), base + 4]]; if (t > S[0]) k.line(wet, 34, alpha(PALE, .3));
      const t9 = T.cue('ebb', '학자가') - .1; ['뎁', '쿱', '젭', '횹', '놉', '븀', '켑'].forEach((w, i) => { const q = seg(t, t9 + i * .24, t9 + i * .24 + .5); if (q > 0 && q < 1) k.at(lerp(560 + (i % 3) * 170, x + 20, q), lerp(640 + (i % 2) * 150, base - hh * h - 10, E.in(q)) - Math.sin(Math.PI * q) * 60, (i % 2 ? .3 : -.2) * (1 - q), lerp(1.1, .35, E.in(q)), () => k.text(w, 0, 20, 84, '#fff', { a: Math.min(1, q * 6) * Math.min(1, (1 - q) * 5) })); });
      const swallow = Math.max(0, ...[0, 1, 2, 3, 4, 5, 6].map(i => hit(t, t9 + i * .24 + .47, .12)));
      const v = (slideX(t + .02).x - slideX(t - .02).x) / .04; k.shadow(x + 20, base - 4, 330, 90, .42); puddle(k, x, base + 4, 90 + 90 * (1 - h) + 30, t, PALE);
      ice(k, { x, y: base, s: 225, h: h * hh / 225 / .86 * (1 + swallow * .03), yaw: .62 + x * .0009, rot: clamp(-v * .00012, -.09, .09), melt: (1 - h) * .9, t, field: CORAL, key: 1, small: 1 });
      const u = pop(t, tG, .45, 1.6); if (u > 0) { const x9 = 965, y0 = top - 64, y1 = base - hh * kept[4] - 64; k.line([[x9 - 26, y0], [x9, y0], [x9, y1], [x9 - 26, y1]], 9, INK, ramp(t, tG - .1, .35)); k.at(762, 730, -.05, u, () => k.text('2/3', 0, 40, 170, INK)); }
      for (let i = 0; i < 5; i++) { const t0 = tG + .7 + i * .5, q = seg(t, t0, t0 + .4); if (q > 0 && q < 1) dripAt(k, x + [-60, 40, 70, -20, 55][i], base - 110 + 100 * E.in(q), 8, q); }
      g.restore();
      const cold = E.in(seg(t, T.at('fix') - .1, tF)); if (cold > 0) { const q = g.createLinearGradient(W, 0, W - 620 * cold, 0); q.addColorStop(0, 'rgba(18,52,143,.95)'); q.addColorStop(1, 'rgba(18,52,143,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); for (let i = 0; i < 22; i++) { const u = (hash(i) + (t - tF) * (.5 + hash(i, 2) * .5) + 9) % 1; g.fillStyle = alpha('#ffffff', .8 * cold * Math.sin(Math.PI * u)); g.beginPath(); g.arc(W - u * 560 * cold, 420 + hash(i, 3) * 800 + noise(t + i, i) * 30, 3 + hash(i, 5) * 5, 0, TAU); g.fill(); } }
    }
    // ---- shot 3: cold front, and three refreezes
    const top3 = [1, .52, 1, .66, 1, .8, 1, .97], H3 = keys([{ t: tF, h: .34 }, { t: tF + .75, h: 1, e: 'back' }, { t: dA - .12, h: .55, e: 'inOut' }, { t: dA + .2, h: 1, e: 'back' }, { t: dB - .1, h: .7, e: 'inOut' }, { t: dB + .2, h: 1, e: 'back' }, { t: dC - .1, h: .84, e: 'inOut' }, { t: dC + .2, h: 1, e: 'back' }, { t: tS, h: .985 }]);
    function freezeShot(t) {
      const wipe = ramp(t, tF - .02, .5, E.inOut), h = H3(t).h, beats = [dA, dB, dC], bump = Math.max(...beats.map(b => hit(t, b, .3)), hit(t, tS, .3) * .6);
      if (wipe < 1) curveShot(t); g.save(); if (wipe < 1) { g.beginPath(); g.moveTo(W + 60, -10); g.lineTo(W + 60, H + 10); for (let i = 40; i >= 0; i--) g.lineTo(lerp(W + 80, -130, wipe) + noise(i * .8, 5) * 46 + (i % 2) * 34, H * i / 40); g.closePath(); g.clip(); }
      k.field(NAVY, { floor: GY - 70, light: .26 }); const day = t >= dC ? 2 : t >= dB ? 1 : t >= dA ? 0 : -1, sw = seg(t, tS - .1, tS + .1);
      const tD = T.at('done'); if (t >= tD - .05 && sw < 1) [.05, .38, T.cue('done', '천천히') - tD].forEach((o, i) => { const u = pop(t, tD + o, .4, 1.8); if (u > 0) k.at(W / 2 + (i - 1) * 240 + (i === 2 ? -20 : 0), 440, 0, [1, .66, .36][i] * u * (1 - sw), () => { g.fillStyle = '#9cd4ff'; g.beginPath(); g.moveTo(0, -120); g.bezierCurveTo(30, -60, 84, -14, 84, 38); g.arc(0, 38, 84, 0, Math.PI); g.bezierCurveTo(-84, -14, -30, -60, 0, -120); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-36, 46, 13, 30, .35, 0, TAU); g.fill(); }); });
      if (day >= 0 && t < tD - .05) k.at(W / 2, 400, 0, .8 + .2 * pop(t, beats[day], .35, 2.2), () => k.text([1, 3, 7][day] + '일 뒤', 0, 60, 210, '#fff', { a: 1 - sw }));
      const z = 1 + bump * .035; g.translate(W / 2, GY); g.scale(z, z); g.translate(-W / 2, -GY); k.shadow(W / 2 + 40, GY - 20, 900, 220, .55); puddle(k, W / 2 + 10, GY - 8, 310 + 220 * (1 - h), t, '#9cc4ff');
      for (const b of [...beats, tF + .5]) k.burst(W / 2, GY - 250, seg(t, b, b + .6), '#cfe6ff', { n: 18, r0: 330, r1: 560, w: 12, seed: b | 0, up: 1 });
      ice(k, { x: W / 2, y: GY, s: S0, h, yaw: .62 + .16 * (t - tF) * .35, melt: (1 - h) * .8, t, field: NAVY, frost: .5 + bump * .5, glint: seg(t, tS, tS + .8), key: 1 });
      const c = pop(t, tS, .4, 1.8); if (c > 0) k.at(W / 2, 425, -.04, c, () => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 128, 0, TAU); g.fill(); k.check(0, 0, 130, NAVY, ramp(t, tS + .06, .28, E.out)); });
      if (t < tF + 1.6 || t > dA) for (let i = 0; i < 26; i++) { const q = (t * (.09 + hash(i, 2) * .1) + hash(i)) % 1; g.fillStyle = alpha('#ffffff', .5 * Math.sin(Math.PI * q)); g.beginPath(); g.arc(hash(i, 4) * W + noise(t * .6 + i, i) * 40, 260 + q * 940, 3 + hash(i, 6) * 5, 0, TAU); g.fill(); }
      g.restore();
    }
    // ---- shot 4 (the twist): two piles of paper, one week, two heights of ice
    const page = (x, y, r, s, face, a = 1, tilt = 0) => k.at(x, y, r, s, () => { g.globalAlpha *= a; g.save(); g.translate(12, 16); g.fillStyle = 'rgba(80,45,0,.22)'; k.rect(-105, -140, 210, 280, 10); g.fill(); g.restore(); g.fillStyle = face ? '#fffdf6' : INK; k.rect(-105, -140, 210, 280, 10); g.fill(); if (face) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(26,20,16,.75)'; k.rect(-78, -108 + i * 28, i % 4 === 3 ? 96 : 156, 9, 4); g.fill(); } else { g.fillStyle = SUN; k.poly([[-62, -58], [62, -58], [62, 34], [4, 34], [-26, 70], [-26, 34], [-62, 34]], 18); g.fill(); g.fillStyle = INK; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-30 + i * 30, -12, 8, 0, TAU); g.fill(); } } });
    function twistShot(t) {
      k.field(SUN, { floor: GY - 40, dark: .2, light: .3 }); const col = (cx, t0, faces, tn, val, txt, dim) => {
        faces.forEach((f, i) => { const at = t0 + .12 + i * (t0 === t4 ? .3 : .42) + (t0 !== t4 && i ? .75 : 0), u = seg(t, at, at + .3); if (u <= 0) return; const e = E.out(u), up = ramp(t, tn - .5, .45); page(cx - 60 + i * 40, lerp(lerp(1500, 860 - i * 26, e), 520 - i * 12, up), lerp(.5, (i - 1.5) * .07, e), lerp(1, .62, up), f, 1); });
        const u = ramp(t, tn - .12, .5, E.back); if (u > 0) { k.shadow(cx + 14, GY + 24, 330, 84, .3); ice(k, { x: cx, y: GY + 30, s: 250, h: Math.max(.05, val * u * 1.75), yaw: .7, melt: .12, t, field: SUN, key: val > .5 ? 1 : .55, small: 1, body: val > .5 ? '#1e63c9' : '#6f97b8' }); const s = pop(t, tn, .4, 1.8); k.at(cx, GY + 30 - 250 * val * 1.75 * .86 - 128, 0, s, () => k.text(txt, 0, 40, val > .5 ? 190 : 140, INK)); }
      };
      const split = t < t4 ? 0 : 1, zc = split ? 1 + .04 * seg(t, t4, tP) : 1 + .05 * seg(t, tw, t4); g.save(); g.translate(split ? lerp(285, 775, ramp(t, t1, .8)) : W / 2, GY - 200); g.scale(zc, zc); g.translate(split ? -lerp(285, 775, ramp(t, t1, .8)) : -W / 2, -GY + 200);
      if (!split) { const u = pop(t, tw, .4, 1.5), w = T.cue('but', '틀린'), x = ramp(t, w, .3, E.out), n = 4; for (let i = 0; i < n; i++) { const q = pop(t, tw - .2 + i * .15, .38, 1.3); if (q > 0) page(W / 2 + (i - 1.5) * 120, 800 + Math.abs(i - 1.5) * 24, (i - 1.5) * .13 + noise(t * .7 + i, i + 9) * .02, 1.65 * q, 1); } if (x > 0) { const a = 330; k.line([[W / 2 - a, 800 - a], [W / 2 + a, 800 + a]], 74, '#e0321c', clamp(x * 2)); k.line([[W / 2 + a, 800 - a], [W / 2 - a, 800 + a]], 74, '#e0321c', clamp(x * 2 - 1)); } }
      else { col(285, t4, [1, 1, 1, 1], t40, .4, '4/10'); if (t > t1 - .1) { k.line([[W / 2 + 10, 420], [W / 2 + 10, GY + 40]], 6, alpha(INK, .22), ramp(t, t1 - .1, .4)); col(775, t1, [1, 0, 0, 0], t61, .61, '6/10'); } k.text('일주일 뒤', 80, 335, 60, INK, { align: 'left', u: ramp(t, T.cue('four', '일주일') - .1, .4), track: .02 }); }
      g.restore();
    }
    // ---- shot 5: polish, crack, break
    function endShot(t) {
      const back = ramp(t, tE, .45, E.inOut), f = mix(SUN, CORAL, back); k.field(f, { floor: GY - 70, light: .2 }); const broke = t >= tB, sh = (hit(t, tC1, .25) * .5 + hit(t, tC2, .25) * .7 + hit(t, tB, .5) * 1.8) * 16, push = ramp(t, tE, tB - tE, E.inOut) * .08 * (1 - ramp(t, tB, .5, E.out));
      const pull = ramp(t, tB - .55, .5, E.inOut); // the wind-up: it draws in before it goes
      g.save(); g.translate(noise(t * 34, 3) * sh, noise(t * 34, 4) * sh); g.translate(W / 2, GY - 230); g.scale(1 + push, 1 + push); g.translate(-W / 2, -GY + 230);
      const q = t - tB; k.shadow(W / 2 + 40, GY - 20, broke ? 420 : 900, broke ? 90 : 220, .5 * (broke ? .7 + .3 * seg(q, .8, 1.4) : 1));
      if (!broke) { const pol = seg(t, tP + .3, tC1 - .15), wipe = Math.sin(pol * TAU * 2.5); ice(k, { x: W / 2, y: GY, s: S0 * (1 - pull * .05), h: 1, yaw: 1.02 + .05 * (t - tP) * .3, melt: .06, t, field: f, glint: pol > 0 && pol < 1 ? .5 + .5 * wipe : seg(t, tE + .3, tE + 1), key: 1, crack: Math.min(1, .34 * ramp(t, tC1, .14, E.out) + .3 * ramp(t, tC2, .14, E.out) + .3 * pull), rot: noise(t * 40, 8) * .008 * pull });
        if (pol > 0 && pol < 1) { const a = seg(pol, 0, .1) * (1 - seg(pol, .9, 1)); k.at(W / 2 - 40 + wipe * 190, 880 + Math.cos(pol * TAU * 2.5) * 36, wipe * .12, 1, () => { g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.2)'; k.poly([[-120, -70], [130, -84], [140, 92], [-112, 100]], 40); g.fill(); g.translate(-10, -14); g.fillStyle = '#fffdf6'; k.poly([[-120, -70], [130, -84], [140, 92], [-112, 100]], 40); g.fill(); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(26,20,16,.55)'; k.rect(-84, -40 + i * 26, i === 4 ? 90 : 168, 8, 4); g.fill(); } }); } }
      else { const rise = keys([{ t: 0, y: 905, s: 1.6, r: .46 }, { t: .5, y: 640, s: 1.75, r: -.1, e: 'out' }, { t: .95, y: 700, s: 1.62, r: .03, e: 'inOut' }, { t: 1.4, y: 690, s: 1.62, r: 0, e: 'inOut' }, { t: 1.62, y: 684, s: 1.66, r: -.12, e: 'inOut' }, { t: 1.9, y: 690, s: 1.7, r: 1.57, e: 'back' }])(q), fl = noise(q * .9, 2) * 10; g.save(); g.globalAlpha = .55 * ramp(q, .1, .6); for (let i = 0; i < 14; i++) { const a = TAU * i / 14 + q * .12; g.fillStyle = 'rgba(255,232,170,.36)'; g.beginPath(); g.moveTo(W / 2, 700); g.arc(W / 2, 700, 1700, a, a + .19); g.fill(); } g.restore(); key(k, W / 2, rise.y + fl, 150 * rise.s, rise.r + noise(q * .7, 6) * .03, { shine: seg(q, .7, 1.3), big: 1 }); shards(k, W / 2, GY - 260, GY - 20, q, { n: 52, s: S0 }); const fla = hit(t, tB, .22); if (fla > .02) { g.fillStyle = `rgba(255,255,255,${.75 * fla})`; g.fillRect(-100, -100, W + 200, H + 200); } }
      g.restore();
    }
    return {
      draw: t => t < t85 ? hookShot(t) : t < tF ? curveShot(t) : t < tw - .02 ? freezeShot(t) : t < tP ? twistShot(t) : endShot(t),
      caption: t => t >= tw - .02 && t < tE + .2 ? { ink: INK, mark: '#c41f0c' } : t >= tF && t < tw ? { ink: '#fff', mark: '#8fe3ff' } : { ink: '#fff', mark: '#ffe38a' },
      creditInk: t => t >= tw - .02 && t < tE + .2 ? 'rgba(26,20,16,.65)' : 'rgba(255,255,255,.8)',
    };
  },
};
// the times the cube reaches each mark of the first day
function slide(T) { const a = T.cue('ebb', '얼마나') - .1, b = T.cue('day', '3분의') - .15; return [a, ...[.2, .42, .68, 1].map(u => lerp(a, b, u))]; }
function dripAt(k, x, y, r, q) { const g = k.g; g.fillStyle = 'rgba(234,247,255,.95)'; g.beginPath(); g.ellipse(x, y, r * (1 - q * .25), r * (1 + q * .6), 0, 0, TAU); g.fill(); }
