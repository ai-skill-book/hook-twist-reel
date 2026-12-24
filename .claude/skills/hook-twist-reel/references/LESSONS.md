# Lessons

- **The starter opened with a question and answered it ten seconds later.** "어디까지 닿을까요?" → "달에 닿습니다." in 1.9 s, with the way there left as a
  dotted line; the solved line then says "정말 달에". The twist (twelve folds) lost nothing, since the early answer is the belief it overturns.
- **The ice film's answer ended at 3.06 s.** One filler word ("게다가") went. → look for the word that can go before speeding the voice up.
- **Four questions asked of two finished films: both had a no.** The paper film passed as a wonder and had nothing to do or send; the ice
  film said "에빙하우스", "40퍼센트", "61퍼센트". → a recap line that hands over an act ("친구에게 접어 보라고 하세요"), "한 학자", "열에 넷", "열에 여섯".
- **A usefulness written only in the plan is not in the film.** The plan said "a trick for a friend", the line did not. → `useful.line` and
  `today.line` name spoken lines; read that line and ask whether the answer is really in it.
- **An effect on the key word hides the key word.** Transcribing the finished mix lost "깨뜨리세요" under the shatter and "61퍼센트" under a
  thud and a bell. → on a word the viewer must hear, an effect stays at half gain or waits until the word is over; transcribe the MP4 without
  a prompt before sending it (`voice.py`'s own "heard" score is prompted with the line, so it flatters).
- **"문제 해결." and "61퍼센트" were swallowed by the voice itself.** → a full sentence ("문제가 해결됐습니다.") and a spelled-out `read:`.
- **The last chord rang into the silence before the twist** once the lines moved. → `sound.js` damps the music in the hole.
- **Changing the language is a new script, not subtitles.** Korean puts the verb last, so the picture's cue moves: "다시 얼리면" had to come
  before "사라지기 전에" for the freeze to land where it did. → rewrite the lines for the order the pictures need, re-point every `T.cue`,
  re-run `voice.py` and `check.mjs`. Whisper heard all twelve lines; "그런데," alone was too short to read and joined the next phrase.

- **Copying the look instead of the method.** The first attempt rebuilt the source's neon talking head; the owner stopped it: the
  ask was the production method in the reel, applied so that a topic alone gives a video (2026-12-21). → When a source *teaches*,
  the skill is what it teaches. Its look is only its own example.
- **A check that could not fail.** "Longest quiet stretch 0.1 s" was the film grain counted as movement. → Measure with
  `?nograin=1`; break the film on purpose and see each row fail (12 mutations; one slipped through, next line).
- **"Sixty-one." had no source and passed.** The rule looked for digits. → `NUMBER` in `plan.js` reads spelled-out amounts too.
- **Whisper invented a sentence** for a 1.3-second line ("Thank you for watching…"). → `voice.py` pads each line with silence, and
  spreads the words by length when what was heard is not the line.
- **faster-whisper's own decoder broke** with a newer `av`. → audio goes in as an array decoded by ffmpeg.
- **`⅔`, `−`, `÷`, `½` fell back to a serif.** → the font row names missing letters; write "-66%", "절반".
- **The sheet of paper jumped at every fold**: each fold started from a sheet of another shape. → half the sheet × √2 *is* the next
  sheet; make the end of one move the start of the next.
- **The key shrank on the frame the ice broke.** → what leaves a container starts at the size, place and angle it had inside.
- **Four empty yellow frames after the flip.** The new shot's first thing popped in from nothing. → start its pops before the cut.
- **Shards and streaks over the caption.** → `burst({ up: 1 })`, and a floor above y 1330 for anything that falls.
- **Frozen while "the fix sounds easy".** Two seconds with nothing moving, though the voice went on. → cold creeping in from the side
  announces the next shot; a slow push under every hold.
- **A counter that swelled on every step shivered.** → only the number that matters gets the hit.
- **One `loudnorm` pass left the starter at -16.6 LUFS**, though the command asked for -14. → `render.mjs` measures its own output, corrects
  the gain into a limiter, and prints the figure it got.
- **Sample stills came out redder than the film**: ffmpeg wrote a BT.709 frame into a JPEG that is read as BT.601. → convert the matrix
  (`scale=in_color_matrix=bt709:out_color_matrix=bt601:out_range=pc`) or go through `--stills`.
