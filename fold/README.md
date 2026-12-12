# Fold by Silkglass

A PNG postcard with a recoverable Silkglass portfolio. Open a PNG in a photo viewer to see the artwork. Drop the original file into [Fold](https://parasjaveri.github.io/silkglass/fold/) to explore the working site.

[**Open Fold**](https://parasjaveri.github.io/silkglass/fold/) · [**Download the offline kit**](https://parasjaveri.github.io/silkglass/fold/Silkglass-Fold.zip) · [**Watch the demo**](https://parasjaveri.github.io/silkglass/fold/media/Fold-in-motion.mp4)

Fold is an alpha experiment built on the Silkglass 1.3.0 renderer. The offline kit includes the viewer and two original PNGs.

## Try it

1. [Open the viewer](https://parasjaveri.github.io/silkglass/fold/) or unzip the offline kit and open `Fold.html` in a browser with JavaScript. Drag the orange card left or choose **Unfold website**. Use **Fold back** to return.
2. Choose **Edit card** and enter your name. Or open one of the three HTML files in `examples/` to start with a complete Silkglass site. Add a public address if you want a QR code.
3. Choose **Save PNG**. Only include information you are ready to share. The data is public to anyone with the file.
4. Send the PNG as a document with the viewer link. The recipient can choose **Open file** and select the original PNG.
5. Choose **Save website** to get `index.html`. To edit that website in [Silkglass](https://parasjaveri.github.io/silkglass/), choose **Open file** and select the HTML.

A normal image viewer displays a static poster. Sites that resize pictures or remove metadata may discard the portfolio. Screenshots and printed cards do not contain the recoverable site. The optional QR points to an ordinary public URL supplied by the creator, which may differ from the embedded content. External links need an internet connection.

## Developer API

Use Node 20+ and install the alpha in your project. The Node codec has no runtime dependencies.

```sh
npm install silkglass-fold@alpha
```

Save a plain PNG as `cover.png` in your project and run the following in a CommonJS file.

```js
const { readFileSync, writeFileSync } = require('node:fs')
const { fromHTML, pack, unpack } = require('silkglass-fold')
const { createSite } = require('silkglass-fold/site.js')
const html = readFileSync(require.resolve('silkglass-fold/examples/gallery.html'), 'utf8')
const model = fromHTML(html)
const cover = readFileSync('./cover.png') // Supply a normal PNG of your own.
const card = pack(cover, model)
writeFileSync('card.png', card, {flag:'wx'})
writeFileSync('recovered.html', createSite(unpack(card).site), {flag:'wx'})
```

Find the browser viewer at `node_modules/silkglass-fold/index.html`. The low-level codec preserves the supplied PNG pixels and metadata. Remove any private information first. Generate your own visible QR when supplying a cover directly.

Use `npm ci --ignore-scripts`, `npm run build` and `npm test` in the source folder. Edit `paper.js` for the two folding axes, `print.js` for the name-seeded metal sculpture, and `studio.js` for the interface. The three sample exports are from Silkglass 1.3.0.

## Format

One standard PNG iTXt chunk immediately precedes IEND. Keyword `Silkglass Fold`, no compression, empty language and translated keyword, UTF-8 JSON with fields `version`, `url`, `ink` and `site`. The reader checks chunk boundaries, CRCs and version. A CRC detects accidental damage, not authorship. Only the recognised fields, text, HTTP(S) addresses and embedded JPEG, PNG or WebP pictures are used to regenerate the page with the bundled renderer. Extra HTML edits are not stored. This is not an arbitrary webpage archive. Preserve the original HTML when archiving.

The site size limit is 25 MB after regeneration, 500 entries and 32 MB for a final PNG. Smaller files are recommended on phones. The viewer, theme and Inter font are supplied separately from the PNG. Large-site performance, physical device accessibility and messaging-app retention are unverified.

## Credits

Silkglass and Fold code by Paras Javeri under MIT. QR generation uses [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) under MIT. Inter is bundled under the SIL Open Font License. See LICENSE, QR-LICENSE.txt and assets/OFL.txt. The PNG format follows the [W3C PNG specification](https://www.w3.org/TR/png-3/). The viewer embeds the notices.
