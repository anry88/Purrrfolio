# Purrcy — recurring Purrrfolio host

Purrcy is the canonical host of the weekly Sunday Pawcast and may appear in
derived Shorts.

## Experimental rig is not approved for production

The owner excluded the experimental Purrcy rig from all automated video
production on 2026-10-02 until explicit approval after debugging. Do not use
`assets/marketing/purrcy-rig/` (any version), `marketing/video/src/purrcy/`,
the `PurrcyRigDemo` / `PurrcyRigTransparent` compositions, or their exported
images/video in automated episodes, Shorts, excerpts, thumbnails, or uploads.
Use the production anchors below and the existing canonical voice. Manual
rig development previews remain allowed. Tests passing does not lift the
restriction; only the owner's explicit approval for automation does.

## Identity lock

- Gray-and-white tabby kitten with a rounded face, large warm brown eyes, pink
  nose, white muzzle and chest, gray forehead/ear markings, and striped forelegs.
- Dark navy knitted waistcoat, two small gold buttons, and one small gold paw
  pin. No glasses, hat, bow tie, scarf, or costume changes unless the owner
  explicitly approves a special episode.
- Warm, competent, curious presenter. Energy comes from expression, timing, and
  gestures rather than flashy wardrobe.
- Cozy Home watercolor/gouache storybook rendering, tactile paper and knit
  texture, amber practical light, and evening-blue contrast. Never photorealistic
  or neon.
- Keep both ears, paws, markings, eye color, waistcoat, buttons, and pin
  consistent. Avoid additional cats or cat portraits in the studio background.

## Production anchors

- `assets/marketing/host/purrrfolio-anchor.png` — neutral identity reference.
- `assets/marketing/host/purrrfolio-anchor-pack.png` — pack-opening action.
- `assets/marketing/host/purrrfolio-anchor-mechanics.png` — explainer action.
- `assets/marketing/host/purrrfolio-anchor-outro.png` — farewell action.

Use these as exact identity and wardrobe references for new generated scenes.
Add type, captions, UI callouts, and card art in Remotion; do not ask image
generation to draw readable interface text.

## Voice lock

- Canonical voice: local Kokoro `am_fenrir` at speed `0.91`.
- Canonical warm processing: +2.2 dB at 180 Hz, -1.4 dB at 3 kHz, gentle
  1.8:1 compression, then normalize narration to -18 LUFS and -3 dBTP.
- Delivery is a calm, friendly low male news-presenter voice with a subtle
  smile. Keep phrases connected and conversational; avoid clipped fragments,
  exaggerated cartoon acting, growls, or ominous delivery.
- Generate locally with `marketing/video/scripts/prepare-kokoro-voice.py`.
  Do not call a paid voice API without fresh explicit owner approval.
