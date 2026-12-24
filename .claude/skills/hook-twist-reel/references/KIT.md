# Drawing and timing

Everything is on a 1080×1920 canvas. `scene(T, k)` runs once: compute times there, draw in `draw(t)`.

## Time comes from the words
`T.cue('fix', 'freezer')` is the second the word is said; `T.at(id)` / `T.end(id)` a line's start / end; `T.twist`, `T.solved`,
`T.ending`. Korean matches a word's beginning (`T.cue('moon', '달에')`). Change a line, re-run `voice.py`, and the film re-times
itself. A typed second is a bug waiting for the next edit.

| helper | use |
|---|---|
| `seg(t, a, b)` | 0 → 1 between two times |
| `ramp(t, a, d, ease)` | the same with easing, from `a` for `d` seconds |
| `pop(t, a, d, k)` | arrives, overshoots by `k`, settles: anything with weight |
| `hit(t, a, d)` | 1 at `a`, then decays: shake, flash, a swollen number |
| `keys([{ t, x, e }])` | story keys on any channels (`e` is the ease that arrives there) |
| `noise(t, seed)` · `hash(i, seed)` | smooth drift · a fixed random number per thing |

## The kit
- `k.field(colour, { floor, light, dark, cx, cy })` — the lit field; `floor` is the y where the ground starts.
- `k.shadow(x, y, w, h, a)` before the thing that casts it. A hero without one floats.
- `k.poly(points, r)`, `k.rect(x, y, w, h, r)` make a path; fill or stroke it yourself (`k.g` is the 2D context).
- `k.line(points, width, colour, u)` draws on to `u` and returns the pen's position.
- `k.text(s, x, y, size, colour, { align, w, u, a, track, box })` — always through here, so the check can see it.
- `k.at(x, y, rotate, scale, fn)`, `k.check(x, y, size, colour, u)`, `k.burst(x, y, u, colour, { up: 1 })` (streaks; `up` keeps
  them out of the caption). Draw a burst before the hero, or it lands on top.
- The font holds Latin, KS X 1001 Hangul and common punctuation. `−`, `÷`, `½`, `⅔` are **not** in it; the check names any
  letter that falls back.

## A hero that looks made
Three tones at least (light side, body, dark side), one hard highlight, a rim where it meets the field, a contact shadow, and
one thing about its material (bubbles in ice, layers in paper). Give it 45–60 % of the frame's width in its big shots.
A second file for the hero (`ice.js`) keeps `film.js` readable.

## Placement
Hero's base near y 1225, caption baseline 1440, titles and counters y 330–500. Free of the app's buttons: x 50–1030,
y 200–1560.

## Colour
Two or three saturated fields for the whole film. The twist's field must differ in hue *and* value (check: mean colour moves
≥ 45). A mirror ending goes back to the opening field. White captions on dark or saturated fields, ink on light ones (≥ 2.8:1).

## Sound
`sfx: T => [[time, name, gain, pitch]]`: `thud`, `whoosh`, `tick`, `drip`, `ding`, `crack`, `shatter`, `riser` (pitch = its length in
seconds), `stop`. An effect belongs to something seen, on its frame. `music: { bpm, root, level }`; `render.mjs --music track.wav`
lays another track (then its silence before the twist is yours to cut).
