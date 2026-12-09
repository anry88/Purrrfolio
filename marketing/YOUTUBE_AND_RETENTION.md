# YouTube publication and eight-day retention

Owner instruction, 2026-11-09: scheduled Purrrfolio Shorts, calendar rollovers,
and Sunday Pawcast publish to YouTube only. Do not upload, schedule, publish, or
reconcile TikTok posts. Earlier TikTok publications remain in the permanent
ledger as history; do not erase or rewrite them.

## Durable records and recovery

Read `marketing/state/content-history.json` and
`marketing/state/publications.json` before concept selection or upload. Keep
manifest snapshots, media hashes, YouTube URLs, timestamps, concepts, cards,
excerpts, seasonal keys, and music rotation permanently. Runtime receipts also
survive media cleanup.

Check both the permanent ledger and the runtime YouTube receipt before uploading.
Reserve one attempt before selecting the file:

```sh
python3 scripts/marketing_publications.py check --run RUN --platform youtube
python3 scripts/marketing_publications.py record --run RUN --platform youtube --status started
```

The reservation and receipt protect against duplicate uploads. Record the
submitted URL as soon as it is known. Record `public` only after remote
verification. If the result is uncertain, reconcile the same YouTube video;
only a proven failure before remote upload may be marked
`failed_before_upload`. Update content history after YouTube verification.
Never create a second remote video to retry captions or metadata.

## Sunday cleanup

After the current Sunday full episode is verified public on YouTube, run:

```sh
python3 scripts/marketing_publications.py cleanup --after-run RUN
python3 scripts/marketing_publications.py cleanup --after-run RUN --execute
```

Review the dry-run list before execution. The trigger must be within 24 hours
of YouTube publication; otherwise wait for the next verified Sunday episode.
Only generated per-run media and exported SRT/VTT files with both file
modification time and latest verified publication strictly older than eight
days qualify. A run needs a verified public YouTube record. If it also has a
TikTok attempt in the historical ledger, that attempt must be verified public
before its media qualifies; pending or uncertain uploads retain their media.
New runs store their master at `marketing/video/out/<run-id>/video.mp4`
and put their thumbnails and visual QA files in the same folder. Cleanup
lists and deletes the folder as one item when the manifest points to that
master and every file in the folder is old enough. A recent file, a symlink
or an unrecognized file retains the whole folder. Legacy outputs are
handled per file, including media under `<run-id>-qa` and
`<run-id>-storyboard` directories.
Keep metadata, source compositions, caption JSON, shared music and licenses,
host and card art, all histories, and runtime receipts. The cleanup ledger
records every deletion.

Generated per-run media and artwork remain local and ignored by Git. Version
source, configuration, policies, and durable logs.
