#!/usr/bin/env python3
"""Render Purrcy's canonical local Kokoro voice and exact caption timings."""

from __future__ import annotations

import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline


SAMPLE_RATE = 24_000


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--text-file", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--captions-output", required=True, type=Path)
    parser.add_argument("--voice", default="am_fenrir")
    parser.add_argument("--speed", default=0.91, type=float)
    parser.add_argument("--lead-in-seconds", default=4.0, type=float)
    parser.add_argument("--gap-seconds", default=0.20, type=float)
    args = parser.parse_args()

    paragraphs = [
        paragraph.strip()
        for paragraph in args.text_file.read_text(encoding="utf-8").split("\n\n")
        if paragraph.strip()
    ]
    if not paragraphs:
        raise ValueError("Narration file contains no paragraphs.")

    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    gap = np.zeros(round(args.gap_seconds * SAMPLE_RATE), dtype=np.float32)
    audio_parts: list[np.ndarray] = []
    captions: list[dict[str, object]] = []
    cursor_samples = round(args.lead_in_seconds * SAMPLE_RATE)

    for index, paragraph in enumerate(paragraphs):
        results = [
            result
            for result in pipeline(paragraph, voice=args.voice, speed=args.speed)
            if result.audio is not None
        ]
        if not results:
            raise RuntimeError(f"Kokoro returned no audio for paragraph {index + 1}.")
        result_offset_samples = 0
        for result in results:
            result_audio = result.audio.numpy().astype(np.float32)
            audio_parts.append(result_audio)
            caption_tokens = []
            for token in result.tokens or []:
                if token.start_ts is None or token.end_ts is None:
                    continue
                caption_tokens.append(token)
                if token.text not in {".", "!", "?", ";"}:
                    continue
                text = "".join(
                    item.text + item.whitespace for item in caption_tokens
                ).strip()
                captions.append(
                    {
                        "text": text,
                        "startMs": round(
                            (
                                cursor_samples
                                + result_offset_samples
                                + caption_tokens[0].start_ts * SAMPLE_RATE
                            )
                            * 1000
                            / SAMPLE_RATE
                        ),
                        "endMs": round(
                            (
                                cursor_samples
                                + result_offset_samples
                                + token.end_ts * SAMPLE_RATE
                            )
                            * 1000
                            / SAMPLE_RATE
                        ),
                        "timestampMs": None,
                        "confidence": None,
                    }
                )
                caption_tokens = []
            if caption_tokens:
                text = "".join(
                    item.text + item.whitespace for item in caption_tokens
                ).strip()
                captions.append(
                    {
                        "text": text,
                        "startMs": round(
                            (
                                cursor_samples
                                + result_offset_samples
                                + caption_tokens[0].start_ts * SAMPLE_RATE
                            )
                            * 1000
                            / SAMPLE_RATE
                        ),
                        "endMs": round(
                            (
                                cursor_samples
                                + result_offset_samples
                                + caption_tokens[-1].end_ts * SAMPLE_RATE
                            )
                            * 1000
                            / SAMPLE_RATE
                        ),
                        "timestampMs": None,
                        "confidence": None,
                    }
                )
            result_offset_samples += len(result_audio)
        cursor_samples += result_offset_samples
        if index < len(paragraphs) - 1:
            audio_parts.append(gap)
            cursor_samples += len(gap)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.captions_output.parent.mkdir(parents=True, exist_ok=True)
    combined_audio = np.concatenate(audio_parts)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temporary:
        raw_path = Path(temporary.name)
    try:
        sf.write(raw_path, combined_audio, SAMPLE_RATE)
        subprocess.run(
            [
                "ffmpeg",
                "-hide_banner",
                "-loglevel",
                "error",
                "-y",
                "-i",
                str(raw_path),
                "-filter:a",
                (
                    "equalizer=f=180:t=q:w=0.8:g=2.2,"
                    "equalizer=f=3000:t=q:w=1.1:g=-1.4,"
                    "acompressor=threshold=-18dB:ratio=1.8:attack=20:"
                    "release=180:makeup=1.3,loudnorm=I=-18:TP=-3:LRA=7"
                ),
                str(args.output),
            ],
            check=True,
        )
    finally:
        raw_path.unlink(missing_ok=True)

    args.captions_output.write_text(
        json.dumps(captions, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        json.dumps(
            {
                "voice": args.voice,
                "speed": args.speed,
                "segments": len(captions),
                "speech_duration_seconds": round(len(combined_audio) / SAMPLE_RATE, 3),
                "timeline_end_seconds": round(cursor_samples / SAMPLE_RATE, 3),
                "output": str(args.output),
                "captions": str(args.captions_output),
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
