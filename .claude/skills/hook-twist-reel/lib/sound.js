// hook-twist-reel · sound.js — the music and effects, synthesised (32 kHz mono Float32Array). Pure; runs in Node and the page.
// The music has the method's shape: a pulse that starts on frame one, layers added while the case builds, a cadence on
// "solved", a hole of silence before the twist, the twist in the parallel minor, and an ending that does what the device
// says: catharsis lands on the tonic, a cliffhanger stops on the dominant, a mirror brings the opening bar back.
export const SR = 32000; const TAU = Math.PI * 2, hz = n => 440 * 2 ** ((n - 69) / 12);
export function score({ dur, lines, twist, ending, plan = {}, sfx = [], music = {}, voice = true }) {
  const N = Math.ceil(dur * SR), out = new Float32Array(N), bus = new Float32Array(N), bpm = music.bpm || 112, root = music.root || 45, level = music.level ?? 1, beat = 60 / bpm;
  let sd = 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 1073741824 - 1;
  const note = (b, t, n, d, v, kind = 'pluck') => { const f = hz(n), a = Math.floor(t * SR), m = Math.min(N - a, Math.floor(d * SR)); let ph = 0; for (let i = 0; i < m; i++) { if (a + i < 0) continue; const x = i / SR; ph += f / SR; let s; if (kind === 'pluck') s = (Math.sin(TAU * ph) + .45 * Math.sin(TAU * 2 * ph) * Math.exp(-x * 9) + .25 * Math.sin(TAU * 3 * ph) * Math.exp(-x * 16)) * Math.exp(-x * 5.5) * Math.min(1, x * 400); else if (kind === 'bass') s = Math.tanh(1.6 * Math.sin(TAU * ph + .5 * Math.sin(TAU * ph))) * Math.min(1, x * 200) * Math.exp(-x * 3.2); else s = (Math.sin(TAU * ph) + .5 * Math.sin(TAU * ph * 1.004) + .3 * Math.sin(TAU * 2 * ph)) * Math.min(1, x * 3) * Math.min(1, (d - x) * 3); b[a + i] += s * v; } };
  const kick = (b, t, v = .5) => { const a = Math.floor(t * SR); let ph = 0; for (let i = 0; i < .22 * SR && a + i < N; i++) { const x = i / SR; ph += (46 + 110 * Math.exp(-x * 38)) / SR; b[a + i] += Math.sin(TAU * ph) * Math.exp(-x * 13) * v; } };
  const hat = (b, t, v = .06, d = .04) => { const a = Math.floor(t * SR); let p = 0; for (let i = 0; i < d * SR && a + i < N; i++) { const r = rnd(); b[a + i] += (r - p) * Math.exp(-i / SR / d * 5) * v; p = r; } };
  const maj = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], min = [[0, 3, 7], [8, 12, 15], [3, 7, 10], [7, 10, 14]];
  const firstBuild = lines.find(l => l.role === 'build')?.t0 ?? 3, solved = lines.findLast?.(l => l.role === 'solved') || lines.filter(l => l.role === 'solved').at(-1), hole = twist - .45, kind = plan.ending?.type;
  const bars = Math.ceil(dur / (beat * 4)) + 1, motif = [0, 2, 1, 2, 0, 2, 1, 2];
  const run = (from, to, set, layers) => { for (let b = 0; b < bars; b++) { const c = set[b % 4], t0 = from + b * beat * 4; for (let i = 0; i < 8; i++) { const t = t0 + i * beat / 2; if (t >= to - .05) return; note(bus, t, root + 24 + c[motif[i]] % 24, .55, .1 + (i % 4 ? 0 : .03)); if (layers(t) > 0 && i % 4 === 0) kick(bus, t, .34); if (layers(t) > 0 && i % 2 === 1) hat(bus, t, .05); if (layers(t) > 1 && (i === 0 || i === 3 || i === 6)) note(bus, t, root + c[0] % 12, .5, .19, 'bass'); if (layers(t) > 2 && i % 2 === 0) note(bus, t, root + 36 + c[(i / 2 + 1) % 3] % 24, .3, .045); } } };
  const mid = (firstBuild + (solved?.t0 ?? twist)) / 2;
  run(0, hole, maj, t => t < firstBuild ? 0 : t < mid ? 1 : t < (solved?.t0 ?? twist) ? 2 : 3);
  if (solved) for (const n of [0, 4, 7, 12]) note(bus, Math.max(0, solved.t1 - .1), root + 24 + n, .8, .07);
  run(twist + .35, ending - .1, min, t => t < twist + 2 ? 1 : 2);
  if (kind === 'mirror') run(ending, dur - 1.2, maj, t => 0); else if (kind === 'cliffhanger') run(ending, dur - .9, [maj[2], maj[3], maj[2], maj[3]], () => 2); else run(ending, dur - 1.6, maj, () => 3);
  const fin = kind === 'cliffhanger' ? [7, 11, 14, 17] : [0, 7, 12, 16], ft = kind === 'cliffhanger' ? dur - .9 : dur - 1.5; for (const n of fin) note(bus, ft, root + 12 + n, Math.min(1.45, dur - ft), .075, n === fin[0] ? 'bass' : 'pad');
  // under the voice the music steps back (~8 dB), smoothly; in the hole its strings are damped, or the last chord rings into the twist
  let duck = 1; const talk = voice ? lines.map(l => [l.t0 - .08, l.t1 + .05]) : []; let j = 0;
  for (let i = 0; i < N; i++) { const t = i / SR; while (j < talk.length && t > talk[j][1]) j++; const to = j < talk.length && t >= talk[j][0] ? .4 : 1; duck += (to - duck) * (to < duck ? .0012 : .00018); const mute = t > hole && t < twist + .2 ? Math.exp(-(t - hole) * 14) : 1; out[i] = bus[i] * duck * mute * .8 * level; }
  // effects: [t, kind, gain, pitch]
  for (const [t, what, v = 1, p = 1] of sfx) { const a = Math.floor(t * SR); const each = (d, f) => { for (let i = 0; i < d * SR; i++) if (a + i >= 0 && a + i < N) out[a + i] += f(i / SR, i) * v; }; let y = 0, z = 0;
    if (what === 'thud') { let ph = 0; each(.4, x => { ph += (38 + 90 * Math.exp(-x * 26)) * p / SR; return Math.sin(TAU * ph) * Math.exp(-x * 9) * .55 + rnd() * Math.exp(-x * 60) * .12; }); }
    else if (what === 'whoosh') each(.42, x => { const c = .03 + .3 * Math.sin(Math.PI * x / .42) ** 2 * p; y += (rnd() - y) * c; z += (y - z) * .05; return (y - z) * Math.sin(Math.PI * x / .42) ** 1.6 * .55; });
    else if (what === 'tick') each(.05, x => (Math.sin(TAU * 1900 * p * x) * .5 + rnd() * .3) * Math.exp(-x * 110) * .3);
    else if (what === 'drip') { let ph = 0; each(.16, x => { ph += (520 + 1500 * x / .16) * p / SR; return Math.sin(TAU * ph) * Math.exp(-x * 26) * Math.min(1, x * 300) * .3; }); }
    else if (what === 'ding') each(1.1, x => (Math.sin(TAU * 1318 * p * x) + .5 * Math.sin(TAU * 2637 * p * x) * Math.exp(-x * 4) + .25 * Math.sin(TAU * 3951 * p * x) * Math.exp(-x * 8)) * Math.exp(-x * 4.2) * Math.min(1, x * 500) * .16);
    else if (what === 'crack') { const g = Array.from({ length: 9 }, () => [Math.abs(rnd()) * .09, .4 + Math.abs(rnd())]); each(.4, x => { let s = 0; for (const [o, q] of g) if (x > o) s += rnd() * Math.exp(-(x - o) * 150 * q) * q; return s * .3; }); }
    else if (what === 'shatter') { const g = Array.from({ length: 34 }, () => [Math.abs(rnd()) ** 1.6 * .8, 2200 + 3800 * Math.abs(rnd()), .3 + Math.abs(rnd())]); let ph = 0; each(1.4, x => { ph += (40 + 80 * Math.exp(-x * 22)) / SR; let s = Math.sin(TAU * ph) * Math.exp(-x * 9) * 1.8 + rnd() * Math.exp(-x * 14) * .9; for (const [o, f, q] of g) if (x > o) s += Math.sin(TAU * f * p * (x - o)) * Math.exp(-(x - o) * 26) * q * .5; return s * .26; }); }
    else if (what === 'riser') each(p, x => { const u = x / p; y += (rnd() - y) * (.02 + .3 * u * u); return y * u * u * .4; });
    else if (what === 'stop') each(.3, x => Math.sin(TAU * (300 - 760 * x) * x) * Math.exp(-x * 9) * .3);
    else throw Error(`sfx "${what}"?`); }
  for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i] * 1.05) * Math.min(1, (N - i) / (.25 * SR));
  return out;
}
