---
name: silkglass
description: Integrate Silkglass Eclipse, Glide or Ink into a website or React app, including themes, navigation and animated signatures. Use for Silkglass component requests.
---

# Silkglass

For an existing app, check its framework, theme owner and installed Silkglass version. Versions before 1.4 lack these components. The default package entry is the older wave effect. Import only the requested component by its subpath. For the tested release, use `npm install https://parasjaveri.github.io/silkglass/releases/silkglass-1.4.1.tgz` if the registry still serves an older version.

- Use `npx silkglass add eclipse --dir demos` for a plain HTML example. Substitute `glide` or `ink` as needed. For React or Next.js use `--react` or `--next` with the project's component directory, and add `silkglass` as a dependency. Keep existing files intact.
- Eclipse uses `SilkglassEclipse.page(button,{mode:'system',key:'theme'})` to set `data-scheme` on the root. Map the site's actual colour tokens to that attribute. Omit the key for a temporary preference. If a theme provider already owns the preference, use `mount(button,{dark,onChange})` and sync with `control.set(dark)` instead. Reuse the app's existing storage and initial theme handling.
- Glide tracks `aria-current` or `aria-selected`. Connect the nav to real routes and update that state when navigation changes. Ink attaches to an inline-block wrapper around short text. Keep that wrapper stable while mounted.
- Initialise after the element exists. Call `destroy()` during cleanup. Verify that the actual page changes, including after a reload and with keyboard input or reduced motion. Check exported HTML using the adjacent script file.

For a personal website, use the [site editor](https://parasjaveri.github.io/silkglass/studio.html). Fold links encode small text portfolios in the URL. A recipient can read the entire portfolio. Keep photo cards intact with animated HTML or the original PNG.
