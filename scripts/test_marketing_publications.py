import datetime as dt
import json
import os
from pathlib import Path
import tempfile
import unittest
from marketing_publications import UTC, cleanup, record_publication


class PublicationTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        (self.root / 'marketing/state').mkdir(parents=True)
        self.data = {'runs': {}, 'cleanup_events': []}
        self.clock = dt.datetime(2026, 11, 8, 18, tzinfo=UTC)
        self.old = 'youtube-short-20261024-saturday-01'
        self.sunday = 'youtube-full-20261108-sunday-01'
        for run in [self.old, self.sunday]:
            path = self.root / 'marketing/runs' / run
            path.mkdir(parents=True)
            (path / 'metadata.json').write_text(json.dumps({'video_file': f'marketing/video/out/{run}.mp4',
                'snippet': {'title': run}, 'creative': {'cards': ['sleepy']}}))
            out = self.root / f'marketing/video/out/{run}.mp4'
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(run.encode())
            os.utime(out, (0, 0))
            self.publish(run, '2026-10-28T12:00:00Z' if run == self.old else '2026-11-08T17:00:00Z')

    def publish(self, run, when):
        for platform, url in [('youtube', 'https://www.youtube.com/watch?v=abc'),
                              ('tiktok', 'https://www.tiktok.com/@purrrfolio/video/123')]:
            record_publication(self.data, run, platform, 'public', url, published_at=when, root=self.root)

    def test_cleanup_preserves_history_sources_and_recent_episode(self):
        paths = cleanup(self.data, self.sunday, root=self.root, clock=self.clock)
        self.assertEqual(len(paths), 1)
        old_path = self.root / paths[0]['path']
        self.assertTrue(old_path.exists())  # default dry run
        cleanup(self.data, self.sunday, True, self.root, self.clock)
        self.assertFalse(old_path.exists())
        self.assertTrue((self.root / 'marketing/runs' / self.old / 'metadata.json').exists())
        self.assertIn('manifest', self.data['runs'][self.old])
        self.assertTrue((self.root / f'marketing/video/out/{self.sunday}.mp4').exists())
        self.assertEqual(cleanup(self.data, self.sunday, True, self.root, self.clock), [])

    def test_pending_tiktok_retains_its_media_but_not_sunday_cleanup_trigger(self):
        self.data['runs'][self.sunday]['events'][-1]['status'] = 'submitted'
        self.assertEqual(len(cleanup(self.data, self.sunday, root=self.root, clock=self.clock)), 1)
        self.publish(self.sunday, '2026-11-01T17:00:00Z')
        with self.assertRaises(ValueError):
            cleanup(self.data, self.sunday, root=self.root, clock=self.clock)

    def test_youtube_only_run_qualifies_and_pending_historic_tiktok_does_not(self):
        self.data['runs'][self.old]['events'] = [
            event for event in self.data['runs'][self.old]['events']
            if event['platform'] == 'youtube'
        ]
        self.assertEqual(len(cleanup(self.data, self.sunday, root=self.root, clock=self.clock)), 1)
        record_publication(self.data, self.old, 'tiktok', 'started', root=self.root)
        self.assertEqual(cleanup(self.data, self.sunday, root=self.root, clock=self.clock), [])

    def test_recent_repost_pending_or_touched_file_is_retained(self):
        self.publish(self.old, '2026-11-07T12:00:00Z')
        self.assertEqual(cleanup(self.data, self.sunday, root=self.root, clock=self.clock), [])
        self.publish(self.old, '2026-10-28T12:00:00Z')
        self.data['runs'][self.old]['events'][-1]['status'] = 'submitted'
        self.assertEqual(cleanup(self.data, self.sunday, root=self.root, clock=self.clock), [])
        self.publish(self.old, '2026-10-28T12:00:00Z')
        file = self.root / f'marketing/video/out/{self.old}.mp4'
        os.utime(file, (self.clock.timestamp(), self.clock.timestamp()))
        self.assertEqual(cleanup(self.data, self.sunday, root=self.root, clock=self.clock), [])

    def test_symlink_is_never_deleted(self):
        file = self.root / f'marketing/video/out/{self.old}-thumbnail.png'
        target = self.root / 'shared.png'
        target.write_bytes(b'shared')
        file.symlink_to(target)
        cleanup(self.data, self.sunday, True, self.root, self.clock)
        self.assertTrue(file.is_symlink())
        self.assertTrue(target.exists())

    def test_cleanup_finds_nested_generated_media_in_run_output(self):
        out = self.root / 'marketing/video/out'
        files = [
            out / f'{self.old}-qa' / 'frames' / 'frame-010.png',
            out / f'{self.old}-storyboard' / 'preview.jpg',
            out / f'{self.old}-qa' / 'metadata.json',
            out / f'{self.old}-qa' / 'recent.png',
            out / f'{self.sunday}-qa' / 'frame-020.png',
            out / 'manual-qa' / 'frame-030.png',
        ]
        for file in files:
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(b'fixture')
            os.utime(file, (0, 0))
        os.utime(files[3], (self.clock.timestamp(), self.clock.timestamp()))
        (out / f'{self.old}-qa' / 'linked').symlink_to(out / 'manual-qa', target_is_directory=True)
        (out / f'{self.old}-qa' / 'linked.png').symlink_to(files[-1])

        paths = cleanup(self.data, self.sunday, root=self.root, clock=self.clock)
        self.assertEqual({self.root / item['path'] for item in paths}, {
            out / f'{self.old}.mp4', *files[:2],
        })
        self.assertTrue(all(file.exists() for file in files))
        cleanup(self.data, self.sunday, True, self.root, self.clock)
        self.assertFalse(any(file.exists() for file in files[:2]))
        self.assertTrue(all(file.exists() for file in files[2:]))

    def test_cleanup_removes_published_run_output_as_one_directory(self):
        out = self.root / 'marketing/video/out'
        folder = out / self.old
        master = folder / 'video.mp4'
        still = folder / 'qa' / 'frame-010.png'
        still.parent.mkdir(parents=True)
        (out / f'{self.old}.mp4').rename(master)
        still.write_bytes(b'frame')
        os.utime(still, (0, 0))
        self.data['runs'][self.old]['manifest']['video_file'] = str(master.relative_to(self.root))

        planned = cleanup(self.data, self.sunday, root=self.root, clock=self.clock)

        self.assertEqual(planned, [{
            'path': str(folder.relative_to(self.root)),
            'bytes': master.stat().st_size + still.stat().st_size,
            'run_id': self.old,
            'kind': 'directory',
            'file_count': 2,
        }])
        self.assertTrue(master.exists())
        self.assertEqual(cleanup(self.data, self.sunday, True, self.root, self.clock), planned)
        self.assertFalse(folder.exists())
        self.assertTrue((self.root / 'marketing/runs' / self.old / 'metadata.json').exists())
        self.assertEqual(cleanup(self.data, self.sunday, root=self.root, clock=self.clock), [])

    def test_cleanup_retains_folder_with_fresh_or_unrecognized_contents(self):
        out = self.root / 'marketing/video/out'
        folder = out / self.old
        folder.mkdir()
        master = folder / 'video.mp4'
        (out / f'{self.old}.mp4').rename(master)
        self.data['runs'][self.old]['manifest']['video_file'] = str(master.relative_to(self.root))
        for filename in ['fresh.png', 'metadata.json', 'linked.png']:
            with self.subTest(filename=filename):
                extra = folder / filename
                if filename == 'linked.png':
                    extra.symlink_to(out / f'{self.sunday}.mp4')
                else:
                    extra.write_bytes(b'fixture')
                    os.utime(extra, (0, 0) if filename == 'metadata.json'
                             else (self.clock.timestamp(), self.clock.timestamp()))
                self.assertEqual(cleanup(self.data, self.sunday, True, self.root, self.clock), [])
                self.assertTrue(master.exists())
                extra.unlink()

    def test_existing_attempt_and_identical_renamed_media_block_upload(self):
        with self.assertRaises(ValueError):
            record_publication(self.data, self.old, 'tiktok', 'started', root=self.root)
        new = 'youtube-short-20261101-new'
        path = self.root / 'marketing/runs' / new
        path.mkdir()
        (path / 'metadata.json').write_text((self.root / 'marketing/runs' / self.old / 'metadata.json').read_text())
        with self.assertRaisesRegex(ValueError, 'Identical'):
            record_publication(self.data, new, 'tiktok', 'started', root=self.root)

    def test_metadata_retained_after_media_cleanup_and_url_cannot_change(self):
        cleanup(self.data, self.sunday, True, self.root, self.clock)
        with self.assertRaises(ValueError):
            record_publication(self.data, self.old, 'tiktok', 'public',
                               'https://www.tiktok.com/@purrrfolio/video/456', root=self.root)


if __name__ == '__main__':
    unittest.main()
