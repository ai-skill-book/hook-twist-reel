# hook-twist-reel

Give it a topic; it plans, writes, draws, voices and renders a vertical reel (1080×1920 MP4) by a method: a start that
lands in three seconds (cognitive conflict, visual hook or curiosity gap), a twist where everything looks solved, and an
ending of one kind (catharsis, cliffhanger or mirroring). The method is data, and a check script fails a reel that breaks it.

```bash
node .claude/skills/hook-twist-reel/scripts/plan.mjs   .claude/skills/hook-twist-reel/examples/stick       # the script against the method
node .claude/skills/hook-twist-reel/scripts/check.mjs  .claude/skills/hook-twist-reel/examples/stick       # the whole film, ~10 s
node .claude/skills/hook-twist-reel/scripts/render.mjs .claude/skills/hook-twist-reel/starter              # starter/out/starter.mp4 (music and effects)
python3 .claude/skills/hook-twist-reel/scripts/voice.py .claude/skills/hook-twist-reel/starter             # add the narration, then render again

node .claude/skills/hook-twist-reel/scripts/new-reel.mjs my-reel --title "빵은 왜 굳을까" --hook gap --ending mirror
```

Requirements: Node + Playwright Chromium, ffmpeg; Python 3 with `supertonic faster-whisper soundfile` for the narration.

Source: the method is from moment.ryan's reel, https://www.instagram.com/reel/DhJ2DdlRBXE/?jplx=MWd2ZHczbDluYTFlZw== ;
the four questions asked before the script (known, useful, today, simple) are from the same author's https://www.instagram.com/reel/DhNca0QRPLM/?dmpr=MXNraDhoajFoa2dvbg== ;
the first cut, the answer by three seconds and the detail others leave out are from marketer.log's threads, https://www.threads.com/@marketer.log/post/Dgn7MOUk-eb and two more on https://www.threads.com/@marketer.log .
Examples: `examples/stick` 「당신의 기억은 얼음입니다」 (47 s), `starter` 「종이를 마흔두 번 접으면」 (28 s), both in Korean.
