# Silkglass

Drag the glass to skip through a song. The waves respond to the music. Open a track from your device or try the original recording.

[**Play After Rain**](https://parasjaveri.github.io/silkglass/player.html) · [**Try the waves**](https://parasjaveri.github.io/silkglass/#playground) · [**View the portfolio**](https://parasjaveri.github.io/silkglass/portfolio.html) · [**npm**](https://www.npmjs.com/package/silkglass) · [**Download**](https://github.com/parasjaveri/silkglass/archive/refs/tags/v1.1.0.zip)

[![Silkglass audio player with a glass playhead on blue waves](https://parasjaveri.github.io/silkglass/assets/preview.jpg)](https://parasjaveri.github.io/silkglass/player.html)

I built these waves for [my homepage](https://parasjaveri.com/). I liked how they looked at the edges of the screen. Behind a headline, they made the words harder to read. So the portfolio fades the lines where the reader's eyes land.

I wanted the glass to do something useful. In the player the lens shows the playback position. Dragging it changes what you hear.

## Install with npm

```sh
npm install silkglass
```

Import the components you want once in your browser entry point.

```js
import 'silkglass/player.js' // Music player
import 'silkglass'           // Standalone background
```

```html
<silk-player></silk-player>
<silk-glass palette="ink" shape="circle" y=".65"></silk-glass>
```

For server-rendered apps, import the package on the client. For a plain HTML page, use the script below instead.

## Add the player without a build step

```html
<script defer src="https://cdn.jsdelivr.net/npm/silkglass@1.1.0/player.js"></script>
<silk-player></silk-player>
```

Select **Open audio** to play a local file. The component uses a browser object URL. It does not upload the selected song. For a default track, host the audio on the same origin as the page.

```html
<silk-player src="/audio/track.mp3" track="My song" artist="My artist"></silk-player>
```

- Drag or tap the wave to seek. With the seek control focused, use the left and right arrows to move one second at a time.
- Pause, restart, or freeze the wave motion independently. Reduced motion keeps the transport functional.
- The player reads frequency levels through Web Audio. The waves are a live visualisation, not a transcription. A browser without Web Audio can play the track without frequency analysis.
- Serve your page over HTTP or HTTPS. Opening the example directly from disk can prevent the browser from analysing the bundled audio.
- Playback depends on browser codec support. Use an MP3 and a server with byte-range support for seeking in large files.

## Add the waves to an existing page

Paste these two lines into an HTML page. The script registers a web component. Include it once, even if you use several waves.

```html
<script defer src="https://cdn.jsdelivr.net/npm/silkglass@1.1.0/silkglass.js"></script>
<silk-glass palette="ink" shape="circle" y=".65"></silk-glass>
```

To host it yourself, copy [silkglass.js](silkglass.js) beside your page and use `src="./silkglass.js"`. The component has no runtime dependencies.

- **Move** the lens with your mouse, finger or arrow keys. Hold Shift for larger steps.
- **Reset** its position with a click or the Home key.
- **Change** the colour, shape, speed and bend in the [playground](https://parasjaveri.github.io/silkglass/#playground). Copy HTML includes your settings and lens position.

## Start with the portfolio

[![Example portfolio with oversized type and a handwritten underline](https://parasjaveri.github.io/silkglass/assets/portfolio.jpg)](https://parasjaveri.github.io/silkglass/portfolio.html)

```sh
git clone https://github.com/parasjaveri/silkglass.git
```

1. Open `portfolio.html` in your browser. You can run it directly from disk.
2. Replace the example name, biography, articles, email and page metadata. Update the header link to point to your own work.
3. Keep `silkglass.css`, `silkglass.js`, `controls.js` and the `assets` folder with your page. Keep the licence files.
4. Publish your edited page as `index.html` on any static host.

The template starts in black and white. Turn on **Glass lens** to add the lens to the hero. The underline is an SVG stroke. Adjust the type, spacing and colours in [silkglass.css](silkglass.css).

## Reference

| Attribute | Default | Options |
| --- | --- | --- |
| `palette` | `cobalt` | `ink`, `cobalt`, `iris`, `ember` |
| `shape` | `circle` | `circle`, `pill`, `square`, `none` |
| `size` | `168` | 56–320 CSS pixels. The lens shrinks to fit small containers. |
| `strength` | `1` | 0–1.5. Zero leaves the rim and removes the bend. |
| `speed` | `1` | 0.1–3. The base cycle takes about 22.5 seconds. |
| `x`, `y` | `0.5`, `0.57` | 0–1 from the top left. The lens stays inside its frame. |
| `paused` | absent | Add this boolean attribute to freeze the wave. |
| `layout` | absent | Use `hero` to clear space around a heading. |

The element fills its container's width. Set its height with CSS. The default height is 360px. Use a white background for the lens.

```js
// Run after the element is defined and connected.
const wave = document.querySelector('silk-glass')
wave.setAttribute('palette', 'iris')
wave.toggleAttribute('paused', true)
console.log(wave.position)
wave.reset() // Return to the position set by x and y.
```

### A note on motion and accessibility

The wave pauses off screen and in hidden tabs. A reduced motion preference keeps it still. The lens remains draggable. For continuous animation, include a visible pause button like the one in [portfolio.html](portfolio.html). Only mark a wave as decorative when its lens is off and it has no interactive controls.

### How the glass works

Two sheets of fine Bézier curves move at different phases. The lens samples a small area of that drawing and shifts the pixels near its rim. It only bends its own waves. Text, photos and other HTML outside the canvas remain untouched.

The effect uses Canvas 2D, Shadow DOM and custom elements. It needs a modern browser with JavaScript. The portfolio's words and links remain available without it.

### Test locally

Open [tests/smoke.html](https://parasjaveri.github.io/silkglass/tests/smoke.html) to check the component in your browser. See [CONTRIBUTING.md](https://github.com/parasjaveri/silkglass/blob/main/CONTRIBUTING.md) for the visual checks.

### Credits and licence

Created by [Paras Javeri](https://parasjaveri.com/). The lens is an independent Canvas implementation inspired by [Bilal Abdullah Gürşen’s Liquid Glass UI](https://github.com/bilalgursen/liquid-glass).

The code, sample layout and original 32-second track *After Rain* are released under [MIT](LICENSE). The bundled [Inter](https://rsms.me/inter/) font is distributed under the [SIL Open Font License 1.1](assets/OFL.txt).
