// 「__TITLE__」 — hook: __HOOK__ · ending: __ENDING__
import { W, H, TAU, E, clamp, lerp, seg, ramp, pop, hit, hash, mix, alpha } from './lib/kit.js';
import { keys, noise } from './lib/principles.js';

const BUILD = '#0d6b66', TWIST = '#ff7a66', INK = '#16201f'; // Replace: two fields that could not be mistaken for each other

export default {
  title: '__TITLE__', lang: '__LANG__', fps: 30, tail: 1.2, credit: '',
  voiceAs: { name: 'F3', speed: 1.05 }, music: { bpm: 116, root: 45 },
  plan: {
    topic: '__TITLE__', audience: 'Replace: who, and what they believe now',
    hook: { type: '__HOOK__', __HOOK_FIELDS__ },
    cut: { kind: 'impact', what: 'Replace: what drops, hits, looks wrong or startles in the first half second', at: .3 }, // impact · odd · reaction
    answer: { question: 'Replace: what the title makes them ask', says: 'Replace: the answer, in words spoken by 3 s', later: 'Replace: what that leaves open', by: 'why' },
    detail: { fact: 'Replace: the one number or fact other videos leave out', line: 'but', how: 'read' }, // read · counted · tried (then also proof: who, when)
    find: { search: 'Replace: what someone would type to find this' },
    twist: { belief: 'Replace: what the solved line lets them think', truth: 'Replace: what is really so' },
    ending: { type: '__ENDING__', __ENDING_FIELDS__ },
    asks: { // the four questions; a no is fixed here before anything is drawn
      known: { narrow: 'Replace: the topic as an enthusiast says it', wide: 'Replace: the same topic as nearly everybody meets it', anchor: 'Replace: an everyday word said in the first 10 s' },
      useful: { take: 'Replace: what they would save it for', line: 'end' },
      today: { act: 'Replace: what they can do today', needs: 'Replace: things they already have', line: 'end' },
      simple: { retell: 'Replace: how a ten-year-old tells it to a friend', terms: {} },
    },
    tried: { // write all six, then choose
      hooks: { conflict: 'Replace: A is B (two things that do not belong together)', visual: 'Replace: the move', gap: 'Replace: the result, said; its how or why left out' },
      endings: { catharsis: 'Replace:', cliffhanger: 'Replace:', mirror: 'Replace:' },
    },
  },
  // role: hook · promise · build · solved · twist · recap · ending. cap: the same words, a phrase at a time, one *marked*.
  lines: [
    { id: 'hook', role: 'hook', say: 'Replace: one sentence, under three seconds.', cap: ['Replace: one sentence,', 'under *three seconds.*'], gap: .15 },
    { id: 'why', role: 'build', say: 'Replace: the first step.', cap: ['Replace: the *first step.*'], gap: .15 },
    { id: 'done', role: 'solved', say: 'Replace: it works. Solved.', cap: ['Replace: it works.', '*Solved.*'], gap: .75 },
    { id: 'but', role: 'twist', say: 'Replace: except it does not.', cap: ['Replace: except', 'it *does not.*'], gap: .3 },
    { id: 'end', role: 'ending', say: 'Replace: the last line.', cap: ['Replace: the *last line.*'], gap: .2 },
  ],
  sfx: T => [[.05, 'whoosh', .8], [T.cue('done', 'solved'), 'ding', 1], [T.twist - .5, 'stop', 1], [T.twist, 'thud', 1.2]],
  scene(T, k) {
    const g = k.g, GY = 1225, tw = T.twist;
    return {
      draw(t) { // Replace: one hero, seen on frame one; what changes in it is the argument
        k.field(t < tw - .02 ? BUILD : TWIST, { floor: GY - 60 }); const u = pop(t, 0, .5, 1.4);
        k.shadow(W / 2, GY, 520, 120, .4); g.fillStyle = '#fff8e6'; k.rect(W / 2 - 200, GY - 400 * u, 400, 400 * u, 40); g.fill();
      },
      caption: t => t < tw - .02 ? { ink: '#fff', mark: '#ffe07a' } : { ink: INK, mark: '#7a0f00' },
      creditInk: t => 'rgba(255,255,255,.75)',
    };
  },
};
