---
name: silkglass
description: Build Silkglass websites with scroll-driven project cards and a sound-responsive 3D sculpture, or integrate Eclipse, Glide and Ink into a website or React app.
---

# Silkglass

For three photographs, use the Stories editor at `stories/index.html`. It is separate from `story.html`, the scroll cards example. Save an editable HTML copy first. Ask before uploading personal content. On the hosted site, Share opens a review step and Upload & create link publishes for seven days. Keep the full link intact and use My links in the same browser to remove it early.

For a scrolling portfolio, start with the reader's first useful action and the user's own projects. Keep the introduction immediately readable. Use the installed package's `createSite` from `silkglass/site.js` with `story: "cards"` for a scroll sequence of work entries. Each entry needs a title. Add `scene: "resonance"` only if the user wants a sound sculpture. Omit either option to preserve the standard layout. The matching standalone examples are `story.html` and `resonance.html`. Audio is opt-in and local files stay local.

Verify the result at the top, quarter, midpoint, three quarters and end of the actual sequence on phone and desktop. Confirm that each project remains readable and its link opens. Try reduced motion, keyboard access, a fresh offline opening and an editor round trip. Keep the visitor's scroll native and preserve existing draft content.

For an existing app, check its framework, theme owner and installed Silkglass version. Versions before 1.4 lack these components. The default package entry is the older wave effect. Import only the requested component by its subpath. For the tested release, use `npm install https://parasjaveri.github.io/silkglass/releases/silkglass-1.6.0.tgz` if the registry still serves an older version.

- Use `npx silkglass add eclipse --dir demos` for a plain HTML example. Substitute `glide` or `ink` as needed. For React or Next.js use `--react` or `--next` with the project's component directory, and add `silkglass` as a dependency. Keep existing files intact.
- Eclipse uses `SilkglassEclipse.page(button,{mode:'system',key:'theme'})` to set `data-scheme` on the root. Map the site's actual colour tokens to that attribute. Omit the key for a temporary preference. If a theme provider already owns the preference, use `mount(button,{dark,onChange})` and sync with `control.set(dark)` instead. Reuse the app's existing storage and initial theme handling.
- Glide tracks `aria-current` or `aria-selected`. Connect the nav to real routes and update that state when navigation changes. Ink attaches to an inline-block wrapper around short text. Keep that wrapper stable while mounted.
- Initialise after the element exists. Call `destroy()` during cleanup. Verify that the actual page changes, including after a reload and with keyboard input or reduced motion. Check exported HTML using the adjacent script file.

For a personal website, use the [site editor](https://parasjaveri.github.io/silkglass/studio.html). Fold links encode small text portfolios in the URL. A recipient can read the entire portfolio. Keep photo cards intact with animated HTML or the original PNG.
