# Music for player-facing videos

The owner requested varied melodies matched to the story on 2026-10-24.
`config/music-library.json` contains the recordings, exact source pages,
CC0 license evidence, file hashes, durations, and mood directions. Sources
are cached locally under gitignored `marketing/generated/music-library/`.
The catalog is a shortlist with verified licensing and files; audition the
chosen passage in context on each production run. Source tags alone do not
prove that an excerpt sounds right under Purrcy's voice.

| Recording | Story direction |
| --- | --- |
| [Shop Theme — Cleyton Kauffman](https://opengameart.org/content/shop-theme) | Relaxed bossa nova for sly cats, browsing, swaps, and a playful choice |
| [Happy moments — Centurion_of_war](https://opengameart.org/content/happy-moments) | Hopeful piano for a small victory, discovery, or collection celebration |
| [Feel good island — Brandon75689](https://opengameart.org/content/feel-good-island) | Comic piano/marimba for a cat's mishap, puzzle, or cheeky payoff |
| [Happy Clappy Loop — OwlishMedia](https://opengameart.org/content/happy-clappy-loop) | Cheerful piano for an energetic joke or choice; use a continuous phrase |
| [Loop Town — Fupi](https://opengameart.org/content/loop-town) | Lively town adventures and professions; the middle has a calmer section |
| [Home — heartade](https://opengameart.org/content/childrens-game-music-3-home) | Peaceful piano/flute/strings for sleepy cats, home, and a gentle story |
| [bright song — haruta](https://opengameart.org/content/bright-song) | Bright discovery, a festive reveal, or a cheerful seasonal transition |
| [One Step at a time — Alex McCulloch](https://opengameart.org/content/one-step-at-a-time) | Easygoing steel/jazz guitar for a cheeky character, a cozy chat, or a small discovery |

Halloween still means friendly costumes and comedy; do not automatically choose
horror music. Rain does not require sad music. Match the actual emotional arc.
Keep rejecting shrill, toy-like, dark, anxious, and constant-percussion passages.
If none fits, extend the cleared catalog instead of reusing a mismatched track.

## Selection and preparation

List candidates matching the story mood and excluding the last four public
runs across all video formats:

```bash
python3 scripts/prepare_video_music.py --run-id <run_id> --mood playful
```

Prepare the chosen passage, and copy the returned audio object into the run's
manifest. This downloads only the hash-verified original when the cache is
missing. Select the normal Shop Theme recording, never its radio effect.

```bash
python3 scripts/prepare_video_music.py --run-id <run_id> --mood playful \
  --track shop-theme --start 8 --duration 32 \
  --reason "The relaxed bossa supports the sock thief's innocent expression before the joke."
```

No looping, speeding, pitch shifting, or renaming to evade rotation. A source
recording and its excerpts share `arrangement_id`. The Alternative Acoustic
07/09 + Fireplace arrangement is retired from new production. For a long Sunday
episode, choose a recording long enough for the whole bed; do not repeat an
18-second phrase for several minutes. Pass `--duration <seconds>` when listing
candidates to filter out short recordings. Plan a natural episode length within
60–180 seconds that fits the chosen recording, or extend the cleared catalog
before producing a longer episode. Happy Clappy is only 17.4 seconds and is
eligible only for the occasional naturally short 15–17 second concept.

Preparation targets −28.5 LUFS, limits peaks below −12 dBFS, uses 48 kHz stereo, and
0.7/0.9 second fades. The publisher still measures the actual bed and final
mix. Keep music at least 10 dB below narration with a further 2–4 dB speech
duck. Audition the excerpt and document the reason it fits this particular
story. Record `music_track_id` and `music_arrangement_id` in history only after
remote publication verification. Existing historic run IDs are a frozen
compatibility list; new runs cannot opt out of editorial or music gates.
