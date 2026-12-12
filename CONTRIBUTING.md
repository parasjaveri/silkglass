# Contributing

Fold has its own package and build. In `fold/`, run `npm ci --ignore-scripts`, `npm run build` and `npm test`. Keep its renderer and examples pinned to the documented version of Silkglass. Rebuild the downloadable ZIP with `python kit.py` after changing the viewer or example PNGs.

Change the editor in `src/editor.html`, `src/editor.css` and `src/editor.js`. Change the exported page in `site.js`, `src/site.css` and `src/motion.js`. Run `node build.cjs` and `node tests/site.cjs`. Include the rebuilt `index.html`, `portfolio.html`, `journal.html`, `gallery.html` and `assets/theme.js` in your change.

Test a real export with your own example. Check links, a long name, empty sections, keyboard navigation and reduced motion at phone and desktop widths. Download, open offline, reopen in the editor and export again. Test with JavaScript off in the exported page. Keep examples generic and preserve the font and software notices.
