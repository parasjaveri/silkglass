# Silkglass

Make a personal website for your work and writing. Download it as one HTML file.

[**Make your site**](https://parasjaveri.github.io/silkglass/) · [**Signature**](https://parasjaveri.github.io/silkglass/portfolio.html) · [**Journal**](https://parasjaveri.github.io/silkglass/journal.html) · [**Gallery**](https://parasjaveri.github.io/silkglass/gallery.html) · [**npm**](https://www.npmjs.com/package/silkglass)

## Fold · A website inside a PNG

Put a photo, a story and a link on a postcard. Send the original PNG as a file. Open it in Fold to get your editable website back, images included.

[**Make a card**](https://parasjaveri.github.io/silkglass/fold/) · [**Open a PNG**](https://parasjaveri.github.io/silkglass/fold/#open) · [**Offline kit**](https://parasjaveri.github.io/silkglass/fold/Silkglass-Fold.zip) · [**Watch the 10-second demo**](https://parasjaveri.github.io/silkglass/fold/media/Fold-in-motion.mp4?v=2) · [**Developer guide**](fold/README.md)

[![A book designer saves a postcard, opens the PNG offline in Fold and recovers two book covers](https://parasjaveri.github.io/silkglass/fold/media/Fold-in-motion.gif?v=2)](https://parasjaveri.github.io/silkglass/fold/)

Try it offline. Unzip the kit, open `Fold.html` and drop in `Book-portfolio.png`. Both book covers appear. Choose **Save website** for the editable HTML. A screenshot or compressed copy can lose the site.

## The Silkglass editor

[![Silkglass editor showing the Gallery layout with two book designs](https://parasjaveri.github.io/silkglass/assets/studio.jpg?v=1.3.0)](https://parasjaveri.github.io/silkglass/)

I built [my homepage](https://parasjaveri.com/) around a short introduction, a few links and plenty of space for the words. Silkglass gives you that starting point without my personal content. Your page can include work, writing, an introduction and a contact address. Leave out anything you don’t need.

## Make a site

1. Choose **Signature** for a personal introduction, **Journal** to put writing first or **Gallery** for a grid of projects. Enter your name to replace the example.
2. Add work, writing or a contact address. Move entries up and down to choose what visitors see first. Use **Undo** after removing an entry or image.
3. Check the phone preview. Choose **Download HTML** to review the file size, public links and any missing image descriptions. Open the downloaded file in a browser and test each link yourself.
4. Keep the file for future edits. To make it public, upload just the exported `index.html` to a static host. The **How to publish** guide covers [Netlify Drop](https://docs.netlify.com/deploy/create-deploys/) and [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

The font, styles, optional animation and licence notices travel inside the file. Navigation and text work without JavaScript. External links still need the internet. The translucent navigation uses CSS backdrop blur where supported. Motion can be paused, honours reduced motion and stops offscreen.

When browser storage is available, the editor saves your draft in the current tab so you can refresh. Large drafts can exceed the space available. Watch the save status and download before closing. **Open file** restores the settings and images from an exported Silkglass site, including sites made with 1.2. Manual HTML changes are outside the saved settings. Include only content you want to make public.

The editor accepts JPEG, PNG and WebP project images up to 25 MB each. It makes a JPEG copy on your device, up to 1,920 pixels on the long edge, with a white background for transparency. Keep your originals. The editor supports finished files up to 25 MB and 500 entries in total.

## Use with Node

```sh
npm install silkglass
```

Save the following as `make.cjs` in a new folder, then run `node make.cjs`. The example refuses to overwrite an existing file.

```js
const { writeFileSync } = require('node:fs')
const { createSite } = require('silkglass/site.js')

const html = createSite({
  name: 'Mira Sen',
  bio: 'I draw maps and write about trains.',
  work: [{ title: 'Last train home', url: 'https://example.com/maps' }],
  writing: [{ title: 'A note on signs', description: 'A station sign gets one glance.' }],
  about: 'I carry a pencil on every journey.',
  email: 'mira@example.com',
  colour: 'ink',
  type: 'sans',
  motion: 'flow',
  glass: true
})
writeFileSync('index.html', html, { flag: 'wx' })
```

Only `name` is required. Both lists accept objects with a title, optional description and optional HTTP or HTTPS link. Use `ink`, `cobalt`, `iris` or `ember` for colour, `sans` or `serif` for type, and `flow`, `still` or `plain` for motion. Set `glass: false` to use solid navigation. The generator has no runtime dependencies.

Use `layout` to choose `signature` (default), `journal` or `gallery`. A work item can include an `image` with a base64 JPEG, PNG or WebP data URL and an `alt` description. The Node generator preserves image bytes, so resize and remove private metadata before embedding. Import `readSite` from the same module to recover the settings and images from an export and pass them back to `createSite`.

## Work offline

Download the [1.3.0 source ZIP](https://github.com/parasjaveri/silkglass/archive/refs/tags/v1.3.0.zip), unzip it and open `index.html` directly. To start with a complete example, choose **Open file** and select `portfolio.html`, `journal.html` or `gallery.html`. The npm package also includes the editor at `node_modules/silkglass/index.html`. Developers can change the source in `src/`, edit `site.js`, then run `npm run build` and `npm test` in the repository. The examples are generated from [example.json](example.json).

## Existing components

Sites using the earlier wave component or [audio player](player.html) can continue to import `silkglass` and `silkglass/player.js`. They are separate experiments. The new site generator loads neither. The old lens refracts its own canvas only. The [1.1 guide](https://github.com/parasjaveri/silkglass/blob/v1.1.0/README.md) documents both components.

### Credits and licence

Created by [Paras Javeri](https://parasjaveri.com/). The lens is an independent Canvas implementation inspired by [Bilal Abdullah Gürşen’s Liquid Glass UI](https://github.com/bilalgursen/liquid-glass).

The code, sample layout and original 32-second track *After Rain* are released under [MIT](LICENSE). The bundled [Inter](https://rsms.me/inter/) font is distributed under the [SIL Open Font License 1.1](assets/OFL.txt).
