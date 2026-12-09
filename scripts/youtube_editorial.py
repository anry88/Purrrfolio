"""Audience and soundtrack gates shared by preparation and publication."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
TOPICS = {
    "cat_comedy", "character_story", "viewer_choice", "collection_adventure",
    "player_moment", "seasonal_story",
}
PRODUCTION_COPY = re.compile(
    r"\b(?:prompts?|prompt engineering|image model|style references?|"
    r"same (?:collection )?marker|identical (?:collection )?markers?|"
    r"marker (?:identity|consistency)|frame geometry|foil placement|"
    r"rendering instructions|art[- ]production)\b", re.IGNORECASE,
)


def read_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def published_runs(history: dict[str, Any], run_id: str) -> list[dict[str, Any]]:
    return [item for item in history["runs"]
            if item.get("remote_status") == "public" and item.get("run_id") != run_id]


def available_tracks(library: dict[str, Any], history: dict[str, Any],
                     run_id: str, mood: str) -> list[dict[str, Any]]:
    if mood not in library["moods"]:
        raise ValueError("Choose a supported story mood from the music library.")
    recent = published_runs(history, run_id)[-library["cooldown_published_runs"]:]
    blocked_tracks = {run.get("music_track_id") for run in recent}
    blocked_arrangements = {run.get("music_arrangement_id") for run in recent}
    return [track for track in library["tracks"]
            if track["status"] == "active" and mood in track["moods"]
            and track["track_id"] not in blocked_tracks
            and track["arrangement_id"] not in blocked_arrangements]


def validate_editorial(manifest: dict[str, Any], run_id: str,
                       history: dict[str, Any] | None = None,
                       library: dict[str, Any] | None = None) -> None:
    policy = read_json(ROOT / "marketing/config/youtube.json")["publishing"]["editorial"]
    # Frozen migration list: existing publications remain reproducible. Newly
    # appending a run to history does not exempt it from these checks.
    if run_id in policy["legacy_run_ids"]:
        return
    creative = manifest.get("creative", {})
    editorial = creative.get("editorial")
    if not isinstance(editorial, dict) or editorial.get("topic") not in TOPICS:
        raise ValueError("New videos require an audience-facing creative.editorial.topic.")
    for field in ("premise", "payoff", "player_appeal"):
        if not isinstance(editorial.get(field), str) or not editorial[field].strip():
            raise ValueError(f"creative.editorial.{field} must explain the viewer's experience.")
    # Scan public copy and the declared premise, not internal production notes.
    public_copy = " ".join(str(value) for value in (
        manifest.get("snippet", {}).get("title", ""),
        manifest.get("snippet", {}).get("description", ""),
        manifest.get("thumbnail", {}).get("hook", ""),
        *editorial.values(),
    ))
    narration_path = ROOT / "marketing/runs" / run_id / "narration.txt"
    if narration_path.is_file():
        public_copy += " " + narration_path.read_text(encoding="utf-8")
    for caption in manifest.get("captions", []):
        if caption.get("language") == "en" and isinstance(caption.get("file"), str):
            caption_path = ROOT / caption["file"]
            if caption_path.is_file():
                public_copy += " " + caption_path.read_text(encoding="utf-8")
    if PRODUCTION_COPY.search(public_copy):
        raise ValueError("Art-production instructions and marker consistency are not video topics.")
    history = history if history is not None else read_json(ROOT / "marketing/state/content-history.json")
    library = library if library is not None else read_json(ROOT / "marketing/config/music-library.json")
    audio = manifest.get("audio", {})
    candidates = available_tracks(library, history, run_id, audio.get("theme_mood", ""))
    track = next((item for item in candidates if item["track_id"] == audio.get("track_id")), None)
    if track is None:
        raise ValueError("Music is retired, mismatched to the story, unknown, or in its four-run cooldown.")
    try:
        excerpt_start = float(audio["excerpt_start_seconds"])
        excerpt_duration = float(audio["excerpt_duration_seconds"])
        video_duration = float(creative["duration_seconds"])
    except (KeyError, TypeError, ValueError) as error:
        raise ValueError("Document numeric music excerpt boundaries and video duration.") from error
    if not (0 <= excerpt_start < track["source_duration_seconds"]
            and video_duration - 0.5 <= excerpt_duration <= video_duration + 0.5
            and excerpt_start + excerpt_duration <= track["source_duration_seconds"]):
        raise ValueError("Use a continuous music passage long enough for the video, without looping.")
    for field in ("arrangement_id", "title", "artist", "source_type", "source_reference",
                  "license", "license_evidence", "attribution_required", "source_sha256"):
        if not track.get(field) and field != "attribution_required":
            raise ValueError(f"Music library is missing verified {field}.")
        if audio.get(field) != track.get(field):
            raise ValueError(f"manifest.audio.{field} does not match the selected library recording.")
    if not isinstance(audio.get("selection_reason"), str) or not audio["selection_reason"].strip():
        raise ValueError("Explain how the selected music supports this story in audio.selection_reason.")
