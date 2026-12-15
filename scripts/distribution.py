"""Read-only release checks for Silkglass. Python 3.10+, Git, no publisher login."""
import argparse
import base64
import hashlib
import html
import io
import json
import os
import re
import subprocess
import tarfile
import time
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from fnmatch import fnmatchcase
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[1]
SITE = 'https://parasjaveri.github.io/silkglass/'
PERSONAL = 'https://parasjaveri.com/'
REPO = 'https://github.com/parasjaveri/silkglass'
API = 'https://api.github.com/repos/parasjaveri/silkglass'
NPM = 'https://registry.npmjs.org/silkglass'
# The 1.6.1 downloads predate the hosted consent UI. Pin only those Pages
# documents to their reviewed deployment. Never use this for package files.
PAGES_REVISIONS = {
    # The interactive component homepage and editor canonical URL shipped after 1.6.2.
    'v1.6.2': ('41944e9f641e31295eb12388d46154008be6491d',
               frozenset({'index.html', 'studio.html'})),
    'v1.6.1': ('41835e16d89ece30bf1b11db562f4ee5f6250db1',
               frozenset({'index.html', 'studio.html', 'guide.html', 'terms.html', 'stories/index.html'})),
}
CHANNELS = {
    'stories': 'Photo stories and sharing service',
    'target': 'Release target', 'tag': 'GitHub tag', 'release': 'GitHub latest release',
    'npm': 'npm latest and archive', 'pages': 'Editor and examples', 'media': 'Website assets',
    'install': 'Install instructions', 'package': 'Direct installation package',
    'zip': 'Offline website kit', 'skill': 'Silkglass skill', 'fold': 'Fold viewer and offline kit',
    'alpha': 'Fold developer package', 'personal': 'Personal homepage',
}
LIMIT = 48 * 1024 * 1024


class Mismatch(Exception):
    pass


def require(ok, reason):
    if not ok:
        raise Mismatch(reason)


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, stderr=subprocess.PIPE)


def get(url):
    req = Request(url, headers={'User-Agent': 'Silkglass-distribution', 'Cache-Control': 'no-cache'})
    for attempt in range(3):
        try:
            with urlopen(req, timeout=20) as response:
                data = response.read(LIMIT + 1)
                require(response.status == 200 and len(data) <= LIMIT, 'Unexpected response size or status')
                return data
        except (URLError, TimeoutError) as exc:
            if attempt == 2 or (isinstance(exc, HTTPError) and exc.code not in (502, 503, 504)):
                raise
            time.sleep(2 ** attempt)


def verdict(rows):
    return 'COMPLETE' if (sorted(r['id'] for r in rows) == sorted(CHANNELS)
                          and all(r['status'] == 'PASS' for r in rows)) else 'INCOMPLETE'


def compare(actual, expected):
    different = sorted(k for k in set(expected) | set(actual) if actual.get(k) != expected.get(k))
    require(not different, 'Missing, extra or changed files including ' + ', '.join(different[:6]))


def unpack(raw, kind, prefix=''):
    files = {}
    size = 0

    def add(name, n, read):
        nonlocal size
        size += n
        name = name.removeprefix(prefix)
        require(size <= LIMIT and len(files) < 1000 and name not in files, 'Invalid archive contents')
        files[name] = read()

    if kind == 'zip':
        with zipfile.ZipFile(io.BytesIO(raw)) as archive:
            for item in archive.infolist():
                if not item.is_dir():
                    add(item.filename, item.file_size, lambda: archive.read(item))
    else:
        with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
            for item in archive:
                if not item.isdir():
                    require(item.isfile() and item.name.startswith(prefix), 'Unexpected tar entry')
                    add(item.name, item.size, lambda: archive.extractfile(item).read())
    return files


def verify_package(raw, source, name, version, integrity=None):
    if integrity is not None:
        digest = base64.b64encode(hashlib.sha512(raw).digest()).decode()
        require(integrity == 'sha512-' + digest, 'npm SHA-512 integrity mismatch')
    files = unpack(raw, 'tar', 'package/')
    meta = json.loads(source['package.json'])
    require((meta['name'], meta['version']) == (name, version), 'Wrong package name or version')
    required = {'package.json', 'LICENSE', 'README.md', meta['main'].removeprefix('./')}
    if name == 'silkglass':
        required.update(['cli.cjs', 'index.html', 'resonance.html', 'story.html', 'site.js',
                         'studio.html', 'guide.html', 'skills/silkglass/SKILL.md'])
    for pattern in meta['files']:
        matches = {n for n in source if fnmatchcase(n, pattern)}
        require(matches, 'Missing source for ' + pattern)
        required.update(matches)
    # This immutable release included four basename matches from npm pack.
    # Later versions must list any nested files they intend to ship.
    if (name, version) == ('silkglass', '1.5.0'):
        required.update({'src/resonance.html', 'src/eclipse.js', 'fold/site.js', 'src/guide.html'})
    compare(files, {n: source[n] for n in required})
    return files


def verify_offline(raw, package):
    files = unpack(raw, 'zip')
    require(b'index.html' in files.pop('START HERE.txt', b''), 'Missing offline instructions')
    expected = {n: b for n, b in package.items() if not n.startswith('src/')
                and n != 'package.json' and not n.endswith('.cjs')}
    compare(files, expected)
    return len(files)


class Homepage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == 'a' and dict(attrs).get('href') == SITE:
            self.links.append(SITE)


def audit(expected=None, fetch=get):
    read = lambda name: (ROOT / name).read_bytes()
    meta = json.loads(read('package.json'))
    version = meta['version']
    tag = 'v' + version
    expected = expected or tag
    revision = git('rev-parse', 'HEAD').decode().strip()
    rows = []
    source = {}
    tgz = f'releases/silkglass-{version}.tgz'
    kit = f'releases/Silkglass-{version}.zip'
    skill = 'skills/silkglass/SKILL.md'
    fold_version = json.loads(read('fold/package.json'))['version']
    alpha = f'releases/silkglass-fold-{fold_version}.tgz'
    fold_tag = 'fold-v' + fold_version
    fold_source = {}

    def check(key, link, fn):
        try:
            detail = fn()
            state = 'PASS'
        except Mismatch as exc:
            state, detail = 'MISMATCH', str(exc)
        except HTTPError as exc:
            state = 'MISSING' if exc.code in (404, 410) else 'UNKNOWN'
            detail = f'HTTP {exc.code} for {exc.url}'
        except KeyError as exc:
            state, detail = 'UNKNOWN', 'Missing evidence for ' + str(exc)[:90]
        except Exception as exc:
            state, detail = 'UNKNOWN', type(exc).__name__ + ' while checking evidence'
        rows.append(dict(id=key, channel=CHANNELS[key], url=link, status=state, detail=detail))

    def target():
        require(re.fullmatch(r'v\d+\.\d+\.\d+', tag) and expected == tag and meta['name'] == 'silkglass',
                f'Expected {expected}, checkout has {meta["name"]} {tag}')
        require(meta['homepage'] == SITE, 'Package homepage differs')
        return f'{tag} · Fold {fold_version}'

    def tagged(label):
        ref = 'refs/tags/' + label
        local = git('rev-parse', '--verify', ref + '^{commit}').decode().strip()
        require(json.loads(fetch(API + '/commits/' + label))['sha'] == local, 'Public and local tag differ')
        files = unpack(git('archive', local, '--', '.', ':(exclude)releases'), 'tar')
        return local, files

    def verify_tag():
        require(re.fullmatch(r'v\d+\.\d+\.\d+', tag), 'Invalid version')
        local, files = tagged(tag)
        require(json.loads(files['package.json'])['version'] == version, 'Tagged package version differs')
        source.update(files)
        return tag + ' · ' + local[:12]

    def latest():
        info = json.loads(fetch(API + '/releases/latest'))
        require(info['tag_name'] == tag and not info['draft'] and not info['prerelease'],
                f'Latest release {info["tag_name"]} · expected {tag}')
        for path in (tgz, kit):
            name = Path(path).name
            url = f'{REPO}/releases/download/{tag}/{name}'
            matches = [a for a in info.get('assets', []) if a['name'] == name]
            require(len(matches) == 1 and matches[0]['browser_download_url'] == url,
                    'Missing or incorrect release attachment ' + name)
            raw = fetch(url)
            require(raw == read(path) == git('show', f'refs/tags/{tag}:{path}'),
                    'Release attachment differs from tagged download ' + name)
        return f'{tag} · both GitHub downloads match the tagged archives'

    def npm():
        info = json.loads(fetch(NPM + '/latest'))
        require(info['name'] == 'silkglass' and info['version'] == version,
                f'npm latest {info["version"]} · expected {version}')
        url = NPM + '/-/silkglass-' + version + '.tgz'
        require(info['dist']['tarball'] == url and info['dist']['integrity'], 'Check npm tarball and integrity')
        files = verify_package(fetch(url), source, 'silkglass', version, info['dist']['integrity'])
        compare(files, unpack(read(tgz), 'tar', 'package/'))
        return f'{version} · SHA-512 verified · {len(files)} files match direct install'

    site_sha, site_files = PAGES_REVISIONS.get(tag, (None, frozenset()))

    def live(paths):
        if not source:
            raise LookupError('Tagged checkout unavailable')
        require(paths, 'No public files selected')

        def one(path):
            body = fetch(SITE + path)
            name = path + 'index.html' if not path or path.endswith('/') else path
            expected_body = git('show', f'{site_sha}:{name}') if name in site_files else source[name]
            return body == read(name) == expected_body
        with ThreadPoolExecutor(5) as pool:
            stale = [name or '/' for name, ok in zip(paths, pool.map(one, paths)) if not ok]
        require(not stale, 'Live, checkout or reference differs at ' + ', '.join(stale[:6]))
        reference = tag
        if site_files.intersection(paths):
            reference += ' with hosted pages at ' + site_sha[:12]
        return f'{len(paths)} public files match this checkout and {reference}'

    def instructions():
        readme = read('README.md').decode()
        require('npm install silkglass' in readme.splitlines() and SITE + tgz in readme
                and SITE + kit in readme, 'Check README install and offline download links')
        for path in ('guide.html', skill):
            text = read(path).decode()
            commands = re.findall(r'npm install (https://parasjaveri\.github\.io/silkglass/releases/[\w.-]+)', text)
            require(set(commands) == {SITE + tgz}, 'Check install command in ' + path)
        require(f'href="{SITE + tgz}" download' in read('guide.html').decode(), 'Guide download differs')
        require(fetch(SITE + 'guide.html') == read('guide.html'), 'Live guide differs')
        return 'README includes npm and both downloads · skill and public guide point to ' + version

    def download(path):
        data = fetch(SITE + path)
        require(data == read(path), 'Public download differs from checkout')
        return data

    def direct():
        data = download(tgz)
        files = verify_package(data, source, 'silkglass', version)
        return f'{len(files)} files match {tag} · SHA-256 {hashlib.sha256(data).hexdigest()[:16]}'

    def offline():
        package = verify_package(read(tgz), source, 'silkglass', version)
        count = verify_offline(download(kit), package)
        return f'{count} files match the package plus opening instructions'

    def skills():
        package = unpack(read(tgz), 'tar', 'package/')
        offline_files = unpack(read(kit), 'zip')
        ui = 'skills/silkglass/agents/openai.yaml'
        icon = 'skills/silkglass/assets/mark.svg'
        for path in (skill, ui, icon):
            require(source.get(path) == read(path) == package.get(path)
                    == offline_files.get(path) == fetch(SITE + path), 'Skill copies differ at ' + path)
        require(f'  display_name: "Silkglass {tag}"' in read(ui).decode().splitlines(),
                'Codex skill version differs')
        return f'Codex skill {tag}, description and icon agree across all copies'

    def fold_files():
        if not fold_source:
            require(re.fullmatch(r'fold-v\d+\.\d+\.\d+(?:-alpha\.\d+)?', fold_tag), 'Invalid Fold version')
            _, files = tagged(fold_tag)
            # Only packaging metadata may evolve independently from the stable runtime.
            runtime = {k: v for k, v in source.items() if k.startswith('fold/') and k not in {
                'fold/package.json', 'fold/package-lock.json', 'fold/start.txt', 'fold/README.md',
                'fold/Silkglass-Fold.zip'}}
            require(runtime and all(files.get(k) == v == read(k) for k, v in runtime.items())
                    and not any(k.startswith('fold/') and k not in source for k in files),
                    f'Fold runtime differs from {tag}')
            require(json.loads(files['fold/package.json'])['version'] == fold_version and
                    files['fold/start.txt'].decode().splitlines()[1] == fold_version,
                    'Fold tag, package and offline instructions disagree')
            fold_source.update({k[5:]: v for k, v in files.items() if k.startswith('fold/')})
        return fold_source

    def fold():
        live(['fold/', 'fold/index.html', 'fold/media/Book-portfolio.png', 'fold/media/Paras-Javeri.png'])
        files = fold_files()
        names = {'Fold.html': 'index.html', 'START HERE.txt': 'start.txt',
                 'Book-portfolio.png': 'media/Book-portfolio.png', 'Paras-Javeri.png': 'media/Paras-Javeri.png'}
        raw = download('fold/Silkglass-Fold.zip')
        require(raw == files['Silkglass-Fold.zip'], 'Offline kit differs from Fold tag')
        compare(unpack(raw, 'zip'), {'Fold/' + a: files[b] for a, b in names.items()})
        return f'Viewer and examples match {tag} · offline kit matches {fold_tag}'

    def developer():
        tagged_files = fold_files()
        guide = read('fold/README.md')
        require(('npm install ' + SITE + alpha).encode() in guide and guide == tagged_files['README.md'],
                'Fold install command differs')
        raw = download(alpha)
        require(raw == git('show', f'refs/tags/{fold_tag}:{alpha}'), 'Fold archive differs from tag')
        files = verify_package(raw, tagged_files, 'silkglass-fold', fold_version)
        return f'{len(files)} files match {fold_tag} · runtime matches {tag}'

    def homepage():
        parser = Homepage()
        parser.feed(fetch(PERSONAL).decode())
        require(parser.links, 'Missing direct link to Silkglass')
        return 'Links to the Silkglass editor'

    def stories():
        detail = live(['stories/', 'stories/index.html', 'stories/samples.js',
              'stories/0.jpg', 'stories/1.jpg', 'stories/2.jpg'])
        require(fetch('https://silkglass-stories.parasjaveri.workers.dev/health') == b'Stories v1',
                'Unexpected sharing service response')
        return detail + ' · service reachable'

    check('target', REPO + '/blob/main/package.json', target)
    check('tag', REPO + '/tree/' + tag, verify_tag)
    check('release', REPO + '/releases/latest', latest)
    check('npm', 'https://www.npmjs.com/package/silkglass', npm)
    pages = (set(source) | site_files)
    check('pages', SITE, lambda: live([''] + sorted(n for n in pages if '/' not in n and n.endswith('.html'))))
    check('media', SITE + 'components.html', lambda: live(sorted(n for n in source
          if n.startswith('assets/') or ('/' not in n and n.endswith(('.css', '.js'))))))
    check('install', SITE + 'guide.html', instructions)
    check('package', SITE + tgz, direct)
    check('zip', SITE + kit, offline)
    check('skill', REPO + '/blob/main/' + skill, skills)
    check('fold', SITE + 'fold/', fold)
    check('alpha', SITE + alpha, developer)
    check('personal', PERSONAL, homepage)
    check('stories', SITE + 'stories/', stories)
    return dict(version=version, expected=expected, revision=revision, status=verdict(rows),
                checked=datetime.now(timezone.utc).isoformat(timespec='seconds'), channels=rows)


def render(report):
    rows = report['channels']
    passed = sum(row['status'] == 'PASS' for row in rows)
    title = f"Silkglass {report['version']} distribution · {report['status']}"
    stamp = f"{passed}/{len(rows)} passed · {report['checked']} · checkout {report['revision'][:12]}"
    note = 'Every channel must pass. This snapshot checks public files and links. It does not measure usage.'
    md = ['# ' + title, '', stamp, '', '| Channel | Result | Evidence |', '|---|---|---|']
    body = []
    for r in sorted(rows, key=lambda r: r['status'] == 'PASS'):
        label, state, detail = r['channel'], r['status'], r['detail']
        url = r['url']
        safe = html.escape(detail.replace('|', '/').replace('\n', ' '))
        md.append(f'| [{label}]({url}) | {state} | {safe} |')
        body.append(f'<tr><th><a href="{html.escape(url)}">{label}</a></th>'
                    f'<td class="{state}">{state}</td><td>{safe}</td></tr>')
    page = f"""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title>
<style>
body{{font:16px/1.5 system-ui,sans-serif;color:#19191c;background:#faf9f6;max-width:1100px;margin:6vh auto;padding:0 5vw}}
h1{{letter-spacing:-.05em;font-size:clamp(28px,4vw,52px);line-height:1.1;margin-bottom:.4em}}
a{{color:inherit;text-underline-offset:4px}}p,td{{color:#52525b}}table{{width:100%;border-collapse:collapse;margin:2em 0}}
th,td{{text-align:left;padding:14px 10px;overflow-wrap:anywhere}}tr{{border-bottom:1px solid #d9d9d9}}
td:nth-child(2){{font-weight:700;font-size:13px;color:#ac3700}}td.PASS{{color:#146847}}
@media(max-width:700px){{thead{{display:none}}tr{{display:block;padding:12px 0}}td,th{{display:block;padding:3px 0}}}}
</style><main><h1>{html.escape(title)}</h1><p>{stamp}</p>
<table><thead><tr><th>Channel</th><th>Result</th><th>Evidence</th></tr></thead>
<tbody>{''.join(body)}</tbody></table><p>{note}</p></main></html>"""
    return {'html': page, 'md': '\n'.join(md + ['', note, '']), 'json': json.dumps(report, indent=2) + '\n'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--expected', help='Require this stable tag, e.g. v1.5.0')
    parser.add_argument('--out', type=Path, default=ROOT / 'dist/distribution')
    args = parser.parse_args()
    report = audit(args.expected)
    files = render(report)
    args.out.mkdir(parents=True, exist_ok=True)
    for ext, content in files.items():
        (args.out / ('distribution.' + ext)).write_text(content, encoding='utf8')
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a', encoding='utf8') as f:
            f.write(files['md'])
    print(files['md'])
    return 0 if report['status'] == 'COMPLETE' else 2


if __name__ == '__main__':
    raise SystemExit(main())
