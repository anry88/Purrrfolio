"""Offline regression coverage for the public-publishing editorial gates."""

import copy
import tempfile
import unittest
from pathlib import Path

from youtube_editorial import ROOT, available_tracks, read_json, validate_editorial


class EditorialPolicyTest(unittest.TestCase):
    def setUp(self):
        self.library = read_json(ROOT / "marketing/config/music-library.json")
        self.history = {"runs": []}
        track = next(item for item in self.library["tracks"] if item["track_id"] == "shop-theme")
        self.manifest = {
            "creative": {"duration_seconds": 32, "editorial": {
                "topic": "cat_comedy", "premise": "A cat has stolen every sock.",
                "payoff": "He is wearing none of them.", "player_appeal": "Collect this cheeky cat.",
            }},
            "audio": {**track, "theme_mood": "playful", "selection_reason": "Bossa fits the innocent face.",
                      "excerpt_start_seconds": 8, "excerpt_duration_seconds": 32},
            "snippet": {"title": "Who stole the socks?", "description": "Find @PurrrfolioBot in Telegram"},
        }

    def validate(self):
        validate_editorial(self.manifest, "youtube-short-future", self.history, self.library)

    def test_cat_story_with_fitting_music_passes(self):
        self.validate()

    def test_production_fact_is_rejected_even_under_comedy_label(self):
        self.manifest["creative"]["editorial"]["premise"] = "The same collection marker appears on all rarities."
        with self.assertRaisesRegex(ValueError, "Art-production"):
            self.validate()

    def test_art_prompt_topic_is_rejected(self):
        self.manifest["creative"]["editorial"]["topic"] = "prompt_engineering"
        with self.assertRaisesRegex(ValueError, "audience-facing"):
            self.validate()

    def test_english_subtitle_cannot_hide_production_explainer(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "en.srt"
            path.write_text("1\n00:00:00,000 --> 00:00:03,000\nThese are the rendering instructions.\n")
            self.manifest["captions"] = [{"language": "en", "file": str(path)}]
            with self.assertRaisesRegex(ValueError, "Art-production"):
                self.validate()

    def test_same_arrangement_is_blocked_after_renaming_the_track(self):
        self.history["runs"] = [{"run_id": "previous-sunday", "remote_status": "public",
                                 "music_track_id": "a-different-excerpt-name",
                                 "music_arrangement_id": "shop-theme"}]
        with self.assertRaisesRegex(ValueError, "cooldown"):
            self.validate()

    def test_four_run_cooldown_includes_all_formats_and_then_expires(self):
        self.history["runs"] = [{"run_id": "sunday", "remote_status": "public",
                                 "content_type": "full_episode", "music_arrangement_id": "shop-theme"}]
        self.history["runs"] += [{"run_id": str(i), "remote_status": "public"} for i in range(3)]
        with self.assertRaisesRegex(ValueError, "cooldown"):
            self.validate()
        self.history["runs"].append({"run_id": "fourth", "remote_status": "public"})
        self.validate()

    def test_retired_acoustic_is_never_eligible(self):
        for mood in self.library["moods"]:
            self.assertNotIn("legacy-garageband-acoustic", {
                track["track_id"] for track in available_tracks(self.library, self.history, "future", mood)
            })

    def test_mood_and_recording_identity_must_match_catalog(self):
        for field, value in [("theme_mood", "festive"), ("source_sha256", "other-recording"),
                             ("arrangement_id", "new-name"), ("license_evidence", "unverified")]:
            with self.subTest(field=field):
                modified = copy.deepcopy(self.manifest)
                modified["audio"][field] = value
                with self.assertRaises(ValueError):
                    validate_editorial(modified, "future", self.history, self.library)

    def test_short_recording_cannot_be_looped_for_long_episode(self):
        self.manifest["creative"]["duration_seconds"] = 180
        self.manifest["audio"]["excerpt_duration_seconds"] = 180
        with self.assertRaisesRegex(ValueError, "without looping"):
            self.validate()

    def test_published_run_can_be_revalidated_without_blocking_itself(self):
        self.history["runs"] = [{"run_id": "youtube-short-future", "remote_status": "public",
                                 "music_track_id": "shop-theme", "music_arrangement_id": "shop-theme"}]
        self.validate()

    def test_appending_new_run_to_history_does_not_bypass_policy(self):
        self.history["runs"] = [{"run_id": "youtube-short-future", "remote_status": "public"}]
        del self.manifest["creative"]["editorial"]
        with self.assertRaisesRegex(ValueError, "audience-facing"):
            self.validate()


if __name__ == "__main__":
    unittest.main()
