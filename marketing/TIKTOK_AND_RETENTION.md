# TikTok publication and eight-day retention

**Superseded 2026-11-09.** Purrrfolio automations now publish to YouTube only.
The instructions below document the former cross-platform workflow and its
historical receipts. They do not authorize new TikTok uploads or reconciliation.
Current scheduled runs follow `YOUTUBE_AND_RETENTION.md`.

Owner authorization, 2026-10-28: every newly approved scheduled video is published
publicly to YouTube and TikTok, including 16:9 Sunday Pawcast. Use the signed-in
Chrome browser and TikTok Studio for TikTok until a usable Content Posting API
token and approved integration are available. No per-video owner approval is
needed. Keep existing editorial gates. Do not upload the October 23 pumpkin-marker
Short; its TikTok exclusion is recorded permanently.

## Durable records and recovery

Read both `marketing/state/content-history.json` and
`marketing/state/publications.json` before concept selection or uploading.
The former preserves concepts, cards, themes, excerpts, seasonal keys and music
rotation. The latter preserves the manifest snapshot, video SHA-256, per-platform
URLs, publication timestamps and append-only status events. Neither expires.
The backfilled publication dates have day precision; do not invent minute-level
precision. Runtime upload receipts also never expire during media cleanup.

Use `python3 scripts/marketing_publications.py check --run RUN --platform tiktok`.
A previous `started`, `submitted` or `public` event means reconcile the existing
upload; never upload another copy. Also reconcile YouTube's runtime receipt and
existing content history. Record each new attempt BEFORE selecting the file:

```sh
python3 scripts/marketing_publications.py record --run RUN --platform tiktok --status started
```

Use the same command for YouTube before its receipt-aware publisher. The script
rejects an existing attempt and identical video bytes under another run id.
If the result is uncertain after a crash, inspect the platform's content list by
run title/content/date. Resume the existing post. Only a proven failure before any
remote upload may be recorded as `failed_before_upload`, with explanatory `--note`.
Do not clear a reservation merely because a post is missing from the first page.

Immediately after the UI confirms submission and supplies the video URL, record:

```sh
python3 scripts/marketing_publications.py record --run RUN --platform tiktok --status submitted --url https://www.tiktok.com/@purrrfolio/video/ID
```

When Studio shows Everyone and no review restriction, record `--status public`
with that same URL. Add `--published-at` only when the platform supplies the actual
date/time; otherwise the confirmation time is a conservative timestamp. A pending
review is submitted, not verified public. Keep its media and reconcile it on the
next scheduled run before producing new content. Once YouTube is public, update
content history immediately even if TikTok is blocked, so the next run cannot
repeat the concept. Record YouTube public status/URL in the same ledger.

## Browser publication

Use the computer/browser tools with the existing signed-in Chrome profile and
TikTok Studio account `@purrrfolio`; no private HTTP endpoint automation. Publish
the exact approved final MP4 with its original orientation, burned-in English
captions and cleared soundtrack. Check the ledger/exclusions before uploading.
TikTok copy starts with the matching YouTube title (remove `#Shorts`), a short
truthful description, `Find @PurrrfolioBot in Telegram`, and 3–5 relevant hashtags.
Remove YouTube-only tags and `yt_full_`/`yt_short_` campaign links. Keep seasonal
dates accurate. Do not tag the Telegram handle as an unrelated TikTok account.
Verify the actual final textbox value before posting; native multiline typing
can lose text. Use the documented contenteditable fill/paste workflow.

Set Everyone, enable high-quality upload where available, disclose Your brand
and AI-generated content. Wait for Music copyright check to finish successfully;
if it switches itself off, re-enable it and wait. A content review in progress
may be submitted via TikTok's ordinary Post now confirmation under the owner's
standing publication authorization; record it as submitted until publicly visible.
Respect browser/tool confirmation requirements for exceptional actions such as
CAPTCHA, new access permissions or terms. If blocked, preserve the receipt and
report the concrete blocker, without duplicating or silently skipping TikTok.

## Sunday cleanup

After the current Sunday episode is verified public on BOTH platforms, run:

```sh
python3 scripts/marketing_publications.py cleanup --after-run RUN
python3 scripts/marketing_publications.py cleanup --after-run RUN --execute
```

Review the dry-run list before execute. No new owner approval is needed for this
bounded cleanup. If TikTok is still under review, defer cleanup and retry on the
next job once public (within 24 hours of the episode's last publication). If that
window has passed, defer to the next verified Sunday episode.

Delete only generated per-run files in `marketing/video/out/`, per-run generated
audio in `marketing/video/public/audio/generated/`, and exported SRT/VTT files
in the run's `captions/exported/`. Both the file modification time AND the latest
publication on either platform must be strictly older than eight days. This
conservatively keeps recently reposted, retried or edited materials. Pending,
failed, unknown or partially published runs are retained for recovery. Symlinks
and shared assets are excluded. Keep metadata/README, source compositions, caption
JSON, shared music and license evidence, canonical host/card art, all histories,
and runtime upload receipts. Cleanup records file paths, sizes, trigger episode
and deletion time in the permanent ledger and `marketing/state/cleanup.jsonl`.

Generated per-run directories, media and marketing artwork stay local and ignored
by Git. Keep scripts, policies, configuration, source compositions and durable
publication/concept history versioned. Removing old tracked generated files from
the index does not rewrite past commits or delete local files.
