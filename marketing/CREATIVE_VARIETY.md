# Creative Variety for YouTube Shorts

## Goal

Each Short must feel like a new idea, not a reskin of the previous upload. The
creative concept determines the duration and scene rhythm; the pipeline must
never force every story into a 15-second five-scene template.

## Audience and editorial gate (owner feedback, 2026-10-24)

Make a stranger smile, become curious about a cat, and want to collect it in
Telegram. Every Short needs a situation, a turn, and a payoff or a meaningful
viewer choice. Hook the viewer in the first two seconds. A factual statement
about the catalog alone is not a story. Sunday collection reviews need the
same character-led approach: amusing situations and favorites, not a checklist.

Engineering documents and art prompts verify facts and preserve production
quality; they are never the source of entertainment topics. Reject concepts
about prompt wording, model instructions, marker identity across rarities,
frame geometry, foil placement, style references, asset mirroring, or QA.
The October 23 "same pumpkin marker" Short is the negative example, not a
template. Do not turn a production constraint into a hook, quiz, or Sunday excerpt.

Before scoring, reject any concept that cannot answer both: "What is funny,
surprising, relatable, or worth choosing here?" and "Why would someone want
this cat in their collection?" Record `creative.editorial` with `topic`,
`premise`, `payoff`, and `player_appeal`. Allowed topics are `cat_comedy`,
`character_story`, `viewer_choice`, `collection_adventure`, `player_moment`,
and `seasonal_story`. An explainer must start with a relatable player problem
and resolve it through a shipped action. Fictional cat dialogue is fine; do
not imply the illustrated characters move or act inside the command-only game.

Examples to develop against real card art:

- Sock Thief has an impressive collection, but none of it is cards: a sock
  heist with a final stolen sock reveal.
- The baker was left alone with the pastries for five minutes: setup,
  suspiciously innocent face, and an art-supported punchline.
- Pick your Halloween party companion: the candy organizer or the dragon
  costume enthusiast; give each a funny personality before asking the viewer.
- The duplicate you did not want becomes the trade somebody else needed:
  a small player victory backed by the actual trading rules.

These are starting points, not a fixed weekly script. Never invent details
absent from the chosen art or invent game mechanics to make a joke work.

## Concept selection

Before writing code, generate four genuinely different audience-facing candidates.
First apply the editorial gate, then score each from 1–5 for entertainment,
desire to play/collect, hook strength, novelty, visual fit, and readable pacing.
Product truth is a mandatory pass/fail check, not points that can compensate
for a dull premise. Entertainment and desire to play must each score at least
4/5. Save the candidates, rejected reasons, and score in the run README.

Choose from these families and add new families when the catalog supports them:

| Family | Typical shape | Suggested duration |
| --- | --- | --- |
| `card_micro_story` | One hero card, setup, tiny story, payoff | 20–35 s |
| `guess_the_rarity` | Detail clues, pause to guess, reveal | 20–30 s |
| `collection_tour` | One themed world with slow pans and 2–4 cards | 25–45 s |
| `detail_hunt` | Find a visual detail before the answer appears | 18–30 s |
| `pack_suspense` | Pack setup, tension, one or two meaningful reveals | 18–30 s |
| `card_matchup` | Split-screen comparison and viewer choice | 22–40 s |
| `choose_your_favorite` | Contrasting personalities, one clear question | 20–35 s |
| `cozy_ambience` | Calm world-building around one collection | 25–45 s |
| `feature_explainer` | Crafting, trading, gallery, or sharing walkthrough | 30–55 s |
| `catalog_trivia` | A playful character/world quiz with a satisfying answer; no art-production trivia | 20–40 s |

Do not repeat the previous concept family or visual grammar. Do not use a
sequential three-card reveal if it appeared in any of the previous four runs.
Vary card count: one hero card is often stronger than three equal reveals.

## Duration and pacing

- Fifteen seconds is the hard minimum, not a target. Most concepts should land
  naturally between 20 and 40 seconds; explainers may run to 60 seconds.
- Derive `durationInFrames` from the approved storyboard and reading time.
- A primary scene should normally remain visible for at least 2.5 seconds.
- Give a hero card at least 4 seconds when the viewer is expected to inspect it.
- Allow at least 3 seconds for a question or CTA and a visible pause before its
  answer. Use 8–18 frame transitions that support rather than hide the content.
- Do not cut merely to hit a round duration. If copy cannot be read comfortably
  on the first viewing, lengthen the scene or remove copy.

## Music direction

Use [MUSIC_LIBRARY.md](MUSIC_LIBRARY.md) and the track catalog in
`config/music-library.json`. Choose for the story's mood, then apply rotation
across Shorts, Sunday episodes, and rollover videos together. Do not repeat
the same track or underlying arrangement within the last four published runs.
Another excerpt, remix, filename, speed, or EQ of the same melody is the same
arrangement. The overused Alternative Acoustic 07/09 bed is retired from new
production. Do not copy music from a previous episode as a default.

The procedural tone generator used for the 2026-09-25 Friday upload is a legacy
experiment and must not be used again for public content.

- Use a curated, professionally produced instrumental from YouTube Audio
  Library with no attribution requirement, curated CC0 music, or a specific
  owner-approved original track.
- Prefer warm acoustic, soft lo-fi, gentle piano/guitar, cheerful light pop,
  or playful organic textures. Reject chip-tune, toy-like plucks, pure-tone
  synthesis, repetitive eight-note loops, shrill leads, and constant percussion.
- Reject mystical, suspenseful, ominous, dramatic, dark, horror, anxious,
  tense, or melancholic cues. Default to warm, cheerful, playful, optimistic
  tracks with a resolved, friendly feel.
- The track should have musical development rather than one short loop repeated
  unchanged. Trim on musical phrases and use 0.4–1.0 second fades.
- Mix background music around −30 to −27 LUFS integrated with true peak below
  −12 dBFS. Lower it further under narration or important sound effects.
- Store the exact title, source, license evidence, positive mood evidence, and
  mix measurements in the run README and manifest. If the rights or technical
  quality are uncertain, do not publish.
- Do not require per-video owner approval. Publish automatically once license,
  documented positive mood, loudness, render, captions, thumbnail, and remote
  verification gates pass; improve later runs from feedback.

## Thumbnail direction

Every future Short requires a custom 1080×1920 (9:16) PNG or JPEG thumbnail.
Keep the essential face/card and text within the centered 4:5 safe crop because
some YouTube surfaces crop vertical thumbnails.

Generate at least two thumbnail candidates and choose the stronger one. Rotate
layouts instead of defaulting to a video frame:

- extreme card close-up with a 2–4 word curiosity hook;
- silhouette or blurred-detail guessing prompt;
- two-card split-screen matchup;
- tilted card fan with one highlighted rarity;
- collection-poster composition with a strong central hero;
- before/after or closed-pack/reveal contrast.

Use high contrast, one focal point, large readable type, and no more than five
words. The hook must be truthful and complement rather than repeat the title.
Do not publish a generic frame grab, dense copy, fake rarity, or misleading
clickbait.
