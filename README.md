# Silkglass

Make a personal website in your browser. Type your name to replace Noa Ellis in the live preview. Add your work, choose a layout and download one HTML file. Open it in Silkglass to edit it again.

[**Make your site**](https://parasjaveri.github.io/silkglass/studio.html) · [**See a finished site**](https://parasjaveri.github.io/silkglass/portfolio.html) · [**Components**](https://parasjaveri.github.io/silkglass/components.html) · [**Fold a postcard**](https://parasjaveri.github.io/silkglass/fold/) · [**Guide & downloads**](https://parasjaveri.github.io/silkglass/guide.html)

[![Noa Ellis’s finished homepage with a signature underline and an animated silk background](https://parasjaveri.github.io/silkglass/assets/portfolio.jpg)](https://parasjaveri.github.io/silkglass/)

## [Make a photo story](https://parasjaveri.github.io/silkglass/stories/)

Choose **Add 3 photos** or drop three JPEG, PNG or WebP files into the window. Write a title and a caption, then choose **Done**. Select a thumbnail to edit another frame. Use **Preview** to read the story or **Download** to keep a single editable HTML file. The alpine sample uses AI-generated images.

**Share** shows exactly what goes into the link. **Upload & create link** sends an encrypted copy to Silkglass. Images may be compressed. Anyone with the complete link, including the part after the #, can view and save a copy for seven days. To stop new visits sooner, choose **My links** in the same browser and delete the link. Keep the original download. Clearing browser data removes the deletion control and links cannot recall copies already saved.

Hosting is optional and available on the official site. The initial limit is 30 new links per day across the service, with a 1.8 MB limit on each encrypted copy. Offline files remain usable without hosting. [See the example](https://parasjaveri.github.io/silkglass/stories/#preview) or [read about hosting](https://github.com/parasjaveri/silkglass/tree/main/sharing).

## Make a site

1. Enter your name to replace the example. Choose **Signature** for a personal introduction, **Journal** to put writing first or **Gallery** for a grid of projects.
2. Add work, writing or a contact address. Move entries up and down to choose what visitors see first. Use **Undo** after removing an entry or image.
3. Check the phone preview. Choose **Share or download** to review links, file size and missing image descriptions. Choose **Share by link** for a temporary hosted copy, or **Download index.html** to keep your own. Manage shared websites under **My links** in Stories.
4. Keep the file for future edits. To make it public, upload just the exported `index.html` to a static host. The **How to publish** guide covers [Netlify Drop](https://docs.netlify.com/deploy/create-deploys/) and [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

The font, styles, optional animation and licence notices travel inside the file. Navigation and text work without JavaScript. External links still need the internet. The translucent navigation uses CSS backdrop blur where supported. Motion can be paused, honours reduced motion and stops offscreen.

When browser storage is available, the editor saves your draft in the current tab so you can refresh. Large drafts can exceed the space available. Watch the save status and download before closing. **Open file** restores the settings and images from an exported Silkglass site, including sites made with 1.2. Manual HTML changes are outside the saved settings. Include only content you want to make public.

The editor accepts JPEG, PNG and WebP project images up to 25 MB each. It makes a JPEG copy on your device, up to 1,920 pixels on the long edge, with a white background for transparency. Keep your originals. The editor supports finished files up to 25 MB and 500 entries in total.

## Scroll, 3D & sound

[**Play Resonance**](https://parasjaveri.github.io/silkglass/resonance.html) · [**Try scroll cards**](https://parasjaveri.github.io/silkglass/story.html#work)

[![Violet strands of light twisting into Iris in Resonance](https://parasjaveri.github.io/silkglass/assets/resonance.jpg)](https://parasjaveri.github.io/silkglass/resonance.html)

Choose a shape, set **Depth**, then select **Add to my site**. The editor remembers that opening view when you download and reopen your HTML.

Scroll through three luminous forms. Ember folds a ribbon of fire, Current sends a blue wave across the screen and Iris winds violet strands into a spiral. Drag to rotate, move Depth to change the folds or expand the artwork. Play the built-in score or choose a local audio file. Freeze a moment and save a 2400 × 1800 PNG.

In the editor, open **Scroll, 3D & sound**. Choose **Resonance** to add the sculpture below your introduction. Choose **Scroll through cards** to give each project its own panel. Both settings travel with your HTML file. Your audio stays on your device and is never embedded. Visitors can play the original score or open their own file in a browser with Web Audio. Reduced motion keeps manual controls available.

## Components

Drag the sun into night. Slide a glass highlight across your navigation. Draw a signature under your name. Each component works on its own, with no runtime dependencies.

Choose **Get the code** to adjust the preview and copy HTML, React or Next.js code. **Download example** gives you a complete HTML file you can open offline. Install [Silkglass from npm](https://www.npmjs.com/package/silkglass) for the CLI and all three components.

```sh
npm install silkglass
npx silkglass add eclipse --dir demo
```

Open `demo/eclipse.html`. Keep the script and its MIT notice when you move it into your project. For React, use the same install command and run `npx silkglass add eclipse --react --dir components`. Choose `--next` for a Next.js client component. Existing files are never overwritten.

| Component | Install name | What to connect |
| --- | --- | --- |
| [Eclipse](https://parasjaveri.github.io/silkglass/components.html#eclipse) | `eclipse` | Set your theme colours using `[data-scheme="dark"]`. |
| [Glide](https://parasjaveri.github.io/silkglass/components.html#glide) | `glide` | Match the sample anchors to section IDs. For separate routes, remove `trackHash` and mark the active link with `aria-current="page"`. |
| [Ink](https://parasjaveri.github.io/silkglass/components.html#ink) | `ink` | Wrap short text in an inline block. Use `--ink-color` for the stroke and `replay()` to draw it again. |

All three support reduced motion. Call `destroy()` on unmount.

## Codex skill

Copy the entire [skills/silkglass](skills/silkglass/) folder into your project's `.agents/skills/` directory. Type `$silkglass` in Codex to build a website, create a photo story or add a component to an existing app. The skill includes the Silkglass icon and version.

## Eclipse

[**Try the glass switch**](https://parasjaveri.github.io/silkglass/eclipse.html) · [**Watch it move**](https://parasjaveri.github.io/silkglass/assets/eclipse.mp4) · [**Get the standalone script**](https://github.com/parasjaveri/silkglass/blob/main/eclipse.js)

[![A ring of sunlight glints through the moving glass switch](https://parasjaveri.github.io/silkglass/assets/eclipse.jpg)](https://parasjaveri.github.io/silkglass/eclipse.html)

Tap the sun or moon in the editor or preview. Choose **Design → Site opens in** to follow the visitor’s system or pick light or dark. Visitors can switch again. Keyboard users can press Space or Enter. With reduced motion enabled, the theme changes immediately.

To add the switch to an existing page, save [eclipse.js](https://raw.githubusercontent.com/parasjaveri/silkglass/main/eclipse.js) beside your HTML and add the following snippet. The script draws the switch. Use the `data-scheme` attribute to style your page.

```html
<style>
  :root { color-scheme: light; background: #fff; color: #151515 }
  :root[data-scheme="dark"] { color-scheme: dark; background: #111114; color: #faf9f5 }
</style>
<button id="switch" hidden></button>
<script src="./eclipse.js"></script>
<script>
  SilkglassEclipse.page(document.querySelector('#switch'), { mode: 'system', key: 'my-site-mode' })
</script>
```

Drag the lens and pause in the middle for the eclipse. Options include `width` in pixels, `duration` in milliseconds and `glass` from 0 to 1. Omit `key` to avoid saving a preference. Use `SilkglassEclipse.mount(button, { dark: false, onChange })` if your app manages its own theme. Set `--sg-w` on the button for a responsive width.

## Fold · A website in a postcard

In the [editor](https://parasjaveri.github.io/silkglass/studio.html), enter your name and choose **Fold into a card → Share card**. On mobile, choose **Fold**. Try the [animated example](https://parasjaveri.github.io/silkglass/fold/media/Noa-Ellis.html) and tap its cover.

| Choose | What the recipient does |
| --- | --- |
| **Copy card link** | Opens the postcard immediately in the online viewer. For text portfolios that fit a 2,000-character URL. Anyone with the link can read the entire site. |
| **Animated HTML** | Opens the file in a desktop browser and unfolds the card. With scripts off, the website opens directly. |
| **Download PNG** | Saves the original attachment as a file and opens it in Fold. A normal photo app shows the cover. |
| **Plain HTML** | Opens the website directly or publishes it on a static host. |

Use **Open file** in Silkglass to edit any of these files. The PNG and animated HTML also remember the paper colour, cover selection and QR link. Anyone with the file can read the full site.

For a quick postcard with a single photo and a story, use the standalone Fold editor.

[**Make a card**](https://parasjaveri.github.io/silkglass/fold/) · [**Open a PNG**](https://parasjaveri.github.io/silkglass/fold/#open) · [**Offline kit**](https://parasjaveri.github.io/silkglass/fold/Silkglass-Fold.zip) · [**Watch the 10-second demo**](https://parasjaveri.github.io/silkglass/fold/media/Fold-in-motion.mp4?v=2) · [**Developer guide**](fold/README.md)

[![A book designer saves a postcard, opens the PNG offline in Fold and recovers two book covers](https://parasjaveri.github.io/silkglass/fold/media/Fold-in-motion.gif?v=2)](https://parasjaveri.github.io/silkglass/fold/)

Try it offline. Unzip the kit, open `Fold.html` and drop in `Book-portfolio.png`. Both book covers appear. Choose **Save website** for the editable HTML. A screenshot or compressed copy can lose the site.

## The Silkglass editor

[![Silkglass editor showing the Signature layout in dark mode](https://parasjaveri.github.io/silkglass/assets/studio.jpg?v=1.4.0)](https://parasjaveri.github.io/silkglass/studio.html)

I built [my homepage](https://parasjaveri.com/) around a short introduction, a few links and plenty of space for the words. Silkglass gives you that starting point without my personal content. Your page can include work, writing, an introduction and a contact address. Leave out anything you don’t need.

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

Only `name` is required. Set `scheme` to `system` (default), `light` or `dark`. Both lists accept objects with a title, optional description and optional HTTP or HTTPS link. Use `ink`, `cobalt`, `iris` or `ember` for colour, `sans` or `serif` for type, and `flow`, `still` or `plain` for motion. Set `glass: false` to use solid navigation. The generator has no runtime dependencies.

Use `layout` to choose `signature` (default), `journal` or `gallery`. A work item can include an `image` with a base64 JPEG, PNG or WebP data URL and an `alt` description. The Node generator preserves image bytes, so resize and remove private metadata before embedding. Import `readSite` from the same module to recover the settings and images from an export and pass them back to `createSite`.

## Work offline

Download and extract the [Silkglass 1.6.2 offline kit](https://parasjaveri.github.io/silkglass/releases/Silkglass-1.6.2.zip). Open `index.html` for the editor or `components.html` to try the components. Choose **Open file** in the editor and select [Signature](portfolio.html), [Journal](journal.html) or [Gallery](gallery.html).

For a pinned installation, download the [1.6.2 npm archive](https://parasjaveri.github.io/silkglass/releases/silkglass-1.6.2.tgz) and run `npm install ./silkglass-1.6.2.tgz` in that folder. The editor is at `node_modules/silkglass/studio.html`. To rebuild the examples from [example.json](example.json), follow the [contributing guide](https://github.com/parasjaveri/silkglass/blob/main/CONTRIBUTING.md).

## Existing components

Sites using the earlier wave component or [audio player](player.html) can continue to import `silkglass` and `silkglass/player.js`. They are separate experiments. The new site generator loads neither. The old lens refracts its own canvas only. The [1.1 guide](https://github.com/parasjaveri/silkglass/blob/v1.1.0/README.md) documents both components.

### Credits and licence

Created by [Paras Javeri](https://parasjaveri.com/). Silkglass draws the fabric, lens and eclipse in code. The built-in postcard editor includes [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) under MIT. Its notice is included in the embedded viewer. The earlier lens component is an independent Canvas implementation inspired by [Bilal Abdullah Gürşen’s Liquid Glass UI](https://github.com/bilalgursen/liquid-glass).

The code, sample layout and original 32-second track *After Rain* are released under [MIT](LICENSE). The bundled [Inter](https://rsms.me/inter/) font is distributed under the [SIL Open Font License 1.1](assets/OFL.txt).
