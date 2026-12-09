#!/usr/bin/env python3
"""Generate local, no-API voice auditions for the canonical Purrrfolio host."""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline


DEFAULT_TEXT = (
    "Good evening, cozy collectors! I'm Purrcy, your Sunday Purrrfolio host. "
    "Today we're opening one pack, meeting three delightful cat cards, and "
    "discovering why every pull matters. Ready? Let's make it cozy."
)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", required=True, type=Path)
    parser.add_argument("--text", default=DEFAULT_TEXT)
    parser.add_argument("--speed", default=0.93, type=float)
    parser.add_argument("--voices", nargs="+", default=["af_heart", "af_bella"])
    args = parser.parse_args()

    args.output_dir.mkdir(parents=True, exist_ok=True)
    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    for voice in args.voices:
        chunks = [
            audio
            for _graphemes, _phonemes, audio in pipeline(
                args.text,
                voice=voice,
                speed=args.speed,
            )
        ]
        if not chunks:
            raise RuntimeError(f"Kokoro returned no audio for {voice}.")
        voice_slug = voice.replace(",", "-mix-")
        output = args.output_dir / f"purrcy-kokoro-{voice_slug}.wav"
        sf.write(output, np.concatenate(chunks), 24_000)
        print(output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
