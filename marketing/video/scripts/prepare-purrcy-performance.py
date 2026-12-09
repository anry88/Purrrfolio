#!/usr/bin/env python3
"""Prepare a new reusable Purrcy performance from local speech. No API calls."""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

VIDEO = Path(__file__).resolve().parents[1]
KIT = VIDEO.parent.parent / "assets/marketing/purrcy-rig/v2"
sys.path.insert(0, str(KIT))
from analyze_audio import analyze


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path)
    parser.add_argument("name", help="New output name, e.g. episode-002")
    parser.add_argument("--cues", type=Path, help="Optional JSON array of acting cues")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,63}", args.name):
        parser.error("name must use lowercase letters, numbers, underscores or hyphens")
    if not args.audio.is_file():
        parser.error("audio file does not exist")
    cues = json.loads(args.cues.read_text()) if args.cues else []
    if not isinstance(cues, list):
        parser.error("cues must be an array")
    for cue in cues:
        if not isinstance(cue, dict) or not all(k in cue for k in ("start", "end", "gesture", "emotion")):
            parser.error("each cue needs start, end, gesture and emotion")
        if not 0 <= cue["start"] < cue["end"]:
            parser.error("cue must have 0 <= start < end")
        if cue["gesture"] not in ["idle", "wave", "present", "explain", "celebrate"] or cue["emotion"] not in ["neutral", "happy", "curious", "surprised"]:
            parser.error("unknown gesture or emotion")
    target = VIDEO / "public/purrcy-performances" / args.name
    # Refuse to overwrite an earlier performance or its voice file.
    target.mkdir(parents=True, exist_ok=False)
    subprocess.run(["ffmpeg", "-v", "error", "-n", "-i", str(args.audio.resolve()),
                    "-vn", "-ac", "1", "-ar", "24000", "-c:a", "pcm_s16le",
                    str(target / "voice.wav")], check=True)
    speech = analyze(target / "voice.wav")
    if not args.cues:
        gestures = [("wave", "happy"), ("explain", "neutral"), ("present", "curious")]
        for index, start in enumerate(range(0, max(0, int(speech["duration"]) - 2), 7)):
            gesture, emotion = gestures[index % len(gestures)]
            cues.append({"start": start + .4, "end": min(start + 3.6, speech["duration"]),
                         "gesture": gesture, "emotion": emotion})
    props = {"audioSrc": f"purrcy-performances/{args.name}/voice.wav", "speech": speech,
             "cues": cues, "captions": [], "durationInSeconds": speech["duration"] + .6}
    output = target / "props.json"
    output.write_text(json.dumps(props, ensure_ascii=False, indent=2) + "\n")
    print(f"Prepared {speech['duration']:.2f}s speech. Props: {output}")
    print(f"Render with: npm run render:purrcy -- --props=public/purrcy-performances/{args.name}/props.json")


if __name__ == "__main__":
    main()
