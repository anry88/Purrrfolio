#!/usr/bin/env python3
"""Safely change visibility for one known Purrrfolio YouTube video."""

from __future__ import annotations

import argparse
import json
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from youtube_api import (
    YouTubeApiError,
    fetch_video,
    load_installed_client,
    load_token,
    refresh_access_token,
)


EXPECTED_CHANNEL_ID = "UCNugnVbVAECNpMc8oWetZOg"
CONFIRMATION_PHRASE = "SET_VISIBILITY"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--video-id", required=True)
    parser.add_argument(
        "--privacy-status",
        required=True,
        choices=("private", "unlisted", "public"),
    )
    parser.add_argument("--client-secret", required=True, type=Path)
    parser.add_argument("--token", required=True, type=Path)
    parser.add_argument("--confirm", default="")
    args = parser.parse_args()

    if args.confirm != CONFIRMATION_PHRASE:
        raise SystemExit(f"Execution requires --confirm {CONFIRMATION_PHRASE}.")

    try:
        client = load_installed_client(args.client_secret)
        token = load_token(args.token)
        access_token = refresh_access_token(client, token)
        current_items = fetch_video(access_token, args.video_id).get("items", [])
        if len(current_items) != 1:
            raise YouTubeApiError("Expected exactly one video before visibility change.")
        current = current_items[0]
        if current.get("snippet", {}).get("channelId") != EXPECTED_CHANNEL_ID:
            raise YouTubeApiError("Video belongs to an unexpected channel.")

        current_status = current.get("status", {})
        writable_status = {
            "privacyStatus": args.privacy_status,
            "embeddable": current_status.get("embeddable", True),
            "license": current_status.get("license", "youtube"),
            "publicStatsViewable": current_status.get("publicStatsViewable", True),
            "selfDeclaredMadeForKids": current_status.get(
                "selfDeclaredMadeForKids", False
            ),
            "containsSyntheticMedia": current_status.get(
                "containsSyntheticMedia", False
            ),
        }
        query = urllib.parse.urlencode({"part": "status"})
        body = json.dumps(
            {"id": args.video_id, "status": writable_status}
        ).encode("utf-8")
        request = urllib.request.Request(
            f"https://www.googleapis.com/youtube/v3/videos?{query}",
            data=body,
            method="PUT",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json; charset=UTF-8",
                "Content-Length": str(len(body)),
            },
        )
        with urllib.request.urlopen(request, timeout=60) as response:
            result = json.loads(response.read().decode("utf-8"))
        if result.get("id") != args.video_id:
            raise YouTubeApiError("Visibility update returned an unexpected video.")

        verified = fetch_video(access_token, args.video_id).get("items", [])
        if (
            len(verified) != 1
            or verified[0].get("status", {}).get("privacyStatus")
            != args.privacy_status
        ):
            raise YouTubeApiError("Remote visibility verification failed.")
    except urllib.error.HTTPError as error:
        raise SystemExit(
            f"YouTube visibility update failed with HTTP {error.code}."
        ) from error
    except urllib.error.URLError as error:
        raise SystemExit("YouTube visibility update failed: network unavailable.") from error
    except (ValueError, YouTubeApiError) as error:
        raise SystemExit(str(error)) from error

    print(
        json.dumps(
            {
                "video_id": args.video_id,
                "privacy_status": args.privacy_status,
                "verification_passed": True,
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
