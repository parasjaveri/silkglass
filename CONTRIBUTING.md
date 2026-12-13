# Contributing

## Check distribution

Use [Silkglass distribution audit](https://github.com/parasjaveri/silkglass/actions/workflows/distribution.yml) to check the current stable version on demand. It also runs on stable GitHub releases and changes to the audit itself on main. Pushing a tag alone does not create a GitHub release or trigger that event. For a Pages-only deployment, run the audit after Pages has finished deploying.

From a clean checkout with the stable tag available, run these commands with Git and Python 3.10 or newer. The first runs offline. The second reads public endpoints without signing in.

```sh
python scripts/distribution_test.py
python scripts/distribution.py
```

Open `dist/distribution/distribution.html` or download the **silkglass-distribution** artifact from Actions. Markdown and JSON are included. Use `--expected v1.5.0` to require a particular target, replacing the tag with the release under review. The check always evaluates the current package against its tag. It does not check out older releases.

Exit code 2 means distribution is incomplete. Check each row before publishing a correction. A Git tag, the GitHub latest release, npm latest and the direct install are independent. The Fold developer package is compared with the viewer and renderer in the Silkglass tag, even when the separately versioned alpha is older. The audit never uploads a package, changes a tag or installs code from an archive.

## Build and test

Edit the photo story in `stories/template.html`, `stories/app.js` and `stories/styles.css`. The root build generates the standalone editor and offline sample fallback. Use `python tests/stories.py chromium firefox webkit` for the local test with simulated hosting. The `service` and `live` flags create real hosted samples and revoke them. Only use those flags for an authorised deployment with the public sample images.

The [maintenance workflow](https://github.com/parasjaveri/silkglass/actions/workflows/maintenance.yml) runs on pull requests and pushes to main. To reproduce it on a clean checkout, fetch both the Silkglass and Fold tags and run these commands from the repository root.

```sh
npm ci --prefix fold --ignore-scripts --no-audit --no-fund
npm run build
git diff --exit-code --stat
npm test
npm test --prefix fold
python scripts/package_test.py
python scripts/distribution_test.py
```

The package test packs both projects into a temporary directory, installs the archives offline and runs the local CLI and a PNG round trip. The distribution tests use the tagged releases as fixtures. The separate live audit checks public downloads, including the two GitHub attachments. Run it after the registry serves the new package.

Keep published archives and tags intact. For new packages, include only the intended files in the package manifest. Check the packed file list for unintended nested matches. Run `python tests/resonance.py` for scene selection, audio, scroll cards and offline exports.

For a Fold packaging update, bump the alpha in both package files, `fold/start.txt` and the developer install command. Rebuild the kit and run `npm pack --ignore-scripts --pack-destination ../releases` from `fold/`. Tag the commit containing both archives as `fold-v<version>` and push the tag with the branch. The audit checks both release tags. Only packaging metadata may change separately from the Silkglass runtime.

Fold has its own package and build. In `fold/`, run `npm ci --ignore-scripts`, `npm run build` and `npm test`. Run the root build after changing Fold or the renderer. It synchronises the renderer, examples and embedded editor. Rebuild the downloadable ZIP with `python kit.py` after changing the viewer or example PNGs.

Build the toggle from `src/eclipse.js`, `src/eclipse.css` and `src/eclipse-demo.html`. The component gallery uses the same template with `src/home.html`, `src/home.css`, `src/showcase.js`, `src/custom.*` and `src/examples.js`. Commit the generated `eclipse.js`, `eclipse.html`, `components.html`, `guide.html`, `index.html`, `studio.html` and Fold files. Run `python tests/showcase.py chromium firefox webkit` for drag, downloads and card links.

The editor opens at both `index.html` and `studio.html`. Run `python tests/home.py` to check the first screen on desktop and phones, draft sharing, download, reopening and old component links. Run `python tests/guide.py` to check the guide and its install command.

Change the editor in `src/editor.html`, `src/editor.css` and `src/editor.js`. Change the exported page in `site.js`, `src/site.css` and `src/motion.js`. Run `node build.cjs` and `node tests/site.cjs`. Include the rebuilt `index.html`, `portfolio.html`, `journal.html`, `gallery.html` and `assets/theme.js` in your change.

With Python Playwright and its browsers installed, run `python tests/browser.py chromium firefox webkit` from the repository root. This checks the actual file pickers and downloads, including the animated cover and a script-free read.

Test a real export with your own example. Check links, a long name, empty sections, keyboard navigation and reduced motion at phone and desktop widths. Download, open offline, reopen in the editor and export again. Test with JavaScript off in the exported page. Keep examples generic and preserve the font and software notices.
