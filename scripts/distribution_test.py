"""Exercise the public audit with synthetic channel responses and the local release."""
import base64
import hashlib
import json
import unittest
from unittest.mock import MagicMock, patch
import distribution as d


class Distribution(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.version = json.loads((d.ROOT / 'package.json').read_bytes())['version']
        cls.tag = 'v' + cls.version
        cls.tgz = (d.ROOT / f'releases/silkglass-{cls.version}.tgz').read_bytes()
        cls.integrity = 'sha512-' + base64.b64encode(hashlib.sha512(cls.tgz).digest()).decode()
        cls.archive = d.git('archive', cls.tag, '--', '.', ':(exclude)releases')
        cls.source = d.unpack(cls.archive, 'tar')
        cls.sha = d.git('rev-parse', cls.tag + '^{commit}').decode().strip()
        cls.fold_tag = 'fold-v' + json.loads((d.ROOT / 'fold/package.json').read_bytes())['version']
        cls.fold_sha = d.git('rev-parse', cls.fold_tag + '^{commit}').decode().strip()
        cls.fold_archive = d.git('archive', cls.fold_tag, '--', '.', ':(exclude)releases')
        cls.attachments = {f'{d.REPO}/releases/download/{cls.tag}/{file}':
                           (d.ROOT / 'releases' / file).read_bytes() for file in
                           (f'silkglass-{cls.version}.tgz', f'Silkglass-{cls.version}.zip')}

    def simulated(self, overrides=None, target=None):
        archive_url = d.NPM + '/-/silkglass-' + self.version + '.tgz'
        responses = {
            d.API + '/commits/' + self.tag: json.dumps({'sha': self.sha}),
            d.API + '/commits/' + self.fold_tag: json.dumps({'sha': self.fold_sha}),
            d.API + '/releases/latest': json.dumps({
                'tag_name': self.tag, 'draft': False, 'prerelease': False,
                'assets': [{'name': url.split('/')[-1], 'browser_download_url': url}
                           for url in self.attachments]}),
            **self.attachments,
            d.NPM + '/latest': json.dumps({'name': 'silkglass', 'version': self.version, 'dist': {
                'tarball': archive_url, 'integrity': self.integrity}}),
            archive_url: self.tgz,
            d.PERSONAL: f'<a href="{d.SITE}">Silkglass</a>'.encode(),
            'https://silkglass-stories.parasjaveri.workers.dev/health': b'Stories v1',
            **(overrides or {}),
        }

        def fetch(url):
            if url in responses:
                return responses[url]
            if not url.startswith(d.SITE):
                raise AssertionError(url)
            name = url[len(d.SITE):]
            return (d.ROOT / (name + 'index.html' if not name or name.endswith('/') else name)).read_bytes()

        real_git = d.git

        def git(cmd, *args):
            if cmd == 'show' and not args[0].startswith('refs/tags/'):
                return real_git(cmd, *args)
            if cmd == 'show':
                return (d.ROOT / args[0].split(':', 1)[1]).read_bytes()
            if cmd == 'archive':
                return self.fold_archive if args[0] == self.fold_sha else self.archive
            return (self.fold_sha if self.fold_tag in args[-1] else self.sha).encode()

        with patch.object(d, 'git', git):
            report = d.audit(target, fetch)
        return {r['id']: r['status'] for r in report['channels']}

    def test_every_channel_required_once(self):
        rows = [dict(id=k, status='PASS') for k in d.CHANNELS]
        self.assertEqual(d.verdict(rows), 'COMPLETE')
        for incomplete in [[], rows[:-1], rows + rows[:1], rows[:-1] + rows[:1]]:
            self.assertEqual(d.verdict(incomplete), 'INCOMPLETE')
        for state in ['UNKNOWN', 'MISMATCH', 'MISSING', 'PENDING']:
            self.assertEqual(d.verdict(rows[:-1] + [dict(rows[-1], status=state)]), 'INCOMPLETE')

    def test_matching_main_package(self):
        results = self.simulated()
        for key in d.CHANNELS:
            self.assertEqual(results[key], 'PASS', key)

    def test_hosted_pages_and_downloads_have_separate_references(self):
        # Stale documents fail even when every release attachment is correct.
        results = self.simulated({d.SITE + 'terms.html': b'out of date',
                                  d.SITE + 'stories/index.html': b'no consent'})
        self.assertEqual(results['pages'], 'MISMATCH')
        self.assertEqual(results['stories'], 'MISMATCH')
        for key in ('package', 'npm', 'zip'):
            self.assertEqual(results[key], 'PASS')

    def test_live_and_checkout_drift_cannot_replace_the_pinned_site(self):
        original = d.Path.read_bytes

        def drift(path):
            if path == d.ROOT / 'stories/index.html':
                return b'unapproved revision'
            return original(path)

        with patch.object(d.Path, 'read_bytes', drift):
            self.assertEqual(self.simulated()['stories'], 'MISMATCH')

    def test_stale_stories_cannot_pass(self):
        results = self.simulated({d.SITE + 'stories/': b'old'})
        self.assertEqual(results['stories'], 'MISMATCH')

    def test_stale_skill_metadata_cannot_pass(self):
        for path in ('agents/openai.yaml', 'assets/mark.svg'):
            results = self.simulated({d.SITE + 'skills/silkglass/' + path: b'old'})
            self.assertEqual(results['skill'], 'MISMATCH')

    def test_github_release_requires_both_matching_downloads(self):
        for url in self.attachments:
            self.assertEqual(self.simulated({url: b'stale'})['release'], 'MISMATCH')
        metadata = dict(tag_name=self.tag, draft=False, prerelease=False, assets=[])
        self.assertEqual(self.simulated({d.API + '/releases/latest': json.dumps(metadata)})['release'],
                         'MISMATCH')

    def test_undeclared_file_is_rejected_even_when_it_matches_source(self):
        files = d.unpack(self.tgz, 'tar', 'package/')
        files['CONTRIBUTING.md'] = self.source['CONTRIBUTING.md']
        with patch.object(d, 'unpack', return_value=files), self.assertRaises(d.Mismatch):
            d.verify_package(self.tgz, self.source, 'silkglass', self.version)

    def test_transient_fetch_retries_are_bounded(self):
        def error(code):
            return d.HTTPError(d.SITE, code, 'test', {}, None)

        response = MagicMock()
        response.__enter__.return_value = response
        response.status = 200
        response.read.return_value = b'OK'
        with patch.object(d.time, 'sleep'), patch.object(d, 'urlopen') as request:
            request.side_effect = [error(503), response]
            self.assertEqual(d.get(d.SITE), b'OK')
            for code, count in [(404, 1), (503, 3)]:
                request.reset_mock()
                request.side_effect = error(code)
                with self.assertRaises(d.HTTPError):
                    d.get(d.SITE)
                self.assertEqual(request.call_count, count)

    def test_fold_cannot_diverge_from_stable(self):
        self.assertEqual(self.simulated({d.API + '/commits/' + self.fold_tag: '{"sha":"wrong"}'})['alpha'],
                         'MISMATCH')
        original = d.unpack

        def drift(raw, *args):
            result = original(raw, *args)
            if raw is self.fold_archive:
                result['fold/site.js'] = b'stale'
            return result

        with patch.object(d, 'unpack', drift):
            self.assertEqual(self.simulated()['alpha'], 'MISMATCH')

    def test_stale_channels_are_independent(self):
        results = self.simulated({
            d.API + '/releases/latest': '{"tag_name":"v0.0.1"}',
            d.NPM + '/latest': '{"name":"silkglass","version":"0.0.1"}',
            d.SITE + 'studio.html': b'old',
            d.PERSONAL: f'<script>const a = \'<a href="{d.SITE}">\';</script>'.encode(),
            d.SITE + f'releases/Silkglass-{self.version}.zip': b'incomplete',
        }, 'v0.0.1')
        for key in ('release', 'npm', 'pages', 'personal', 'target', 'zip'):
            self.assertEqual(results[key], 'MISMATCH', key)
        self.assertEqual(results['package'], 'PASS')

    def test_tag_failure_cannot_pass_empty_media(self):
        results = self.simulated({d.API + '/commits/' + self.tag: '{"sha":"wrong"}'})
        self.assertEqual(results['tag'], 'MISMATCH')
        self.assertEqual(results['media'], 'UNKNOWN')

    def test_corrupt_integrity_and_stale_contents(self):
        with self.assertRaises(d.Mismatch):
            d.verify_package(self.tgz, self.source, 'silkglass', self.version, 'sha512-wrong')
        with self.assertRaises(d.Mismatch):
            d.verify_package(self.tgz, dict(self.source, **{'site.js': b'changed'}), 'silkglass', self.version)

    def test_offline_bundle_cannot_drop_an_entry(self):
        package = d.unpack(self.tgz, 'tar', 'package/')
        package['new.js'] = b'new'
        with self.assertRaises(d.Mismatch):
            d.verify_offline((d.ROOT / f'releases/Silkglass-{self.version}.zip').read_bytes(), package)


if __name__ == '__main__':
    unittest.main()
