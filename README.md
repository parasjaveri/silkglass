# Silkglass

Make a personal website for your work and writing. Download it as one HTML file.

[**Make your site**](https://parasjaveri.github.io/silkglass/) · [**See the example**](https://parasjaveri.github.io/silkglass/portfolio.html) · [**npm**](https://www.npmjs.com/package/silkglass)

[![Silkglass editor with a live personal site preview](https://parasjaveri.github.io/silkglass/assets/studio.jpg)](https://parasjaveri.github.io/silkglass/)

I built [my homepage](https://parasjaveri.com/) around a short introduction, a few links and plenty of space for the words. Silkglass gives you that starting point without my personal content. Your page can include work, writing, an introduction and a contact address. Leave out anything you don’t need.

## Make a site

1. [Open the editor](https://parasjaveri.github.io/silkglass/) and enter your name. The sample text disappears when you start writing.
2. Add projects, writing or a contact address. Choose a typeface, colour, navigation style and background. Preview on a narrow screen.
3. Choose **Download HTML**. Check the downloaded file in a browser, then upload it as `index.html` to your static host. You can also send someone the file directly.

The font, styles, optional animation and licence notices travel inside the file. Navigation and text work without JavaScript. External links still need the internet. The translucent navigation uses CSS backdrop blur where supported. Motion can be paused, honours reduced motion and stops offscreen.

Edits stay in the current tab. There’s no account or automatic cloud save. Download before closing the tab. Use **Reopen a Silkglass HTML file** to continue editing. The editor reads saved settings embedded in the file. It won’t import hand-edited HTML or third-party sites. Include only content you want to make public.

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

## Work offline

Download the [source ZIP](https://github.com/parasjaveri/silkglass/archive/refs/tags/v1.2.0.zip), unzip it and open `index.html` directly. The npm package also includes the editor at `node_modules/silkglass/index.html`. Developers can change the source in `src/`, edit `site.js`, then run `npm run build` and `npm test` in the repository. The example is generated from [example.json](example.json).

## Existing components

Sites using the earlier wave component or [audio player](player.html) can continue to import `silkglass` and `silkglass/player.js`. They are separate experiments. The new site generator loads neither. The old lens refracts its own canvas only. The [1.1 guide](https://github.com/parasjaveri/silkglass/blob/v1.1.0/README.md) documents both components.

### Credits and licence

Created by [Paras Javeri](https://parasjaveri.com/). The lens is an independent Canvas implementation inspired by [Bilal Abdullah Gürşen’s Liquid Glass UI](https://github.com/bilalgursen/liquid-glass).

The code, sample layout and original 32-second track *After Rain* are released under [MIT](LICENSE). The bundled [Inter](https://rsms.me/inter/) font is distributed under the [SIL Open Font License 1.1](assets/OFL.txt).
