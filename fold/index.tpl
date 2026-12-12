<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fold by Silkglass</title>
<link rel="canonical" href="https://parasjaveri.github.io/silkglass/fold/">
<meta property="og:title" content="Fold by Silkglass · A website inside a PNG">
<meta property="og:description" content="Put your work on a postcard. Open the original PNG in Fold to get your portfolio back, photos and all.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://parasjaveri.github.io/silkglass/fold/">
<meta property="og:image" content="https://parasjaveri.github.io/silkglass/fold/media/Fold-preview.jpg?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="An orange Fold postcard with a chrome sculpture and a QR code">
<meta name="twitter:card" content="summary_large_image">
<meta name="description" content="Fold your Silkglass site into a PNG. Drop the original image back in to unfold your portfolio, even offline.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath fill='%23ff481b' d='M0 6L9 0v14L0 20zm11 0L20 0v14l-9 6z'/%3E%3C/svg%3E">
<style>/*css*/</style>
</head>
<body>
<script>if(location.hash.startsWith('#card'))document.body.classList.add('recipient')</script>
<div id="sharedError" hidden><p role="alert"></p><a href="index.html">Open Fold</a></div>
<header>
  <div class="brand"><svg viewBox="0 0 36 32" width="32" aria-hidden="true"><path d="M0 8 11 1v23L0 31zm12.6 0 11-7v23l-11 7zm12.6 0L36 1v23l-10.8 7z"/></svg><b>Fold</b><span>by Silkglass</span></div>
  <div class="menu"><button id="fold-theme" hidden></button><button id="explain">How it works</button><button id="open">Open file <svg viewBox="0 0 20 20"><path d="M4 16 16 4M5 4h11v11"/></svg></button></div>
  <input hidden type="file" id="file" accept=".png,.html,.htm,image/png,text/html">
</header>
<main>
  <div class="headline"><h1>A website inside <em>a PNG.</em></h1>
  <p id="clue">Tap to unfold the example. Share your own as a link, HTML or PNG.</p></div>
<!--stage-->
  <div id="controls">
    <div id="closedActions"><button id="edit"><span>Make my card</span> <svg viewBox="0 0 20 20"><path d="m3 17 1-5 10-10 4 4-10 10zM11 5l4 4"/></svg></button>
    <button class="primary" id="unfold">Unfold website <svg viewBox="0 0 20 20"><path d="M2 10h16M11 3l7 7-7 7"/></svg></button>
    <button id="png">Share card <svg viewBox="0 0 20 20"><path d="M10 14V2m-5 5 5-5 5 5M3 13v5h14v-5"/></svg></button></div>
    <div id="openActions" hidden><button id="refold"><svg viewBox="0 0 20 20"><path d="M18 10H2m7-7-7 7 7 7"/></svg> Fold back</button>
    <button class="primary" id="make">Make my card</button>
    <button id="html"><span>Save demo HTML</span> <svg viewBox="0 0 20 20"><path d="M10 2v12m-5-5 5 5 5-5M3 17h14"/></svg></button></div>
    <div class="meta"><span id="detail" aria-live="polite"></span><button id="try" type="button">Try a real PNG ↗</button></div>
  </div>
</main>
<div id="drop" hidden>Drop your original PNG or Silkglass HTML</div>
<div role="alert" hidden id="message"></div>
<dialog id="receive" aria-labelledby="receiveTitle">
 <button class="x" aria-label="Close">×</button>
 <h2 id="receiveTitle">Open a Fold card.</h2>
 <p>Save the original PNG from your message to Files or Downloads. Choose it here to open the portfolio.</p>
 <p id="receiveError" role="alert" hidden></p>
 <button id="choose" class="primary" autofocus>Choose the PNG</button>
 <p class="privacy">Your file stays on this device.</p>
 <div id="sampleHelp"><h3>Want to try it first?</h3>
 <p id="getSample">Save the <a href="media/Book-portfolio.png" id="sampleFile" download="Book-portfolio.png">book designer’s PNG</a>. Choose it above to see two book covers and the stories behind them.</p></div>
</dialog>
<dialog id="editor" aria-labelledby="editTitle"><form id="form">
  <button type="button" class="x" aria-label="Close">×</button>
  <h2 id="editTitle">Make it yours.</h2>
  <p id="editinfo"></p>
  <div id="identity"><label>Your name<input id="name" required maxlength="80" placeholder="Your name" autocomplete="off" dir="auto"></label>
  <div id="photoTools">
   <input type="file" id="photo" accept="image/jpeg,image/png,image/webp" hidden>
   <button type="button" id="addPhoto"><img id="thumb" hidden alt=""><span>Add photo</span></button>
   <button type="button" id="removePhoto" hidden>Remove</button>
  </div></div>
  <p role="status" id="photoInfo" hidden></p>
  <div id="photoFields" hidden>
   <label>Describe the photo <small>For screen readers</small><input id="alt" maxlength="250" placeholder="What’s in the picture?"></label>
   <label class="check"><input id="usePhoto" type="checkbox" checked> Use my photo on the postcard too</label>
  </div>
  <label id="importedCover" hidden>Postcard artwork<select id="coverChoice"></select></label>
  <label>Introduction<textarea id="bio" rows="2" maxlength="320" placeholder="What do you do?" dir="auto"></textarea></label>
  <label><span id="website-label">Your website and QR link</span> <small>Optional</small><input id="url" maxlength="400" placeholder="yourwebsite.com" inputmode="url"></label>
  <div id="personal">
  <label>Contact email <small>Optional · visible on your site</small><input type="email" maxlength="254" id="email" placeholder="you@example.com"></label>
  <label>Project or story <small id="titleHint">Optional</small><input maxlength="160" id="project" placeholder="Give your work a title"></label>
  <label>Project link <small>Optional</small><input id="projecturl" maxlength="400" inputmode="url" placeholder="example.org/project"></label></div>
  <label id="storyLabel">Story <small>Optional</small><textarea id="story" rows="2" maxlength="1800" placeholder="What’s the story behind it?"></textarea></label>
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
 <h2>How Fold works</h2>
 <h3>Make a card</h3><p>Choose <b>Make my card</b>. Add a project photo and its story, or start with your name alone. For more projects, open a <a href="https://parasjaveri.github.io/silkglass/studio.html" target="_blank" rel="noopener noreferrer">Silkglass</a> HTML export and choose <b>Edit card</b> to pick your cover.</p>
 <h3>Share a card</h3><p>Choose <b>Share card</b>. Copy a link for a small text card or send <b>Animated HTML</b> for a card with photos. For a PNG, send the original file with the viewer link. Screenshots and image compression can lose the website. The QR opens your chosen address or Fold’s file opener if you leave the address blank.</p>
 <h3>Send a card that opens directly</h3><p>Choose <b>Animated HTML</b>. Open the file in a desktop browser and click the card to unfold it. <b>Plain HTML</b> opens the site straight away. Both work offline.</p>
 <h3>Open a card</h3><p>Drop the original PNG into Fold, or choose <b>Open file</b>. The picture holds the site’s text, project images, links and design settings. <b>Save website</b> gives you an editable Silkglass HTML file.</p>
 <p>Send the PNG with <a href="https://parasjaveri.github.io/silkglass/fold/" target="_blank" rel="noopener noreferrer">the Fold viewer link</a> or the <a href="https://parasjaveri.github.io/silkglass/fold/Silkglass-Fold.zip" download>offline kit</a>. External links need internet access.</p>
 <p>Fold 0.1 alpha · <a href="https://github.com/parasjaveri/silkglass/tree/main/fold" target="_blank" rel="noopener noreferrer">Source and examples ↗</a></p>
</dialog>
<dialog id="review" aria-labelledby="reviewTitle"><button class="x" aria-label="Close">×</button><h2 id="reviewTitle">Share your site</h2>
 <p id="summary"></p><div id="list"></div>
 <p><b>Anyone with the link or file can read the entire site.</b></p>
 <button id="shareLink" class="primary" type="button">Copy card link</button>
 <textarea id="linkText" hidden readonly rows="2" aria-label="Card link"></textarea>
 <p class="privacy" id="linkStatus" role="status"></p>
 <button id="animated" class="primary">Animated HTML ↓</button>
 <p class="privacy">Open in a desktop browser. Tap the postcard to unfold your site, even offline.</p>
 <p id="animationError" role="alert" hidden></p>
 <button id="save">Download PNG ↓</button>
 <p class="privacy">Open the original PNG in Fold. Send it as a file to keep the website inside.</p>
 <button id="copy" type="button">Copy message for recipient</button>
 <textarea id="manual" readonly hidden aria-label="Message for recipient" rows="3"></textarea>
 <div id="copied" role="status"></div>
 <div class="direct"><button id="direct" type="button">Plain HTML</button><span>Opens the site without the postcard.</span></div>
</dialog>
<noscript>To unpack a card, open Fold in a browser with JavaScript enabled.</noscript>
<!--scripts-->
</body>
</html>
