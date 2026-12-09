# YouTube Marketing Automation

## Current operating mode

The scheduled pipeline creates one English-first YouTube video per run, renders
it locally, generates selectable EN/RU/TR/ID subtitle tracks, uploads the video
as a private staging item, attaches every subtitle track, then publishes it as
`public` and verifies the remote result. Monday, Wednesday, Friday, and Saturday
are vertical Shorts slots. Sunday is the 60–180 second, 1920×1080 hosted
`Sunday Pawcast` slot. The user authorized recurring public publication on
2026-09-25 and explicitly authorized this Sunday full-episode format on
2026-09-27. Subscriber notifications are enabled.

## Experimental Purrcy rig: excluded from automation

Per the owner's instruction on 2026-10-02, the Purrcy rig is for manual
development and debugging only. All automated video workflows, including
Shorts, Sunday Pawcast, calendar rollover videos, and derived excerpts, must
not use `assets/marketing/purrcy-rig/` (any version),
`marketing/video/src/purrcy/`, `PurrcyRigDemo`, `PurrcyRigTransparent`, or any
images/video exported from the rig, including in thumbnails or uploads.
Continue using the established artwork in `assets/marketing/host/` and the
canonical voice in `HOST_STYLE.md`. Only the owner's explicit approval for
automated production may lift this restriction; passing tests or completing
debugging is not approval.

## Baseline schedule

The schedule uses the operator's local `Europe/Belgrade` timezone. The hours
are approximate local equivalents of the selected English-speaking audience
windows; exact DST alignment is intentionally not required.

| Day | Local time | Intent |
| --- | --- | --- |
| Monday | 20:00 | Weekday pre-evening US window |
| Wednesday | 21:00 | Midweek afternoon US window |
| Friday | 22:00 | Friday afternoon/evening US ramp |
| Saturday | 16:00 | Weekend morning US viewing |
| Sunday | 17:00 | Hosted 1–3 minute collection review |
| First day of month | 18:00 | Calendar-card rollover Short, only when due |

These are discovery baselines, not permanent truths. YouTube states that the
Audience report shows when a channel's viewers are online over the previous 28
days and can be used to plan upload timing. Once the channel has enough data,
the pipeline should review that report every four weeks and propose schedule
changes rather than changing times silently. See [YouTube Audience
help](https://support.google.com/youtube/answer/9314416?hl=en).

The initial windows also reflect current broad benchmarks: weekday afternoon
publishing and weekend 09:00–11:00 windows, while recent large-scale analysis
finds a modest weekend advantage and emphasizes channel-specific data over a
universal hour. See [SocialPilot's 2026 YouTube timing
study](https://www.socialpilot.co/insights/best-time-to-post-on-youtube),
[Sprinklr's weekend guidance](https://www.sprinklr.com/blog/best-times-to-post-on-social-media/),
and [vidIQ's 40M-video analysis](https://vidiq.com/blog/post/best-time-publish-video-youtube/).

## Per-run workflow

Start Agent Tasklog accounting before reading the production context. All six
video automations record preparation and execution in PUR, including runs that
stop at an eligibility or duplicate check. Follow [Agent Tasklog accounting](TASKLOG.md).

1. Read `AGENTS.md`, the product documentation, this file, and
   `CREATIVE_VARIETY.md` and `SUBTITLE_REQUIREMENTS.md`.

### Audience and soundtrack requirements (2026-10-24)

Apply the audience gate in `CREATIVE_VARIETY.md` before considering novelty or
Sunday excerpt availability. Videos attract players through funny cats, tiny
stories, relatable collecting moments, and viewer choices. Art prompts and
engineering specifications are fact-checking material, never video topics.
Reject marker-consistency, frame, foil, model, and prompt explainers even if a
previous Sunday episode suggested them. The October 23 pumpkin-marker Short
is recorded as rejected editorial direction in content history.

Read `MUSIC_LIBRARY.md` and `config/music-library.json` each run. Select a
different eligible melody for the story's mood using
`scripts/prepare_video_music.py`. Check all published formats together: the
same track or underlying arrangement cannot recur within four published runs.
The old Alternative Acoustic 07/09 arrangement is retired. An edit or excerpt
of an old soundtrack does not create a new musical identity. Document
`creative.editorial`, `audio.track_id`, `audio.arrangement_id`,
`audio.theme_mood`, and `audio.selection_reason`; the publisher validates them.
Audition the actual excerpt against narration before publishing and retain the
existing quiet mix and ducking requirements. After remote verification, append
`music_track_id` and `music_arrangement_id` to the run in content history.

### Sunday full episode

- Produce one 60–180 second 1920×1080, 30 fps episode hosted by canonical
  Purrcy from `assets/marketing/host/`.
- Purrcy is the same gray-and-white kitten in a dark navy knitted waistcoat,
  two gold buttons, and a small gold paw pin. Keep identity, wardrobe, and the
  Cozy Home watercolor/gouache language stable between episodes.
- Before selecting the regular collection, check whether a newly shipped
  special seasonal pack is currently eligible to drop. If one is active and
  has not been reviewed for this season, the Sunday episode must review it;
  otherwise continue the regular collection queue. Planned Halloween,
  Christmas, Valentine, or other packs do not count until their code, catalog,
  availability rule, and art are actually shipped.
- Work through the shipped catalog collections one collection per episode. The
  repository currently has one physical pack definition but 16 themed card
  collections, so "one set per video" means one `themes[]` entry from
  `cards.json`, with its real cards and completion reward. Select an unreviewed
  collection before revisiting one and record the reviewed `theme_id` in the
  manifest and content history.
- If every shipped collection has already been reviewed, revisit one only after
  a material catalog change; otherwise use a truthful mechanics or weekly
  roundup episode. Never invent rewards or guarantees.
- Include narration, mood-matched cleared background music from the rotated library, burned-in English captions,
  selectable EN/RU/TR/ID tracks, and at least two 1280×720 thumbnail candidates.
- Use Purrcy's canonical local Kokoro `am_fenrir` voice at speed 0.91 and the
  warm processing lock in `HOST_STYLE.md`. Generate connected paragraphs with
  `marketing/video/scripts/prepare-kokoro-voice.py`, use its word timestamps
  for captions, and never substitute a paid voice API without fresh owner
  approval.
- Save one or two excerpt ideas for later Shorts, but publish only the full
  episode from the Sunday run.

### Shorts derived from Sunday episodes

- Monday, Wednesday, Friday, and Saturday concept selection must include one
  self-contained vertical adaptation of the latest verified Sunday episode when
  available. Choose it only when it scores strongly and has not been used.
- Aim for roughly one or two derived Shorts per week. Rebuild the excerpt for
  9:16 with a new hook and readable composition; do not merely crop and repost.
- Record `source_episode_run_id` in the Short manifest/history and never publish
  the same excerpt twice.

### Calendar rollover Shorts

- A dedicated run on the first day of each month creates a rollover Short only
  when the catalog proves that the eligible cards changed. The regular weekday
  Short jobs also check for an unpublished rollover first, so a missed monthly
  run is recovered without duplication.
- Resolve calendar cards from `cards.json`, not from names: a monthly card is a
  `special=true` card in the `calendar-cycle` theme with exactly one
  `availableMonths` value; a season card is the same kind of card with more
  than one available month.
- Compare the previous and current calendar month in `Europe/Belgrade`. Always
  show the previous monthly card, the new monthly card, and the current season
  card. When the eligible season card also changes, show the previous and new
  season cards as a second before/after transition.
- Use the idempotency key `calendar-rollover-YYYY-MM`. Do not upload when that
  key is already present in `event_publications`, when there is no actual
  monthly-card change, or when referenced art is missing. The run still creates
  at most one remote video.
- Every new Short is narrated with the canonical Purrcy voice from
  `HOST_STYLE.md`. Generate connected sentences with Kokoro `am_fenrir` at
  speed 0.91 and the canonical warm processing. Music is strictly a background
  bed: measure it separately at -30 to -27 LUFS / below -12 dBFS and keep it at
  least 10 dB below narration, with an additional 2–4 dB duck under speech.

### Sunday seasonal-pack priority

- At the start of every Sunday run, check whether a newly shipped special pack
  is both present in the parsed runtime catalog and currently eligible to drop.
- When active, use that Sunday's 60–180 second Purrcy episode for its review
  instead of the next regular collection. Record
  `seasonal-pack-launch:<pack_id>:<season-key>`
  in `event_publications` and the reviewed pack/version in
  `long_form_reviews`; never review the same seasonal launch twice. If several
  become active together, select the oldest unreviewed activation first.
2. Refuse to run if secrets would be printed/committed or unrelated working-tree
   changes would be overwritten.
3. Generate and score four distinct concepts. Select a concept family, visual
   grammar, card count, and card combination not blocked by content history.
4. Create a short English creative brief, storyboard, truthful hook, thumbnail
   hook, and CTA. Let the concept determine the duration.
5. Create a unique run source matching `[a-z0-9_-]{1,64}`. For a Sunday full
   episode, expose its exact `https://t.me/PurrrfolioBot?start=<source>` link in
   the description, but not in the spoken narration, burned-in text, subtitles,
   or title. For Shorts, keep the source internal and expose neither its deep
   link nor its `/start` payload.
6. Build a 1080×1920, 30 fps Remotion composition. The minimum duration is 15
   seconds, but 20–40 seconds is the normal range and explainers may reach 60.
   Do not reuse the previous run's scene structure.
   For every new scheduled run, including Sunday and calendar rollovers, create
   its output folder with `python3 scripts/marketing_publications.py prepare-output --run RUN`.
   Render the master as `marketing/video/out/RUN/video.mp4` and keep that run's
   thumbnails, frames and contact sheets in the same folder. Use these paths in
   the manifest. See [the output layout](video/README.md#scheduled-run-outputs).
7. Add canonical Purrcy narration, a curated instrumental background bed, and
   a purpose-built 1080×1920 thumbnail. Keep burned-in copy
   English-only. Generate canonical Caption JSON plus SRT
   and WebVTT for EN/RU/TR/ID.
8. Run asset preparation, TypeScript/lint checks, caption validation, storyboard
   and thumbnail contact-sheet QA, the full render, audio loudness analysis,
   `ffprobe`, and the local upload dry-run.
9. Upload exactly one video as private staging, attach all four caption tracks,
   upload the custom thumbnail, and only then switch it to `public`. Use the
   per-run recovery receipt to
   prevent duplicate videos. Subscriber notifications are enabled. Always pass
   the new run explicitly with `scripts/youtube_publish.py --manifest
   marketing/runs/<run_id>/metadata.json`; never rely on the pilot default.
10. Verify channel id, public status, custom thumbnail, category, audience
    declaration, synthetic media disclosure, title, and caption languages,
    passing the same `--manifest` to `scripts/youtube_verify_upload.py`.
11. Append the successful campaign/card combination to content history. Store
    no OAuth values, client secrets, access tokens, or refresh tokens in Git.
12. Report the video id, creative summary, campaign source, verification result,
    and any failure requiring user action.

## Description and metadata gate

- Start with a unique plain-English sentence containing one or two concrete
  search phrases that accurately describe the video, such as "cozy cat cards"
  and "Telegram collectible card game". Do not keyword-stuff.
- Shorts description URLs are non-clickable. Do not include `https://t.me/`,
  another external URL, a campaign code, or a `/start` payload. Use only the
  simple organic CTA `Find @PurrrfolioBot in Telegram`.
- Full Sunday episodes must include the exact tracked campaign deep link from
  their manifest in the description, using the CTA `Play Purrrfolio in
  Telegram: <campaign URL>`. Give every episode its own `yt_full_...` source so
  registrations can be attributed to that episode.
- Do not advertise the three starter packs in future Shorts. Every new player
  already receives them, so this is product onboarding rather than a campaign
  offer. The first pilot is a documented legacy exception and remains unchanged.
- Set Gaming category `20`, English metadata, public visibility, embeddable and
  public statistics enabled, standard YouTube license, `madeForKids=false`, and
  `containsSyntheticMedia=false`. The latter is correct for the current clearly
  stylized card art; reassess it if a future creative uses realistic synthetic
  people, places, or events.
- A clickable Telegram destination should be placed in the channel profile, not
  the Shorts description. Enabling that link is a one-time YouTube Studio
  advanced-feature verification step and cannot be automated through the Data
  API.

## Music gate

- Every future video must use curated music matched to the concept. The old
  procedural generator is prohibited for new public uploads because it produces
  overly simple, repetitive timbres.
- Use a YouTube Audio Library track explicitly marked as requiring no
  attribution, curated CC0 audio, or a specific owner-approved original track.
  Never use trending/ripped audio, unclear terms, or likely Content ID music.
- Record the track title, exact source reference, license, source type, and
  `attribution_required=false` in the run manifest. Keep license evidence in
  the run notes; do not add attribution URLs to the Shorts description.
- Check duration before rendering, edit on musical phrases, and apply 0.4–1.0
  second fades. Do not repeat a tiny loop unchanged. Target −30 to −27 LUFS
  integrated and true peak below −12 dBFS for the isolated music bed. Narration
  is the foreground; keep music at least 10 dB quieter and duck it a further
  2–4 dB while Purrcy speaks.
- Treat music mood as a release gate. Prefer warm, cheerful, light, playful,
  optimistic acoustic or softly produced tracks. Reject sources or tags that
  suggest mystical, suspenseful, ominous, dramatic, dark, horror, anxious,
  tense, or melancholic music. Avoid unresolved drones and prominent minor-key
  tension. Record positive mood evidence from the source page in the manifest.
- Publication is automatic after the licensing, mood, render, subtitle,
  thumbnail, and technical gates pass. Do not pause for per-video owner
  listening approval; use feedback to improve the next run.
- The upload preflight must detect an audio stream with `ffprobe`. The first
  silent pilot is the only legacy exception.

## Thumbnail gate

- Render at least two truthful 1080×1920 thumbnail candidates using different
  layouts from `CREATIVE_VARIETY.md`, choose one, and record the choice.
- Keep the focal card/face and 2–5 word hook inside the centered 4:5 safe crop.
- Upload the selected thumbnail with the YouTube Data API while the video is
  still private. If YouTube rejects it, do not publish the default thumbnail.

## Quality and safety gates

- Do not upload when a title, CTA, translation, render, or metadata claim is
  unsupported by shipped product behavior.
- Do not reuse a three-card combination or campaign source.
- Do not scrape, comment, subscribe, follow, direct-message, or automate
  engagement.
- Do not use copyrighted music or third-party visual assets without documented
  permission. A silent render is preferable to unlicensed audio.
- One scheduled run creates at most one remote video.
- On any partial upload, resume from the local receipt; never create a duplicate
  video merely to retry captions.
- If YouTube keeps an API-uploaded video private, stop without duplicating it
  and report that the Google API project needs the YouTube API compliance audit.

## Credentials

Scheduled runs expect local owner-only files:

```text
.secrets/youtube-client-secret.json
.secrets/youtube-oauth-token.json
```

Both paths are gitignored. The token must include upload, read-only, analytics,
and `youtube.force-ssl` scopes.

## YouTube publishing and retention (2026-11-09)

Every scheduled run follows `YOUTUBE_AND_RETENTION.md`. Publish to YouTube only;
do not create or reconcile TikTok posts. Record YouTube attempts, URLs and
publication status in the permanent ledger; never repeat an existing upload.
After Sunday publication is verified on YouTube, run the documented eight-day
cleanup dry run and execution. Preserve historical TikTok records, all
publication/concept history, shared assets and upload receipts.
