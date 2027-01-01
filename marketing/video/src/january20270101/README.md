# A windowsill resolution

Only art-supported cat stories qualified. Each treatment goes from Rare December (December only) to Common January (January only), then Epic Winter (December through February). The season stays put. All pass product truth. Scores out of five cover entertainment, desire to collect, hook, novelty, visual fit and pacing in that order.

| Treatment | Why collect | Scores | Decision |
|---|---|---|---|
| A resolution to go outdoors. Slide the tree away like a window sash, stop at the sill and pair it with a portable winter. | Two ingenious ways to enjoy snow with warm paws. | 5 5 5 5 5 5 | Selected. The second cat takes the joke further. |
| A scarf contest. A red fabric strip rolls to blue. Winter shows up in matching knitwear. | Collect a blue scarf pair. | 4 4 4 4 5 4 | The scarves are easy to miss on small screens. |
| Guess the view. Three postcard cutouts follow a village from behind the tree to the glass globe. | Hunt for tiny lit houses across the cards. | 4 4 4 4 4 4 | Too much zoom to see the houses. |
| Choose a snow day. A diagonal travel ticket swaps tree duty for window watching and adds a castle tour in a globe. | Choose a lookout or a miniature kingdom. | 4 5 4 4 4 4 | The ticket competes with the faces. |

The resolution is imagined dialogue. A single moving sash marks the monthly change, a paired portrait keeps January on screen as Winter joins, and Purrcy closes with the collection invitation.

## Production

Run `youtube-short-20270101-calendar-rollover-01` uses source `yt_short_20270101_sill_resolution`. Copy narration and caption JSON into the local run folder. The manifest is in the publication ledger. Prepare the output and run npm run prepare:assets. Generate the voice locally with prepare-kokoro-voice.py, am_fenrir at 0.91, lead 0.30 s and gap 0.42 s. The canonical EQ (+2.2 dB at 180 Hz, −1.4 dB at 3 kHz), 1.8:1 compressor and −18 LUFS / −3 dBTP normalization yielded −18.59 LUFS. Final level trim of +0.59 dB with a latency-compensated limiter at 0.703 (5 ms attack and 60 ms release) gave −18.08 LUFS and −3.06 dBTP. All eight cues follow Kokoro timings.

The continuous opening 30 seconds of [One Step at a time by Alex McCulloch / Pro Sensory](https://opengameart.org/content/one-step-at-a-time) use the [CC0 license](https://creativecommons.org/publicdomain/zero/1.0/). [Source recording](https://opengameart.org/sites/default/files/OneStepAtATIme.wav) SHA-256 `351f4c04d435090d50c1a2c33de2e82a9ebea70242aa6a763486ae485d239daf`. Track and arrangement both cleared the four-release interval. Use prepare_video_music.py with playful mood and one-step-at-a-time, start 0, duration 30. The gentle steel and jazz guitar keeps the cat's grand plan light. The closing guitar phrase plays under the wave. I listened to the encoded mix in full. The isolated bed measured −28.60 LUFS and −14.10 dBTP with 0.7/0.9 s fades. Run duck.py with NumPy and SoundFile for 3 dB speech ducking with 150 ms ramps.

Use the standalone index.tsx entry and Sill composition. Render Window and Pair as vertical stills. The single portrait keeps the paws and window in view at small sizes and saves the globe reveal, so Window won. The master has 900 frames of 1080×1920 H.264 at 30 fps and stereo 48 kHz AAC. Audio extends to 30.059 seconds with padding, which YouTube reports as 31 seconds. Final mix measured −18.53 LUFS and −4.84 dBTP. After aligning the 42.67 ms AAC offset, each cue matched the narration above 0.9998 correlation, with 2.997–3.014 dB additional ducking.

Lint, TypeScript, 21 tests, SRT and WebVTT in four languages, storyboard (12 frames), both covers, ffprobe and publisher dry run passed. Verified [the same upload](https://www.youtube.com/watch?v=Q73lJrUoIdM) privately and publicly, including channel, custom thumbnail and serving EN/RU/TR/ID captions. Published 2027-01-01 18:50:28 UTC. Master SHA-256 `828a01953bba34388df3d39694ae7056fd2c7bd9be98e32230de8e8df34a4094`.
