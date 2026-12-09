#!/usr/bin/env python3
"""Durable cross-platform publication receipts and conservative media retention."""
import argparse
import contextlib
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
STATE = Path('marketing/state/publications.json')
VIDEO_OUTPUT = Path('marketing/video/out')
OUTPUT_MEDIA_SUFFIXES = {'.png', '.jpg', '.jpeg', '.webp', '.mp4', '.mov', '.webm', '.wav', '.mp3', '.m4a'}
UTC = dt.timezone.utc


def now():
    return dt.datetime.now(UTC)


def stamp(value):
    return value.isoformat().replace('+00:00', 'Z')


def date(value):
    return dt.datetime.fromisoformat(value.replace('Z', '+00:00')).replace(tzinfo=UTC) if len(value) == 10 else dt.datetime.fromisoformat(value.replace('Z', '+00:00')).astimezone(UTC)


def run_name(value):
    if not re.fullmatch(r'youtube-(?:short|full)-[a-z0-9-]+', value):
        raise ValueError('Invalid run id')
    return value


def prepare_output(run, root=ROOT):
    directory = VIDEO_OUTPUT / run_name(run)
    if any((root / part).is_symlink() for part in (directory, *directory.parents)):
        raise ValueError('Video output directory must not traverse a symlink')
    (root / directory).mkdir(parents=True, exist_ok=True)
    return directory


@contextlib.contextmanager
def locked(root=ROOT):
    path = root / STATE
    path.parent.mkdir(parents=True, exist_ok=True)
    # Keep the lock inode stable while atomically replacing the JSON file.
    with (path.parent / '.publications.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        data = json.loads(path.read_text()) if path.exists() else {'schema_version': 1, 'runs': {}, 'cleanup_events': []}
        yield data
        temporary = path.with_suffix('.tmp')
        with temporary.open('w') as output:
            json.dump(data, output, ensure_ascii=False, indent=2)
            output.write('\n')
            output.flush()
            os.fsync(output.fileno())
        temporary.replace(path)


def latest(record, platform):
    events = [e for e in record.get('events', []) if e['platform'] == platform]
    return events[-1] if events else None


def record_publication(data, run, platform, status, url=None, note='', published_at=None, root=ROOT):
    run_name(run)
    if status in ('submitted', 'public') and not re.fullmatch(
        r'https://(?:www\.youtube\.com/watch\?v=[\w-]+|www\.tiktok\.com/@purrrfolio/video/\d+)', url or ''
    ):
        raise ValueError('A verified destination video URL is required')
    if url and (('tiktok.com' in url) != (platform == 'tiktok')):
        raise ValueError('URL does not match platform')
    manifest = json.loads((root / 'marketing/runs' / run / 'metadata.json').read_text())
    media = root / manifest['video_file']
    digest = None
    if media.is_file():
        with media.open('rb') as source:
            hasher = hashlib.sha256()
            for block in iter(lambda: source.read(1024 * 1024), b''):
                hasher.update(block)
            digest = hasher.hexdigest()
    entry = data['runs'].get(run)
    if entry is None:
        entry = {'manifest': manifest, 'media_sha256': digest, 'events': []}
        data['runs'][run] = entry
    elif digest and entry.get('media_sha256') and digest != entry['media_sha256']:
        raise ValueError('Media changed for an existing run; reconcile its remote publication first')
    if platform == 'tiktok' and entry.get('tiktok_excluded_reason'):
        raise ValueError(entry['tiktok_excluded_reason'])
    previous = latest(entry, platform)
    if status == 'started':
        if previous and previous['status'] != 'failed_before_upload':
            raise ValueError('Run already attempted on this platform; reconcile instead of uploading again')
        if digest and any(other.get('media_sha256') == digest and latest(other, platform)
                          and latest(other, platform)['status'] != 'failed_before_upload'
                          for key, other in data['runs'].items() if key != run):
            raise ValueError('Identical video already attempted under another run id')
    if previous and previous.get('url') and url != previous['url']:
        raise ValueError('Cannot replace an existing remote video URL')
    if previous and previous['status'] == 'public' and status != 'public':
        raise ValueError('Cannot downgrade a confirmed publication')
    if status == 'failed_before_upload' and (not note or (previous and previous.get('url'))):
        raise ValueError('Only proven failures before remote upload may be retried; provide evidence')
    event = {'platform': platform, 'status': status, 'recorded_at': stamp(now()), 'note': note}
    if url:
        event['url'] = url
    if status == 'public':
        event['published_at'] = published_at or (previous or {}).get('published_at') or stamp(now())
        date(event['published_at'])
    entry['events'].append(event)
    return event


def candidates(root, run):
    # Only generated per-run files. Never delete source, receipts, shared art/music,
    # license evidence, metadata, README or either durable history.
    output = root / VIDEO_OUTPUT
    bases = [output, root / 'marketing/video/public/audio/generated']
    review_dirs = {f'{run}-qa', f'{run}-storyboard'}
    paths = []
    for base in bases:
        if base.is_symlink() or not base.is_dir():
            continue
        for path in base.iterdir():
            if base == output and path.name in review_dirs and not path.is_symlink() and path.is_dir():
                paths.extend(file for file in path.rglob('*') if file.suffix.lower() in OUTPUT_MEDIA_SUFFIXES)
            elif path.name.startswith((run + '.', run + '-')):
                paths.append(path)
    captions = root / 'marketing/runs' / run / 'captions/exported'
    if captions.is_dir() and not captions.is_symlink():
        paths.extend(captions.iterdir())
    return [p for p in paths if p.is_file() and not p.is_symlink()
            and not any((root / parent).is_symlink() for parent in p.relative_to(root).parents)]


def output_folder_candidate(root, run, manifest, cutoff):
    directory = VIDEO_OUTPUT / run
    if manifest.get('video_file') != (directory / 'video.mp4').as_posix():
        return None
    if any((root / part).is_symlink() for part in (directory, *directory.parents)):
        return None
    folder = root / directory
    if not folder.is_dir():
        return None

    file_count = size = 0
    for path in folder.rglob('*'):
        if path.is_symlink():
            return None
        if path.is_dir():
            continue
        if not path.is_file() or (path.suffix.lower() not in OUTPUT_MEDIA_SUFFIXES and path.name != '.DS_Store'):
            return None
        stat = path.stat()
        if dt.datetime.fromtimestamp(stat.st_mtime, UTC) >= cutoff:
            return None
        file_count += 1
        size += stat.st_size
    return {'path': directory.as_posix(), 'bytes': size, 'run_id': run,
            'kind': 'directory', 'file_count': file_count}


def cleanup(data, after_run, execute=False, root=ROOT, clock=None):
    clock = clock or now()
    run_name(after_run)
    if not re.match(r'youtube-full-\d{8}-sunday-', after_run):
        raise ValueError('Cleanup must follow a Sunday full episode')
    trigger = data['runs'].get(after_run, {})
    youtube_trigger = latest(trigger, 'youtube')
    if not youtube_trigger or youtube_trigger['status'] != 'public':
        raise ValueError('Sunday episode must be confirmed public on YouTube before cleanup')
    trigger_time = date(youtube_trigger['published_at'])
    if not dt.timedelta(0) <= clock - trigger_time <= dt.timedelta(days=1):
        raise ValueError('Cleanup trigger must be a Sunday episode published within the last 24 hours')
    cutoff = clock - dt.timedelta(days=8)
    removed = []
    for run, entry in data['runs'].items():
        run_name(run)
        youtube = latest(entry, 'youtube')
        tiktok = latest(entry, 'tiktok')
        # Historic TikTok attempts retain media until their outcome is known;
        # new YouTube-only runs have no TikTok event to wait for.
        events = [e for e in (youtube, tiktok) if e]
        if not youtube or any(e['status'] != 'public' for e in events):
            continue
        if max(date(e['published_at']) for e in events) >= cutoff:
            continue
        items = []
        folder = output_folder_candidate(root, run, entry.get('manifest', {}), cutoff)
        if folder:
            items.append(folder)
        for path in candidates(root, run):
            if dt.datetime.fromtimestamp(path.stat().st_mtime, UTC) >= cutoff:
                continue
            items.append({'path': str(path.relative_to(root)), 'bytes': path.stat().st_size, 'run_id': run})
        for item in items:
            if execute:
                # Write intent durably before deleting; a crash never erases the audit trail.
                event = {'at': stamp(clock), 'trigger_run': after_run, **item, 'action': 'delete_requested'}
                data['cleanup_events'].append(event)
                audit = root / 'marketing/state/cleanup.jsonl'
                with audit.open('a') as output:
                    output.write(json.dumps(event) + '\n')
                    output.flush()
                    os.fsync(output.fileno())
                target = root / item['path']
                if item.get('kind') == 'directory':
                    shutil.rmtree(target)
                else:
                    target.unlink()
                event['action'] = 'deleted'
            removed.append(item)
    return removed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest='command', required=True)
    prepare = sub.add_parser('prepare-output', help='Create and print the per-run video output path')
    prepare.add_argument('--run', required=True)
    check = sub.add_parser('check')
    check.add_argument('--run', required=True)
    check.add_argument('--platform', choices=['youtube', 'tiktok'], required=True)
    record = sub.add_parser('record')
    record.add_argument('--run', required=True)
    record.add_argument('--platform', choices=['youtube', 'tiktok'], required=True)
    record.add_argument('--status', choices=['started', 'submitted', 'public', 'failed_before_upload'], required=True)
    record.add_argument('--url')
    record.add_argument('--note', default='')
    record.add_argument('--published-at')
    clean = sub.add_parser('cleanup')
    clean.add_argument('--after-run', required=True)
    clean.add_argument('--execute', action='store_true', help='Default is a dry run')
    args = parser.parse_args()
    try:
        if args.command == 'prepare-output':
            print(prepare_output(args.run))
            return
        with locked() as data:
            if args.command == 'record':
                result = record_publication(data, args.run, args.platform, args.status, args.url, args.note, args.published_at)
            elif args.command == 'check':
                run_name(args.run)
                result = latest(data['runs'].get(args.run, {}), args.platform)
            else:
                result = cleanup(data, args.after_run, args.execute)
        print(json.dumps(result, ensure_ascii=False, indent=2))
    except (ValueError, OSError) as error:
        parser.exit(1, str(error) + '\n')


if __name__ == '__main__':
    main()
