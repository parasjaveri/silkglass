# Fold by Silkglass

Send a portfolio that unfolds when you tap it. Share a small text site as a link or keep a complete portfolio, photos included, in one file.

[**Make a card**](https://parasjaveri.github.io/silkglass/fold/) · [**Open a PNG**](https://parasjaveri.github.io/silkglass/fold/#open) · [**Download the offline kit**](https://parasjaveri.github.io/silkglass/fold/Silkglass-Fold.zip) · [**Watch the demo**](https://parasjaveri.github.io/silkglass/fold/media/Fold-in-motion.mp4?v=2)

**See it work in a browser.** [Open the file picker](https://parasjaveri.github.io/silkglass/fold/#open). Save the book designer’s PNG from that window, then choose it. Both book covers appear. Alternatively, [open the animated card](https://parasjaveri.github.io/silkglass/fold/media/Noa-Ellis.html) directly and tap its cover.

## Try it

1. [Open the viewer](https://parasjaveri.github.io/silkglass/fold/) or unzip the offline kit and open `Fold.html` in a browser with JavaScript. Drag the orange card left or choose **Unfold website**. Use **Fold back** to return.
2. Choose **Make my card**. Enter your name and add a photo, project title, story or contact details. For a full portfolio, open a Silkglass HTML export or an HTML file from `examples/`. Choose **Edit card** to select a project image for the cover.
3. Use the sun and moon switch to change the theme. Choose **Share card**. For a small text site, choose **Copy card link**. Send the entire link. The card data travels in the URL fragment, so anyone with a copy can read it. Links cannot be revoked, and the viewer needs an internet connection. The option is available for links up to 2,000 characters with no photos.
4. For a PNG, choose **Copy message for recipient** and **Download PNG**. Send the original as a file with that message. The recipient follows the viewer link and chooses the PNG. For a self-contained postcard, choose **Animated HTML**. The recipient opens it in a desktop browser and clicks the card. Choose **Plain HTML** to skip the animation.
5. Choose **Save website** to get `index.html`. To edit that website in [Silkglass](https://parasjaveri.github.io/silkglass/studio.html), choose **Open file** and select the HTML or the original Fold PNG.

A normal image viewer displays a static poster. Sites that resize pictures or remove metadata may discard the portfolio. Screenshots and printed cards do not contain the recoverable site. The QR opens your chosen website or the Fold file opener. You still need the original PNG to recover the portfolio. External links need an internet connection.

Fold processes files on your device. The quick editor accepts JPEG, PNG and WebP photos up to 20 MB. It creates a JPEG up to 1,920 pixels on its longest side, with a white background for transparency. Only the postcard crops the photo. Keep your original image. Anyone with the PNG can recover all its content, including contact details.

## Developer API

Use Node 20+ and install the alpha in your project. The Node codec has no runtime dependencies. To try the packaged viewer offline, open its `index.html` and choose `media/Book-portfolio.png` through **Open file**.

```sh
npm install https://parasjaveri.github.io/silkglass/releases/silkglass-fold-0.1.0-alpha.5.tgz
```

Alpha.5 includes the Silkglass 1.5.0 viewer and renderer. Cards preserve scroll stories and Resonance settings, including the selected shape and depth.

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

Use `npm ci --ignore-scripts`, `npm run build` and `npm test` in the source folder. Edit `paper.js` for the two folding axes, `print.js` for the name-seeded metal sculpture, and `studio.js` for the interface. The three sample exports are from Silkglass 1.4.0.

## Format

Fold uses the bundled Silkglass renderer. Older PNGs reopen with the current renderer, so their HTML can differ. Optional settings preserve the theme, cover photo and the distinction between a project and a generated website link. Check older cards for duplicate links before sending. Complex portfolios remain editable in the Silkglass editor.

Animated HTML keeps the site markup, QR address, paper colour and cover index. Starting in alpha.4, animated cards made in the standalone Fold editor also remember which project and website fields you entered. Reopen them with **Open file → Edit card**. Use the [site editor](https://parasjaveri.github.io/silkglass/studio.html) for older animated cards and imported portfolios. Direct links to sections and browsers without JavaScript skip the cover. Some mail apps block HTML attachments, so check the file on the receiving device.

One standard PNG iTXt chunk immediately precedes IEND. Keyword `Silkglass Fold`, no compression, empty language and translated keyword, UTF-8 JSON with fields `version`, `url`, `ink` and `site`. The reader checks chunk boundaries, CRCs and version. A CRC detects accidental damage, not authorship. Only the recognised fields, text, HTTP(S) addresses and embedded JPEG, PNG or WebP pictures are used to regenerate the page with the bundled renderer. Extra HTML edits are not stored. This is not an arbitrary webpage archive. Preserve the original HTML when archiving.

The site size limit is 25 MB after regeneration, 500 entries and 32 MB for a final PNG. Smaller files are recommended on phones. The viewer, theme and Inter font are supplied separately from the PNG. Large-site performance, physical device accessibility and messaging-app retention are unverified.

## Credits

Silkglass and Fold code by Paras Javeri under MIT. QR generation uses [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) under MIT. Inter is bundled under the SIL Open Font License. See LICENSE, QR-LICENSE.txt and assets/OFL.txt. The PNG format follows the [W3C PNG specification](https://www.w3.org/TR/png-3/). The viewer embeds the notices.
