# Contributing

Fold has its own package and build. In `fold/`, run `npm ci --ignore-scripts`, `npm run build` and `npm test`. Run the root build after changing Fold or the renderer. It synchronises the renderer, examples and embedded editor. Rebuild the downloadable ZIP with `python kit.py` after changing the viewer or example PNGs.

Build the toggle from `src/eclipse.js`, `src/eclipse.css` and `src/eclipse-demo.html`. The component gallery uses the same template with `src/home.html`, `src/home.css`, `src/showcase.js`, `src/custom.*` and `src/examples.js`. Commit the generated `eclipse.js`, `eclipse.html`, `components.html`, `guide.html`, `index.html`, `studio.html` and Fold files. Run `python tests/showcase.py chromium firefox webkit` for drag, downloads and card links.

The editor opens at both `index.html` and `studio.html`. Run `python tests/home.py` to check the first screen on desktop and phones, draft sharing, download, reopening and old component links. Run `python tests/guide.py` to check the guide and its install command.

Change the editor in `src/editor.html`, `src/editor.css` and `src/editor.js`. Change the exported page in `site.js`, `src/site.css` and `src/motion.js`. Run `node build.cjs` and `node tests/site.cjs`. Include the rebuilt `index.html`, `portfolio.html`, `journal.html`, `gallery.html` and `assets/theme.js` in your change.

With Python Playwright and its browsers installed, run `python tests/browser.py chromium firefox webkit` from the repository root. This checks the actual file pickers and downloads, including the animated cover and a script-free read.

Test a real export with your own example. Check links, a long name, empty sections, keyboard navigation and reduced motion at phone and desktop widths. Download, open offline, reopen in the editor and export again. Test with JavaScript off in the exported page. Keep examples generic and preserve the font and software notices.
