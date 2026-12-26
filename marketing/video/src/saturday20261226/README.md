# The bedtime loophole

English Short for December 26, 2026 at 16:00 in Belgrade. December rollover BqvDE-EP5Kc is already public. The November 29 Transport episode is the last verified Pawcast. Its bakery-by-starship, ticket-for-one and water-runway excerpts have all aired. No Sunday cleanup is due.

Only player stories with a real collecting reason entered scoring. Product truth is required. Scores run from one to five.

| Idea | Fun | Want to collect | Hook | Novelty | Visuals | Pace | Truth |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The bedtime loophole | 5 | 5 | 5 | 5 | 5 | 5 | Pass |
| Who gets a seat on Gift Sleigh? | 5 | 4 | 4 | 4 | 5 | 4 | Pass |
| Two stops or a mountain? | 4 | 4 | 4 | 4 | 5 | 4 | Pass |
| Midnight nap challenge | 4 | 5 | 4 | 4 | 5 | 4 | Pass |

The kitten gets to stay up until he counts every window on the last page. A page turn reveals a village. He starts over on purpose. Pair Christmas Story with Storybook Comes Alive to keep both halves of the joke. Use a clothbound storybook, a running count and a page turn. End on both collectible cards and the Telegram handle.

Gift Sleigh asks whether the passenger or the presents should ride. It needs more explanation of the hypothetical choice. The unused Alpine Cable Car detour from youtube-full-20261129-sunday-01 (mountain-pastry-detour) would rebuild the bakery errand as a vertical altitude climb from City Bus to Alpine Cable Car. The absurd pastry trip has already had three spin-offs. Ten Seconds and Twelfth Chime catch two kittens outlasting the sleepy narrator, a better fit for New Year's Eve. No Sunday excerpt is used in the winning story.

## Storyboard and art

The first nine seconds show Grandma reading Christmas Story (Uncommon). Turn the page as Purrcy introduces the village. Count to seventeen on Storybook Comes Alive (Mythic), hesitate and go back to one on “On purpose.” At 17.7 seconds, place both cards together with their rarities and inclusive drop window, December 16, 2026 through January 15, 2027. Hold the organic Telegram invitation from 22.4 seconds through the end. The story is invented for these illustrations. Neither the count nor the page turn is an in-game action. Both prepared PNGs match the repository and runtime originals. Purrcy appears only in voice.

Compared two 1080 × 1920 posters in the centered 4:5 crop. “Past bedtime!” shows both cards clearly, but “One more page?” gives the kitten a larger face and makes the tiny illuminated windows visible before the story starts. Selected the close-up. The second storyboard pass separates the headings during the page turn.

## Reproduction and sound

Run ID is youtube-short-20261226-saturday-01. Use prepare-output and prepare:assets. Copy narration.txt and captions to the run directory. Use the run manifest from the durable publication ledger. Generate local am_fenrir at 0.91 via prepare-kokoro-voice.py with 0.2 s lead and 0.38 s paragraph gaps. The warm profile applies +2.2 dB at 180 Hz and −1.4 dB at 3 kHz, 1.8:1 compression and −18 LUFS / −3 dBTP normalization. The resulting voice lasts 25.24 s. The eight cue boundaries come from Kokoro.

Use prepare_video_music.py with cozy mood, happy-moments, start 0 and duration 27.5, then run duck.py with NumPy and SoundFile. The music is [Happy moments (1.4) by Centurion_of_war](https://opengameart.org/content/happy-moments), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), [source recording](https://opengameart.org/sites/default/files/piano1.4_0.ogg), SHA-256 c8a94e9bc928e6701784c6533a467392f7fee7490c53c65766401a71e5d5b496. Both the track and arrangement cleared the last four public releases. The source describes hopeful, happy, upbeat music. The continuous opening has 0.7 and 0.9 s fades. I listened to the encoded mix. The piano and soft strings leave space for the lost count and the invitation. There is no persistent drum pulse.

Use index.tsx as the standalone Remotion entry with Bedtime, ClosePoster and CardPoster. The H.264 master has 825 frames at 1080 × 1920, 30 fps with stereo 48 kHz AAC. Voice measured −18.34 LUFS / −3.00 dBTP, music −28.54 LUFS / −14.90 dBTP, final mix −18.96 LUFS / −5.00 dBTP. The 10.20 LU gap precedes an extra 3 dB of ducking with 150 ms ramps. Each decoded cue matched the stems above 0.9999 correlation after a 42.67 ms offset.

Asset preparation, lint, TypeScript, 21 tests, four aligned caption JSON sources and SRT/WebVTT exports, 14 storyboard frames, both posters, render, ffprobe, audio review and publisher dry run passed. Master SHA-256 4984ba4284b419eeab2588b8e27f37687c140ef6aab3fa27d93fc27b0b1bcbc3.

## Publication

Google initially returned invalid_grant before upload. After the owner renewed access, the channel and all four grants were checked. A single private upload passed thumbnail and subtitle verification. [How a Kitten Outsmarted Bedtime](https://www.youtube.com/shorts/xaedy4iwxuw) went public on December 26, 2026 at 22:29:03 in Belgrade. Independent readback confirmed the channel, metadata, public status, custom thumbnail and serving EN/RU/TR/ID captions. The synthetic media declaration was sent as false and omitted from the API response.
