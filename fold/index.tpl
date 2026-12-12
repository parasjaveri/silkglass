<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fold by Silkglass</title>
<link rel="canonical" href="https://parasjaveri.github.io/silkglass/fold/">
<meta property="og:title" content="Fold by Silkglass · A website inside a PNG">
<meta property="og:description" content="Drag a postcard open to explore a portfolio. Make your own and save it as a PNG.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://parasjaveri.github.io/silkglass/fold/">
<meta property="og:image" content="https://parasjaveri.github.io/silkglass/fold/media/Fold-preview.jpg">
<meta property="og:image:alt" content="An orange Fold postcard with a chrome sculpture and a QR code">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="Fold your Silkglass site into a PNG. Drop the original image back in to unfold your portfolio, even offline.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%23ff481b' d='M0 6L9 0v14L0 20zm11 0L20 0v14l-9 6z'/%3E%3C/svg%3E">
<style>/*css*/</style>
</head>
<body>
<header>
  <div class="brand"><svg viewBox="0 0 36 32" width="32" aria-hidden="true"><path d="M0 8 11 1v23L0 31zm12.6 0 11-7v23l-11 7zm12.6 0L36 1v23l-10.8 7z"/></svg><b>Fold</b><span>by Silkglass</span></div>
  <div class="menu"><button id="explain">How it works</button><button id="open">Open file <svg viewBox="0 0 20 20"><path d="M4 16 16 4M5 4h11v11"/></svg></button></div>
  <input hidden type="file" id="file" accept=".png,.html,.htm,image/png,text/html">
</header>
<main>
  <div class="headline"><h1>A website inside <em>a PNG.</em></h1>
  <p id="clue">Drag the card left, or drop in a Fold PNG or Silkglass HTML file.</p></div>
  <div id="stage">
   <div id="world">
    <div id="ground"></div>
    <div id="paper" aria-hidden="true">
     <div id="bottom" class="leaf"></div>
     <div id="top" class="leaf">
      <div class="face" id="inside"></div>
      <div class="face back" id="outside">
       <div id="east"><div class="poster"></div></div>
       <div id="west"><div class="face" id="print"><div class="poster"></div></div><div class="face flip" id="front"><canvas width="1600" height="1000"></canvas></div></div>
      </div>
     </div>
    </div>
    <div id="viewer"></div>
   </div>
   <button id="hit" aria-label="Unfold website by dragging left or clicking"></button>
  </div>
  <div id="controls">
    <div id="closedActions"><button id="edit">Edit card <svg viewBox="0 0 20 20"><path d="m3 17 1-5 10-10 4 4-10 10zM11 5l4 4"/></svg></button>
    <button class="primary" id="unfold">Unfold website <svg viewBox="0 0 20 20"><path d="M2 10h16M11 3l7 7-7 7"/></svg></button>
    <button id="png">Save PNG <svg viewBox="0 0 20 20"><path d="M10 2v12m-5-5 5 5 5-5M3 17h14"/></svg></button></div>
    <div id="openActions" hidden><button class="primary" id="refold"><svg viewBox="0 0 20 20"><path d="M18 10H2m7-7-7 7 7 7"/></svg> Fold back</button>
    <button id="html">Save website <svg viewBox="0 0 20 20"><path d="M10 2v12m-5-5 5 5 5-5M3 17h14"/></svg></button></div>
    <div id="detail" aria-live="polite"></div>
  </div>
</main>
<div id="drop" hidden>Drop your original PNG or Silkglass HTML</div>
<div role="alert" hidden id="message"></div>
<dialog id="editor"><form id="form">
  <button type="button" class="x" aria-label="Close">×</button>
  <h2>Make it yours.</h2>
  <p id="editinfo"></p>
  <label>Your name<input id="name" required maxlength="80" placeholder="Your name" autocomplete="off" dir="auto"></label>
  <label>Introduction<textarea id="bio" rows="2" maxlength="320" placeholder="What do you do?" dir="auto"></textarea></label>
  <label>Public website for the QR code <small>Optional</small><input id="url" maxlength="400" placeholder="yourwebsite.com" inputmode="url"></label>
  <div id="personal"><label>Featured project <small>Optional</small><input maxlength="160" id="project" placeholder="Project name"></label>
  <label>Project link <small>Optional</small><input id="projecturl" maxlength="400" inputmode="url" placeholder="example.org/project"></label></div>
  <fieldset><legend>Paper colour</legend>
   <label><input type="radio" name="ink" value="flare" checked><span>Vermilion</span></label>
   <label><input type="radio" name="ink" value="ice"><span>Glacier</span></label>
   <label><input type="radio" name="ink" value="lime"><span>Citron</span></label>
  </fieldset>
  <p id="warning" role="alert"></p>
  <button class="primary" id="apply">Make card</button>
</form></dialog>
<dialog id="guide">
 <button class="x" aria-label="Close">×</button>
 <h2>Two ways in.</h2>
 <h3>Make a card</h3><p>Choose <b>Edit card</b> to start. For a complete portfolio, use <b>Open file</b> with an HTML export from <a href="https://parasjaveri.github.io/silkglass/" target="_blank" rel="noopener noreferrer">Silkglass ↗</a>. Processing happens here, on this device.</p>
 <h3>Send the original</h3><p>Choose <b>Save PNG</b>. Send it as a file or document. A screenshot or compressed copy can lose the portfolio. A QR code, if added, links to the public address you enter.</p>
 <h3>Open a card</h3><p>Drop the original PNG into Fold, or choose <b>Open file</b>. The picture holds the site’s text, project images, links and design settings. <b>Save website</b> gives you an editable Silkglass HTML file.</p>
 <p>Send the PNG with <a href="https://parasjaveri.github.io/silkglass/fold/" target="_blank" rel="noopener noreferrer">the Fold viewer link</a> or the <a href="https://parasjaveri.github.io/silkglass/fold/Silkglass-Fold.zip" download>offline kit</a>. External links need internet access.</p>
 <p>Fold 0.1 alpha · <a href="https://github.com/parasjaveri/silkglass/tree/main/fold" target="_blank" rel="noopener noreferrer">Source and examples ↗</a></p>
</dialog>
<dialog id="review"><button class="x" aria-label="Close">×</button><h2>Inside this PNG</h2>
 <p id="summary"></p><div id="list"></div>
 <p><b>Anyone with this file can recover all of it.</b> Send the original as a document. Screenshots and image compression can strip out the site.</p>
 <button id="save" class="primary">Download PNG</button>
</dialog>
<noscript>To unpack a card, open Fold in a browser with JavaScript enabled.</noscript>
<!--scripts-->
</body>
</html>
