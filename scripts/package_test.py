"""Pack and install both local projects without using the public registry."""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

from distribution import ROOT, git, verify_package


def run(directory, *args):
    subprocess.run(args, cwd=directory, check=True)


def pack(directory, target, npm):
    meta = json.loads((directory / 'package.json').read_bytes())
    run(directory, npm, 'pack', '--offline', '--ignore-scripts', '--silent',
        '--pack-destination', target)
    archive = target / f"{meta['name']}-{meta['version']}.tgz"
    prefix = '' if directory == ROOT else 'fold/'
    names = git('ls-files', '-z', '--', prefix or '.').decode().split('\0')
    source = {n[len(prefix):]: (ROOT / n).read_bytes() for n in names
              if n and not n.startswith('releases/')}
    verify_package(archive.read_bytes(), source, meta['name'], meta['version'])
    return archive


def main():
    npm = shutil.which('npm.cmd') or shutil.which('npm')
    if not npm:
        raise SystemExit('npm is required')
    with tempfile.TemporaryDirectory() as tmp:
        directory = Path(tmp)
        packages = [pack(root, directory, npm) for root in (ROOT, ROOT / 'fold')]
        (directory / 'package.json').write_text('{"private":true}', encoding='utf8')
        run(directory, npm, 'install', '--offline', '--ignore-scripts', '--no-fund', '--no-audit',
            '--cache', directory / 'cache', *packages)
        cli = directory / 'node_modules' / '.bin' / ('silkglass.cmd' if npm.endswith('.cmd') else 'silkglass')
        for component in ('eclipse', 'glide', 'ink'):
            run(directory, cli, 'add', component, '--dir', 'demo')
            for suffix in ('.html', '.js', '-LICENSE.txt'):
                if not (directory / 'demo' / (component + suffix)).stat().st_size:
                    raise RuntimeError(f'Empty output for {component}{suffix}')
        run(directory, 'node', '-e', """
            const assert = require('node:assert/strict');
            const {createSite, readSite} = require('silkglass/site.js');
            const fold = require('silkglass-fold');
            const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
            for (const layout of ['signature', 'journal', 'gallery']) {
              const html = createSite({...require('silkglass/example.json'), layout,
                scene:'resonance', sceneDepth:0, sceneShape:'Iris', story:'cards'});
              const data = fold.unpack(fold.pack(png, fold.fromHTML(html))).site;
              assert.equal(data.sceneDepth, 0);
              assert.equal(data.sceneShape, 'Iris');
              assert.equal(data.story, 'cards');
              assert.equal(data.layout, layout);
              assert.equal(createSite(data), html);
              assert.equal(createSite(readSite(html)), html);
            }
        """)
        print('Installed CLI, three components and three Fold layouts passed.')


if __name__ == '__main__':
    main()
