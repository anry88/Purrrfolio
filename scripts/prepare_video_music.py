#!/usr/bin/env python3
"""List suitable rotated tracks or prepare a quiet continuous music excerpt."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import urllib.request
import zipfile
from pathlib import Path

from youtube_editorial import ROOT, available_tracks, read_json


def measure_audio(path: Path) -> tuple[float, float]:
    result = subprocess.run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
        "-af", "ebur128=peak=true", "-f", "null", "-",
    ], capture_output=True, text=True, check=True)
    integrated = re.findall(r"I:\s*(-?\d+(?:\.\d+)?) LUFS", result.stderr)
    peaks = re.findall(r"Peak:\s*(-?\d+(?:\.\d+)?) dBFS", result.stderr)
    if not integrated or not peaks:
        raise ValueError("Cannot measure the prepared music bed.")
    return float(integrated[-1]), float(peaks[-1])


def cached_source(track: dict) -> Path:
    cache = ROOT / "marketing/generated/music-library" / track["track_id"]
    cache.mkdir(parents=True, exist_ok=True)
    destination = cache / Path(track["source_reference"]).name
    if not destination.is_file():
        request = urllib.request.Request(track["source_reference"], headers={"User-Agent": "Purrrfolio music preparation"})
        with urllib.request.urlopen(request, timeout=60) as response:
            data = response.read(64 * 1024 * 1024 + 1)
        if len(data) > 64 * 1024 * 1024:
            raise ValueError("Music download exceeds the 64 MB limit.")
        if hashlib.sha256(data).hexdigest() != track["source_sha256"]:
            raise ValueError("Downloaded music differs from the verified source recording.")
        destination.write_bytes(data)
    if hashlib.sha256(destination.read_bytes()).hexdigest() != track["source_sha256"]:
        raise ValueError("Cached music differs from the verified source recording.")
    if destination.suffix != ".zip":
        return destination
    # Extract only the catalog's exact audio member, never arbitrary archive paths.
    member = track["archive_member"]
    output = cache / Path(member).name
    with zipfile.ZipFile(destination) as archive:
        if archive.getinfo(member).file_size > 64 * 1024 * 1024:
            raise ValueError("Archive audio exceeds the 64 MB limit.")
        output.write_bytes(archive.read(member))
    return output


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mood", required=True, choices=["playful", "cozy", "upbeat", "curious", "festive"])
    parser.add_argument("--run-id", required=True)
    parser.add_argument("--track", help="Prepare this eligible library track; omit to list candidates")
    parser.add_argument("--duration", type=float)
    parser.add_argument("--start", type=float, default=0)
    parser.add_argument("--reason", help="Why this music fits the particular story")
    args = parser.parse_args()
    if not all(character in "abcdefghijklmnopqrstuvwxyz0123456789_-" for character in args.run_id) or not args.run_id:
        parser.error("run-id must contain only lowercase letters, numbers, underscores and hyphens")
    library = read_json(ROOT / "marketing/config/music-library.json")
    history = read_json(ROOT / "marketing/state/content-history.json")
    tracks = available_tracks(library, history, args.run_id, args.mood)
    if args.duration is not None:
        tracks = [track for track in tracks if track["source_duration_seconds"] >= args.start + args.duration]
    if not args.track:
        print(json.dumps(tracks, ensure_ascii=False, indent=2))
        return 0 if tracks else 1
    track = next((item for item in tracks if item["track_id"] == args.track), None)
    if track is None:
        parser.error("track is unknown, retired, in cooldown, or unsuitable for the story mood")
    if args.duration is None or not 15 <= args.duration <= 180 or args.start < 0 or not args.reason:
        parser.error("preparation needs duration 15–180, nonnegative start, and a story-specific reason")
    source = cached_source(track)
    # No repeated loops: a new excerpt must fit inside the original recording.
    if args.start + args.duration > track["source_duration_seconds"]:
        parser.error("excerpt exceeds the recording; choose a longer track instead of looping")
    output = ROOT / f"marketing/video/public/audio/generated/{args.run_id}-music.wav"
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-ss", str(args.start), "-i", str(source),
        "-t", str(args.duration), "-af",
        f"afade=t=in:d=0.7,afade=t=out:st={args.duration - 0.9}:d=0.9,"
        "loudnorm=I=-28.5:TP=-9:LRA=8,alimiter=limit=0.224:level=false",
        "-ar", "48000", "-ac", "2", str(output),
    ], check=True)
    # Dynamic loudnorm can miss the integrated target on short excerpts. Correct
    # against a measured whole-file pass while preserving the peak margin.
    integrated, peak = measure_audio(output)
    gain = min(-28.5 - integrated, -12.5 - peak)
    corrected = output.with_suffix(".normalized.wav")
    try:
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", str(output),
            "-af", f"volume={gain}dB", str(corrected),
        ], check=True)
        corrected.replace(output)
    finally:
        corrected.unlink(missing_ok=True)
    integrated, peak = measure_audio(output)
    if not -30 <= integrated <= -27 or peak > -12:
        raise ValueError("Prepared excerpt cannot meet the quiet mix targets; select another passage.")
    audio = {key: track[key] for key in (
        "track_id", "arrangement_id", "title", "artist", "source_type", "source_reference",
        "license", "license_evidence", "attribution_required", "source_sha256", "mood_evidence",
    )}
    audio.update(theme_mood=args.mood, selection_reason=args.reason,
                 mood_tags=[args.mood], file=str(output.relative_to(ROOT)),
                 excerpt_start_seconds=args.start, excerpt_duration_seconds=args.duration,
                 target_integrated_lufs=-28.5, fade_in_seconds=0.7, fade_out_seconds=0.9,
                 measured_integrated_lufs=integrated, measured_true_peak_dbfs=peak)
    print(json.dumps(audio, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
