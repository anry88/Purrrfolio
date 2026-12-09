# Purrrfolio Marketing Video

Remotion project for reproducible 9:16 Purrrfolio marketing videos.

## Setup

```bash
npm install
```

Selected card art is copied from the repository source of truth into the local,
gitignored `public/cards/` directory before preview or render.

## Scheduled run outputs

From the repository root, run
`python3 scripts/marketing_publications.py prepare-output --run RUN`
with the run ID. It creates the folder and prints its repository-relative path.
All generated video output for the run goes in that folder:

```text
marketing/video/out/RUN/
  video.mp4
  thumbnail-a.jpg
  thumbnail-b.jpg
  qa/
    storyboard.jpg
    frame-001.png
```

Set `video_file` and the thumbnail paths in the manifest to these
repository-relative paths. Keep the manifest, authored captions and production
notes under `marketing/runs/RUN/`, and upload receipts under `.runtime/marketing/`.
Audio inputs still use the Remotion public assets directory.

## Pilot commands

```bash
npm run captions
npm run lint
npm run dev
npm run still:pilot
npm run render:pilot
```

`render:pilot` creates the gitignored file
`out/youtube-short-001.mp4`. Caption source and exports live in
`../runs/youtube-short-001/`.

The production and subtitle policies are documented in
[`../AUTOMATION.md`](../AUTOMATION.md) and
[`../SUBTITLE_REQUIREMENTS.md`](../SUBTITLE_REQUIREMENTS.md).
