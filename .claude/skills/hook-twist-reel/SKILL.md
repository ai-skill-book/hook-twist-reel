---
name: hook-twist-reel
description: Give it a topic and it plans, writes, draws, voices and renders a finished vertical reel (1080×1920 MP4, 15–60 s) by a fixed production method — the first 3 seconds use one of three starts (cognitive conflict, visual hook, curiosity gap), a twist lands exactly where everything looks solved, and the end is one of three (catharsis, cliffhanger, mirroring the first line so it means something else). Before that, four questions about the topic must all be a yes (do many people know it, is it useful, can they do it today, would a ten-year-old follow). The first cut happens within half a second, the title's question is answered within three (the why and the twist come later), and one detail others leave out is in it. Six openings and endings are written before one is chosen; every line has a role, and the role drives the picture (the colour field flips on the twist), the music (it stops before the twist) and the checks, which fail a reel that breaks the method. All pictures and music are code; narration is a free local voice (Supertonic) or the person's own recordings, with captions and drawings landing on the spoken word. Each topic gets its own metaphor, hero object, scenes, colours and words. Use for "릴스 만들어줘", "릴스 기획해줘", "쇼츠 기획", "조회수 나오는 영상", "훅 있는 영상", "반전 있는 쇼츠", "주제만 주면 영상으로", "이 방법으로 ○○ 영상 만들어줘", "주제만 바꿔서", "plan a reel", "make a reel about", "viral short", "hook and twist", "explainer reel from a topic". Source — made from https://www.instagram.com/reel/DhJ2DdlRBXE/?jplx=MWd2ZHczbDluYTFlZw==, https://www.instagram.com/reel/DhNca0QRPLM/?dmpr=MXNraDhoajFoa2dvbg==, https://www.threads.com/@marketer.log/post/Dgn7MOUk-eb and https://www.threads.com/@marketer.log.
---

# hook-twist-reel

A topic goes in; a finished reel comes out, made by a method rather than by taste. "Plan me a million-view reel" gives a
model nothing to aim at. This skill gives it three things to hit — **start, ending, twist** — and four questions to pass
first — **known, useful, today, simple** — writes them down as data, builds the film from that data, and measures the film
against it.

Made from moment.ryan's reel, https://www.instagram.com/reel/DhJ2DdlRBXE/?jplx=MWd2ZHczbDluYTFlZw== , which teaches the
method: put one of three starts in the first three seconds, end in one of three ways, and put a twist where every problem
seems solved. The four questions are from the same author's second reel, https://www.instagram.com/reel/DhNca0QRPLM/?dmpr=MXNraDhoajFoa2dvbg== .
Answer first, the first cut, the detail and "still found next year" are from three threads by marketer.log (https://www.threads.com/@marketer.log/post/Dgn7MOUk-eb ,
and two more on https://www.threads.com/@marketer.log ). The skill takes the method, not the sources' look, words or presenter (`references/SOURCE.md`). Built and
proven in this repo on `examples/stick` 「당신의 기억은 얼음입니다」 (conflict → mirror, Korean, 47 s) and the starter
「종이를 마흔두 번 접으면」 (gap → catharsis, Korean, 28 s).

**Fixed by the skill (the method and the form)**
- **Four questions**, all yes before anything is drawn (`plan.asks`): *known* (many people already know the thing it is
  about), *useful* (they would save it or send it), *today* (they can do it now with what they have), *simple* (a
  ten-year-old follows). A no is fixed where it is; the topic is widened, not thrown away.
- **Start**, over by 3.0 s, one device: *conflict* (two ideas that do not belong together in one sentence), *visual* (a
  dramatic move already running on frame one), *gap* (a result shown, its how or why left out; never a bare question).
- **The first three seconds**: a *cut* by 0.5 s (`plan.cut`: impact, odd or reaction), the title's question *answered* by 3 s
  (`plan.answer`), nothing said about the video itself. The why comes later; the twist is not given away.
- **What stays**: one *detail* others leave out, read, counted or really tried (`plan.detail`); words someone would search for, and
  nothing that dates it (`plan.find`); a product, if there is one, never first and at most a fifth of the film (`plan.promo`).
- **Twist**, straight after a line that sounds like the end ("Problem solved."), at 45–82 % of the film. It overturns
  what that line let them believe.
- **Ending**, one device: *catharsis* (everything promised is delivered), *cliffhanger* (the last line opens the next
  video), *mirror* (the first line comes back word for word and means something else).
- **Roles**: `hook → (promise) → build… → solved → twist… → (recap) → ending`. A new thing at least every 3 s.
- **The picture**: one hero object, large, on one colour field, lit from the upper left, a ground, a little grain. The
  field flips on the twist. Captions a phrase at a time, one word marked, on the word as it is said.
- **The sound**: a pulse from frame one, layers added as the case builds, a cadence on "solved", a hole of silence, the
  twist in the minor, an ending that resolves (or, for a cliffhanger, does not). Voice in front, -14 LUFS.
- Code only: no images, footage, models or generated pictures; bundled font; nothing loaded from the network.

**Designed for every topic (never reused from an example)**
- The claim, the belief it overturns, and the source of every number.
- The metaphor and the hero object, and what happens to it (it must be able to act out the argument).
- Six written candidates (three starts, three endings) and the choice; every line, caption, shot, colour, effect.
- Language, voice, tempo, length.

## What's in this folder
| path | what |
|---|---|
| `lib/plan.js` | the method as data: the four questions, the first cut, devices, roles, limits, the timeline (words → seconds) and `lint()` |
| `lib/reel.js` | the engine: `T` (time of any line or word), captions, grain, page contract, live player |
| `lib/kit.js` | drawing: field, shadow, poly, line (drawn on), text, check, burst; pop / hit / ramp / seg timing |
| `lib/sound.js` | the music with the method's shape, and the effects, synthesised |
| `lib/principles.js` | the animation toolkit (copied from `principle-pass`): `keys`, `noise`, `dynamics`, easings |
| `lib/fonts/` | Pretendard Black / Bold, Latin + KS X 1001 Hangul (OFL) |
| `scripts/new-reel.mjs` | start a project (`--title --lang --hook --ending`; `--refresh` re-copies `lib/`) |
| `scripts/plan.mjs` | the script against the method, instantly, before anything is drawn |
| `scripts/voice.py` | speak the lines (Supertonic) or take recordings (`--takes`), time every word (Whisper) → `voice.json` |
| `scripts/check.mjs` | the gates: method, words, picture, pace, twist, ending, sound (~10 s for a 45 s film) |
| `scripts/render.mjs` | MP4; `--beats` storyboard, `--stills`, `--sheet`, `--strip` (consecutive frames), `--clip`, `--sound` (new sound, same picture) |
| `templates/` | what `new-reel.mjs` writes: `film.js`, `index.html`, `BRIEF.md` |
| `starter/` · `examples/stick/` | two finished reels with their briefs: study them, do not re-skin them |
| `references/` | **METHOD** (how to write each device, with tests) · **KIT** (drawing and timing) · **SOURCE** · **LESSONS** |

## Project layout (what you create)
```
my-reel/
  BRIEF.md     topic, belief, sources, six candidates, metaphor, shot table, stills review
  film.js      export default { title, lang, plan, lines, sfx, scene }
  index.html   the live page
  voice.json   word timings (commit it)        lib/  the engine
  cache/ out/  spoken audio, stills, the MP4   (git-ignored)
```
Requirements: Node + Playwright Chromium, ffmpeg; for the voice Python 3 with `pip install supertonic faster-whisper
soundfile` (CPU; ~700 MB of models on first use). Without a voice the film still plays and renders, on estimated timing.

## Workflow
1. **Topic → brief.** `node <skill>/scripts/new-reel.mjs my-reel --title "…" --lang ko`. Read `references/METHOD.md`,
   research the topic (every number gets a source you have opened), and fill `BRIEF.md`: what the viewer believes now,
   the fact that overturns it, **three starts and three endings, all written out**, the pair chosen and why, the
   metaphor and its hero object. If the topic has no fact that overturns a belief, look again: without one there is no
   twist, and no reel.
   Then the **four questions** (METHOD.md, "Before the script"): widen the topic until nearly everybody has met it, name
   what they would save it for, the act they can do today, and how a ten-year-old would retell it. Fix each no here.
   Then the **first three seconds** (METHOD.md): the first cut, the question the title raises, its answer in one breath, what that
   leaves open, and the detail you found that other videos on the topic do not have.
2. **Script.** Fill `plan` and `lines` in `film.js`. `node <skill>/scripts/plan.mjs my-reel` until every row is `ok`.
   Read it aloud once: would the `solved` line fool you?
3. **Voice.** `python3 <skill>/scripts/voice.py my-reel --sample F1,F3,M2` to choose, then without `--sample`. Lines it
   reports as misheard get a `read:` spelling. The person's own voice: `--takes <folder of <line id>.wav>`. Run
   `plan.mjs` again; the timing is now real.
4. **Draw.** `scene(T, k)` in `film.js`: one shot per beat, everything timed from `T.cue('line', 'word')`, never from
   typed seconds. Hero on frame one. Story keys first, then weight (`references/ANIMATION-PRINCIPLES.md`). Look as you go: `render.mjs my-reel --beats`, `--stills 4.2`, and `python3 -m http.server` for the live page
   (keys 1–4 jump to the hook, solved, twist, ending).
5. **Check.** `node <skill>/scripts/check.mjs my-reel` must end `all checks passed`.
6. **Look.** `--sheet 32`, then `--strip <t>,1` over the hook, the twist and the last beat: consecutive frames at speed
   show what stills hide. Answer the stills review in `BRIEF.md`; fix; repeat 5–6.
7. **Render.** `node <skill>/scripts/render.mjs my-reel` → `out/my-reel.mp4` (8–20 frames a second on 4 cores; run it in
   the background). Watch it with sound before sending it, and transcribe
   the MP4 once without a prompt: a key word Whisper cannot hear is under an effect.

Only a plan wanted ("기획만 해줘")? Stop after step 2 and hand over the brief and the beat table.
Filming it themselves? The same table is their shooting script; `vlog-shorts` edits the clips.

## Rules
- **Design per topic.** New claim, metaphor, hero, scenes, colours, words. Never re-skin the ice cube or the paper pile;
  never fall back on a talking robot, a light bulb or a brain. `check.mjs` fails a film with template text left in.
- **Four yeses.** Known, useful, today, simple; the owner asked for the second reel's checklist to be part of the method
  ("이 내용도 반영해줄래", 2026-12-22). The useful line and the today line are spoken in the film, not only noted in the plan. Simple
  weighs most: when it fails, the other three do not reach anyone. Say "열에 넷", not "40퍼센트"; "한 학자", not a surname nobody knows
  (names, units and exact figures go small on screen or in the brief). `plan.mjs` flags long sentences and hard words.
- **Answer first, twist later.** A reel that opens with "왜 그럴까요?" or "알려드릴게요" makes them wait for something they do not have yet.
  Say the conclusion within 3 s and leave its reason open (the owner sent marketer.log's threads on this, 2026-12-24). The answer is
  the one everybody would accept; that it is not the whole story is the twist, and the start must not hint at it.
- **Something happens by 0.5 s.** It drops, hits, spills, is done the wrong way, or startles. Never a title card, a logo, a product
  held up, a slow establishing shot.
- **One detail others left out**, exact, with where it came from. "직접 해봤다" only if the person whose reel it is did it, with who and when
  (`proof`); a trial, a number or a result nobody had is never written.
- **No expiry date.** No "요즘", no trend, no season, unless the brief is about one.
- **One style.** One hero on one field, big, lit, grounded; the two examples show the range. No stock-icon layouts, no
  slides of bullet points.
- **One device each.** A start that is a conflict *and* a question is neither. Name it, do it, be done in 3 seconds.
- **The solved line must be believable.** The viewer has to feel finished: a tick, a cadence, a held breath. Then flip.
- **The twist is true.** It comes from a source, not from withholding something the viewer should have been told. No
  bait: whatever the hook asks is answered in the film (a cliffhanger opens a *new* question).
- **Every number has a source** on its line (`source:`), opened and read, and says what the source says — no rounding up,
  no claim wider than the study. Tell the person anything you could not verify.
- **The picture argues.** The hero changes because of what is said, on the word that says it. If a shot would work with
  the sound of another line, redraw it.
- **Something always lives.** No stretch over 3 s without an event, no frame frozen: a slow push, a drip, a drift. Big
  moves wind up first and settle after.
- **Joined shots join.** What carries over a cut (size, place, colour of the hero) matches; look at the strip.
- **Korean, unless the brief says otherwise.** Voice, captions, titles, axis labels, even the nonsense syllables: the first
  example was in English and the owner asked for it in Korean ("한글로 만들어줘", 2026-12-21). `new-reel.mjs` picks `ko` unless `--lang en`.
  Write the script in Korean from the idea, not line by line from English; every `T.cue` then moves to the Korean word.
- **Words.** One phrase at a time, spoken words only, one marked. On-screen language is the brief's; nothing under 30 px;
  inside x 50–1030, y 200–1560 (the app's own buttons cover the rest).
- **Pure.** Every frame is a function of `t`: no `Math.random`, `Date`, timers or state between frames.
- **The voice is not committed** (`cache/`); `voice.json` is. Paid voices or music only on the person's yes. Use
  Supertonic under its own model licence.

## Contract
`index.html` with `<canvas id="film">` imports `film.js` and calls `reel(film)`. `film.scene(T, k)` returns `{ draw(t),
caption(t, line) → { ink, mark, box? }, creditInk(t) }`. `T`: `cue(id, phrase, n)`, `at(id)`, `end(id)`, `twist`,
`solved`, `ending`, `dur`, `lines`. The page sets `seek(t)` (async), `DURATION`, `FPS`, `SIZE`, `filmInfo()`,
`lintFilm()`, `frameTexts()`, `fontsOk()`, `__ready`. Query: `?render=1` (no player), `?t=`, `?scale=`, `?nograin=1`.
